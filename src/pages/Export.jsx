import React, { useState } from 'react';
import axios from 'axios';
import { Card } from '../components/Card';
import { Download, FileSpreadsheet } from 'lucide-react';
import './Export.css';

export function Export() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleExport = async (type) => {
    setLoading(true);
    setMessage("");
    try {
      // In a real app, we might send specific lead IDs or filters
      const response = await axios.post('http://localhost:3001/api/export', {
        type,
        leadIds: 'all' // Simulating exporting all for now
      });
      setMessage(response.data.message);
      setTimeout(() => setMessage(""), 5000);
    } catch (error) {
      console.error('Export error:', error);
      setMessage("Error exporting leads. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="export-page">
      <h1 className="page-title">Export Data</h1>
      
      {message && <div className={`alert ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}>{message}</div>}

      <div className="export-grid">
        <Card title="Export to Google Sheets" className="export-card">
          <div className="export-content">
            <div className="export-icon bg-success-light">
              <FileSpreadsheet size={32} color="#4A90A4" />
            </div>
            <p className="export-desc">Connect your Google account to automatically sync and export your leads data directly to a new or existing Google Sheet.</p>
            <button 
              className="btn btn-outline export-btn" 
              onClick={() => handleExport('sheets')}
              disabled={loading}
            >
              <FileSpreadsheet size={18} />
              {loading ? 'Exporting...' : 'Connect & Export'}
            </button>
          </div>
        </Card>

        <Card title="Download CSV" className="export-card">
          <div className="export-content">
            <div className="export-icon bg-primary-lighten">
              <Download size={32} color="#6EB6D9" />
            </div>
            <p className="export-desc">Download your entire leads database as a standard CSV file, compatible with Excel and most CRM systems.</p>
            <button 
              className="btn btn-primary export-btn" 
              onClick={() => handleExport('csv')}
              disabled={loading}
            >
              <Download size={18} />
              {loading ? 'Downloading...' : 'Download CSV'}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
