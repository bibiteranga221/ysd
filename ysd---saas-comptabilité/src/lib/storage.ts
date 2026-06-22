import { Client, Product, Transaction, Invoice, UserProfile, Currency, DocumentStatus } from '../types';

// Standard conversion rates relative to EUR
const CONVERSION_RATES: Record<Currency, number> = {
  EUR: 1,
  USD: 1.08,
  MAD: 10.95,
  XOF: 655.95,
};

// Convert amount from one currency to another
export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  const inEUR = amount / CONVERSION_RATES[from];
  return inEUR * CONVERSION_RATES[to];
}

// Helper formats
export function formatCurrencyValue(amount: number, currency: Currency): string {
  const rounded = Math.round(amount * 100) / 100;
  if (currency === 'XOF') {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(rounded);
  }
  if (currency === 'MAD') {
    return `${rounded.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DH`;
  }
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(rounded);
}

// Initial realistic data for a demo/registered account to make the app interactive on first loading
const DEFAULT_CLIENTS = (userId: string): Client[] => [
  { id: 'c1', userId, name: 'Samba Dieng', email: 'samba@diengcorp.sn', phone: '+221 77 123 45 67', balanceDue: 450000, createdAt: '2026-02-15' },
  { id: 'c2', userId, name: 'Fatou Kébé', email: 'fatou@kebe-boutique.com', phone: '+221 78 987 65 43', balanceDue: 0, createdAt: '2026-03-10' },
  { id: 'c3', userId, name: 'Amine Benjelloun', email: 'amine@benjelloun-import.ma', phone: '+212 661 12 34 56', balanceDue: 12500, createdAt: '2026-04-01' },
  { id: 'c4', userId, name: 'Jean-Luc Dubois', email: 'jl.dubois@techsolutions.fr', phone: '+33 6 12 34 56 78', balanceDue: 1850, createdAt: '2026-04-20' },
];

const DEFAULT_PRODUCTS = (userId: string): Product[] => [
  { id: 'p1', userId, name: 'Consulting Stratégique (Heure)', quantity: 150, unitPrice: 50000, minThreshold: 10 },
  { id: 'p2', userId, name: 'Licence Logiciel YSD Pro', quantity: 45, unitPrice: 150000, minThreshold: 5 },
  { id: 'p3', userId, name: 'Routeur Cisco Enterprise', quantity: 3, unitPrice: 280000, minThreshold: 5 }, // triggers alert
  { id: 'p4', userId, name: 'Pack Support Téléphonique 24/7', quantity: 20, unitPrice: 75000, minThreshold: 2 },
  { id: 'p5', userId, name: 'Serveur NAS Synology 8 To', quantity: 1, unitPrice: 450000, minThreshold: 3 }, // triggers alert
];

const DEFAULT_TRANSACTIONS = (userId: string, currency: Currency): Transaction[] => {
  // We'll generate transactions in XOF by default and then convert them to the user selected default currency
  const baseCurrency: Currency = 'XOF';
  const txs = [
    { id: 't1', userId, amount: 1500000, type: 'RECETTE' as const, category: 'Vente de Services', date: '2026-06-01', description: 'Accompagnement audit mensuel Dieng Corp', currency: baseCurrency },
    { id: 't2', userId, amount: 200000, type: 'DEPENSE' as const, category: 'Loyer', date: '2026-06-02', description: 'Loyer bureaux Dakar Plateau', currency: baseCurrency },
    { id: 't3', userId, amount: 850000, type: 'RECETTE' as const, category: 'Vente de Produits', date: '2026-06-05', description: 'Vente 5x Licences YSD Pro', currency: baseCurrency, clientId: 'c2' },
    { id: 't4', userId, amount: 120000, type: 'DEPENSE' as const, category: 'Marketing', date: '2026-06-10', description: 'Campagne de publicité LinkedIn Ads', currency: baseCurrency },
    { id: 't5', userId, amount: 450000, type: 'RECETTE' as const, category: 'Vente de Services', date: '2026-06-12', description: 'Support technique annuel Boutique Kébé', currency: baseCurrency, clientId: 'c2' },
    { id: 't6', userId, amount: 55000, type: 'DEPENSE' as const, category: 'Internet', date: '2026-06-14', description: 'Abonnement fibre optique Orange', currency: baseCurrency },
    { id: 't7', userId, amount: 1200000, type: 'RECETTE' as const, category: 'Vente de Services', date: '2026-06-18', description: 'Développement API Passerelle Amine Benjelloun', currency: baseCurrency, clientId: 'c3' },
    { id: 't8', userId, amount: 350000, type: 'DEPENSE' as const, category: 'Salaire', date: '2026-06-20', description: 'Rémunération freelance designer logo', currency: baseCurrency },
  ];

  return txs.map(tx => ({
    ...tx,
    amount: convertCurrency(tx.amount, baseCurrency, currency),
    currency: currency
  }));
};

