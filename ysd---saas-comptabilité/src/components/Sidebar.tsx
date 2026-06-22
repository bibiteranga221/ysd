import React, { useState } from 'react';
import { UserProfile, Currency } from '../types';
import { AppDb } from '../lib/storage';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Users, 
  Package, 
  FileSpreadsheet, 
  BarChart2, 
  LogOut, 
  Menu, 
  X,
  Coins,
  Globe
} from 'lucide-react';

interface SidebarProps {
  user: UserProfile;
  activeModule: string;
  onChangeModule: (module: string) => void;
  onLogout: () => void;
  onChangeCurrency: (currency: Currency) => void;
}

export default function Sidebar({ user, activeModule, onChangeModule, onLogout, onChangeCurrency }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ArrowRightLeft },
    { id: 'clients', label: 'Clients d\'affaires', icon: Users },
    { id: 'stocks', label: 'Gestion des Stocks', icon: Package },
    { id: 'factures', label: 'Factures & Devis', icon: FileSpreadsheet },
    { id: 'rapports', label: 'Rapports Financiers', icon: BarChart2 },
  ];

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value as Currency;
    AppDb.updatePreferredCurrency(user.id, selected);
    onChangeCurrency(selected);
  };

  return (
    <>
      {/* Mobile Top Header (Nav) */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-[#111111] border-b border-[#1F1F1F] text-white">
        <div className="flex items-center space-x-2">
          <div className="relative w-8 h-8 rounded-full bg-gradient-to-b from-[#E2B352] to-[#A37B24] p-[1.5px]">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
              <span className="text-[10px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#F6D365] to-[#D4AF37]">
                SYD
              </span>
            </div>
          </div>
          <span className="text-base font-black tracking-tight">{user.businessName}</span>
        </div>
        
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2.5 text-gray-400 hover:text-white hover:bg-[#1F1F1F] rounded-lg transition-colors focus:outline-none cursor-pointer"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#111111] border-r border-[#1F1F1F] text-white flex flex-col justify-between transition-all duration-300 transform
        md:translate-x-0 md:static md:h-screen md:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Upper Side */}
        <div className="flex flex-col">
          {/* Brand/Business Header */}
          <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#E2B352] to-[#A37B24] p-[1.5px] shadow-md">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <span className="text-xs font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#F6D365] to-[#D4AF37]">
                    SYD
                  </span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-tight line-clamp-1">{user.businessName}</span>
                <span className="text-[10px] text-gray-500 font-mono mt-0.5 max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap">{user.email}</span>
              </div>
            </div>
            
            {/* Close Mobile menu */}
            <button 
              onClick={() => setIsOpen(false)}
              className="md:hidden p-1.5 text-gray-500 hover:text-white rounded-lg hover:bg-[#1F1F1F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Currency Selector */}
          <div className="p-4 mx-4 my-3 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] flex flex-col space-y-2">
            <div className="flex items-center space-x-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">
              <Globe className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Devise Préférée</span>
            </div>
            <div className="relative">
              <select
                value={user.currency}
                onChange={handleCurrencyChange}
                className="w-full bg-[#111111] border border-[#1F1F1F] text-xs text-medium py-2 px-3 rounded-lg text-white font-mono focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
              >
                <option value="XOF">FCFA (XOF)</option>
                <option value="MAD">MAD (DH)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-3 space-y-1.5 flex-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onChangeModule(item.id);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer
                    ${isActive 
                      ? 'bg-[#22C55E] text-black shadow-[0_4px_15px_rgba(34,197,94,0.25)]' 
                      : 'text-gray-400 hover:text-white hover:bg-[#1F1F1F]'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-gray-500 group-hover:text-white'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Lower Side / User Actions */}
        <div className="p-6 border-t border-[#1F1F1F] space-y-4">
          <div className="flex items-center justify-between text-[11px] font-mono text-gray-500 bg-[#0A0A0A] px-3 py-2 rounded-lg border border-[#1F1F1F]">
            <span>Mode d'accès :</span>
            <span className="text-yellow-500 font-bold uppercase tracking-wider">PREMIUM</span>
          </div>

          <button
            onClick={() => {
              onLogout();
              setIsOpen(false);
            }}
            className="w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 text-red-400/70" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>
    </>
  );
}
