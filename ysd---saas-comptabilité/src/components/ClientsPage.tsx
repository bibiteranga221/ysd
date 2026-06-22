import React, { useState } from 'react';
import { UserProfile, Client, Transaction } from '../types';
import { formatCurrencyValue, convertCurrency } from '../lib/storage';
import { Plus, Users, Search, Mail, Phone, Calendar, Trash2, Edit2, X, PlusCircle, CheckCircle } from 'lucide-react';

interface ClientsPageProps {
  user: UserProfile;
  clients: Client[];
  transactions: Transaction[];
  onAddClient: (client: Omit<Client, 'id' | 'userId' | 'createdAt'>) => void;
  onUpdateClient: (id: string, client: Partial<Omit<Client, 'id' | 'userId' | 'createdAt'>>) => void;
  onDeleteClient: (id: string) => void;
}

export default function ClientsPage({ user, clients, transactions, onAddClient, onUpdateClient, onDeleteClient }: ClientsPageProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState('');

  // Form State
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [balanceDue, setBalanceDue] = useState('');

  const handleOpenAdd = () => {
    setIsEditing(false);
    setId('');
    setName('');
    setEmail('');
    setPhone('');
    setBalanceDue('0');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Client) => {
    setIsEditing(true);
    setId(c.id);
    setName(c.name);
    setEmail(c.email);
    setPhone(c.phone);
    setBalanceDue(c.balanceDue.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      alert('Veuillez remplir tous les champs requis !');
      return;
    }

    const numBalance = parseFloat(balanceDue);
    if (isNaN(numBalance)) {
      alert('Veuillez entrer un solde dû valide (nombre).');
      return;
    }

    if (isEditing) {
      onUpdateClient(id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        balanceDue: numBalance
      });
      // Update selected client preview if it was updated
      if (selectedClient && selectedClient.id === id) {
        setSelectedClient({
          ...selectedClient,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          balanceDue: numBalance
        });
      }
    } else {
      onAddClient({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        balanceDue: numBalance
      });
    }

    setIsModalOpen(false);
  };

  // Filter clients by search term
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  // Get specific transactions for a client
  const getClientTransactions = (clientId: string) => {
    return transactions.filter(t => t.clientId === clientId);
  };

  return (
    <div className="space-y-6 text-white relative">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Clients d'Affaires
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Gestion du répertoire et suivi des facturation/créances
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#22C55E] text-black text-sm font-bold px-5 py-3 rounded-xl hover:bg-[#1ebd55] transition-all flex items-center justify-center space-x-2 shadow-[0_4px_20px_rgba(34,197,94,0.3)] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black stroke-[3px]" />
          <span>Ajouter un client</span>
        </button>
      </div>

      {/* Main Grid: Listings + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Listings column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un client par nom, email..."
              className="block w-full pl-9 pr-3 py-2.5 bg-[#111111] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>

          {/* Client Card List */}
          {filteredClients.length === 0 ? (
            <div className="bg-[#111111] p-10 rounded-2xl border border-[#1F1F1F] text-center text-xs text-gray-500 font-mono">
              Aucun partenaire client enregistré.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredClients.map((client) => {
                const isSelected = selectedClient?.id === client.id;
                const outstanding = client.balanceDue > 0;
                return (
                  <div
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className={`
                      p-5 bg-[#111111] rounded-2xl border transition-all cursor-pointer text-left relative overflow-hidden group
                      ${isSelected ? 'border-[#22C55E] ring-1 ring-[#22C55E]/50' : 'border-[#1F1F1F] hover:border-[#1F1F1F]/70'}
                    `}
                  >
                    {outstanding && (
                      <span className="absolute top-0 right-0 bg-yellow-500/15 border border-yellow-500/20 text-yellow-500 text-[8px] font-bold px-2 py-0.5 uppercase tracking-wider rounded-bl-lg font-mono">
                        Créance Active
                      </span>
                    )}

                    <div className="flex items-start space-x-3.5">
                      <div className={`p-2 rounded-xl flex-shrink-0 ${isSelected ? 'bg-[#22C55E] text-black' : 'bg-[#0A0A0A] border border-[#1F1F1F] text-gray-400'}`}>
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs font-bold text-white group-hover:text-[#22C55E] transition-colors truncate">{client.name}</h3>
                        <p className="text-[10px] text-gray-500 truncate mt-0.5">{client.email}</p>
                        
                        <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#1F1F1F]">
                          <span className="text-[10px] text-gray-500 font-mono font-medium">Créance :</span>
                          <span className={`text-xs font-bold font-mono ${outstanding ? 'text-yellow-500' : 'text-[#22C55E]'}`}>
                            {outstanding ? formatCurrencyValue(client.balanceDue, user.currency) : 'Soldé'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Client Detail / Preview panel */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F]">
          {selectedClient ? (
            <div className="space-y-6">
              {/* Client upper card info */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedClient.name}</h3>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5">Membre depuis le : {selectedClient.createdAt}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEdit(selectedClient)}
                    className="p-1.5 bg-[#0A0A0A] border border-[#1F1F1F] text-gray-400 hover:text-[#22C55E] rounded-lg hover:border-[#22C55E]/20 transition-all cursor-pointer"
                    title="Modifier le client"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Voulez-vous supprimer ce partenaire client ?')) {
                        onDeleteClient(selectedClient.id);
                        setSelectedClient(null);
                      }
                    }}
                    className="p-1.5 bg-[#0A0A0A] border border-[#1F1F1F] text-gray-400 hover:text-red-400 rounded-lg hover:border-red-500/20 transition-all cursor-pointer"
                    title="Supprimer le client"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contact card attributes */}
              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] space-y-3 text-xs">
                <div className="flex items-center space-x-2.5 text-gray-400">
                  <Mail className="w-4 h-4 text-[#22C55E]" />
                  <span>{selectedClient.email}</span>
                </div>
                <div className="flex items-center space-x-2.5 text-gray-400">
                  <Phone className="w-4 h-4 text-[#22C55E]" />
                  <span>{selectedClient.phone || 'Aucun numéro renseigné'}</span>
                </div>
              </div>

              {/* Outstanding balance highlight */}
              <div className="p-4 rounded-xl border border-[#1F1F1F] bg-gradient-to-r from-[#111111] to-[#0D0D0D] flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-gray-500 font-mono font-bold uppercase tracking-wider block">Solde Restant Dû</span>
                  <span className={`text-sm font-black font-mono ${selectedClient.balanceDue > 0 ? 'text-yellow-500' : 'text-[#22C55E]'}`}>
                    {formatCurrencyValue(selectedClient.balanceDue, user.currency)}
                  </span>
                </div>
                <div className="text-right">
                  {selectedClient.balanceDue > 0 ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[9px] font-mono">
                      <span>Attente réglement</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[#22C55E] text-[9px] font-mono">
                      <CheckCircle className="w-3 h-3 text-[#22C55E]" />
                      <span>À jour</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Client Transaction History reference list */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest mb-3.5">Fils d'activité associé</h4>
                
                {getClientTransactions(selectedClient.id).length === 0 ? (
                  <p className="text-[10px] text-gray-600 font-mono">Aucun enregistrement d'écriture sur ce compte.</p>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {getClientTransactions(selectedClient.id).map(t => {
                      const isRecette = t.type === 'RECETTE';
                      return (
                        <div key={t.id} className="p-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg flex justify-between items-center text-[11px]">
                          <div>
                            <span className="font-bold text-white block truncate max-w-[120px]">{t.description}</span>
                            <span className="text-[9px] text-gray-500 font-mono mt-0.5 block">{t.date}</span>
                          </div>
                          <span className={`font-mono font-bold ${isRecette ? 'text-[#22C55E]' : 'text-red-400'}`}>
                            {isRecette ? '+' : '-'} {formatCurrencyValue(convertCurrency(t.amount, t.currency, user.currency), user.currency)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-44 flex flex-col items-center justify-center text-center text-xs text-gray-500 font-mono space-y-2">
              <Users className="w-8 h-8 text-gray-600" />
              <span>Sélectionnez un client pour voir son historique et ses raccordements.</span>
            </div>
          )}
        </div>
      </div>

      {/* Adding / Editing Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {isEditing ? 'Modifier la fiche client' : "Créer un profil d'affaires"}
                </h3>
                <p className="text-[10px] text-gray-500 font-mono">Renseigner les attributs tiers</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F1F1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Legal Name */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Nom complet / Entreprise</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Samba Dieng Corp"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Adresse e-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@diengcorp.com"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Téléphone de contact</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: +221 77 123 45 67"
                  className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              {/* Balance remaining due */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Solde initial restant dû ({user.currency})</label>
                <input
                  type="number"
                  step="any"
                  value={balanceDue}
                  onChange={(e) => setBalanceDue(e.target.value)}
                  placeholder="0"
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
                  {isEditing ? 'Appliquer les modifications' : 'Créer le partenaire'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
