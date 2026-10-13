import React, { useState } from 'react';
import { KeyRound, X } from 'lucide-react';

interface FigureCodeModalProps {
  onClose: () => void;
  onUnlock: (code: string) => Promise<void>;
}

export const FigureCodeModal: React.FC<FigureCodeModalProps> = ({ onClose, onUnlock }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onUnlock(code);
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : 'Impossible de vérifier le code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="figure-code-title" className="w-full max-w-sm bg-white rounded-3xl border border-black/[0.08] shadow-2xl p-6">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] text-[#9a7b4f] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 id="figure-code-title" className="font-bold text-[#1d1d1f]">Déverrouiller les chiffres</h2>
              <p className="text-xs text-[#86868b] mt-0.5">Votre code personnel à 6 chiffres</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-[#f2f2f7]" aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            pattern="[0-9]{6}"
            minLength={6}
            maxLength={6}
            required
            value={code}
            onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-label="Code personnel à six chiffres"
            className="w-full px-4 py-3 rounded-xl border border-black/10 text-center text-xl tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-[#c5a880]/30"
          />
          {error && <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className="w-full px-4 py-3 rounded-xl bg-[#1d1d1f] hover:bg-black text-white text-sm font-semibold disabled:opacity-50"
          >
            {busy ? 'Vérification…' : 'Afficher les montants et prix'}
          </button>
        </form>
      </section>
    </div>
  );
};