const DEFAULT_INVOICES = (userId: string, currency: Currency): Invoice[] => {
  const baseCurrency: Currency = 'XOF';
  const invoices = [
    {
      id: 'inv1',
      userId,
      number: 'FAC-001',
      type: 'FACTURE' as const,
      clientId: 'c1',
      clientName: 'Samba Dieng',
      items: [
        { description: 'Consulting Stratégique (Heure)', quantity: 10, unitPrice: 50000 }
      ],
      tvaRate: 18,
      currency: baseCurrency,
      notes: 'Payable sous 30 jours à réception.',
      date: '2026-06-05',
      dueDate: '2026-07-05',
      status: 'Envoyé' as const,
      subtotal: 500000,
      tvaAmount: 90000,
      total: 590000
    },
    {
      id: 'inv2',
      userId,
      number: 'FAC-002',
      type: 'FACTURE' as const,
      clientId: 'c2',
      clientName: 'Fatou Kébé',
      items: [
        { description: 'Licence Logiciel YSD Pro', quantity: 2, unitPrice: 150000 },
        { description: 'Pack Support Téléphonique 24/7', quantity: 1, unitPrice: 75000 }
      ],
      tvaRate: 18,
      currency: baseCurrency,
      notes: 'Facture soldée le 12/06. Merci pour votre fidélité.',
      date: '2026-06-10',
      dueDate: '2026-06-25',
      status: 'Payé' as const,
      subtotal: 375000,
      tvaAmount: 67500,
      total: 442500
    },
    {
      id: 'inv3',
      userId,
      number: 'DEV-001',
      type: 'DEVIS' as const,
      clientId: 'c3',
      clientName: 'Amine Benjelloun',
      items: [
        { description: 'Consulting Stratégique (Heure)', quantity: 24, unitPrice: 50000 },
        { description: 'Licence Logiciel YSD Pro', quantity: 5, unitPrice: 150000 }
      ],
      tvaRate: 20,
      currency: baseCurrency,
      notes: 'Validité du devis : 15 jours.',
      date: '2026-06-15',
      dueDate: '2026-06-30',
      status: 'Brouillon' as const,
      subtotal: 1950000,
      tvaAmount: 390000,
      total: 2340000
    }
  ];

  return invoices.map(inv => {
    const subtotalConverted = convertCurrency(inv.subtotal, baseCurrency, currency);
    const tvaConverted = convertCurrency(inv.tvaAmount, baseCurrency, currency);
    const totalConverted = convertCurrency(inv.total, baseCurrency, currency);
    const itemsConverted = inv.items.map(item => ({
      ...item,
      unitPrice: convertCurrency(item.unitPrice, baseCurrency, currency)
    }));

    return {
      ...inv,
      items: itemsConverted,
      currency: currency,
      subtotal: subtotalConverted,
      tvaAmount: tvaConverted,
      total: totalConverted
    };
  });
};

export class AppDb {
  private static getStored<T>(key: string, fallback: T): T {
    const stored = localStorage.getItem(`ysd_acc_${key}`);
    return stored ? JSON.parse(stored) : fallback;
  }

  private static setStored<T>(key: string, value: T): void {
    localStorage.setItem(`ysd_acc_${key}`, JSON.stringify(value));
  }

  // Auth Operations
  static getUsers(): Record<string, UserProfile & { passwordHash: string }> {
    return this.getStored('users', {
      'test@ysd.com': {
        id: 'u_test',
        email: 'test@ysd.com',
        businessName: 'YSD Tech Africa',
        currency: 'XOF',
        passwordHash: 'password'
      }
    });
  }

