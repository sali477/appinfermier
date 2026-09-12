import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowLeft, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';

export default function AdminLoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanIdentifier = identifier.trim();
    const cleanPassword = password.trim();

    if (!cleanIdentifier || !cleanPassword) {
      setError("Veuillez saisir votre identifiant (ou email) et votre mot de passe");
      return;
    }

    // Email format validation: If user entered an email containing '@', validate generic syntax
    // Supports all valid domains: @gmail.com, @outlook.com, @company.ma, @company.com, @domain.fr, etc.
    if (cleanIdentifier.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanIdentifier)) {
        setError("Format d'email invalide. Veuillez saisir une adresse email valide.");
        return;
      }
    }

    setError('');
    setLoading(true);

    const res = await login(cleanIdentifier, cleanPassword);
    setLoading(false);

    if (res.success) {
      navigate('/admin/dashboard');
    } else {
      setError(res.message || "Identifiants incorrects ou compte administrateur non autorisé");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden" dir="rtl">
      {/* Ambient background glows */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-primary-blue/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-dark-blue/30 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10 space-y-6">
        
        {/* Top Official Logo */}
        <div className="text-center space-y-3">
          <div className="flex justify-center pb-2">
            <Logo size="normal" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Espace Administration</h2>
          <p className="text-xs text-slate-500">
            فضاء الإدارة المركزية - المعهد الإفريقي للتكوين الشبه طبي
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Form: Email or Username + Password + Se connecter */}
        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" dir="ltr">
              Email / Identifiant
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@iafpp.ac.ma ou admin"
                className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white text-left font-mono"
                dir="ltr"
                autoComplete="username"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5" dir="ltr">
              Mot de passe / Code Admin
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white text-left font-mono"
                dir="ltr"
                autoComplete="current-password"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-dark-blue hover:bg-primary-blue text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span>Vérification des accès...</span>
            ) : (
              <>
                <span>Se connecter</span>
                <ArrowLeft className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center">
          <Link
            to="/"
            className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            ← Retour au site web
          </Link>
        </div>

      </div>
    </div>
  );
}
