
import React from 'react';
import { Home, History, ArrowLeftRight, ShieldAlert, Sparkles, Settings as SettingsIcon, Crown, Calculator, Landmark } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { LicenseType } from '../types';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCalculator: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onOpenCalculator }) => {
  const { licenseType, storeName } = useApp();
  
  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (window.hasOwnProperty('Capacitor')) {
        await Haptics.impact({ style });
      }
    } catch (e) {}
  };

  const navItems = [
    { id: 'dashboard', icon: <Home size={20} />, label: 'الرئيسية' },
    { id: 'vault_report', icon: <Landmark size={20} />, label: 'الوردية' },
    { id: 'transfer', icon: <div className="bg-emerald-600 p-3 rounded-full -mt-8 shadow-xl text-white"><ArrowLeftRight size={24} /></div>, label: 'عملية' },
    { id: 'history', icon: <History size={20} />, label: 'السجل' },
    { id: 'settings', icon: <SettingsIcon size={20} />, label: 'الإعدادات' },
  ];

  const handleTabChange = (id: string) => {
    triggerHaptic();
    setActiveTab(id);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden max-w-md mx-auto relative shadow-2xl border-x border-slate-200">
      <header className="p-4 bg-white/80 backdrop-blur-md sticky top-0 z-50 flex justify-between items-center border-b border-slate-100">
        <div className="flex items-center gap-2 text-right">
          <div>
            <h1 className="text-lg font-black text-emerald-800 tracking-tight leading-none">سمارت كاش برو</h1>
            <p className="text-[7px] text-slate-400 font-bold uppercase mt-1">{storeName}</p>
          </div>
          <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1 ${
            licenseType === LicenseType.PRO ? 'bg-amber-100 text-amber-600 border border-amber-200' : 'bg-slate-100 text-slate-400 border border-slate-200'
          }`}>
            {licenseType === LicenseType.PRO && <Crown size={8} />}
            {licenseType}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleTabChange('assistant')} 
            className={`p-2 transition-all rounded-xl ${activeTab === 'assistant' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-300 hover:text-emerald-400'}`}
          >
            <Sparkles size={20} />
          </button>
          <button 
            onClick={() => { triggerHaptic(); onOpenCalculator(); }} 
            className="p-2 text-slate-300 hover:text-emerald-600 transition-colors"
          >
            <Calculator size={20} />
          </button>
          <button 
            onClick={() => handleTabChange('limits')} 
            className={`p-2 transition-all rounded-xl ${activeTab === 'limits' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-300 hover:text-emerald-400'}`}
          >
            <ShieldAlert size={20} />
          </button>
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth relative z-0">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-xl border-t border-slate-100 px-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex justify-around items-end h-20">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`flex flex-col items-center justify-center transition-all duration-300 w-full pb-4 ${
                activeTab === item.id ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className={`mb-1.5 transition-transform ${activeTab === item.id && item.id !== 'transfer' ? 'scale-110' : ''}`}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-bold ${item.id === 'transfer' ? 'mt-1' : ''}`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
