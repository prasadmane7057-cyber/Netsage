import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Dashboard } from './pages/Dashboard';
import { CaseListPage } from './pages/CaseListPage';
import { Workbench } from './pages/Workbench';
import { ResponsibleAiLog } from './pages/ResponsibleAiLog';
import { PromptLibrary } from './pages/PromptLibrary';
import { ExportPage } from './pages/ExportPage';
import { Layers, ShieldCheck, Heart } from 'lucide-react';

const MainApp = () => {
  const { isAuthenticated, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedCaseForWorkbench, setSelectedCaseForWorkbench] = useState(null);

  const handleSelectCase = (c) => {
    setSelectedCaseForWorkbench(c);
    setCurrentTab('workbench');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 animate-spin flex items-center justify-center">
          <Layers className="w-6 h-6 text-white" />
        </div>
        <p className="text-xs text-slate-400 font-mono">Initializing NetSage AI Assistant...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {!isAuthenticated ? (
          currentTab === 'register' ? (
            <RegisterPage
              onSwitchToLogin={() => setCurrentTab('login')}
              onRegisterSuccess={() => setCurrentTab('dashboard')}
            />
          ) : currentTab === 'login' ? (
            <LoginPage
              onSwitchToRegister={() => setCurrentTab('register')}
              onLoginSuccess={() => setCurrentTab('dashboard')}
            />
          ) : (
            <LandingPage onGetStarted={() => setCurrentTab('login')} />
          )
        ) : (
          <>
            {currentTab === 'dashboard' && (
              <Dashboard
                onSelectCase={handleSelectCase}
                onNavigate={(tab) => setCurrentTab(tab)}
              />
            )}
            {currentTab === 'cases' && (
              <CaseListPage onSelectCase={handleSelectCase} />
            )}
            {currentTab === 'workbench' && (
              <Workbench
                selectedCase={selectedCaseForWorkbench}
                onSelectCase={(c) => setSelectedCaseForWorkbench(c)}
              />
            )}
            {currentTab === 'responsible-ai' && <ResponsibleAiLog />}
            {currentTab === 'prompts' && <PromptLibrary />}
            {currentTab === 'exports' && <ExportPage />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 py-6 mt-12 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-300">NetSage AI</span>
            <span>• Applied AI + Network Troubleshooting with Human Review</span>
          </div>
          <div className="flex items-center space-x-4 text-[11px]">
            <span>Cisco IOS 15.x / 17.x</span>
            <span>32 Lab Cases</span>
            <span>HITL Enforced</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}