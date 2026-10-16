import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import urielLogo from '../../assets/Logo Uriel Groupe.webp';

interface LoginViewProps {
  error: string;
  onLogin: (email: string, password: string) => Promise<void>;
}

export const LoginView: React.FC<LoginViewProps> = ({ error, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onLogin(email.trim().toLowerCase(), password);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f5f7] lg:grid lg:grid-cols-2">
      <section className="relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden border-b border-black/[0.06] bg-white px-7 py-8 text-[#1d1d1f] sm:px-12 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-14 lg:py-12 xl:px-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_12%,rgba(197,168,128,0.12),transparent_38%),linear-gradient(145deg,#ffffff_10%,#fbfaf8_58%,#f7f5f1_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-16 -z-10 h-[27rem] w-[27rem] rounded-full border border-[#c5a880]/20 lg:right-[-7rem] lg:top-[13%]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-32 -z-10 h-[19rem] w-[19rem] rounded-full border border-[#c5a880]/15 lg:right-[-3rem] lg:top-[19%]" />

        <div className="flex items-center gap-4">
          <img src={urielLogo} alt="Logo Uriel Group" className="h-[70px] w-[70px] rounded-2xl object-cover shadow-[0_2px_8px_rgba(0,0,0,0.12)] sm:h-[82px] sm:w-[82px]" />
          <div>
            <p className="text-lg font-bold tracking-tight sm:text-xl">URIEL <span className="text-[#9a7b4f]">OS</span></p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#86868b]">Système central</p>
          </div>
        </div>

        <div className="hidden max-w-xl py-16 lg:block">
          <div className="mb-6 h-px w-14 bg-gradient-to-r from-[#d6bd91] to-transparent" />
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a7b4f]">Investir · Bâtir · Pérenniser</p>
          <h2 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
            La vision du groupe.<br />
            <span className="font-light text-[#6e6e73]">Au même endroit.</span>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-[#6e6e73]">
            Retrouvez votre espace de travail et les outils dédiés à votre mission au sein d’Uriel Groupe.
          </p>
        </div>

        <div className="mt-7 max-w-sm lg:hidden">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b4f]">Investir · Bâtir · Pérenniser</p>
          <p className="mt-2 text-lg font-semibold tracking-tight text-[#1d1d1f]">La vision du groupe. <span className="font-light text-[#6e6e73]">Au même endroit.</span></p>
        </div>

        <div className="hidden items-center gap-2 text-[11px] text-[#86868b] lg:flex">
          <ShieldCheck className="h-4 w-4 text-[#9a7b4f]" />
          <span>Accès réservé aux collaborateurs autorisés</span>
        </div>
      </section>

      <section className="flex min-h-[calc(100vh-300px)] items-center justify-center px-6 py-12 sm:px-10 lg:min-h-screen lg:px-12 xl:px-20">
        <div className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-2 rounded-[2rem] border border-black/[0.05] bg-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.045)] duration-500 sm:p-9">
          <div className="mb-9">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e8e1d5] bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#80663b] shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              Connexion sécurisée
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#1d1d1f] sm:text-[2.15rem]">Ravi de vous revoir.</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#77756f]">Connectez-vous avec les identifiants fournis par l’administratrice.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-xs font-semibold text-[#33312d]">Adresse e-mail</label>
              <div className="relative">
                <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#a29b8e]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nom@urielgroupe.com"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  className="h-[54px] w-full rounded-2xl border border-[#e6e2da] bg-white pl-11 pr-4 text-sm text-[#1d1d1f] shadow-[0_2px_8px_rgba(30,25,15,0.025)] outline-none transition-all placeholder:text-[#b7b3ab] hover:border-[#d5c8b1] focus:border-[#b79866] focus:ring-4 focus:ring-[#c5a880]/15"
                />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#33312d]">Mot de passe</label>
              </div>
              <div className="relative">
                <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#a29b8e]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Saisissez votre mot de passe"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  className="h-[54px] w-full rounded-2xl border border-[#e6e2da] bg-white pl-11 pr-12 text-sm text-[#1d1d1f] shadow-[0_2px_8px_rgba(30,25,15,0.025)] outline-none transition-all placeholder:text-[#b7b3ab] hover:border-[#d5c8b1] focus:border-[#b79866] focus:ring-4 focus:ring-[#c5a880]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[#8c887f] transition-colors hover:bg-[#f5f2ec] hover:text-[#54462f] focus:outline-none focus:ring-2 focus:ring-[#c5a880]/40"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1d1d1f] px-4 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_8px_18px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-4 focus:ring-[#c5a880]/30 disabled:translate-y-0 disabled:cursor-wait disabled:opacity-65"
            >
              <span>{isSubmitting ? 'Connexion en cours…' : 'Accéder à mon espace'}</span>
              {!isSubmitting && <ArrowRight className="h-4 w-4 text-[#d6bd91] transition-transform group-hover:translate-x-1" />}
              {isSubmitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
            </button>
          </form>

          <div className="mt-8 flex items-start gap-3 border-t border-[#e8e4dc] pt-5">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#9a7b4f]" />
            <p className="text-[11px] leading-relaxed text-[#8b8881]">
              Votre accès est personnel et protégé. Pour toute difficulté de connexion, rapprochez-vous de l’administratrice.
            </p>
          </div>

          <p className="mt-9 text-center text-[10px] font-medium tracking-wide text-[#aaa69e]">
            © {new Date().getFullYear()} URIEL GROUPE · TOUS DROITS RÉSERVÉS
          </p>
        </div>
      </section>
    </main>
  );
};
