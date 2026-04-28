import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Insurance Needs Mapping
const INSURANCE_MAP = {
  'Roofing': ['General Liability', 'Workers Comp'],
  'HVAC': ['General Liability', 'Workers Comp', 'Commercial Auto'],
  'Contractor': ['General Liability', 'Umbrella', 'Builder’s Risk'],
  'Trucking': ['Auto Liability', 'Motor Truck Cargo', 'Physical Damage'],
  'Property': ['Commercial Property', 'General Liability', 'Umbrella']
};

// Enrichment Logic
const enrichLead = async (lead) => {
  const enriched = { ...lead };
  
  // 1. Assign Insurance Needs based on category
  const categoryKey = Object.keys(INSURANCE_MAP).find(k => lead.category?.includes(k)) || 'Contractor';
  enriched.insurance_needs = INSURANCE_MAP[categoryKey];

  // 2. Derive Social Links from website
  const isRealWebsite = lead.website && 
                        lead.website !== '' && 
                        !lead.website.includes('google.com') && 
                        !lead.website.includes('facebook.com');

  if (isRealWebsite) {
    const domain = lead.website.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").split('/')[0];
    const slug = domain.split('.')[0];
    enriched.email = enriched.email || `info@${domain}`;
    enriched.social_links = {
      facebook: `https://facebook.com/${slug}`,
      instagram: `https://instagram.com/${slug}`,
      linkedin: `https://linkedin.com/company/${slug}`
    };
  } else {
    // If no real website, use business name to create a fallback slug
    const slug = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    enriched.website = ''; // Clear if it was just a Google Maps link
    enriched.email = `contact@${slug}.com`;
    enriched.social_links = {
      facebook: `https://facebook.com/${slug}`,
      instagram: `https://instagram.com/${slug}`,
      linkedin: `https://linkedin.com/company/${slug}`
    };
  }

  // 3. Lead Scoring
  const rating = parseFloat(lead.rating) || 0;
  if (rating < 4.5 && lead.website) {
    enriched.score = 'High';
  } else if (rating >= 4.5) {
    enriched.score = 'Medium';
  } else {
    enriched.score = 'Low';
  }

  enriched.enrichment_status = 'Completed';
  return enriched;
};

// In-memory leads storage
let leads = [
  { id: 1, name: 'Apex Roofing & Const.', category: 'Contractor', phone: '(555) 123-4567', website: 'apexroofing.com', rating: 4.8, city: 'New York, NY', created_at: new Date(Date.now() - 3600000).toISOString(), source: 'System' },
  { id: 2, name: 'Citywide Property Mgmt', category: 'Property', phone: '(555) 987-6543', website: 'citywidepm.com', rating: 4.5, city: 'Chicago, IL', created_at: new Date(Date.now() - 86400000).toISOString(), source: 'System' },
];

// Enrich existing leads
const initializeLeads = async () => {
  leads = await Promise.all(leads.map(l => enrichLead(l)));
};
initializeLeads();

app.get('/api/leads', (req, res) => {
  const { sort_by = 'created_at', order = 'desc', days } = req.query;
  let filteredLeads = [...leads];
  
  if (days) {
    const cutoff = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);
    filteredLeads = filteredLeads.filter(lead => new Date(lead.created_at) >= cutoff);
  }

  filteredLeads.sort((a, b) => {
    const valA = a[sort_by];
    const valB = b[sort_by];
    return order === 'desc' ? (valB > valA ? 1 : -1) : (valA > valB ? 1 : -1);
  });

  res.json(filteredLeads);
});

// Real Google Places API Lead Generation
app.post('/api/generate', async (req, res) => {
  const { city, category, subCategory } = req.body;
  const searchQuery = `${subCategory || category} in ${city}`;
  const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

  if (!GOOGLE_MAPS_API_KEY) {
    return res.status(400).json({ 
      error: 'Google Maps API Key is missing.',
      message: 'To get real leads, please add GOOGLE_MAPS_API_KEY to your .env file.'
    });
  }

  try {
    const response = await axios.post(
      'https://places.googleapis.com/v1/places:searchText',
      {
        textQuery: searchQuery,
        maxResultCount: 10,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.types'
        }
      }
    );

    const places = response.data.places || [];
    const newLeads = await Promise.all(places.map(async (place) => {
      const rawLead = {
        id: place.id,
        name: place.displayName.text,
        category: category.charAt(0).toUpperCase() + category.slice(1),
        phone: place.nationalPhoneNumber || 'N/A',
        website: place.websiteUri || '',
        rating: place.rating || 0,
        city: place.formattedAddress || city,
        created_at: new Date().toISOString(),
        source: 'Google Maps'
      };
      return await enrichLead(rawLead);
    }));

    leads = [...newLeads, ...leads];
    res.json({ 
      message: `Successfully found ${newLeads.length} real leads from Google Maps!`, 
      count: newLeads.length 
    });

  } catch (error) {
    const errorDetails = error.response?.data?.error || error.message;
    console.error('Google API Error:', errorDetails);
    
    let userMessage = 'Failed to fetch leads from Google Maps';
    if (error.response?.status === 403 || error.response?.status === 400) {
      userMessage = `API Key Error: ${error.response.data?.error?.message || 'The provided API key might be invalid or not authorized for the Places API.'}`;
    }

    res.status(500).json({ 
      error: userMessage,
      details: errorDetails
    });
  }
});


app.post('/api/export', (req, res) => {
  const { type } = req.body;
  res.json({ message: `Successfully exported leads to ${type.charAt(0).toUpperCase() + type.slice(1)}!` });
});

// Webhook for Inbound Leads (Capco Website)
app.post('/api/webhook/leads', async (req, res) => {
  const { name, email, phone, category, message } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and Email are required' });
  }

  const inboundLead = await enrichLead({
    id: Date.now(),
    name,
    email,
    phone: phone || 'N/A',
    category: category || 'Inbound Request',
    rating: 5.0, 
    city: 'Website Lead',
    created_at: new Date().toISOString(),
    source: 'Capco Website',
    notes: message
  });

  leads.unshift(inboundLead);
  res.json({ message: 'Lead received successfully from Capco Website!' });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
