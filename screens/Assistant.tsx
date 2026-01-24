import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { getFinancialInsight } from '../services/geminiService';
import { Send, User, Bot, Sparkles, Loader2, RotateCcw } from 'lucide-react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const Assistant: React.FC = () => {
  const context = useApp();
  // استخدام البيانات الحالية من السياق
  const { userName, storeName } = context;

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `مرحباً بك يا ${userName} في مساعد "${storeName}" الذكي. كيف يمكنني مساعدتك في إدارة حساباتك اليوم؟` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (window.hasOwnProperty('Capacitor')) {
        await Haptics.impact({ style });
      }
    } catch (e) {}
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    triggerHaptic(ImpactStyle.Medium);
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    const result = await getFinancialInsight(userMsg, context);
    
    setMessages(prev => [...prev, { role: 'assistant', content: result || 'عذراً، لم أستطع معالجة طلبك.' }]);
    setIsLoading(false);
  };
  
  const clearChat = () => {
    triggerHaptic(ImpactStyle.Medium);
    setMessages([{ role: 'assistant', content: `مرحباً بك يا ${userName} في مساعد "${storeName}" الذكي. كيف يمكنني مساعدتك في إدارة حساباتك اليوم؟` }]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-slate-50 animate-in fade-in duration-300">
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">المساعد الذكي</h2>
            <p className="text-[10px] text-emerald-500 font-medium tracking-widest uppercase">AI Assistant v3.0</p>
          </div>
        </div>
        <button onClick={clearChat} className="p-2 text-slate-300 hover:text-emerald-600 bg-slate-50 rounded-xl transition-colors" title="بدء محادثة جديدة">
           <RotateCcw size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] p-4 rounded-[1.5rem] text-sm shadow-sm ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-none' 
                : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
            }`}>
              <div className="flex items-center gap-2 mb-1.5 opacity-60 text-[9px] font-black uppercase">
                {msg.role === 'user' ? <User size={10} /> : <Bot size={10} />}
                {/* جعل الاسم ديناميكي بدلاً من ثابت */}
                <span>{msg.role === 'user' ? 'أنت' : 'المساعد الذكي'}</span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center gap-3">
              <Loader2 size={16} className="animate-spin text-emerald-600" />
              <span className="text-xs text-slate-400 font-bold">جاري التفكير...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-100 sticky bottom-0">
        <div className="flex gap-2 bg-slate-100 p-1 rounded-[2rem] border border-slate-200/50">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل عن سيولتك أو أرباحك..."
            className="flex-1 p-4 bg-transparent rounded-2xl text-sm outline-none font-bold text-slate-700"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform disabled:opacity-30 disabled:grayscale"
          >
            <Send size={20} className="rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Assistant;