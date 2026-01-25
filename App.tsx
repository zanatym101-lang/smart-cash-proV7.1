import React, { useState, useEffect } from 'react';
import { AppProvider } from './store/AppContext';
import Layout from './components/Layout';
import Dashboard from './screens/Dashboard';
import TransferForm from './screens/TransferForm';
import History from './screens/History';
import Limits from './screens/Limits';
import Assistant from './screens/Assistant';
import Settings from './screens/Settings';
import Reports from './screens/Reports';
import CalculatorOverlay from './components/CalculatorOverlay';
import UserGuide from './screens/UserGuide';
import { StatusBar, Style } from '@capacitor/status-bar';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  useEffect(() => {
    // تهيئة شريط الحالة للأندرويد ليتناسب مع تصميم التطبيق
    const initMobileEnv = async () => {
      try {
        if (window.hasOwnProperty('Capacitor')) {
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setBackgroundColor({ color: '#f8fafc' }); // لون الـ Slate-50
        }
      } catch (e) {
        console.debug('Not running on a mobile device');
      }
    };
    initMobileEnv();
  }, []);

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onOpenReports={() => setActiveTab('reports')} />;
      case 'reports': return <Reports onBack={() => setActiveTab('dashboard')} />;
      case 'transfer': return <TransferForm />;
      case 'history': return <History />;
      case 'limits': return <Limits />;
      case 'assistant': return <Assistant />;
      case 'settings': return <Settings onOpenUserGuide={() => setActiveTab('user_guide')} />;
      case 'user_guide': return <UserGuide onBack={() => setActiveTab('settings')} />;
      default: return <Dashboard onOpenReports={() => setActiveTab('reports')} />;
    }
  };

  return (
    <AppProvider>
      <Layout 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
      >
        {renderScreen()}
      </Layout>
      <CalculatorOverlay 
        isOpen={isCalculatorOpen} 
        onClose={() => setIsCalculatorOpen(false)} 
      />
    </AppProvider>
  );
};

export default App;
