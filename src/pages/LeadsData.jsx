import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { 
  Search, Filter, ChevronLeft, ChevronRight, 
  MapPin, Phone, Globe, Star, Calendar, ArrowUpDown, 
  ArrowUp, ArrowDown, Mail, ShieldCheck,
  Camera, Briefcase
} from 'lucide-react';
import { formatRelativeTime, isNewLead } from '../utils/dateUtils';
import './LeadsData.css';

export function LeadsData() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterDays, setFilterDays] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOffline, setIsOffline] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/leads`, {
        params: {
          sort_by: 'created_at',
          order: sortOrder,
          days: filterDays
        }
      });
      setLeads(response.data);
      setIsOffline(false);
    } catch (error) {
      console.warn('Backend offline, using fallback mock data.');
      setIsOffline(true);
      // Local fallback if server is down
      const mockWithEnrichment = [
        { 
          id: 1, name: 'Apex Roofing & Const.', category: 'Contractor', phone: '(555) 123-4567', 
          website: 'apexroofing.com', rating: 4.8, city: 'New York, NY', created_at: new Date(Date.now() - 3600000).toISOString(),
          score: 'Medium', email: 'info@apexroofing.com', insurance_needs: ['GL', 'Workers Comp'],
          social_links: { facebook: '#', instagram: '#', linkedin: '#' }
        },
        { 
          id: 2, name: 'Citywide Property Mgmt', category: 'Property', phone: '(555) 987-6543', 
          website: 'citywidepm.com', rating: 4.5, city: 'Chicago, IL', created_at: new Date(Date.now() - 86400000).toISOString(),
          score: 'Medium', email: 'contact@citywidepm.com', insurance_needs: ['Commercial Property', 'GL'],
          social_links: { facebook: '#', instagram: '#', linkedin: '#' }
        },
        { 
          id: 3, name: 'Swift Logistics LLC', category: 'Trucking', phone: '(555) 456-7890', 
          website: 'swiftlogistics.com', rating: 4.2, city: 'Houston, TX', created_at: new Date(Date.now() - 172800000).toISOString(),
          score: 'High', email: 'ops@swiftlogistics.com', insurance_needs: ['Auto Liability', 'Cargo'],
          social_links: { facebook: '#', instagram: '#', linkedin: '#' }
        }
      ];
      setLeads(mockWithEnrichment);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [sortOrder, filterDays]);

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  const getScoreColor = (score) => {
    switch(score) {
      case 'High': return '#10b981'; // Green
      case 'Medium': return '#f59e0b'; // Amber
      case 'Low': return '#64748b'; // Gray
      default: return '#64748b';
    }
  };

  return (
    <div className="leads-data">
      <div className="page-header">
        <h1 className="page-title">Leads Data</h1>
      </div>

      {isOffline && (
        <div className="offline-banner">
          <ShieldCheck size={18} />
          <span>Backend is offline. Showing demo leads. Run <code>npm run server</code> to see real data.</span>
        </div>
      )}

      <Card className="table-card">
        <div className="table-controls">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search businesses..." 
              className="search-input" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select 
              className="form-select" 
              value={filterDays} 
              onChange={(e) => setFilterDays(e.target.value)}
              style={{ padding: '0.4rem 2rem 0.4rem 1rem' }}
            >
              <option value="">All Time</option>
              <option value="1">Today</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </select>
            <button className="btn btn-outline" onClick={toggleSort}>
              {sortOrder === 'desc' ? <ArrowDown size={18} /> : <ArrowUp size={18} />}
              {sortOrder === 'desc' ? 'Latest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        <div className="table-responsive">
          {loading ? (
            <div className="loading-state">Loading leads...</div>
          ) : (
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Business Name</th>
                  <th>Category</th>
                  <th>Source</th>
                  <th>Score</th>
                  <th onClick={toggleSort} className="sortable-header">
                    <div className="flex items-center gap-2">
                      Created Date <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th>Phone</th>
                  <th>City</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.length > 0 ? (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} onClick={() => setSelectedLead(lead)} className="clickable-row">
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{lead.name}</span>
                          {isNewLead(lead.created_at) && <span className="badge-new">New</span>}
                        </div>
                      </td>
                      <td><span className="badge-category">{lead.category}</span></td>
                      <td>
                        <span className={`badge-source ${lead.source?.toLowerCase()?.replace(' ', '-') || 'system'}`}>
                          {lead.source}
                        </span>
                      </td>
                      <td>
                        <span className="score-badge" style={{ backgroundColor: getScoreColor(lead.score) }}>
                          {lead.score}
                        </span>
                      </td>
                      <td className="text-muted">{formatRelativeTime(lead.created_at)}</td>
                      <td>{lead.phone}</td>
                      <td>{lead.city}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-muted">No leads found matching your criteria.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <Modal isOpen={!!selectedLead} onClose={() => setSelectedLead(null)} title="Enriched Lead Profile">
        {selectedLead && (
          <div className="lead-details">
            <div className="details-header">
              <div className="flex justify-between items-start">
                <div>
                  <h2>{selectedLead.name}</h2>
                  <div className="flex gap-2 mt-1">
                    <span className="badge-category">{selectedLead.category}</span>
                    <span className="score-badge" style={{ backgroundColor: getScoreColor(selectedLead.score) }}>
                      {selectedLead.score} Lead
                    </span>
                  </div>
                </div>
                <div className="enrichment-tag">
                  <ShieldCheck size={14} /> Enriched Profile
                </div>
              </div>
            </div>
            
            <div className="details-grid">
              <div className="detail-item">
                <Mail className="text-muted" size={20} />
                <span>{selectedLead.email || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <Globe className="text-muted" size={20} />
                {selectedLead.website ? (
                  <a href={selectedLead.website.startsWith('http') ? selectedLead.website : `https://${selectedLead.website}`} 
                     target="_blank" rel="noreferrer" className="website-link">
                    {selectedLead.website.replace(/^(https?:\/\/)?(www\.)?/, '')}
                  </a>
                ) : <span>No Website</span>}
              </div>
              <div className="detail-item">
                <Phone className="text-muted" size={20} />
                <span>{selectedLead.phone}</span>
              </div>
              <div className="detail-item">
                <Star className="text-warning" fill="#f59e0b" size={20} />
                <span>{selectedLead.rating} Rating</span>
              </div>
              <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                <MapPin className="text-muted" size={20} />
                <span>{selectedLead.city}</span>
              </div>
            </div>

            <div className="enrichment-section">
              <h3 className="section-title">Insurance Needs</h3>
              <div className="needs-tags">
                {selectedLead.insurance_needs?.map(need => (
                  <span key={need} className="need-tag">{need}</span>
                ))}
              </div>
            </div>

            <div className="enrichment-section">
              <h3 className="section-title">Social Presence</h3>
              <div className="social-links">
                {selectedLead.social_links?.facebook && selectedLead.social_links.facebook !== '#' && (
                  <a href={selectedLead.social_links.facebook} target="_blank" rel="noreferrer" className="social-btn fb"><Globe size={20} /></a>
                )}
                {selectedLead.social_links?.instagram && selectedLead.social_links.instagram !== '#' && (
                  <a href={selectedLead.social_links.instagram} target="_blank" rel="noreferrer" className="social-btn ig"><Camera size={20} /></a>
                )}
                {selectedLead.social_links?.linkedin && selectedLead.social_links.linkedin !== '#' && (
                  <a href={selectedLead.social_links.linkedin} target="_blank" rel="noreferrer" className="social-btn li"><Briefcase size={20} /></a>
                )}
                {!selectedLead.social_links?.facebook && !selectedLead.social_links?.instagram && !selectedLead.social_links?.linkedin && (
                  <span className="text-muted text-sm">No social profiles found.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
