import React, { useState, useEffect } from 'react';
import { ConfigProvider } from './context/ConfigContext';
import LoginModal from './components/Auth/LoginModal';
import PlanView from './components/Dashboard/PlanView';
import HistoryView from './components/Dashboard/HistoryView';
import ProjectionsView from './components/Dashboard/ProjectionsView';
import EquipmentViewV2 from './components/Dashboard/EquipmentViewV2';
import SavingsView from './components/Dashboard/SavingsView';
import SettingsView from './components/Dashboard/SettingsView';
import HelpView from './components/Dashboard/HelpView';
import TutorialOverlay from './components/TutorialOverlay';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('auth_token'));
  const [activeTab, setActiveTab] = useState('history');
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    if (token) {
      setIsAuthenticated(true);
      localStorage.setItem('auth_token', token);
    } else {
      setIsAuthenticated(false);
      localStorage.removeItem('auth_token');
    }
  }, [token]);

  useEffect(() => {
    // Check if tutorial has been seen
    const hasSeenTutorial = localStorage.getItem('litexpo_tutorial_seen');
    if (!hasSeenTutorial && isAuthenticated) {
      setShowTutorial(true);
    }
  }, [isAuthenticated]);

  const handleLogin = (newToken) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    setToken(null);
  };

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    localStorage.setItem('litexpo_tutorial_seen', 'true');
  };

  const handleRestartTutorial = () => {
    setActiveTab('history');
    setShowTutorial(true);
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
            <TutorialOverlay
              isActive={showTutorial}
              onComplete={handleTutorialComplete}
              onDismiss={handleTutorialComplete}
            />

            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Litexpo Energy Dashboard</h1>
                <p className="text-gray-600 mt-2 text-lg">Energy Management & Optimization</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  id="nav-help"
                  onClick={() => setActiveTab('help')}
                  className={`p-2 rounded-full transition-colors ${activeTab === 'help' ? 'bg-blue-100 text-blue-600' : 'bg-white/80 text-gray-600 hover:bg-white'}`}
                  title="Help & Support"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm text-gray-700 rounded-xl hover:bg-white shadow-md border border-white/20 transition-all duration-200 hover:shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>

            <div className="flex space-x-2 mb-8 bg-white/80 backdrop-blur-sm p-2 rounded-2xl shadow-lg border border-white/20 overflow-x-auto">
              <button
                id="nav-history"
                onClick={() => setActiveTab('history')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'history'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                📊 Historical Data
              </button>
              <button
                id="nav-projections"
                onClick={() => setActiveTab('projections')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'projections'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                📈 Projections
              </button>
              <button
                id="nav-equipment"
                onClick={() => setActiveTab('equipment')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'equipment'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                🛠️ Equipment Manager
              </button>
              <button
                id="nav-savings"
                onClick={() => setActiveTab('savings')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'savings'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                💰 Potential Savings
              </button>
              <button
                id="nav-plan"
                onClick={() => setActiveTab('plan')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'plan'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                📋 Upgrade Plan
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${activeTab === 'settings'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-white/50'
                  }`}
              >
                ⚙️ Settings
              </button>
            </div>

            {/* View Content */}
            <div className="animate-fade-in">
              {activeTab === 'plan' && <PlanView />}
              {activeTab === 'history' && <HistoryView />}
              {activeTab === 'projections' && <ProjectionsView />}
              {activeTab === 'savings' && <SavingsView />}
              {activeTab === 'equipment' && <EquipmentViewV2 />}
              {activeTab === 'settings' && <SettingsView />}
              {activeTab === 'help' && <HelpView onRestartTutorial={handleRestartTutorial} />}
            </div>
          </div>
        )}
      </div>
    </ConfigProvider>
  );
}

export default App;
