import React from 'react';
import { ArrowRight, Shield, TrendingUp, Users, Package, FileText, BarChart3, Check, Layers, Zap, Star } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginDemo: () => void;
}

export default function LandingPage({ onGetStarted, onLoginDemo }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#22C55E] selection:text-black">
      {/* Navigation */}
      <nav className="border-b border-[#1F1F1F] bg-[#0A0A0A]/90 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={onGetStarted}>
              {/* Premium Gold Circular Logo like the screenshot */}
              <div className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#E2B352] to-[#A37B24] p-[1.5px] shadow-lg">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <span className="text-xs font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#F6D365] to-[#D4AF37]">
                    SYD
                  </span>
                </div>
              </div>
              <span className="text-lg font-bold tracking-tight">
                YSD <span className="text-[#22C55E] text-xs font-mono ml-1.5 px-2 py-0.5 rounded-full bg-[#22C55E]/10">Comptabilité</span>
              </span>
            </div>

            {/* Nav Menu */}
            <div className="hidden md:flex space-x-8 text-sm text-gray-400">
              <a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a>
              <a href="#workflow" className="hover:text-white transition-colors">Comment ça marche</a>
              <a href="#pricing" className="hover:text-white transition-colors">Tarifs</a>
              <a href="#testimonials" className="hover:text-white transition-colors">Témoignages</a>
            </div>

            {/* CTA */}
            <div className="flex items-center space-x-4">
              <button 
                onClick={onLoginDemo}
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                Démo Directe
              </button>
              <button 
                onClick={onGetStarted}
                className="bg-[#22C55E] text-black text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#1ebd55] active:scale-95 transition-all shadow-[0_4px_20px_rgba(34,197,94,0.3)] cursor-pointer"
              >
                Se connecter
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden py-20 lg:py-32 border-b border-[#1F1F1F]">
        {/* Abstract Green ambient glow behind */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#22C55E]/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Circular Gold Emblem aligned with image */}
          <div className="inline-flex flex-col items-center mb-10 group">
            <div className="relative w-36 h-36 rounded-full bg-gradient-to-b from-[#F2C94C] to-[#F2994A] p-[2.5px] shadow-2xl transition-transform duration-500 group-hover:scale-105">
              {/* Radial textured black center */}
              <div className="w-full h-full rounded-full bg-[#111] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#1c1c1c_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
                <span className="text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-[#FFE699] to-[#D4AF37] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  SYD
                </span>
                <div className="w-16 h-[1.5px] bg-[#D4AF37]/50 my-1.5" />
                <span className="text-[6px] text-gray-400 font-semibold tracking-[0.2em] uppercase">
                  Excellence • Innovation
                </span>
              </div>
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Pilotez votre entreprise avec <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22C55E] to-emerald-400">
              l'excellence comptable
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto font-light leading-relaxed">
            La première plateforme financière et compta de bout-en-bout conçue pour les entrepreneurs, PME et startups africaines. Multi-devises, facturation instantanée, gestion de stock et rapports certifiés.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 bg-[#22C55E] text-black font-bold rounded-2xl hover:bg-[#1ebd55] active:scale-95 transition-all shadow-[0_4px_30px_rgba(34,197,94,0.4)] flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Commencer gratuitement</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onLoginDemo}
              className="w-full sm:w-auto px-8 py-4 bg-[#111111] text-gray-300 font-semibold rounded-2xl hover:bg-[#1F1F1F] hover:text-white border border-[#1F1F1F] active:scale-95 transition-all text-center cursor-pointer"
            >
              Tester avec la démo directe
            </button>
          </div>

          {/* Quick Stats badges */}
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-xs font-mono text-gray-500">
            <span className="flex items-center space-x-1.5 bg-[#111111] px-3 py-1.5 rounded-full border border-[#1F1F1F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              <span>Conforme OHADA & Fiscalité Afrique</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-[#111111] px-3 py-1.5 rounded-full border border-[#1F1F1F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              <span>Multi-Devises : XOF, MAD, USD, EUR</span>
            </span>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#1F1F1F]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-[#22C55E] uppercase font-mono">
            Un outil, contrôle total
          </h2>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            Tout ce dont vous avez besoin pour gérer vos finances
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Multi-devises Automatique</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Consolidez vos comptes instantanément en FCFA (XOF), MAD, USD ou EUR avec mise à jour automatisée des taux.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Factures & Devis Professionnels</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Générez, numérotez automatiquement et exportez vos factures et devis au format PDF en quelques clics.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Suivi Intelligent des Stocks</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Gérez votre inventaire en temps réel et recevez des alertes automatiques lorsque le stock passe en dessous du seuil critique.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Fiches Clients Complètes</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Suivez l'historique d'achat, les règlements et les créances dues par client pour accélérer votre recouvrement.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Rapports & Statistiques</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Visualisez la tendance de vos flux, vos dépenses par catégorie et vos meilleurs clients d'un seul coup d'œil.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] hover:border-[#22C55E]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:bg-[#22C55E] group-hover:text-black transition-colors">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Sécurité et Isolation RLS</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Grâce à l'isolation complète des données utilisateurs, vos données comptables restent hautement confidentielles.
            </p>
          </div>
        </div>
      </section>

      {/* Comment ça marche Section */}
      <section id="workflow" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#1F1F1F]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-[#22C55E] uppercase font-mono">
            Simplicité absolue
          </h2>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            Prenez le contrôle en seulement 3 étapes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-[#1F1F1F] hidden md:block -z-10" />

          {/* Etape 1 */}
          <div className="bg-[#0A0A0A] px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#111111] border border-[#1F1F1F] flex items-center justify-center mx-auto text-xl font-bold text-[#22C55E] mb-6 shadow-md">
              01
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Inscrivez votre entreprise</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Créez votre compte en quelques secondes. Renseignez le nom de votre entreprise et votre devise de référence.
            </p>
          </div>

          {/* Etape 2 */}
          <div className="bg-[#0A0A0A] px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#111111] border border-[#1F1F1F] flex items-center justify-center mx-auto text-xl font-bold text-[#22C55E] mb-6 shadow-md">
              02
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Importez vos clients & stocks</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Ajoutez vos produits/services et vos clients. Enregistrez vos premières écritures de dépenses ou revenus de façon intuitive.
            </p>
          </div>

          {/* Etape 3 */}
          <div className="bg-[#0A0A0A] px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#111111] border border-[#1F1F1F] flex items-center justify-center mx-auto text-xl font-bold text-[#22C55E] mb-6 shadow-md">
              03
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Générez vos factures & rapports</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Émettez des factures instantanées conformes et visualisez la santé de votre trésorerie avec des rapports d'activité robustes.
            </p>
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section id="testimonials" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#1F1F1F]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-[#22C55E] uppercase font-mono">
            Ils nous font confiance
          </h2>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            Approuvé par des centaines d'entrepreneurs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Testimonial 1 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
            <p className="text-sm text-gray-400 italic leading-relaxed">
              "YSD a complètement transformé notre facturation. Pouvoir émettre des devis en MAD pour nos clients marocains et des factures en euros pour l'international de manière fluide est un atout indispensable."
            </p>
            <div className="mt-6 flex items-center space-x-3.5 pt-6 border-t border-[#1F1F1F]">
              <div className="w-10 h-10 rounded-full bg-[#22C55E]/20 flex items-center justify-center text-xs font-bold text-[#22C55E]">
                AB
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Amine Benjelloun</h4>
                <p className="text-xs text-gray-500">CEO, Benjelloun Import-Export</p>
              </div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
            <p className="text-sm text-gray-400 italic leading-relaxed">
              "Le suivi de stock couplé aux fiches clients résout tous nos maux quotidiens de recouvrement. Dès qu'un client nous doit de l'argent, son solde dû apparaît de façon claire dans notre dashboard."
            </p>
            <div className="mt-6 flex items-center space-x-3.5 pt-6 border-t border-[#1F1F1F]">
              <div className="w-10 h-10 rounded-full bg-[#22C55E]/20 flex items-center justify-center text-xs font-bold text-[#22C55E]">
                FK
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Fatou Kébé</h4>
                <p className="text-xs text-gray-500">Fondatrice, Kébé Design Dakar</p>
              </div>
            </div>
          </div>

          {/* Testimonial 3 */}
          <div className="bg-[#111111] p-8 rounded-2xl border border-[#1F1F1F] flex flex-col justify-between">
            <p className="text-sm text-gray-400 italic leading-relaxed">
              "Mes rapports d'activité sont prêts pour mon comptable en fin de mois sans aucune saisie double. L'estimation de TVA intégrée nous fait économiser des jours de travail sur notre déclaration fiscale."
            </p>
            <div className="mt-6 flex items-center space-x-3.5 pt-6 border-t border-[#1F1F1F]">
              <div className="w-10 h-10 rounded-full bg-[#22C55E]/20 flex items-center justify-center text-xs font-bold text-[#22C55E]">
                SD
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Samba Dieng</h4>
                <p className="text-xs text-gray-500">Directeur Général, Dieng Corp S.A.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tarifs Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#1F1F1F]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-[#22C55E] uppercase font-mono">
            Tarification transparente
          </h2>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            Un plan adapté à votre niveau de croissance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Plan Gratuit */}
          <div className="bg-[#111111] p-10 rounded-3xl border border-[#1F1F1F] flex flex-col justify-between relative overflow-hidden">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#22C55E] uppercase px-2.5 py-1 rounded-full bg-[#22C55E]/10 font-mono">
                Pour débuter
              </span>
              <h3 className="text-2xl font-bold text-white mt-4">Plan Gratuit</h3>
              <p className="text-sm text-gray-400 mt-2">Pour tester et apprendre les bases de votre gestion.</p>
              
              <div className="mt-6 flex items-baseline">
                <span className="text-4xl font-extrabold text-white">0 €</span>
                <span className="text-sm text-gray-500 ml-2">/ à vie</span>
              </div>

              <div className="mt-8 space-y-4 text-sm text-gray-300">
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Jusqu'à 50 transactions par mois</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Suivi de trésorerie client & stock</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Multi-devises basique</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Export de devis standards</span>
                </div>
              </div>
            </div>

            <button 
              onClick={onGetStarted}
              className="mt-10 w-full py-4 text-center text-sm font-bold text-white bg-[#1F1F1F] rounded-2xl hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              Démarrer gratuitement
            </button>
          </div>

          {/* Plan Pro */}
          <div className="bg-[#111111] p-10 rounded-3xl border-2 border-[#22C55E] flex flex-col justify-between relative overflow-hidden">
            {/* Populaire Badge */}
            <div className="absolute top-0 right-0 bg-[#22C55E] text-black text-[10px] font-bold tracking-wider px-4 py-1.5 uppercase rounded-bl-xl font-mono">
              Populaire
            </div>

            <div>
              <span className="text-xs font-bold tracking-wider text-[#22C55E] uppercase px-2.5 py-1 rounded-full bg-[#22C55E]/10 font-mono">
                Entreprises Actives
              </span>
              <h3 className="text-2xl font-bold text-white mt-4">Plan Pro</h3>
              <p className="text-sm text-gray-400 mt-2">Pour automatiser votre croissance et facturer à grande échelle.</p>
              
              <div className="mt-6 flex items-baseline">
                <span className="text-4xl font-extrabold text-white">29 €</span>
                <span className="text-sm text-gray-500 ml-2">/ par mois</span>
              </div>

              <div className="mt-8 space-y-4 text-sm text-gray-300">
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Sessions & Transactions illimitées</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Numérotation et rapports automatisés</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Factures & Devis avec TVA configurables</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Export PDF illimité & Statistiques avancées</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-4.5 h-4.5 text-[#22C55E] flex-shrink-0" />
                  <span>Support prioritaire par Téléphone & WhatsApp</span>
                </div>
              </div>
            </div>

            <button 
              onClick={onGetStarted}
              className="mt-10 w-full py-4 text-center text-sm font-bold text-black bg-[#22C55E] rounded-2xl hover:bg-[#1ebd55] transition-all shadow-[0_4px_25px_rgba(34,197,94,0.3)] cursor-pointer"
            >
              Obtenir l'accès Pro
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#0A0A0A] border-t border-[#1F1F1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-3">
            <div className="relative w-8 h-8 rounded-full bg-gradient-to-b from-[#E2B352] to-[#A37B24] p-[1.5px]">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                <span className="text-[10px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#F6D365] to-[#D4AF37]">
                  SYD
                </span>
              </div>
            </div>
            <span className="text-sm font-bold text-white">YSD — SaaS Comptabilité</span>
          </div>

          <p className="text-xs text-gray-500 font-mono">
            &copy; 2026 SYD Financial Solutions (YSD). Excellence, Innovation, Engagement.
          </p>
        </div>
      </footer>
    </div>
  );
}
