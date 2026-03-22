import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import Home from './components/Home';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import PatientDirectory from './components/PatientDirectory';
import Recall from './components/Recall';
import Outreach from './components/Outreach';
import UserManagement from './components/UserManagement';
import DatabaseOps from './components/DatabaseOps';
import { dbService } from './db';

function App() {
  const [user, setUser] = useState(null);
  const [currentModule, setCurrentModule] = useState('home');

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('nura_session');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('nura_session', JSON.stringify(userData));
    setCurrentModule('home');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('nura_session');
    setCurrentModule('home');
  };

  const renderModule = () => {
    switch (currentModule) {
      case 'home': return <Home user={user} onStart={setCurrentModule} />;
      case 'analytics': return <AnalyticsDashboard />;
      case 'patients': return <PatientDirectory />;
      case 'recall': return <Recall />;
      case 'outreach': return <Outreach />;
      case 'users': return <UserManagement />;
      case 'database': return <DatabaseOps />;
      default: return <Home user={user} onStart={setCurrentModule} />;
    }
  };

  if (!user) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="w-full h-[100dvh] bg-enamel selection:bg-sterile selection:text-enamel flex md:p-4 overflow-hidden relative">
      <div className="noise-overlay hidden md:block"></div>

      {/* Outer Shell Wrapper */}
      <div className="w-full h-full bg-enamel md:rounded-[2rem] md:border border-carbon/5 shadow-none md:shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 transition-all duration-700">

        {/* Sidebar Navigation */}
        <Sidebar
          currentModule={currentModule}
          setCurrentModule={setCurrentModule}
          user={user}
          onLogout={handleLogout}
        />

        {/* Main Content Area */}
        <main className="flex-1 h-full bg-[#fcfcfc] overflow-y-auto relative pb-20 md:pb-0 scroll-smooth">
          <div className="w-full max-w-7xl mx-auto min-h-full p-4 md:p-12">
            {renderModule()}
          </div>
        </main>

      </div>
    </div>
  );
}

export default App;
