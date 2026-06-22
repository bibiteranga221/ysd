import React, { useState } from 'react';
import { UserProfile, Product } from '../types';
import { formatCurrencyValue } from '../lib/storage';
import { Plus, Package, Search, AlertTriangle, Edit2, Trash2, X } from 'lucide-react';

interface StocksPageProps {
  user: UserProfile;
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id' | 'userId'>) => void;
  onUpdateProduct: (id: string, product: Partial<Omit<Product, 'id' | 'userId'>>) => void;
  onDeleteProduct: (id: string) => void;
}

export default function StocksPage({ user, products, onAddProduct, onUpdateProduct, onDeleteProduct }: StocksPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterAlertOnly, setFilterAlertOnly] = useState(false);

  // Form State
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [minThreshold, setMinThreshold] = useState('');

  const handleOpenAdd = () => {
    setIsEditing(false);
    setId('');
    setName('');
    setQuantity('');
    setUnitPrice('');
    setMinThreshold('5');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setIsEditing(true);
    setId(p.id);
    setName(p.name);
    setQuantity(p.quantity.toString());
    setUnitPrice(p.unitPrice.toString());
    setMinThreshold(p.minThreshold.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || quantity === '' || unitPrice === '' || minThreshold === '') {
      alert('Veuillez remplir tous les champs !');
      return;
    }

    const qty = parseInt(quantity);
    const price = parseFloat(unitPrice);
    const alertLimit = parseInt(minThreshold);

    if (isNaN(qty) || qty < 0) {
      alert('Veuillez entrer une quantité valide (supérieure ou égale à 0).');
      return;
    }
    if (isNaN(price) || price < 0) {
      alert('Veuillez entrer un prix unitaire valide.');
      return;
    }
    if (isNaN(alertLimit) || alertLimit < 0) {
      alert("Veuillez entrer un seuil d'alerte valide.");
      return;
    }

    if (isEditing) {
      onUpdateProduct(id, { name: name.trim(), quantity: qty, unitPrice: price, minThreshold: alertLimit });
    } else {
      onAddProduct({ name: name.trim(), quantity: qty, unitPrice: price, minThreshold: alertLimit });
    }

    setIsModalOpen(false);
  };

  // Filter Logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const isAlert = p.quantity < p.minThreshold;
    const matchesAlert = !filterAlertOnly || isAlert;
    return matchesSearch && matchesAlert;
  });

  // Calculate high level stock metrics
  const totalSku = products.length;
  const alertSku = products.filter(p => p.quantity < p.minThreshold).length;
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);

  return (
    <div className="space-y-6 text-white relative">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Gestion des Stocks & Catalogues
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Suivi des quantités de produits d'inventaire et des limites de réapprovisionnement
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#22C55E] text-black text-sm font-bold px-5 py-3 rounded-xl hover:bg-[#1ebd55] transition-all flex items-center justify-center space-x-2 shadow-[0_4px_20px_rgba(34,197,94,0.3)] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black stroke-[3px]" />
          <span>Ajouter un produit</span>
        </button>
      </div>

      {/* Stock Metrics summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111111] p-5 rounded-2xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Références (SKU) Total</span>
          <span className="text-lg font-black text-white">{totalSku} produits</span>
        </div>
        <div className="bg-[#111111] p-5 rounded-2xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Ruptures / Sous Seuil</span>
          <span className={`text-lg font-black ${alertSku > 0 ? 'text-red-400' : 'text-[#22C55E]'}`}>{alertSku} produits</span>
        </div>
        <div className="bg-[#111111] p-5 rounded-2xl border border-[#1F1F1F]">
          <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">Valorisation estimée</span>
          <span className="text-lg font-black text-[#22C55E]">{formatCurrencyValue(totalValue, user.currency)}</span>
        </div>
      </div>

      {/* Control Block */}
      <div className="bg-[#111111] p-4 rounded-xl border border-[#1F1F1F] flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par référence produit..."
            className="block w-full pl-9 pr-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
          />
        </div>

        {/* Toggle Alert only filter button */}
        <button
          onClick={() => setFilterAlertOnly(!filterAlertOnly)}
          className={`
            w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-center space-x-2 cursor-pointer
            ${filterAlertOnly 
              ? 'bg-red-500/10 border-red-500/20 text-red-400' 
              : 'bg-[#0A0A0A] border-[#1F1F1F] text-gray-400 hover:text-white'
            }
          `}
        >
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>Alertes Seuil Uniquement</span>
        </button>
      </div>

      {/* Stock listings table */}
      <div className="bg-[#111111] rounded-2xl border border-[#1F1F1F] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#1F1F1F] text-left">
            <thead className="bg-[#0D0D0D]">
              <tr className="text-[10px] font-bold text-gray-400 font-mono tracking-widest uppercase">
                <th className="px-6 py-4">Nom de la référence</th>
                <th className="px-6 py-4 text-center">Quantité</th>
                <th className="px-6 py-4">Prix Unitaire</th>
                <th className="px-6 py-4">Valeur totale stock</th>
                <th className="px-6 py-4">Seuil d'alerte</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F] text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-mono">
                    Aucun produit ne correspond aux filtres de recherche.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const underLimit = prod.quantity < prod.minThreshold;
                  return (
                    <tr key={prod.id} className="hover:bg-[#151515] transition-colors">
                      {/* Name */}
                      <td className="px-6 py-4 font-bold text-white max-w-[200px] truncate">
                        {prod.name}
                      </td>
                      {/* Qty banner with warning state if applicable */}
                      <td className="px-6 py-4 whitespace-nowrap text-center font-mono font-bold">
                        <span className={`px-2.5 py-1 rounded ${underLimit ? 'bg-red-500/15 text-red-400 border border-red-500/10' : 'bg-[#0A0A0A] text-gray-300 border border-[#1F1F1F]'}`}>
                          {prod.quantity}
                        </span>
                      </td>
                      {/* Unit price */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-300">
                        {formatCurrencyValue(prod.unitPrice, user.currency)}
                      </td>
                      {/* Total Value */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-white">
                        {formatCurrencyValue(prod.quantity * prod.unitPrice, user.currency)}
                      </td>
                      {/* Threshold alert */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-400">
                        {prod.minThreshold} unités (min)
                      </td>
                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(prod)}
                          className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F1F1F] transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Voulez-vous supprimer ce produit du catalogue ?')) {
                              onDeleteProduct(prod.id);
                            }
                          }}
                          className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Supprimer"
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

      {/* Product Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {isEditing ? 'Modifier la référence' : 'Ajouter un produit / service'}
                </h3>
                <p className="text-[10px] text-gray-500 font-mono">Définir les attributs du produit catalogue</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F1F1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Désignation / Nom</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Serveur Cloud, Routeur Pro..."
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Prix Unitaire HT ({user.currency})</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  placeholder="Ex: 150000"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Quantité en Stock</label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Ex: 50"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Alert Limit */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Seuil d'alerte critique</label>
                <input
                  type="number"
                  required
                  value={minThreshold}
                  onChange={(e) => setMinThreshold(e.target.value)}
                  placeholder="Ex: 5"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Modal controls */}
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
                  {isEditing ? 'Sauvegarder les modifications' : 'Ajouter au catalogue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
