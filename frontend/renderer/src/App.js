/**
 * App.js
 * Root application component
 * Handles: auth gate, layout shell, page routing
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AttendanceProvider } from './context/AttendanceContext';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MarkAttendancePage from './pages/MarkAttendancePage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import './styles/App.css';

/**
 * Inner app — only rendered when user is authenticated
 */
function AppShell() {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  if (!user) {
    return (
      <div className="app-root">
        <TitleBar />
        <LoginPage />
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':        return <DashboardPage onNavigate={setActivePage} />;
      case 'mark-attendance':  return <MarkAttendancePage />;
      case 'history':          return <HistoryPage />;
      case 'profile':          return <ProfilePage />;
      default:                 return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-root">
      <TitleBar />
      <div className="app-body">
        <Sidebar activePage={activePage} onNavigate={setActivePage} />
        <main className="app-main">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

/**
 * Root — wraps everything in context providers
 */
export default function App() {
  return (
    <AuthProvider>
      <AttendanceProvider>
        <AppShell />
      </AttendanceProvider>
    </AuthProvider>
  );
}
