import React, { useState, useEffect } from 'react';
import { UserProfile, Transaction, Client, Product, Invoice, DocumentStatus, Currency } from './types';
import { AppDb } from './lib/storage';
import { motion, AnimatePresence } from 'motion/react';

// Components
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import TransactionsPage from './components/TransactionsPage';
import ClientsPage from './components/ClientsPage';
import StocksPage from './components/StocksPage';
import FacturesPage from './components/FacturesPage';
import RapportsPage from './components/RapportsPage';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'app'>('landing');

  // Database lists
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  // Check active session on initial load
  useEffect(() => {
    const active = AppDb.getActiveSession();
    if (active) {
      setUser(active);
      setCurrentView('app');
      loadUserData(active.id);
    } else {
      setCurrentView('landing');
    }
  }, []);

  // Sync / load all standard user list data
  const loadUserData = (userId: string) => {
    setTransactions(AppDb.getTransactions(userId));
    setClients(AppDb.getClients(userId));
    setProducts(AppDb.getProducts(userId));
    setInvoices(AppDb.getInvoices(userId));
  };

  const handleAuthSuccess = (loggedUser: UserProfile) => {
    setUser(loggedUser);
    setCurrentView('app');
    loadUserData(loggedUser.id);
    setActiveModule('dashboard');
  };

  const handleLogout = () => {
    AppDb.setActiveSession(null);
    setUser(null);
    setCurrentView('landing');
  };

  const handleLoginDemo = () => {
    // Force log in to test@ysd.com (pass 'password')
    const user = AppDb.loginUser('test@ysd.com', 'password');
    if (user) {
      AppDb.setActiveSession(user);
      handleAuthSuccess(user);
    }
  };

  const handleCurrencyPreferenceChange = (newCurrency: Currency) => {
    if (user) {
      const updatedUser = { ...user, currency: newCurrency };
      setUser(updatedUser);
      // reload lists derived from standard metrics to match currencies
      loadUserData(user.id);
    }
  };

  // --- Transactions Handlers ---
  const handleAddTransaction = (txData: Omit<Transaction, 'id' | 'userId'>) => {
    if (!user) return;
    AppDb.createTransaction(user.id, txData);
    loadUserData(user.id);
  };

  const handleDeleteTransaction = (id: string) => {
    if (!user) return;
    AppDb.deleteTransaction(user.id, id);
    loadUserData(user.id);
  };

  // --- Clients Handlers ---
  const handleAddClient = (clientData: Omit<Client, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    AppDb.createClient(user.id, clientData);
    loadUserData(user.id);
  };

  const handleUpdateClient = (id: string, clientData: Partial<Omit<Client, 'id' | 'userId' | 'createdAt'>>) => {
    if (!user) return;
    AppDb.updateClient(user.id, id, clientData);
    loadUserData(user.id);
  };

  const handleDeleteClient = (id: string) => {
    if (!user) return;
    AppDb.deleteClient(user.id, id);
    loadUserData(user.id);
  };

  // --- Stocks Handlers ---
  const handleAddProduct = (productData: Omit<Product, 'id' | 'userId'>) => {
    if (!user) return;
    AppDb.createProduct(user.id, productData);
    loadUserData(user.id);
  };

  const handleUpdateProduct = (id: string, productData: Partial<Omit<Product, 'id' | 'userId'>>) => {
    if (!user) return;
    AppDb.updateProduct(user.id, id, productData);
    loadUserData(user.id);
  };

  const handleDeleteProduct = (id: string) => {
    if (!user) return;
    AppDb.deleteProduct(user.id, id);
    loadUserData(user.id);
  };

  // --- Factures / Devis Handlers ---
  const handleAddInvoice = (invoiceData: Omit<Invoice, 'id' | 'userId' | 'number'>) => {
    if (!user) return;
    AppDb.createInvoice(user.id, invoiceData);
    loadUserData(user.id);
  };

  const handleUpdateInvoiceStatus = (id: string, status: DocumentStatus) => {
    if (!user) return;
    AppDb.updateInvoiceStatus(user.id, id, status);
    loadUserData(user.id);
  };

  const handleDeleteInvoice = (id: string) => {
    if (!user) return;
    AppDb.deleteInvoice(user.id, id);
    loadUserData(user.id);
  };


  // Screen router logic render
  const renderModuleContent = () => {
    if (!user) return null;

    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardOverview 
            user={user} 
            transactions={transactions} 
            onNavigate={setActiveModule} 
          />
        );
      case 'transactions':
        return (
          <TransactionsPage 
            user={user} 
            transactions={transactions} 
            onAddTransaction={handleAddTransaction} 
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'clients':
        return (
          <ClientsPage 
            user={user} 
            clients={clients} 
            transactions={transactions} 
            onAddClient={handleAddClient} 
            onUpdateClient={handleUpdateClient} 
            onDeleteClient={handleDeleteClient}
          />
        );
      case 'stocks':
        return (
          <StocksPage 
            user={user} 
            products={products} 
            onAddProduct={handleAddProduct} 
            onUpdateProduct={handleUpdateProduct} 
            onDeleteProduct={handleDeleteProduct}
          />
        );
      case 'factures':
        return (
          <FacturesPage 
            user={user} 
            invoices={invoices} 
            clients={clients} 
            products={products}
            onAddInvoice={handleAddInvoice} 
            onUpdateInvoiceStatus={handleUpdateInvoiceStatus} 
            onDeleteInvoice={handleDeleteInvoice}
          />
        );
      case 'rapports':
        return (
          <RapportsPage 
            user={user} 
            transactions={transactions} 
            clients={clients} 
          />
        );
      default:
        return (
          <DashboardOverview 
            user={user} 
            transactions={transactions} 
            onNavigate={setActiveModule} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans antialiased">
      <AnimatePresence mode="wait">
        {currentView === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage 
              onGetStarted={() => setCurrentView('auth')} 
              onLoginDemo={handleLoginDemo}
            />
          </motion.div>
        )}

        {currentView === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            <AuthPage 
              onAuthSuccess={handleAuthSuccess} 
              onBackToLanding={() => setCurrentView('landing')}
            />
          </motion.div>
        )}

        {currentView === 'app' && user && (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col md:flex-row min-h-screen text-white"
          >
            {/* Nav sidebar */}
            <Sidebar 
              user={user} 
              activeModule={activeModule} 
              onChangeModule={setActiveModule} 
              onLogout={handleLogout}
              onChangeCurrency={handleCurrencyPreferenceChange}
            />

            {/* Dynamic Content Panel area */}
            <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-10 max-w-7xl mx-auto w-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeModule}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="w-full"
                >
                  {renderModuleContent()}
                </motion.div>
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
