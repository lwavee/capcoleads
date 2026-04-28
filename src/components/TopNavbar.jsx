import React from 'react';
import { Bell, Search, ShieldCheck } from 'lucide-react';
import './TopNavbar.css';

export function TopNavbar() {
  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <div className="navbar-logo">
          <ShieldCheck size={28} className="logo-icon" color="var(--color-primary)" />
          <span className="logo-text">CAPCO</span>
        </div>
      </div>
      
      <div className="search-bar">
        <Search size={18} className="search-icon" />
        <input type="text" placeholder="Search..." className="search-input" />
      </div>
      <div className="navbar-actions">
        <button className="action-btn">
          <Bell size={20} />
          <span className="badge"></span>
        </button>
        <div className="user-profile">
          <div className="avatar">A</div>
          <div className="user-info">
            <span className="user-name">Admin User</span>
            <span className="user-role">Manager</span>
          </div>
        </div>
      </div>
    </header>
  );
}