  static registerUser(email: string, passwordHash: string, businessName: string, currency: Currency): UserProfile | null {
    const users = this.getUsers();
    if (users[email]) return null;

    const id = `u_${Math.random().toString(36).substr(2, 9)}`;
    const newProfile: UserProfile = { id, email, businessName, currency };
    users[email] = { ...newProfile, passwordHash };
    this.setStored('users', users);

    // Seed data for the new user profile for initial realistic reporting!
    this.saveClients(id, DEFAULT_CLIENTS(id));
    this.saveProducts(id, DEFAULT_PRODUCTS(id));
    this.saveTransactions(id, DEFAULT_TRANSACTIONS(id, currency));
    this.saveInvoices(id, DEFAULT_INVOICES(id, currency));

    return newProfile;
  }

  static loginUser(email: string, passwordHash: string): UserProfile | null {
    const users = this.getUsers();
    const existing = users[email];
    if (existing && existing.passwordHash === passwordHash) {
      // Return user profile
      const { passwordHash: _, ...profile } = existing;
      
      // Seed default items if some tables are empty
      if (this.getClients(profile.id).length === 0) {
        this.saveClients(profile.id, DEFAULT_CLIENTS(profile.id));
      }
      if (this.getProducts(profile.id).length === 0) {
        this.saveProducts(profile.id, DEFAULT_PRODUCTS(profile.id));
      }
      if (this.getTransactions(profile.id).length === 0) {
        this.saveTransactions(profile.id, DEFAULT_TRANSACTIONS(profile.id, profile.currency));
      }
      if (this.getInvoices(profile.id).length === 0) {
        this.saveInvoices(profile.id, DEFAULT_INVOICES(profile.id, profile.currency));
      }

      return profile;
    }
    return null;
  }

  static getActiveSession(): UserProfile | null {
    return this.getStored<UserProfile | null>('session', null);
  }

  static setActiveSession(user: UserProfile | null): void {
    this.setStored('session', user);
  }

  static updatePreferredCurrency(userId: string, currency: Currency): void {
    const users = this.getStored<Record<string, any>>('users', {});
    const email = Object.keys(users).find(k => users[k].id === userId);
    if (email) {
      users[email].currency = currency;
      this.setStored('users', users);
      
      const session = this.getActiveSession();
      if (session && session.id === userId) {
        session.currency = currency;
        this.setActiveSession(session);
      }
    }
  }

  // Clients CRUD
  static getClients(userId: string): Client[] {
    const all = this.getStored<Client[]>('data_clients', []);
    return all.filter(c => c.userId === userId);
  }

  static saveClients(userId: string, clients: Client[]): void {
    const all = this.getStored<Client[]>('data_clients', []);
    const filtered = all.filter(c => c.userId !== userId);
    this.setStored('data_clients', [...filtered, ...clients]);
  }

