import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { GenerateLeads } from './pages/GenerateLeads';
import { LeadsData } from './pages/LeadsData';
import { Export } from './pages/Export';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/generate-leads" element={<GenerateLeads />} />
        <Route path="/leads-data" element={<LeadsData />} />
        <Route path="/export" element={<Export />} />
        <Route path="/settings" element={<div className="page-title">Settings Page (Coming Soon)</div>} />
      </Routes>
    </Layout>
  );
}

export default App;


