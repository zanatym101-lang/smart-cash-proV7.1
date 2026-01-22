
import React, { useState, useEffect } from 'react';
import { AppProvider } from './store/AppContext';
import Layout from './components/Layout';
import Dashboard from './screens/Dashboard';
import TransferForm from './screens/TransferForm';
import History from './screens/History';
import Limits from './screens/Limits';
import Assistant from './screens/Assistant';
import Settings from './screens/Settings';
import VaultReport from './screens/VaultReport';
import CalculatorOverlay from './components/CalculatorOverlay';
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
      case 'dashboard': return <Dashboard onOpenVaultReport={() => setActiveTab('vault_report')} />;
      case 'vault_report': return <VaultReport onBack={() => setActiveTab('dashboard')} />;
      case 'transfer': return <TransferForm />;
      case 'history': return <History />;
      case 'limits': return <Limits />;
      case 'assistant': return <Assistant />;
      case 'settings': return <Settings />;
      default: return <Dashboard onOpenVaultReport={() => setActiveTab('vault_report')} />;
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
