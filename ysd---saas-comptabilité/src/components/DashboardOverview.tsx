import React from 'react';
import { UserProfile, Transaction, Currency } from '../types';
import { AppDb, formatCurrencyValue, convertCurrency } from '../lib/storage';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Clock, 
  ArrowRight, 
  FileSpreadsheet, 
  Users, 
  Package 
} from 'lucide-react';

interface DashboardOverviewProps {
  user: UserProfile;
  transactions: Transaction[];
  onNavigate: (module: string) => void;
}

export default function DashboardOverview({ user, transactions, onNavigate }: DashboardOverviewProps) {
  // Current month's code e.g. "2026-06"
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Filter transactions for calculations
  const getTotals = () => {
    let soldeTotal = 0;
    let revenueMonth = 0;
    let expenseMonth = 0;

    transactions.forEach(tx => {
      // Convert transaction amount from its native currency to the user's preferred currency
      const convertedAmount = convertCurrency(tx.amount, tx.currency, user.currency);
      
      if (tx.type === 'RECETTE') {
        soldeTotal += convertedAmount;
        if (tx.date.startsWith(currentMonthStr)) {
          revenueMonth += convertedAmount;
        }
      } else {
        soldeTotal -= convertedAmount;
        if (tx.date.startsWith(currentMonthStr)) {
          expenseMonth += convertedAmount;
        }
      }
    });

    return { soldeTotal, revenueMonth, expenseMonth };
  };

  const { soldeTotal, revenueMonth, expenseMonth } = getTotals();

  // Prepare chart data: aggregate last 6 months
  const getChartData = () => {
    // Generate dates for the last 5 months + current month
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push(mStr);
    }

    const labels: Record<string, string> = {
      '01': 'Jan', '02': 'Fév', '03': 'Mar', '04': 'Avr', '05': 'Mai', '06': 'Juin',
      '07': 'Juil', '08': 'Août', '09': 'Sept', '10': 'Oct', '11': 'Nov', '12': 'Déc'
    };

    return months.map(mStr => {
      const [year, month] = mStr.split('-');
      const label = `${labels[month]} ${year.slice(2)}`;
      
      let revenues = 0;
      let expenses = 0;

      transactions.forEach(tx => {
        if (tx.date.startsWith(mStr)) {
          const converted = convertCurrency(tx.amount, tx.currency, user.currency);
          if (tx.type === 'RECETTE') {
            revenues += converted;
          } else {
            expenses += converted;
          }
        }
      });

      return {
        name: label,
        'Recettes': Math.round(revenues),
        'Dépenses': Math.round(expenses),
      };
    });
  };

  const chartData = getChartData();

  // Get 5 most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8 text-white">
      {/* Upper Title area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Tableau de Bord
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Analyse et suivi financier en {user.currency}
          </p>
        </div>
        
        <div className="text-xs text-gray-400 font-mono bg-[#111111] px-4 py-2.5 rounded-xl border border-[#1F1F1F] self-start sm:self-auto">
          Dernière synchronisation : <span className="text-[#22C55E]">temps réel d'écriture local</span>
        </div>
      </div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1 - Solde Total */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] relative overflow-hidden group hover:border-[#22C55E]/30 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#22C55E]/5 rounded-full blur-xl translate-x-3 -translate-y-3 pointer-events-none" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Trésorerie Actuelle</span>
            <div className="p-2.5 rounded-xl bg-[#22C55E]/10 text-[#22C55E]">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white leading-none tracking-tight">
            {formatCurrencyValue(soldeTotal, user.currency)}
          </h2>
          <p className="mt-3.5 text-[11px] text-gray-500 font-mono flex items-center space-x-1">
            <span>Solde cumulé net sur toutes périodes</span>
          </p>
        </div>

        {/* Metric 2 - Revenus du mois */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] relative overflow-hidden group hover:border-emerald-500/20 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl translate-x-3 -translate-y-3 pointer-events-none" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recettes du Mois</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-[#22C55E]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white leading-none tracking-tight">
            {formatCurrencyValue(revenueMonth, user.currency)}
          </h2>
          <p className="mt-3.5 text-[11px] text-gray-500 font-mono">
            Cumul encaissé sur ce mois calendaire
          </p>
        </div>

        {/* Metric 3 - Dépenses du mois */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] relative overflow-hidden group hover:border-red-500/25 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl translate-x-3 -translate-y-3 pointer-events-none" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Dépenses du Mois</span>
            <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white leading-none tracking-tight text-red-400">
            {formatCurrencyValue(expenseMonth, user.currency)}
          </h2>
          <p className="mt-3.5 text-[11px] text-gray-500 font-mono">
            Total des investissements émis ce mois
          </p>
        </div>
      </div>

      {/* Main Analysis Chart Block */}
      <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Analyse Mensuelle</h3>
            <p className="text-[11px] text-gray-500 font-mono">Recettes vs Dépenses sur les 6 derniers mois</p>
          </div>
          
          <div className="flex items-center space-x-4 text-xs font-mono text-gray-400">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
              <span>Recettes</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span>Dépenses</span>
            </div>
          </div>
        </div>

        {/* Recharts responsive element */}
        <div className="h-72 w-full text-xs font-mono">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRecette" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0.00}/>
                </linearGradient>
                <linearGradient id="colorDepense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F87171" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#F87171" stopOpacity={0.00}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} />
              <XAxis dataKey="name" stroke="#525252" tickLine={false} axisLine={false} />
              <YAxis stroke="#525252" tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111111', borderColor: '#1F1F1F', borderRadius: '12px', color: 'white' }}
                labelClassName="font-bold text-gray-300 mb-1"
                formatter={(val) => [`${val.toLocaleString()} ${user.currency}`]}
              />
              <Area type="monotone" dataKey="Recettes" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorRecette)" />
              <Area type="monotone" dataKey="Dépenses" stroke="#F87171" strokeWidth={2} fillOpacity={1} fill="url(#colorDepense)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions and Quick Modules Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Column 1 & 2 - Table of recent transactions */}
        <div className="lg:col-span-2 bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-white">Dernières écritures</h3>
                <p className="text-[11px] text-gray-500 font-mono">Dernières opérations comptabilisées</p>
              </div>
              <button 
                onClick={() => onNavigate('transactions')}
                className="inline-flex items-center space-x-1 text-xs text-[#22C55E] hover:underline font-bold cursor-pointer font-mono"
              >
                <span>Tout voir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-500 font-mono">
                Aucune transaction pour le moment.
              </div>
            ) : (
              <div className="space-y-4">
                {recentTransactions.map((tx) => {
                  const isRecette = tx.type === 'RECETTE';
                  // Convert transaction value into preferred user displays
                  const converted = convertCurrency(tx.amount, tx.currency, user.currency);
                  return (
                    <div 
                      key={tx.id} 
                      className="flex items-center justify-between p-3.5 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] hover:border-[#1F1F1F]/70 transition-colors"
                    >
                      <div className="flex items-center space-x-3.5 min-w-0">
                        <div className={`p-2 rounded-lg ${isRecette ? 'bg-emerald-500/10 text-[#22C55E]' : 'bg-red-500/15 text-red-400'} flex-shrink-0`}>
                          {isRecette ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{tx.description}</p>
                          <div className="flex items-center space-x-2 text-[10px] text-gray-500 font-mono mt-0.5">
                            <span>{tx.date}</span>
                            <span>•</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#111111] border border-[#1F1F1F]">{tx.category}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0 ml-3 font-mono">
                        <p className={`text-xs font-extrabold ${isRecette ? 'text-[#22C55E]' : 'text-red-400'}`}>
                          {isRecette ? '+' : '-'} {formatCurrencyValue(converted, user.currency)}
                        </p>
                        {tx.currency !== user.currency && (
                          <p className="text-[9px] text-gray-500 mt-0.5 font-light">
                            Orig: {formatCurrencyValue(tx.amount, tx.currency)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Column 3 - Fast Access module buttons */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Accès Rapide</h3>
            <p className="text-[11px] text-gray-500 font-mono mb-6">Modules et raccourcis d'affaires</p>

            <div className="grid grid-cols-1 gap-4">
              {/* Clients shortcut */}
              <button 
                onClick={() => onNavigate('clients')}
                className="flex items-center space-x-4 p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] hover:border-[#22C55E]/20 text-left transition-all cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] group-hover:bg-[#22C55E] group-hover:text-black transition-colors flex-shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Clients & Créances</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Suivi de soldes et recouvrements</p>
                </div>
              </button>

              {/* Invoices shortcut */}
              <button 
                onClick={() => onNavigate('factures')}
                className="flex items-center space-x-4 p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] hover:border-[#22C55E]/20 text-left transition-all cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] group-hover:bg-[#22C55E] group-hover:text-black transition-colors flex-shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Factures & Devis</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Émission de documents de vente</p>
                </div>
              </button>

              {/* Stocks shortcut */}
              <button 
                onClick={() => onNavigate('stocks')}
                className="flex items-center space-x-4 p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] hover:border-[#22C55E]/20 text-left transition-all cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] group-hover:bg-[#22C55E] group-hover:text-black transition-colors flex-shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Gestion de Stock</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Alerte de rupture et inventaire</p>
                </div>
              </button>
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-[#1F1F1F] text-center">
            <span className="text-[9px] text-gray-600 font-mono italic">
              YSD — Systèmes d'Information Comptables Intégrés
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
