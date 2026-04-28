import React, { useState } from 'react';
import axios from 'axios';
import { Card } from '../components/Card';
import { Target } from 'lucide-react';
import './GenerateLeads.css';

export function GenerateLeads() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [insuranceNeed, setInsuranceNeed] = useState("");
  const [serverError, setServerError] = useState(false);

  const truckingSegments = [
    "Owner-Operators", "Small Fleets (1–20 trucks)", "Freight/Logistics Companies",
    "Last-Mile / Local Delivery", "Intermodal / Port Trucking", "Refrigerated (Reefer)",
    "Flatbed Trucking", "Dry Van Trucking"
  ];

  const contractorSegments = [
    "General Contractors", "Electrical Contractors", "Plumbing Contractors",
    "HVAC Contractors", "Roofing Contractors", "Concrete / Masonry",
    "Framing / Carpentry", "Drywall / Painting", "Landscaping Contractors",
    "Excavation / Grading"
  ];

  const contractorInsurance = [
    "General Liability (GL)", "Workers Comp", "Excess/Umbrella",
    "Builder’s Risk", "Commercial Auto"
  ];

  const propertySegments = [
    "Apartment Buildings", "Mixed-Use Properties", "Office Buildings",
    "Retail Shopping Centers", "Warehouses", "Light Industrial"
  ];

  const propertyInsurance = [
    "Commercial Property Insurance", "General Liability",
    "Habitational / Apartment Coverage", "Umbrella Policies"
  ];

  const truckingInsurance = [
    "Auto Liability (Primary)", "Motor Truck Cargo", "Physical Damage",
    "General Liability", "Non-Trucking Liability", "Umbrella", "Trailer Interchange"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const response = await axios.post('/api/generate', {
        city,
        category,
        subCategory,
        insuranceNeed
      });
      
      setSuccessMsg(response.data.message);
      setSuccess(true);
      
      // Reset form
      setCity("");
      setCategory("");
      setSubCategory("");
      setInsuranceNeed("");
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error('Error generating leads:', error);
      const msg = error.response?.data?.error || "Error connecting to server";
      setServerError(true);
      setSuccessMsg(msg); // Repurposing successMsg or adding error state
      setTimeout(() => setServerError(false), 8000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="generate-leads">
      <h1 className="page-title">Generate Leads</h1>
      <Card title="Target Audience Configuration" className="generator-card">
        <form onSubmit={handleSubmit} className="generator-form">
          <div className="form-group">
            <label className="form-label">Select City</label>
            <select 
              className="form-select" 
              value={city} 
              onChange={(e) => setCity(e.target.value)}
              required
            >
              <option value="" disabled>Choose a city</option>
              <option value="New York, NY">New York, NY</option>
              <option value="Los Angeles, CA">Los Angeles, CA</option>
              <option value="Chicago, IL">Chicago, IL</option>
              <option value="Houston, TX">Houston, TX</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Select Category</label>
            <select 
              className="form-select" 
              value={category} 
              onChange={(e) => {
                setCategory(e.target.value);
                setSubCategory("");
                setInsuranceNeed("");
              }}
              required
            >
              <option value="" disabled>Choose a category</option>
              <option value="contractors">Contractors</option>
              <option value="property">Property Management</option>
              <option value="commercial">Commercial Real Estate</option>
              <option value="trucking">Commercial Trucking</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Sub-category</label>
            <select 
              className="form-select" 
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              required
            >
              <option value="" disabled>Choose a sub-category</option>
              {category === 'trucking' ? (
                truckingSegments.map(seg => <option key={seg} value={seg}>{seg}</option>)
              ) : category === 'contractors' ? (
                contractorSegments.map(seg => <option key={seg} value={seg}>{seg}</option>)
              ) : category === 'property' ? (
                propertySegments.map(seg => <option key={seg} value={seg}>{seg}</option>)
              ) : (
                <option value="general" disabled>Select category first</option>
              )}
            </select>
          </div>

          {(category === 'trucking' || category === 'contractors' || category === 'property') && (
            <div className="form-group">
              <label className="form-label">Key Insurance Need</label>
              <select 
                className="form-select" 
                value={insuranceNeed}
                onChange={(e) => setInsuranceNeed(e.target.value)}
                required
              >
                <option value="" disabled>Select primary insurance need</option>
                {category === 'trucking' && truckingInsurance.map(ins => (
                  <option key={ins} value={ins}>{ins}</option>
                ))}
                {category === 'contractors' && contractorInsurance.map(ins => (
                  <option key={ins} value={ins}>{ins}</option>
                ))}
                {category === 'property' && propertyInsurance.map(ins => (
                  <option key={ins} value={ins}>{ins}</option>
                ))}
              </select>
            </div>
          )}

          <button type="submit" className={`btn btn-primary generate-btn ${loading ? 'loading' : ''}`} disabled={loading}>
            <Target size={18} />
            {loading ? 'Generating...' : 'Generate Leads'}
          </button>
          
          {success && <div className="success-message">{successMsg}</div>}
          {serverError && <div className="error-message">{successMsg}</div>}
        </form>

      </Card>
    </div>
  );
}
