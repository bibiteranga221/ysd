export type Currency = 'XOF' | 'MAD' | 'USD' | 'EUR';

export interface UserProfile {
  id: string;
  email: string;
  businessName: string;
  currency: Currency;
}

export type TransactionType = 'RECETTE' | 'DEPENSE';

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  description: string;
  currency: Currency;
  clientId?: string; // Optional reference to a client
}

export interface Client {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  balanceDue: number; // Solde dû
  createdAt: string;
}

export interface Product {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  minThreshold: number; // Seuil d'alerte
}

export type DocumentType = 'FACTURE' | 'DEVIS';
export type DocumentStatus = 'Brouillon' | 'Envoyé' | 'Payé';

export interface InvoiceItem {
  productId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  userId: string;
  number: string; // e.g., FAC-001 or DEV-001
  type: DocumentType;
  clientId: string;
  clientName: string;
  items: InvoiceItem[];
  tvaRate: number; // VAT percentage, e.g., 18 or 20
  currency: Currency;
  notes?: string;
  date: string;
  dueDate: string;
  status: DocumentStatus;
  subtotal: number;
  tvaAmount: number;
  total: number;
}

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
}
