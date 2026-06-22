import React, { useState } from 'react';
import { UserProfile, Client, Product, Invoice, InvoiceItem, DocumentType, DocumentStatus, Currency } from '../types';
import { AppDb, formatCurrencyValue, convertCurrency } from '../lib/storage';
import { jsPDF } from 'jspdf';
import { Plus, Search, FileText, ArrowRight, Download, Eye, Trash2, CheckCircle, Edit3, X, Sparkles, Receipt, Calendar } from 'lucide-react';

interface FacturesPageProps {
  user: UserProfile;
  invoices: Invoice[];
  clients: Client[];
  products: Product[];
  onAddInvoice: (invoice: Omit<Invoice, 'id' | 'userId' | 'number'>) => void;
  onUpdateInvoiceStatus: (id: string, status: DocumentStatus) => void;
  onDeleteInvoice: (id: string) => void;
}

export default function FacturesPage({ user, invoices, clients, products, onAddInvoice, onUpdateInvoiceStatus, onDeleteInvoice }: FacturesPageProps) {
  const [activeTab, setActiveTab] = useState<DocumentType>('FACTURE');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Document Form State
  const [type, setType] = useState<DocumentType>('FACTURE');
  const [clientId, setClientId] = useState('');
  const [tvaRate, setTvaRate] = useState('18'); // 18% basic rate for West African countries (OHADA zone)
  const [currency, setCurrency] = useState<Currency>(user.currency);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Invoice Items Builder State
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: '', quantity: 1, unitPrice: 0 }
  ]);

  const handleAddFieldItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveFieldItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemValueChange = (index: number, key: keyof InvoiceItem, value: any) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    setItems(next);
  };

  const handleProductSelection = (index: number, productId: string) => {
    const prod = products.find(p => p.id === productId);
    if (prod) {
      const next = [...items];
      next[index] = {
        productId: prod.id,
        description: prod.name,
        quantity: 1,
        unitPrice: convertCurrency(prod.unitPrice, user.currency, currency) // convert to doc currency
      };
      setItems(next);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      alert('Veuillez sélectionner un client.');
      return;
    }

    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    // Validate Items
    const validItems = items.filter(it => it.description.trim() !== '' && it.quantity > 0 && it.unitPrice >= 0);
    if (validItems.length === 0) {
      alert('Veuillez ajouter au moins une ligne de facturation valide.');
      return;
    }

    // Calculations
    const subtotal = validItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const tvaPercent = parseFloat(tvaRate) || 0;
    const tvaAmount = subtotal * (tvaPercent / 100);
    const total = subtotal + tvaAmount;

    onAddInvoice({
      type,
      clientId,
      clientName: client.name,
      items: validItems,
      tvaRate: tvaPercent,
      currency,
      notes: notes.trim() || undefined,
      date: new Date().toISOString().split('T')[0],
      dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Brouillon',
      subtotal,
      tvaAmount,
      total
    });

    // Reset fields & complete
    setClientId('');
    setItems([{ description: '', quantity: 1, unitPrice: 0 }]);
    setNotes('');
    setDueDate('');
    setIsModalOpen(false);
  };

  // PDF Generation via jsPDF
  const handleExportPDF = (invoice: Invoice) => {
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      const primaryColor = [34, 197, 94]; // emerald green

      // Document branding / header banner
      doc.setFillColor(245, 245, 245);
      doc.rect(0, 0, 210, 40, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(30, 30, 30);
      doc.text("YSD Financial", 15, 18);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(110, 110, 110);
      doc.text(user.businessName, 15, 24);
      doc.text(user.email, 15, 29);

      // Right header attributes
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(invoice.type === 'FACTURE' ? 'FACTURE' : 'DEVIS / ESTIMATION', 195, 18, { align: 'right' });

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      doc.text(`Numéro : ${invoice.number}`, 195, 24, { align: 'right' });
      doc.text(`Date : ${invoice.date}`, 195, 29, { align: 'right' });

      // Addresses Segment
      doc.setDrawColor(230, 230, 230);
      doc.line(15, 45, 195, 45);

      // Emitter address column
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(40, 40, 40);
      doc.text("ÉMETTEUR :", 15, 53);
      doc.setFont('Helvetica', 'normal');
      doc.text(user.businessName, 15, 59);
      doc.text(`E-mail : ${user.email}`, 15, 64);
      doc.text("Pays d'exercice : Sénégal / Maroc", 15, 69);

      // Client address column
      doc.setFont('Helvetica', 'bold');
      doc.text("DESTINATAIRE :", 110, 53);
      doc.setFont('Helvetica', 'normal');
      doc.text(invoice.clientName, 110, 59);
      
      const linkedClient = clients.find(c => c.id === invoice.clientId);
      if (linkedClient) {
        doc.text(`E-mail: ${linkedClient.email}`, 110, 64);
        doc.text(`Tél: ${linkedClient.phone}`, 110, 69);
      }

      // Items Table header
      let y = 85;
      doc.setFillColor(34, 197, 94); // emerald bg
      doc.rect(15, y, 180, 7, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text("Désignation / Prestation", 18, y + 4.5);
      doc.text("Qté", 125, y + 4.5, { align: 'right' });
      doc.text("Prix Unit. HT", 155, y + 4.5, { align: 'right' });
      doc.text("Total HT", 192, y + 4.5, { align: 'right' });

      // Table rows
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(50, 50, 50);
      y += 7;

      invoice.items.forEach((item, index) => {
        if (index % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(15, y, 180, 7, 'F');
        }
        
        doc.text(item.description, 18, y + 4.5);
        doc.text(item.quantity.toString(), 125, y + 4.5, { align: 'right' });
        doc.text(formatCurrencyValue(item.unitPrice, invoice.currency), 155, y + 4.5, { align: 'right' });
        doc.text(formatCurrencyValue(item.quantity * item.unitPrice, invoice.currency), 192, y + 4.5, { align: 'right' });
        y += 7;
      });

      y += 10;
      // Balance Calculations summaries panel
      doc.setDrawColor(240, 240, 240);
      doc.line(120, y, 195, y);
      y += 5;

      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(110, 110, 110);
      doc.text("Sous-total H.T. :", 155, y, { align: 'right' });
      doc.text(formatCurrencyValue(invoice.subtotal, invoice.currency), 192, y, { align: 'right' });
      y += 5;

      doc.text(`TVA (${invoice.tvaRate}%) :`, 155, y, { align: 'right' });
      doc.text(formatCurrencyValue(invoice.tvaAmount, invoice.currency), 192, y, { align: 'right' });
      y += 6;

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text("TOTAL NET :", 155, y, { align: 'right' });
      doc.text(formatCurrencyValue(invoice.total, invoice.currency), 192, y, { align: 'right' });

      // Notes footer
      y += 20;
      if (invoice.notes) {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(80, 80, 80);
        doc.text("Notes de facturation / Conditions :", 15, y);
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(120, 120, 120);
        doc.text(invoice.notes, 15, y + 5);
      }

      // Terms
      y = 275;
      doc.setDrawColor(240, 240, 240);
      doc.line(15, y, 195, y);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(160, 160, 160);
      doc.text("YSD Financial Solutions — Document émis par voie informatique.", 15, y + 4);
      doc.text(`Échéance de paiement : ${invoice.dueDate} • Devise officielle : ${invoice.currency}`, 195, y + 4, { align: 'right' });

      doc.save(`${invoice.number}_YSD.pdf`);
    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue lors du montage du PDF.');
    }
  };

  const filteredInvoices = invoices.filter(inv => inv.type === activeTab);

  return (
    <div className="space-y-6 text-white relative">
      {/* Upper title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Facturation & Devis
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Concevez de beaux documents conformes, gérez les statuts de paiement et exportez au format PDF
          </p>
        </div>

        <button
          onClick={() => {
            setCurrency(user.currency);
            setIsModalOpen(true);
          }}
          className="bg-[#22C55E] text-black text-sm font-bold px-5 py-3 rounded-xl hover:bg-[#1ebd55] transition-all flex items-center justify-center space-x-2 shadow-[0_4px_20px_rgba(34,197,94,0.3)] self-start sm:self-auto cursor-pointer font-sans"
        >
          <Plus className="w-4 h-4 text-black stroke-[3px]" />
          <span>Émettre un document</span>
        </button>
      </div>

      {/* Selector Tabs: Invoices vs Quotes */}
      <div className="flex space-x-2 border-b border-[#1F1F1F]">
        <button
          onClick={() => setActiveTab('FACTURE')}
          className={`pb-3.5 px-6 text-xs font-bold font-mono tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'FACTURE' ? 'border-[#22C55E] text-[#22C55E]' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Factures émanées
        </button>
        <button
          onClick={() => setActiveTab('DEVIS')}
          className={`pb-3.5 px-6 text-xs font-bold font-mono tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === 'DEVIS' ? 'border-[#22C55E] text-[#22C55E]' : 'border-transparent text-gray-500 hover:text-white'}`}
        >
          Devis & Estimations
        </button>
      </div>

      {/* Main Grid: Listings + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Listings column */}
        <div className="lg:col-span-2 space-y-4">
          {filteredInvoices.length === 0 ? (
            <div className="bg-[#111111] p-12 rounded-2xl border border-[#1F1F1F] text-center text-xs text-gray-500 font-mono">
              Aucun document émis sous cette catégorie.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredInvoices.map((inv) => {
                const isSelected = selectedInvoice?.id === inv.id;
                return (
                  <div
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className={`
                      p-5 bg-[#111111] rounded-2xl border transition-all cursor-pointer flex justify-between items-center text-left relative overflow-hidden group
                      ${isSelected ? 'border-[#22C55E] shadow-md' : 'border-[#1F1F1F] hover:border-[#1F1F1F]/70'}
                    `}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-xl ${isSelected ? 'bg-[#22C55E] text-black' : 'bg-[#0A0A0A] border border-[#1F1F1F] text-gray-400'}`}>
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-extrabold text-white font-mono group-hover:text-[#22C55E] transition-colors">{inv.number}</span>
                          <span className="text-[10px] text-gray-500">•</span>
                          <span className="text-xs text-gray-400 font-medium truncate max-w-[120px]">{inv.clientName}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5">{inv.date} • À régler le : {inv.dueDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right font-mono">
                        <p className="text-xs font-black text-white">{formatCurrencyValue(inv.total, inv.currency)}</p>
                        
                        {/* Status Select Badge */}
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 mt-0.5 rounded font-mono ${
                          inv.status === 'Payé' ? 'bg-emerald-500/10 border border-emerald-500/20 text-[#22C55E]' :
                          inv.status === 'Envoyé' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-500' :
                          'bg-gray-500/10 border border-gray-500/20 text-gray-400'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side Panel: Aperçu instantané avant export */}
        <div className="bg-[#111111] p-6 rounded-2xl border border-[#1F1F1F]">
          {selectedInvoice ? (
            <div className="space-y-6">
              {/* Document Header */}
              <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-500 font-mono uppercase tracking-wider">Aperçu du document</h3>
                  <h4 className="text-sm font-extrabold text-white mt-0.5">{selectedInvoice.number}</h4>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleExportPDF(selectedInvoice)}
                    className="p-2 bg-[#22C55E] text-black hover:bg-[#1ebd55] rounded-xl font-bold transition-all shadow-[0_4px_15px_rgba(34,197,94,0.3)] flex items-center space-x-1.5 text-xs cursor-pointer"
                    title="Télécharger le document PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Voulez-vous supprimer ce document définitivement ?')) {
                        onDeleteInvoice(selectedInvoice.id);
                        setSelectedInvoice(null);
                      }
                    }}
                    className="p-2 bg-[#0A0A0A] border border-[#1F1F1F] text-gray-500 hover:text-red-400 rounded-xl hover:border-red-500/20 transition-all cursor-pointer"
                    title="Supprimer définitivement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Status Selector */}
              <div className="p-4 bg-[#0A0A0A] rounded-xl border border-[#1F1F1F] space-y-2">
                <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">Statut du document</label>
                <select
                  value={selectedInvoice.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as DocumentStatus;
                    onUpdateInvoiceStatus(selectedInvoice.id, nextStatus);
                    setSelectedInvoice({ ...selectedInvoice, status: nextStatus });
                  }}
                  className="w-full bg-[#111111] border border-[#1F1F1F] text-xs font-semibold py-2 px-3 rounded-lg text-white font-mono focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                >
                  <option value="Brouillon">Brouillon</option>
                  <option value="Envoyé">Envoyé</option>
                  <option value="Payé">Payé (Enregistre Recette)</option>
                </select>
              </div>

              {/* Interactive Mock invoice layout view with nice content */}
              <div className="p-4 bg-[#0D0D0D] border border-[#1F1F1F] rounded-xl text-left space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {/* Visual Address lines */}
                <div className="flex justify-between items-start text-[10px]">
                  <div>
                    <span className="font-bold text-[#22C55E] block">ÉMETTEUR</span>
                    <span className="text-gray-400 block mt-0.5">{user.businessName}</span>
                    <span className="text-gray-500 font-mono block">{user.email}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#E2B352] block">DESTINATAIRE</span>
                    <span className="text-gray-400 block mt-0.5">{selectedInvoice.clientName}</span>
                  </div>
                </div>

                {/* Items loop summary */}
                <div className="border-t border-[#1F1F1F] pt-3.5 space-y-2">
                  <span className="text-[9px] font-bold text-gray-500 font-mono uppercase tracking-wider">Écritures facturées</span>
                  {selectedInvoice.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[10px] bg-[#111111] p-2 rounded-lg border border-[#1F1F1F]/60">
                      <div>
                        <span className="font-semibold text-white block">{item.description}</span>
                        <span className="text-gray-500 font-mono block mt-0.5">X{item.quantity} • {formatCurrencyValue(item.unitPrice, selectedInvoice.currency)} HT</span>
                      </div>
                      <span className="font-mono text-white text-xs font-bold">{formatCurrencyValue(item.quantity * item.unitPrice, selectedInvoice.currency)}</span>
                    </div>
                  ))}
                </div>

                {/* Summaries values */}
                <div className="border-t border-[#1F1F1F] pt-4 text-xs font-mono space-y-1.5 text-right">
                  <div className="flex justify-between text-gray-500">
                    <span>Sous-Total HT</span>
                    <span>{formatCurrencyValue(selectedInvoice.subtotal, selectedInvoice.currency)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>TVA ({selectedInvoice.tvaRate}%)</span>
                    <span>{formatCurrencyValue(selectedInvoice.tvaAmount, selectedInvoice.currency)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-[#1F1F1F]/60">
                    <span>TOTAL TTC</span>
                    <span className="text-[#22C55E]">{formatCurrencyValue(selectedInvoice.total, selectedInvoice.currency)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-44 flex flex-col items-center justify-center text-center text-xs text-gray-500 font-mono space-y-2">
              <FileText className="w-8 h-8 text-gray-600" />
              <span>Sélectionnez un document pour voir un aperçu complet et l'exporter.</span>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Creator Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Émettre un document comptable</h3>
                <p className="text-[10px] text-gray-500 font-mono">Facturation et raccordements multi-devises</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F1F1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[500px] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Term Select */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Nature du document</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as DocumentType)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                  >
                    <option value="FACTURE">Facture de Vente</option>
                    <option value="DEVIS">Devis de Services</option>
                  </select>
                </div>

                {/* Client Select */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Client destinataire</label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                  >
                    <option value="">-- Sélectionner un client --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* VAT/TVA Configuration */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Faux de TVA (%)</label>
                  <select
                    value={tvaRate}
                    onChange={(e) => setTvaRate(e.target.value)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                  >
                    <option value="0">TVA exonérée (0%)</option>
                    <option value="18">Zone OHADA standard (18%)</option>
                    <option value="20">Maroc standard (20%)</option>
                    <option value="10">Prestations réduites (10%)</option>
                  </select>
                </div>

                {/* Currency Selection */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Devise du document</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="block w-full py-2.5 px-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] appearance-none cursor-pointer"
                  >
                    <option value="XOF">FCFA (XOF)</option>
                    <option value="MAD">MAD (DH)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>

                {/* Expiry / Due Date */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Date d'échéance règlement</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="block w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs text-white focus:outline-none focus:border-[#22C55E] cursor-pointer font-mono"
                  />
                </div>
              </div>

              {/* Items Section builder */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-2">
                  <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>Lignes de facturation</span>
                  </span>
                  
                  <button
                    type="button"
                    onClick={handleAddFieldItem}
                    className="text-[10px] font-bold text-[#22C55E] hover:underline flex items-center space-x-1 font-mono cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter ligne</span>
                  </button>
                </div>

                {/* Items loop */}
                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl items-end relative">
                    {/* Select catalog product */}
                    <div className="md:col-span-4">
                      <label className="block text-[9px] font-bold text-gray-500 font-mono mb-1">Stock disponible (Optionnel)</label>
                      <select
                        onChange={(e) => handleProductSelection(index, e.target.value)}
                        className="w-full py-2 px-2.5 bg-[#111111] border border-[#1F1F1F] rounded-lg text-[10px] text-white focus:outline-none cursor-pointer"
                      >
                        <option value="">-- Saisir manuellement --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>
                        ))}
                      </select>
                    </div>

                    {/* Manual description */}
                    <div className="md:col-span-4">
                      <label className="block text-[9px] font-bold text-gray-500 font-mono mb-1">Désignation / Prestation</label>
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => handleItemValueChange(index, 'description', e.target.value)}
                        placeholder="Audit, Vente..."
                        className="w-full py-2 px-2.5 bg-[#111111] border border-[#1F1F1F] rounded-lg text-[10px] text-white focus:outline-none"
                      />
                    </div>

                    {/* Qty */}
                    <div className="md:col-span-1.5 col-span-2">
                      <label className="block text-[9px] font-bold text-gray-500 font-mono mb-1">Qté</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantity}
                        onChange={(e) => handleItemValueChange(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full py-2 px-2.5 bg-[#111111] border border-[#1F1F1F] rounded-lg text-[10px] text-white focus:outline-none font-mono text-center"
                      />
                    </div>

                    {/* Unit Price */}
                    <div className="md:col-span-2 col-span-3">
                      <label className="block text-[9px] font-bold text-gray-500 font-mono mb-1">Prix Unit. ({currency})</label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={item.unitPrice}
                        onChange={(e) => handleItemValueChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                        className="w-full py-2 px-2.5 bg-[#111111] border border-[#1F1F1F] rounded-lg text-[10px] text-white focus:outline-none font-mono text-center"
                      />
                    </div>

                    {/* Remove Action */}
                    <div className="md:col-span-0.5 col-span-1 flex justify-center py-2">
                      <button
                        type="button"
                        disabled={items.length === 1}
                        onClick={() => handleRemoveFieldItem(index)}
                        className="text-gray-500 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-mono">Notes d'accompagnement / RIB (Optionnel)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="RIB, conditions sous 30 jours, validité du devis..."
                  rows={2}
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
                  Générer le document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
