
import React, { useState } from 'react';
import { X, Delete, Copy, Check } from 'lucide-react';

interface CalculatorOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const CalculatorOverlay: React.FC<CalculatorOverlayProps> = ({ isOpen, onClose }) => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      const fullEquation = equation + display;
      // Using direct eval for simplicity in this context, 
      // though in production with user input it's usually avoided.
      // Here input is controlled by buttons only.
      const result = eval(fullEquation.replace('×', '*').replace('÷', '/'));
      setDisplay(String(Number(result.toFixed(2))));
      setEquation('');
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const del = () => {
    setDisplay(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(display);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buttons = [
    { label: 'C', action: clear, color: 'text-red-500' },
    { label: '÷', action: () => handleOperator('÷'), color: 'text-emerald-500' },
    { label: '×', action: () => handleOperator('×'), color: 'text-emerald-500' },
    { label: <Delete size={18} />, action: del, color: 'text-slate-400' },
    { label: '7', action: () => handleNumber('7') },
    { label: '8', action: () => handleNumber('8') },
    { label: '9', action: () => handleNumber('9') },
    { label: '-', action: () => handleOperator('-'), color: 'text-emerald-500' },
    { label: '4', action: () => handleNumber('4') },
    { label: '5', action: () => handleNumber('5') },
    { label: '6', action: () => handleNumber('6') },
    { label: '+', action: () => handleOperator('+'), color: 'text-emerald-500' },
    { label: '1', action: () => handleNumber('1') },
    { label: '2', action: () => handleNumber('2') },
    { label: '3', action: () => handleNumber('3') },
    { label: '=', action: calculate, color: 'bg-emerald-600 text-white rounded-2xl row-span-2' },
    { label: '0', action: () => handleNumber('0'), color: 'col-span-2' },
    { label: '.', action: () => handleNumber('.') },
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[3rem] w-full max-w-xs shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300">
        <div className="p-6 bg-slate-900 text-white relative">
          <button onClick={onClose} className="absolute left-4 top-4 text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
          <div className="text-left mt-4 space-y-1">
            <p className="text-emerald-400 text-xs font-bold h-4">{equation}</p>
            <div className="flex justify-between items-end">
              <h2 className="text-4xl font-black truncate">{display}</h2>
              <button 
                onClick={copyToClipboard}
                className={`p-2 rounded-xl transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400'}`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 grid grid-cols-4 gap-2 bg-slate-50">
          {buttons.map((btn, i) => (
            <button
              key={i}
              onClick={btn.action}
              className={`h-14 flex items-center justify-center font-black text-lg transition-all active:scale-90 ${
                btn.color || 'text-slate-700 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50'
              } ${btn.label === '=' ? 'h-auto' : ''} ${btn.label === '0' ? 'col-span-2' : ''}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <div className="p-4 bg-white text-center">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Smart Cash Calculator</p>
        </div>
      </div>
    </div>
  );
};

export default CalculatorOverlay;
