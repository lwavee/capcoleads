import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Users, UserPlus, HardHat, Home, Truck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';
import './Dashboard.css';

const lineData = [
  { name: 'Mon', leads: 40 },
  { name: 'Tue', leads: 30 },
  { name: 'Wed', leads: 20 },
  { name: 'Thu', leads: 27 },
  { name: 'Fri', leads: 18 },
  { name: 'Sat', leads: 23 },
  { name: 'Sun', leads: 34 },
];

const pieData = [
  { name: 'Contractors', value: 400 },
  { name: 'Properties', value: 300 },
  { name: 'Commercial', value: 300 },
  { name: 'Trucking', value: 150 },
  { name: 'Other', value: 50 },
];
const COLORS = ['#6EB6D9', '#4A90A4', '#2C3E50', '#8DC7E2', '#aab7c4'];

export function Dashboard() {
  const [leadStats, setLeadStats] = useState({
    total: 0,
    newToday: 0,
    contractor: 0,
    property: 0,
    trucking: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/leads');
        const leads = response.data;
        
        const stats = {
          total: leads.length,
          newToday: leads.filter(l => new Date(l.created_at) > new Date(Date.now() - 86400000)).length,
          contractor: leads.filter(l => l.category === 'Contractor').length,
          property: leads.filter(l => l.category === 'Property').length,
          trucking: leads.filter(l => l.category === 'Trucking').length,
        };
        setLeadStats(stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="dashboard">
      <h1 className="page-title">Dashboard Overview</h1>
      
      <div className="summary-grid">
        <Card className="summary-card">
          <div className="summary-icon bg-primary-light">
            <Users size={24} color="white" />
          </div>
          <div className="summary-info">
            <span className="summary-label">Total Leads</span>
            <span className="summary-value">{leadStats.total.toLocaleString()}</span>
          </div>
        </Card>
        
        <Card className="summary-card">
          <div className="summary-icon bg-success">
            <UserPlus size={24} color="white" />
          </div>
          <div className="summary-info">
            <span className="summary-label">New Leads Today</span>
            <span className="summary-value">{leadStats.newToday}</span>
          </div>
        </Card>
        
        <Card className="summary-card">
          <div className="summary-icon bg-warning">
            <HardHat size={24} color="white" />
          </div>
          <div className="summary-info">
            <span className="summary-label">Contractor Leads</span>
            <span className="summary-value">{leadStats.contractor}</span>
          </div>
        </Card>

        <Card className="summary-card">
          <div className="summary-icon bg-accent">
            <Home size={24} color="white" />
          </div>
          <div className="summary-info">
            <span className="summary-label">Property Leads</span>
            <span className="summary-value">{leadStats.property}</span>
          </div>
        </Card>

        <Card className="summary-card">
          <div className="summary-icon bg-primary-light">
            <Truck size={24} color="white" />
          </div>
          <div className="summary-info">
            <span className="summary-label">Trucking Leads</span>
            <span className="summary-value">{leadStats.trucking}</span>
          </div>
        </Card>
      </div>

      <div className="charts-grid">
        <Card title="Leads Over Time" className="chart-card">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip cursor={{stroke: '#e2e8f0', strokeWidth: 2}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="leads" stroke="#6EB6D9" strokeWidth={3} dot={{r: 4, fill: '#6EB6D9', strokeWidth: 0}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Category Distribution" className="chart-card">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="pie-legend">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="legend-item">
                <span className="legend-color" style={{backgroundColor: COLORS[index % COLORS.length]}}></span>
                <span className="legend-label">{entry.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
