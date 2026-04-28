import React from 'react';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import './Layout.css';

export function Layout({ children }) {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-wrapper">
        <TopNavbar />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