  static createClient(userId: string, clientData: Omit<Client, 'id' | 'userId' | 'createdAt'>): Client {
    const clients = this.getClients(userId);
    const newClient: Client = {
      ...clientData,
      id: `c_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      createdAt: new Date().toISOString().split('T')[0]
    };
    this.saveClients(userId, [...clients, newClient]);
    return newClient;
  }

  static updateClient(userId: string, id: string, clientData: Partial<Omit<Client, 'id' | 'userId' | 'createdAt'>>): Client {
    const clients = this.getClients(userId);
    const updated = clients.map(c => {
      if (c.id === id) {
        return { ...c, ...clientData };
      }
      return c;
    });
    this.saveClients(userId, updated);
    return updated.find(c => c.id === id)!;
  }

  static deleteClient(userId: string, id: string): void {
    const clients = this.getClients(userId);
    this.saveClients(userId, clients.filter(c => c.id !== id));
  }

  // Products CRUD
  static getProducts(userId: string): Product[] {
    const all = this.getStored<Product[]>('data_products', []);
    return all.filter(p => p.userId === userId);
  }

  static saveProducts(userId: string, products: Product[]): void {
    const all = this.getStored<Product[]>('data_products', []);
    const filtered = all.filter(p => p.userId !== userId);
    this.setStored('data_products', [...filtered, ...products]);
  }

  static createProduct(userId: string, productData: Omit<Product, 'id' | 'userId'>): Product {
    const products = this.getProducts(userId);
    const newProduct: Product = {
      ...productData,
      id: `p_${Math.random().toString(36).substr(2, 9)}`,
      userId
    };
    this.saveProducts(userId, [...products, newProduct]);
    return newProduct;
  }

  static updateProduct(userId: string, id: string, productData: Partial<Omit<Product, 'id' | 'userId'>>): Product {
    const products = this.getProducts(userId);
    const updated = products.map(p => {
      if (p.id === id) {
        return { ...p, ...productData };
      }
      return p;
    });
    this.saveProducts(userId, updated);
    return updated.find(p => p.id === id)!;
  }

  static deleteProduct(userId: string, id: string): void {
    const products = this.getProducts(userId);
    this.saveProducts(userId, products.filter(p => p.id !== id));
  }

  // Transactions CRUD
  static getTransactions(userId: string): Transaction[] {
    const all = this.getStored<Transaction[]>('data_transactions', []);
    return all.filter(t => t.userId === userId);
  }

  static saveTransactions(userId: string, transactions: Transaction[]): void {
    const all = this.getStored<Transaction[]>('data_transactions', []);
    const filtered = all.filter(t => t.userId !== userId);
    this.setStored('data_transactions', [...filtered, ...transactions]);
  }

  static createTransaction(userId: string, transactionData: Omit<Transaction, 'id' | 'userId'>): Transaction {
    const transactions = this.getTransactions(userId);
    const newTx: Transaction = {
      ...transactionData,
      id: `t_${Math.random().toString(36).substr(2, 9)}`,
      userId
    };
    this.saveTransactions(userId, [...transactions, newTx]);
    return newTx;
  }

  static deleteTransaction(userId: string, id: string): void {
    const transactions = this.getTransactions(userId);
    this.saveTransactions(userId, transactions.filter(t => t.id !== id));
  }

  // Factures / Devis CRUD
  static getInvoices(userId: string): Invoice[] {
    const all = this.getStored<Invoice[]>('data_invoices', []);
    return all.filter(i => i.userId === userId);
  }

  static saveInvoices(userId: string, invoices: Invoice[]): void {
    const all = this.getStored<Invoice[]>('data_invoices', []);
    const filtered = all.filter(i => i.userId !== userId);
    this.setStored('data_invoices', [...filtered, ...invoices]);
  }

  static createInvoice(userId: string, invoiceData: Omit<Invoice, 'id' | 'userId' | 'number'>): Invoice {
    const invoices = this.getInvoices(userId);
    const docType = invoiceData.type;
    const sameTypeDocs = invoices.filter(i => i.type === docType);
    
    // Auto incremental formatting (FAC-001, DEV-001)
    const count = sameTypeDocs.length + 1;
    const padding = count.toString().padStart(3, '0');
    const prefix = docType === 'FACTURE' ? 'FAC' : 'DEV';
    const number = `${prefix}-${padding}`;

    const newInvoice: Invoice = {
      ...invoiceData,
      id: `inv_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      number
    };

    this.saveInvoices(userId, [...invoices, newInvoice]);

    // If it is an Invoice (FACTURE) and marked as Payé, let's automatically record a Transaction!
    if (newInvoice.type === 'FACTURE' && newInvoice.status === 'Payé') {
      this.createTransaction(userId, {
        amount: newInvoice.total,
        type: 'RECETTE',
        category: 'Factures Clients',
        date: newInvoice.date,
        description: `Règlement de la facture ${newInvoice.number}`,
        currency: newInvoice.currency,
        clientId: newInvoice.clientId
      });
    }

    return newInvoice;
  }

  static updateInvoiceStatus(userId: string, id: string, status: DocumentStatus): Invoice {
    const invoices = this.getInvoices(userId);
    const invoice = invoices.find(i => i.id === id);

    const updated = invoices.map(i => {
      if (i.id === id) {
        return { ...i, status };
      }
      return i;
    });

    this.saveInvoices(userId, updated);

    // If changing standard invoice status to payed, log transaction!
    if (invoice && invoice.type === 'FACTURE' && status === 'Payé' && invoice.status !== 'Payé') {
      this.createTransaction(userId, {
        amount: invoice.total,
        type: 'RECETTE',
        category: 'Factures Clients',
        date: new Date().toISOString().split('T')[0],
        description: `Règlement de la facture ${invoice.number}`,
        currency: invoice.currency,
        clientId: invoice.clientId
      });

      // Clear the client's balance due if applicable
      const clients = this.getClients(userId);
      const client = clients.find(c => c.id === invoice.clientId);
      if (client) {
        const remaining = Math.max(0, client.balanceDue - invoice.total);
        this.updateClient(userId, client.id, { balanceDue: remaining });
      }
    }

    return updated.find(i => i.id === id)!;
  }

  static deleteInvoice(userId: string, id: string): void {
    const invoices = this.getInvoices(userId);
    this.saveInvoices(userId, invoices.filter(i => i.id !== id));
  }
}
