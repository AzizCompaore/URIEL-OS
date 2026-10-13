import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  ShieldCheck, 
  RefreshCw
} from 'lucide-react';
import { User, Contact, Program, ClientProject, PaymentScheduleItem, AttentionItem } from '../../types';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  contacts: Contact[];
  programs: Program[];
  projects: ClientProject[];
  payments: PaymentScheduleItem[];
  attentionItems: AttentionItem[];
  initialPrompt?: string;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  contacts,
  programs,
  projects,
  payments,
  attentionItems,
  initialPrompt
}) => {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string; time: string }>>([
    {
      sender: 'assistant',
      text: `Bonjour ${currentUser.name}. Je suis **URIEL AI COPILOT**, l'assistant d'aide à la décision du Groupe. J'ai accès aux indicateurs consolidés d'Uriel Groupe, d'ImmoDiaspo et d'Uriel Group Afrique. Comment puis-je vous éclairer aujourd'hui ?`,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    { label: '📊 Synthèse Direction', prompt: 'Fais-moi une synthèse exécutive de la santé globale d\'Uriel Groupe : commercialisation de NOEMA, santé financière et avancement des chantiers.' },
    { label: '🚨 Actions Prioritaires', prompt: 'Quels sont les blocages prioritaires identifiés dans le Centre d\'Attention et quelles décisions la direction doit-elle trancher ?' },
    { label: '🎯 Next Best Action', prompt: 'Analyse les prospects récents du site NOEMA et recommande les actions prioritaires de relance pour l\'équipe commerciale.' },
    { label: '🏗️ Chantier Cocody', prompt: 'Quel est l\'état d\'avancement physique du gros œuvre de la Résidence NOEMA et les prochaines étapes de livraison ?' }
  ];

  const handleSend = async (textToSend?: string) => {
    const promptText = textToSend || input;
    if (!promptText.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: promptText,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const context = {
        currentUser: { name: currentUser.name, role: currentUser.role, org: currentUser.organizationCode },
        stats: {
          contactsCount: contacts.length,
          projectsCount: projects.length,
          attentionCount: attentionItems.length,
          programs: programs.map(p => ({ name: p.name, status: p.status, collected: p.revenueCollectedEur, target: p.budgetTargetEur })),
          overduePaymentsCount: payments.filter(p => p.status === 'OVERDUE').length
        }
      };

      const res = await fetch('/api/v1/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          context,
          userRole: currentUser.role
        })
      });

      const data = await res.json();

      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: data.response || 'Analyse indisponible.',
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: `Désolé, une erreur est survenue lors de la communication avec le moteur d'intelligence Uriel OS (${err.message}).`,
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white/95 backdrop-blur-2xl text-[#1d1d1f] shadow-2xl border-l border-black/[0.08] flex flex-col justify-between animate-in slide-in-from-right duration-200">
      {/* Drawer Header - Apple Siri / Intelligence Style */}
      <div className="p-4 bg-white/80 backdrop-blur-xl border-b border-black/[0.06] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#dfcaaa] via-[#c5a880] to-[#b39162] flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h3 className="font-bold text-sm tracking-tight text-[#1d1d1f]">URIEL AI COPILOT</h3>
              <span className="text-[9px] font-semibold uppercase px-2 py-0.2 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60 font-mono">
                Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-[11px] text-[#86868b]">Assistant décisionnel Uriel Groupe</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#86868b] hover:text-[#1d1d1f] flex items-center justify-center transition-colors text-xs font-bold"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* Quick Suggestion Chips */}
        <div className="space-y-1.5 pb-2 border-b border-black/[0.04]">
          <div className="text-[10px] font-bold text-[#86868b] uppercase tracking-wider">
            Analyses suggérées :
          </div>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.prompt)}
                className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] border border-black/[0.04] text-[#1d1d1f] transition-all text-left"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Message bubbles */}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col space-y-1 ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`p-3.5 rounded-2xl max-w-[90%] leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#1d1d1f] text-white font-medium rounded-tr-xs shadow-xs'
                  : 'bg-[#f9f9fb] text-[#1d1d1f] border border-black/[0.05] rounded-tl-xs whitespace-pre-line shadow-2xs'
              }`}
            >
              {m.text}
            </div>
            <span className="text-[9px] text-[#86868b] px-1">{m.time}</span>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-[#86868b] text-xs bg-[#f9f9fb] p-3 rounded-2xl border border-black/[0.04]">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#c5a880]" />
            <span>Uriel AI Copilot analyse les données du système...</span>
          </div>
        )}
      </div>

      {/* Input Box - Apple iMessage style */}
      <div className="p-4 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Posez une question sur NOEMA, les échéances, un client..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-[#f2f2f7] border border-transparent focus:bg-white focus:border-black/[0.1] rounded-full px-4 py-2.5 text-xs text-[#1d1d1f] placeholder-[#86868b] focus:outline-none transition-all"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="w-9 h-9 rounded-full bg-[#1d1d1f] hover:bg-black text-white flex items-center justify-center transition-all disabled:opacity-40 shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-[#86868b] px-2">
          <span className="flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Ségrégation RBAC active</span>
          </span>
          <span>IA = Copilote · Base = Vérité</span>
        </div>
      </div>
    </div>
  );
};
