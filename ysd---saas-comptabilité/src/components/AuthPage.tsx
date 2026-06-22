import React, { useState } from 'react';
import { AppDb } from '../lib/storage';
import { UserProfile, Currency } from '../types';
import { Lock, Mail, Building, Key, Coins, AlertCircle, ArrowLeft } from 'lucide-react';

interface AuthPageProps {
  onAuthSuccess: (user: UserProfile) => void;
  onBackToLanding: () => void;
}

export default function AuthPage({ onAuthSuccess, onBackToLanding }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [currency, setCurrency] = useState<Currency>('XOF');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (isLogin) {
      // Connect
      const user = AppDb.loginUser(email, password);
      if (user) {
        AppDb.setActiveSession(user);
        onAuthSuccess(user);
      } else {
        setError("Identifiants incorrects. Pour tester, vous pouvez utiliser l'adresse test@ysd.com avec le mot de passe 'password'.");
      }
    } else {
      // Register
      if (!businessName) {
        setError("Veuillez renseigner le nom de votre entreprise.");
        return;
      }
      
      const user = AppDb.registerUser(email, password, businessName, currency);
      if (user) {
        setSuccess('Votre compte a été créé avec succès ! Initialisation de vos données...');
        setTimeout(() => {
          AppDb.setActiveSession(user);
          onAuthSuccess(user);
        }, 1500);
      } else {
        setError('Cet e-mail est déjà associé à un compte.');
      }
    }
  };

  const handleFillDemo = () => {
    setEmail('test@ysd.com');
    setPassword('password');
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-white selection:bg-[#22C55E] selection:text-black">
      {/* Return Button */}
      <div className="absolute top-6 left-6">
        <button
          onClick={onBackToLanding}
          className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Retour à l'accueil</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Logo */}
        <div className="inline-flex items-center space-x-3 mb-6">
          <div className="relative w-12 h-12 rounded-full bg-gradient-to-b from-[#E2B352] to-[#A37B24] p-[1.5px] shadow-lg">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
              <span className="text-sm font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#F6D365] to-[#D4AF37]">
                SYD
              </span>
            </div>
          </div>
          <span className="text-2xl font-black tracking-tight text-white">YSD</span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
          {isLogin ? 'Connexion à votre espace client' : 'Créer votre compte gratuit'}
        </h2>
        <p className="text-sm text-gray-400">
          {isLogin ? 'Saisissez vos identifiants pour accéder à votre comptabilité' : 'Commencez à gérer votre entreprise de manière structurée'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-[#111111] py-8 px-6 sm:px-10 rounded-2xl border border-[#1F1F1F] shadow-xl">
          {/* Main Error */}
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-xl flex items-start space-x-2.5">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Main Success */}
          {success && (
            <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3.5 rounded-xl flex items-start space-x-2.5">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5 text-[#22C55E]" />
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                {/* Business Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                    Nom de l'entreprise
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                      <Building className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ex: Dieng & Co"
                      className="block w-full pl-10 pr-3 py-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-sm placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E] focus:ring-1 focus:ring-[#22C55E] transition-all"
                    />
                  </div>
                </div>

                {/* Preferred Currency Selection */}
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                    Devise par défaut
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                      <Coins className="w-4 h-4" />
                    </div>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as Currency)}
                      className="block w-full pl-10 pr-3 py-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-sm text-white focus:outline-none focus:border-[#22C55E] focus:ring-1 focus:ring-[#22C55E] transition-all appearance-none cursor-pointer"
                    >
                      <option value="XOF">FCFA (XOF) - Afrique de l'Ouest</option>
                      <option value="MAD">MAD - Dirham Marocain</option>
                      <option value="USD">USD ($) - Dollar Américain</option>
                      <option value="EUR">EUR (€) - Euro</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                Adresse e-mail
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre-nom@exemple.com"
                  className="block w-full pl-10 pr-3 py-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-sm placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E] focus:ring-1 focus:ring-[#22C55E] transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-sm placeholder-gray-500 text-white focus:outline-none focus:border-[#22C55E] focus:ring-1 focus:ring-[#22C55E] transition-all"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-black bg-[#22C55E] hover:bg-[#1ebd55] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#22C55E] transition-colors shadow-[0_4px_20px_rgba(34,197,94,0.3)] cursor-pointer"
              >
                {isLogin ? 'Se connecter' : "Créer l'espace compta"}
              </button>
            </div>
          </form>

          {/* Quick toggle link */}
          <div className="mt-8 text-center pt-6 border-t border-[#1F1F1F]">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-xs text-[#22C55E] hover:underline font-semibold cursor-pointer"
            >
              {isLogin ? "Nouveau sur YSD ? Créez un compte gratuit" : "Vous avez déjà un compte ? Connectez-vous ici"}
            </button>
          </div>

          {/* Preset Fill Demo Panel */}
          {isLogin && (
            <div className="mt-6 p-4 rounded-xl bg-[#0A0A0A] border border-[#1F1F1F] text-center">
              <p className="text-[11px] text-gray-500 leading-relaxed mb-3 font-mono">
                Pour faire un tour d'horizon rapide de l'application avec des transactions, clients et produits déjà paramétrés :
              </p>
              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex items-center space-x-2 text-xs font-bold text-black bg-gradient-to-r from-[#F6D365] to-[#D4AF37] px-4 py-2.5 rounded-lg hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-md"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Remplir avec le compte Démo</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
