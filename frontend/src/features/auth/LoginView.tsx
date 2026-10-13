import React, { useState } from 'react';
import { Flame, LockKeyhole } from 'lucide-react';

interface LoginViewProps {
  error: string;
  onLogin: (email: string, password: string) => Promise<void>;
}

export const LoginView: React.FC<LoginViewProps> = ({ error, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onLogin(email, password);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f5f7] flex items-center justify-center p-5">
      <section className="w-full max-w-md bg-white rounded-3xl border border-black/[0.06] shadow-[0_8px_40px_rgba(0,0,0,0.08)] p-8">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#dfcaaa] via-[#c5a880] to-[#b39162] flex items-center justify-center">
            <Flame className="w-6 h-6 text-white fill-white" />
          </div>
          <div>
            <div className="text-xl font-bold tracking-tight text-[#1d1d1f]">URIEL <span className="text-[#a6824b]">OS</span></div>
            <div className="text-xs text-[#86868b]">Connexion sécurisée</div>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#1d1d1f]">Accéder à votre espace</h1>
          <p className="text-sm text-[#86868b] mt-1">Connectez-vous avec les identifiants fournis par l’administratrice.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">Adresse e-mail</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={event => setEmail(event.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#c5a880]/30"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">Mot de passe</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#c5a880]/30"
            />
          </div>

          {error && <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1d1d1f] hover:bg-black text-white text-sm font-semibold disabled:opacity-60"
          >
            <LockKeyhole className="w-4 h-4 text-[#c5a880]" />
            <span>{isSubmitting ? 'Connexion…' : 'Se connecter'}</span>
          </button>
        </form>
      </section>
    </main>
  );
};
