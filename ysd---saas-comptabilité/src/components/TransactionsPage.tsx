import React, { useState } from 'react';
import { UserProfile, Transaction, TransactionType, Currency } from '../types';
import { formatCurrencyValue, convertCurrency } from '../lib/storage';
import { Plus, Search, Filter, Trash2, Calendar, Tags, DollarSign, X, Check } from 'lucide-react';

interface TransactionsPageProps {
  user: UserProfile;
  transactions: Transaction[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'userId'>) => void;
  onDeleteTransaction: (id: string) => void;
}

const CATEGORIES_RECETTES = [
  'Vente de Services',
  'Vente de Produits',
  'Prestations',
  'Subventions',
  'Factures Clients',
  'Autre Recette'
];

const CATEGORIES_DEPENSES = [
  'Loyer',
  'Marketing',
  'Salaires',
  'Internet',
  'Électricité & Eau',
  'Frais Bancaires',
  'Fournitures de Bureau',
  'Achat de Marchandises',
  'Autre Dépense'
];

export default function TransactionsPage({ user, transactions, onAddTransaction, onDeleteTransaction }: TransactionsPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Search and Filters State
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'A' | 'RECETTE' | 'DEPENSE'>('A');
  const [filterCurrency, setFilterCurrency] = useState<'A' | Currency>('A');
  
  // New Transaction Form State
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('RECETTE');
  const [category, setCategory] = useState(CATEGORIES_RECETTES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState<Currency>(user.currency);

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(newType === 'RECETTE' ? CATEGORIES_RECETTES[0] : CATEGORIES_DEPENSES[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Veuillez entrer un montant valide supérieur à 0.');
      return;
    }
    if (!description.trim()) {
      alert('Veuillez entrer une description.');
      return;
    }

    onAddTransaction({
      amount: numAmount,
      type,
      category,
      date,
      description: description.trim(),
      currency
    });

    // Reset Form & Close
    setAmount('');
    setDescription('');
    setIsModalOpen(false);
  };

  // Filter Logic
  const filteredTxs = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(search.toLowerCase()) || 
                          tx.category.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'A' || tx.type === filterType;
    const matchesCurrency = filterCurrency === 'A' || tx.currency === filterCurrency;
    
    return matchesSearch && matchesType && matchesCurrency;
  });

  // Totals of current filtered list
  const getFilteredTotals = () => {
    let receipts = 0;
    let expenditures = 0;
    filteredTxs.forEach(t => {
      const valueConverted = convertCurrency(t.amount, t.currency, user.currency);
      if (t.type === 'RECETTE') {
        receipts += valueConverted;
      } else {
        expenditures += valueConverted;
      }
    });
    return { receipts, expenditures };
  };

  const { receipts, expenditures } = getFilteredTotals();

  return (
    <div className="space-y-6 text-white relative">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Écritures Comptables
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Historique complet des opérations et recettes
          </p>
        </div>

        <button
          onClick={() => {
            setCurrency(user.currency);
            setIsModalOpen(true);
          }}
          className="bg-[#22C55E] text-black text-sm font-bold px-5 py-3 rounded-xl hover:bg-[#1ebd55] transition-all flex items-center justify-center space-x-2 shadow-[0_4px_20px_rgba(34,197,94,0.3)] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black stroke-[3px]" />
          <span>Ajouter une Écriture</span>
        </button>
      </div>

      {/* Summary Stats Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-[#111111] p-4 rounded-xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Recettes Filtrées</span>
          <span className="text-lg font-black text-[#22C55E]">{formatCurrencyValue(receipts, user.currency)}</span>
        </div>
        <div className="bg-[#111111] p-4 rounded-xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Dépenses Filtrées</span>
          <span className="text-lg font-black text-red-400">{formatCurrencyValue(expenditures, user.currency)}</span>
        </div>
        <div className="bg-[#111111] p-4 rounded-xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Cash Flow Net</span>
          <span className={`text-lg font-black ${(receipts - expenditures) >= 0 ? 'text-[#22C55E]' : 'text-red-400'}`}>
            {formatCurrencyValue(receipts - expenditures, user.currency)}
          </span>
        </div>
      </div>

      {/* Controls: Search, Filters */}
      <div className="bg-[#111111] p-4 rounded-xl border border-[#1F1F1F] flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par description ou catégorie..."
            className="block w-full pl-9 pr-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E] cursor-pointer"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap w-full md:w-auto items-center gap-3">
          {/* Filter Type */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest hidden lg:inline">Type:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full sm:w-auto bg-[#0A0A0A] border border-[#1F1F1F] text-xs font-mono py-2.5 px-3 rounded-xl focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
            >
              <option value="A">Tous types</option>
              <option value="RECETTE">Recettes (+)</option>
              <option value="DEPENSE">Dépenses (-)</option>
            </select>
          </div>

          {/* Filter Currency */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest hidden lg:inline">Devise:</span>
            <select
              value={filterCurrency}
              onChange={(e) => setFilterCurrency(e.target.value as any)}
              className="w-full sm:w-auto bg-[#0A0A0A] border border-[#1F1F1F] text-xs font-mono py-2.5 px-3 rounded-xl focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
            >
              <option value="A">Toutes devises</option>
              <option value="XOF">FCFA (XOF)</option>
              <option value="MAD">MAD (DH)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#111111] rounded-2xl border border-[#1F1F1F] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#1F1F1F] text-left">
            <thead className="bg-[#0D0D0D]">
              <tr className="text-[10px] font-bold text-gray-400 font-mono tracking-widest uppercase">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Catégorie</th>
                <th className="px-6 py-4">Montant saisi</th>
                <th className="px-6 py-4">Équiv. {user.currency}</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F] text-xs">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-mono">
                    Aucune transaction trouvée pour ces filtres.
                  </td>
                </tr>
              ) : (
                [...filteredTxs]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((tx) => {
                    const isRecette = tx.type === 'RECETTE';
                    const equivalent = convertCurrency(tx.amount, tx.currency, user.currency);
                    return (
                      <tr key={tx.id} className="hover:bg-[#151515] transition-colors">
                        {/* Date */}
                        <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-300">
                          {tx.date}
                        </td>
                        {/* Description */}
                        <td className="px-6 py-4 min-w-[200px]">
                          <div className="font-bold text-white mb-0.5">{tx.description}</div>
                          {tx.clientId && (
                            <span className="text-[9px] text-[#22C55E] font-mono bg-[#22C55E]/10 px-1.5 py-0.5 rounded">
                              Réf Client
                            </span>
                          )}
                        </td>
                        {/* Category */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-mono font-medium ${isRecette ? 'bg-emerald-500/10 text-[#22C55E]' : 'bg-red-500/10 text-red-400'}`}>
                            {tx.category}
                          </span>
                        </td>
                        {/* Original amount */}
                        <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-300">
                          {formatCurrencyValue(tx.amount, tx.currency)}
                        </td>
                        {/* Equivalent display */}
                        <td className="px-6 py-4 whitespace-nowrap font-mono">
                          <span className={`font-bold ${isRecette ? 'text-[#22C55E]' : 'text-red-400'}`}>
                            {isRecette ? '+' : '-'} {formatCurrencyValue(equivalent, user.currency)}
                          </span>
                        </td>
                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => {
                              if (confirm('Voulez-vous supprimer cette écriture ?')) {
                                onDeleteTransaction(tx.id);
                              }
                            }}
                            className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Supprimer la transaction"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Backdrop & Body */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col justify-between">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Ajouter une opération</h3>
                <p className="text-[10px] text-gray-500 font-mono">Enregistrer un mouvement de trésorerie</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F1F1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type Switch Indicator */}
              <div className="grid grid-cols-2 gap-2 bg-[#0A0A0A] p-1 rounded-xl border border-[#1F1F1F]">
                <button
                  type="button"
                  onClick={() => handleTypeChange('RECETTE')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${type === 'RECETTE' ? 'bg-[#22C55E] text-black' : 'text-gray-400 hover:text-white'}`}
                >
                  Recette (+)
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('DEPENSE')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${type === 'DEPENSE' ? 'bg-red-500/80 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Dépense (-)
                </button>
              </div>

              {/* Amount and Currency Selector Side-by-Side */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Montant</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <input
                      type="number"
                      step="any"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Ex: 50000"
                      className="block w-full pl-9 pr-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Devise</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer text-center font-mono font-bold"
                  >
                    <option value="XOF">XOF</option>
                    <option value="MAD">MAD</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              {/* Description inputs */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Libellé / Description</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Vente serveur NAS, Achat fournitures..."
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Catégorie</label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                  >
                    {(type === 'RECETTE' ? CATEGORIES_RECETTES : CATEGORIES_DEPENSES).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Date de l'écriture</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] font-mono cursor-pointer"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#1F1F1F]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-transparent text-gray-400 hover:text-white hover:bg-[#1F1F1F] rounded-xl text-xs cursor-pointer font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#22C55E] text-black font-extrabold rounded-xl text-xs hover:bg-[#1ebd55] transition-colors cursor-pointer"
                >
                  Ajouter l'écriture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
