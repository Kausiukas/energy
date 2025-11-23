import React, { useState, useEffect } from 'react';
import { ConfigProvider } from './context/ConfigContext';
import LoginModal from './components/Auth/LoginModal';
import PlanView from './components/Dashboard/PlanView';
import HistoryView from './components/Dashboard/HistoryView';
import EquipmentView from './components/Dashboard/EquipmentView';
import SavingsView from './components/Dashboard/SavingsView';
import SettingsView from './components/Dashboard/SettingsView';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('auth_token'));
  const [activeTab, setActiveTab] = useState('plan');

  useEffect(() => {
    if (token) {
      setIsAuthenticated(true);
      localStorage.setItem('auth_token', token);
    } else {
      setIsAuthenticated(false);
      localStorage.removeItem('auth_token');
    }
  }, [token]);

  const handleLogin = (newToken) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    setToken(null);
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
  };

  return (
    <ConfigProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <LoginModal
          isOpen={!isAuthenticated}
          onLoginSuccess={handleLogin}
        />

        {isAuthenticated && (
          <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Litexpo Energy Dashboard</h1>
              <p className="text-gray-600 mt-2 text-lg">Energy Management & Optimization</p>
            </div>

            <div className="flex space-x-2 mb-8 bg-white/80 backdrop-blur-sm p-2 rounded-2xl shadow-lg border border-white/20">
              <button
                onClick={() => setActiveTab('plan')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${activeTab === 'plan'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                Equipment Upgrade Plan
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${activeTab === 'history'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                Actual Historical Data
              </button>
              <button
                onClick={() => setActiveTab('savings')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${activeTab === 'savings'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                Potential Savings
              </button>
              <button
                onClick={() => setActiveTab('equipment')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${activeTab === 'equipment'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                Equipment Manager
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${activeTab === 'settings'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                Settings & Formulas
              </button>
            </div>

            {/* View Content */}
            <div>
              {activeTab === 'plan' && <PlanView />}
              {activeTab === 'history' && <HistoryView />}
              {activeTab === 'savings' && <SavingsView />}
              {activeTab === 'equipment' && <EquipmentView />}
              {activeTab === 'settings' && <SettingsView />}
            </div>
          </div>
        )}
      </div>
    </ConfigProvider>
  );
}

export default App;
