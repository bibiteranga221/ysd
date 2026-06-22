import React, { useState } from 'react';
import { UserProfile, Transaction, Client } from '../types';
import { formatCurrencyValue, convertCurrency } from '../lib/storage';
import { jsPDF } from 'jspdf';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Calendar, Download, TrendingUp, TrendingDown, Users, DollarSign, Activity, FileText } from 'lucide-react';

interface RapportsPageProps {
  user: UserProfile;
  transactions: Transaction[];
  clients: Client[];
}

type PeriodType = '7j' | '30j' | '90j' | '1an';

const RED_SHADES = ['#EF4444', '#F87171', '#FCA5A5', '#FEE2E2', '#EF4444', '#B91C1C'];
const GREEN_SHADES = ['#22C55E', '#4ADE80', '#86EFAC', '#51b87a', '#1cbd55'];

export default function RapportsPage({ user, transactions, clients }: RapportsPageProps) {
  const [period, setPeriod] = useState<PeriodType>('30j');

  // Filter transactions based on selected period
  const getFilteredTransactions = () => {
    const now = new Date();
    // Compute date boundary
    const boundaryDate = new Date();
    
    if (period === '7j') {
      boundaryDate.setDate(now.getDate() - 7);
    } else if (period === '30j') {
      boundaryDate.setDate(now.getDate() - 30);
    } else if (period === '90j') {
      boundaryDate.setDate(now.getDate() - 90);
    } else if (period === '1an') {
      boundaryDate.setFullYear(now.getFullYear() - 1);
    }

    const boundaryTime = boundaryDate.getTime();

    return transactions.filter(t => {
      const txTime = new Date(t.date).getTime();
      return txTime >= boundaryTime;
    });
  };

  const periodTxs = getFilteredTransactions();

  // Compute stats
  const totalReceipts = periodTxs
    .filter(t => t.type === 'RECETTE')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  const totalExpenditures = periodTxs
    .filter(t => t.type === 'DEPENSE')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  const netResult = totalReceipts - totalExpenditures;
  const profitMargin = totalReceipts > 0 ? (netResult / totalReceipts) * 100 : 0;

  // Monthly breakdown trend (Last 6 Months always for readability of scale)
  const getMonthlyTrend = () => {
    const monthlyMap: Record<string, { name: string; Recettes: number; Dépenses: number }> = {};
    
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthsName = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
      monthlyMap[key] = {
        name: `${monthsName[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        Recettes: 0,
        Dépenses: 0
      };
    }

    transactions.forEach(t => {
      const txMonthKey = t.date.slice(0, 7); // e.g., "2026-06"
      if (monthlyMap[txMonthKey]) {
        const converted = convertCurrency(t.amount, t.currency, user.currency);
        if (t.type === 'RECETTE') {
          monthlyMap[txMonthKey].Recettes += converted;
        } else {
          monthlyMap[txMonthKey].Dépenses += converted;
        }
      }
    });

    return Object.values(monthlyMap);
  };

  const monthlyTrendData = getMonthlyTrend();

  // Expenses Category split aggregation
  const getExpensesCategorySplit = () => {
    const categoryMap: Record<string, number> = {};
    periodTxs
      .filter(t => t.type === 'DEPENSE')
      .forEach(t => {
        const val = convertCurrency(t.amount, t.currency, user.currency);
        categoryMap[t.category] = (categoryMap[t.category] || 0) + val;
      });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const expensesData = getExpensesCategorySplit();

  // Top corporate paying clients list
  const getTopClients = () => {
    const clientPayments: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'RECETTE' && t.clientId)
      .forEach(t => {
        const val = convertCurrency(t.amount, t.currency, user.currency);
        const clientId = t.clientId!;
        clientPayments[clientId] = (clientPayments[clientId] || 0) + val;
      });

    return Object.entries(clientPayments)
      .map(([id, totalInvested]) => {
        const c = clients.find(cl => cl.id === id);
        return {
          name: c ? c.name : 'Client Supprimé',
          Total: Math.round(totalInvested)
        };
      })
      .sort((a, b) => b.Total - a.Total)
      .slice(0, 5); // top 5
  };

  const topClientsData = getTopClients();

  // Export Report to PDF function via jsPDF
  const handleExportReportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      const emeraldColor = [34, 197, 94];

      // Clean Header
      doc.setFillColor(15, 15, 15);
      doc.rect(0, 0, 210, 35, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.text("YSD FINANCIAL SOLUTIONS", 15, 15);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(170, 170, 170);
      doc.text(`Rapport d'activité trimestriel • Période filtre : ${period.toUpperCase()}`, 15, 21);
      doc.text(`Entreprise : ${user.businessName} • E-mail : ${user.email}`, 15, 26);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(emeraldColor[0], emeraldColor[1], emeraldColor[2]);
      doc.text("STATUS : CERTIFIÉ CONFORME", 195, 15, { align: 'right' });

      // KPI Boxes
      let y = 45;
      doc.setDrawColor(230, 230, 230);
      doc.setFillColor(248, 250, 252);
      doc.rect(15, y, 55, 22, 'FD');
      doc.rect(77, y, 55, 22, 'FD');
      doc.rect(140, y, 55, 22, 'FD');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text("TOTAL ENCAISSÉ", 18, y + 6);
      doc.text("TOTAL DÉPENSÉ", 80, y + 6);
      doc.text("RÉSULTAT NET", 143, y + 6);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text(formatCurrencyValue(totalReceipts, user.currency), 18, y + 15);
      doc.text(formatCurrencyValue(totalExpenditures, user.currency), 80, y + 15);
      doc.text(formatCurrencyValue(netResult, user.currency), 143, y + 15);

      // Section 1: Detailed categories list expenditure
      y += 35;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text("RÉPARTITION DES DÉPENSES PAR CATÉGORIE", 15, y);
      
      doc.setDrawColor(34, 197, 94);
      doc.line(15, y + 2, 195, y + 2);

      y += 8;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(50, 50, 50);
      doc.text("Désignation Catégorie", 18, y);
      doc.text("Mouvement cumulé", 192, y, { align: 'right' });
      
      doc.setDrawColor(240, 240, 240);
      doc.line(15, y + 1.5, 195, y + 1.5);
      y += 6;

      if (expensesData.length === 0) {
        doc.setFont('Helvetica', 'normal');
        doc.text("Aucun investissement de dépense enregistré sur cette période.", 18, y);
        y += 8;
      } else {
        doc.setFont('Helvetica', 'normal');
        expensesData.forEach((item, idx) => {
          doc.text(item.name, 18, y);
          doc.text(formatCurrencyValue(item.value, user.currency), 192, y, { align: 'right' });
          doc.line(15, y + 1.5, 195, y + 1.5);
          y += 6;
        });
      }

      // Section 2: Top Paying corporate accounts
      y += 12;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text("TOP 5 CLIENTS PAR CHIFFRE D'AFFAIRES", 15, y);
      
      doc.setDrawColor(34, 197, 94);
      doc.line(15, y + 2, 195, y + 2);

      y += 8;
      doc.setFont('Helvetica', 'bold');
      doc.text("Partenaire Client d'affaires", 18, y);
      doc.text("Volume de règlement cumulé", 192, y, { align: 'right' });
      doc.line(15, y + 1.5, 195, y + 1.5);
      y += 6;

      if (topClientsData.length === 0) {
        doc.setFont('Helvetica', 'normal');
        doc.text("Aucun encaissement client de référence enregistré.", 18, y);
        y += 8;
      } else {
        doc.setFont('Helvetica', 'normal');
        topClientsData.forEach((item, idx) => {
          doc.text(`${idx + 1}. ${item.name}`, 18, y);
          doc.text(formatCurrencyValue(item.Total, user.currency), 192, y, { align: 'right' });
          doc.line(15, y + 1.5, 195, y + 1.5);
          y += 6;
        });
      }

      // Legal terms footer
      y = 275;
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text("Évalutations comptables conformes aux normes OHADA vigoureuses.", 15, y);
      doc.text(`Document généré le : ${new Date().toISOString().split('T')[0]} • YSD SaaS Inc`, 195, y, { align: 'right' });

      doc.save(`Rapport_Compta_${period}_YSD.pdf`);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la compilation du rapport d'affaires.");
    }
  };

  return (
    <div className="space-y-6 text-white relative">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Rapports & Audit Financier
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Analysez en détail vos revenus, vos flux de dépenses et vos top clients partenaires
          </p>
        </div>

        <button
          onClick={handleExportReportPDF}
          className="bg-[#22C55E] text-black text-sm font-bold px-5 py-3 rounded-xl hover:bg-[#1ebd55] transition-all flex items-center justify-center space-x-2 shadow-[0_4px_20px_rgba(34,197,94,0.3)] self-start sm:self-auto cursor-pointer"
        >
          <Download className="w-4 h-4 text-black stroke-[3px]" />
          <span>Exporter le rapport</span>
        </button>
      </div>

      {/* Tabs / Filters for Period */}
      <div className="bg-[#111111] p-2 rounded-xl border border-[#1F1F1F] flex flex-wrap gap-1.5 self-start max-w-sm">
        {(['7j', '30j', '90j', '1an'] as PeriodType[]).map(pKey => {
          const labels = { '7j': '7 Derniers Jours', '30j': '30 Jours', '90j': '90 Jours', '1an': '1 An' };
          const active = period === pKey;
          return (
            <button
              key={pKey}
              onClick={() => setPeriod(pKey)}
              className={`flex-1 py-2 px-3.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center whitespace-nowrap ${active ? 'bg-[#22C55E] text-black shadow-sm' : 'text-gray-400 hover:text-white hover:bg-[#1F1F1F]/40'}`}
            >
              {labels[pKey]}
            </button>
          );
        })}
      </div>

      {/* Metrics Performance overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-[#111111] p-5 rounded-xl border border-[#1F1F1F] text-left">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Total Entrées</span>
          <span className="text-base font-black text-[#22C55E] font-mono">{formatCurrencyValue(totalReceipts, user.currency)}</span>
        </div>
        {/* Metric 2 */}
        <div className="bg-[#111111] p-5 rounded-xl border border-[#1F1F1F] text-left">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Total Sorties</span>
          <span className="text-base font-black text-red-400 font-mono">{formatCurrencyValue(totalExpenditures, user.currency)}</span>
        </div>
        {/* Metric 3 */}
        <div className="bg-[#111111] p-5 rounded-xl border border-[#1F1F1F] text-left">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Bénéfice Net</span>
          <span className={`text-base font-black font-mono ${netResult >= 0 ? 'text-[#22C55E]' : 'text-red-400'}`}>
            {formatCurrencyValue(netResult, user.currency)}
          </span>
        </div>
        {/* Metric 4 */}
        <div className="bg-[#111111] p-5 rounded-xl border border-[#1F1F1F] text-left">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Marge Bénéficiaire</span>
          <span className={`text-base font-black font-mono ${profitMargin >= 0 ? 'text-[#22C55E]' : 'text-red-400'}`}>
            {profitMargin.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Revenue breakdown by month */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F]">
          <h3 className="text-sm font-bold text-white mb-1">Tendance de Trésorerie Mensuelle</h3>
          <p className="text-[10px] text-gray-500 font-mono mb-6">Écart global des 6 derniers mois d'activité</p>

          <div className="h-64 w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} />
                <XAxis dataKey="name" stroke="#525252" tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111111', borderColor: '#1F1F1F', borderRadius: '12px', color: 'white' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar dataKey="Recettes" fill="#22C55E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Dépenses" fill="#F87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses by Category lists */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Dépenses par Catégorie</h3>
            <p className="text-[10px] text-gray-500 font-mono mb-6">Répartition budgétaire totale émise sur la période</p>

            {expensesData.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-500 font-mono">
                Aucune dépense comptabilisée sur ce filtre temporel.
              </div>
            ) : (
              <div className="space-y-4">
                {expensesData.map((item, index) => {
                  const percent = totalExpenditures > 0 ? (item.value / totalExpenditures) * 100 : 0;
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-gray-300">{item.name}</span>
                        <div className="space-x-2 font-mono text-gray-400">
                          <span>{formatCurrencyValue(item.value, user.currency)}</span>
                          <span className="text-xs text-gray-500 font-bold">({percent.toFixed(0)}%)</span>
                        </div>
                      </div>

                      {/* Custom themed luxury progress bar (Emerald shades) */}
                      <div className="w-full h-2 bg-[#0A0A0A] rounded-full overflow-hidden border border-[#222]">
                        <div 
                          className="h-full bg-[#22C55E]" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Clients ledger list */}
      <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F]">
        <h3 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest mb-6">Top 5 Clients Partenaires</h3>
        
        {topClientsData.length === 0 ? (
          <p className="text-xs text-center text-gray-500 py-6 font-mono">Aucun revenu d'encaissement raccordé pour le moment.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {topClientsData.map((client, idx) => (
              <div key={idx} className="p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] flex flex-col justify-between relative overflow-hidden text-center">
                <div className="absolute top-1 left-2 text-[32px] font-black text-gray-800/25 select-none font-mono">
                  {idx + 1}
                </div>
                <Users className="w-7 h-7 mx-auto text-[#22C55E] mb-3 relative z-10" />
                <div>
                  <h4 className="text-xs font-bold text-white truncate px-1">{client.name}</h4>
                  <p className="text-xs font-extrabold text-[#22C55E] mt-2 font-mono">{formatCurrencyValue(client.Total, user.currency)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
