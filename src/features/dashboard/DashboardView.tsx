import React, { useState } from 'react';
import { 
  Building2, 
  TrendingUp, 
  Users, 
  Coins, 
  CheckCircle2, 
  ArrowUpRight, 
  HardHat, 
  Flame,
  AlertCircle,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { 
  User, 
  Program, 
  Contact, 
  ClientProject, 
  Asset, 
  Opportunity, 
  PaymentScheduleItem, 
  AttentionItem,
} from '../../types';
import { formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';
import { VisualIntelligenceRoom } from './VisualIntelligenceRoom';
import { SensitiveAmount, useKeyFiguresVisible } from '../security/KeyFiguresContext';

interface DashboardViewProps {
  currentUser: User;
  programs: Program[];
  contacts: Contact[];
  projects: ClientProject[];
  assets: Asset[];
  opportunities: Opportunity[];
  payments: PaymentScheduleItem[];
  attentionItems: AttentionItem[];
  onNavigateTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  programs,
  contacts,
  projects,
  assets,
  opportunities,
  payments,
  attentionItems,
  onNavigateTab
}) => {
  const [activeMode, setActiveMode] = useState<'VISUAL' | 'OVERVIEW'>('VISUAL');
  const figuresVisible = useKeyFiguresVisible();

  const totalVolumeEur = opportunities.reduce((acc, o) => acc + o.amountEur, 0);
  const wonVolumeEur = opportunities
    .filter(o => o.stage === 'RESERVATION_SIGNEE' || o.stage === 'ACTE_NOTARIE' || o.stage === 'GAGNE')
    .reduce((acc, o) => acc + o.amountEur, 0);

  const totalCollectedEur = payments
    .reduce((acc, p) => acc + p.paidAmountEur, 0);

  const totalAssets = assets.length;
  const soldAssets = assets.filter(a => ['SOLD', 'RESERVED'].includes(a.status)).length;
  const commercializationRate = totalAssets ? Math.round((soldAssets / totalAssets) * 100) : 0;

  const rentierCount = projects.filter(p => p.archetype === 'RENTIER').length;
  const promoterCount = projects.filter(p => p.archetype === 'PROMOTEUR').length;
  const activeProgram = programs[0];
  const nextPayment = payments.filter(payment => payment.status !== 'PAID')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Welcome Banner - Apple White Luxe */}
      <div className="bg-white p-7 rounded-3xl border border-black/[0.06] shadow-[0_4px_24px_rgba(0,0,0,0.03)] relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#9a7b4f]">
              <Flame className="w-4 h-4 fill-[#c5a880] text-[#c5a880]" />
              <span>Système Central Uriel Groupe · Vue {currentUser.roleTitle}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#1d1d1f]">
              Bonjour, {currentUser.name}
            </h1>
            <p className="text-sm text-[#86868b] max-w-2xl leading-relaxed">
              Suivi des programmes, contacts, dossiers et finances à partir des informations saisies dans l’application.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Switcher */}
            <div className="flex items-center p-1 bg-[#f4f4f7] rounded-full border border-black/[0.04]">
              <button
                onClick={() => setActiveMode('VISUAL')}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-all flex items-center space-x-1.5 ${
                  activeMode === 'VISUAL' 
                    ? 'bg-[#1d1d1f] text-white shadow-xs' 
                    : 'text-[#86868b] hover:text-[#1d1d1f]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Salle de Visualisation</span>
              </button>

              <button
                onClick={() => setActiveMode('OVERVIEW')}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-all flex items-center space-x-1.5 ${
                  activeMode === 'OVERVIEW' 
                    ? 'bg-[#1d1d1f] text-white shadow-xs' 
                    : 'text-[#86868b] hover:text-[#1d1d1f]'
                }`}
              >
                <span>Synthèse Opérationnelle</span>
              </button>
            </div>

            <button
              onClick={() => onNavigateTab('attention')}
              className="px-4 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200/70 transition-all text-xs font-semibold flex items-center space-x-2 shadow-xs"
            >
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>{attentionItems.length} urgences</span>
            </button>
          </div>
        </div>
      </div>

      {activeMode === 'VISUAL' && (
        <VisualIntelligenceRoom
          assets={assets}
          contacts={contacts}
          opportunities={opportunities}
          payments={payments}
          projects={projects}
          onNavigateTab={onNavigateTab}
        />
      )}

      {activeMode === 'OVERVIEW' && (
        <div className="space-y-6">

      {/* Primary KPI Cards - Crisp Apple White */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Chiffre d'Affaires Réservé */}
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#86868b] text-xs font-medium mb-1.5">
            <span>Volume Réservé / Acté</span>
            <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1d1d1f] tracking-tight">
            <SensitiveAmount>{formatCurrencyEur(wonVolumeEur)}</SensitiveAmount>
          </div>
          <div className="text-xs text-[#86868b] mt-2 flex items-center justify-between">
            <span>Pipeline : <SensitiveAmount>{formatCurrencyEur(totalVolumeEur)}</SensitiveAmount></span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full text-[11px]">
              {figuresVisible ? `${opportunities.length} opps` : '••••••'}
            </span>
          </div>
        </div>

        {/* KPI 2: Fonds Encaissés VEFA */}
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#86868b] text-xs font-medium mb-1.5">
            <span>Fonds Encaissés (VEFA)</span>
            <div className="w-7 h-7 rounded-full bg-amber-50 text-[#b89150] flex items-center justify-center">
              <Coins className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1d1d1f] tracking-tight">
            <SensitiveAmount>{formatCurrencyEur(totalCollectedEur)}</SensitiveAmount>
          </div>
          <div className="text-xs text-[#86868b] mt-2 flex items-center justify-between">
            <span><SensitiveAmount>{formatCurrencyXof(totalCollectedEur * 655.957)}</SensitiveAmount></span>
            <span className="text-[#86868b] font-medium text-[11px]">Séquestres</span>
          </div>
        </div>

        {/* KPI 3: Lot commercialization */}
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#86868b] text-xs font-medium mb-1.5">
            <span>Commercialisation des lots</span>
            <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1d1d1f] tracking-tight">
            {figuresVisible ? `${commercializationRate}%` : '••••••'}
          </div>
          <div className="text-xs text-[#86868b] mt-2 flex items-center justify-between">
            <span>{figuresVisible ? `${soldAssets} / ${totalAssets} lots` : '•••••• lots'}</span>
            <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded-full text-[11px]">Tous programmes</span>
          </div>
        </div>

        {/* KPI 4: Portefeuille Diaspora */}
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#86868b] text-xs font-medium mb-1.5">
            <span>Contacts & Investisseurs</span>
            <div className="w-7 h-7 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#1d1d1f] tracking-tight">
            {figuresVisible ? `${contacts.length} fiches` : '••••••'}
          </div>
          <div className="text-xs text-[#86868b] mt-2 flex items-center justify-between">
            <span>{figuresVisible ? `${rentierCount} rentiers · ${promoterCount} promoteurs` : '••••••'}</span>
            <span className="text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded-full text-[11px]">Diaspora</span>
          </div>
        </div>
      </div>

      {/* Two Column Section: Project Spotlight & Active Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Program and portfolio summary */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/60 flex items-center justify-center text-[#9a7b4f]">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-bold text-[#1d1d1f]">{figuresVisible ? (activeProgram?.name || 'Aucun programme enregistré') : 'Informations de programme masquées'}</h3>
                  {figuresVisible && activeProgram && <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60 uppercase">{activeProgram.status.replaceAll('_', ' ')}</span>}
                </div>
                <p className="text-xs text-[#86868b]">
                  {figuresVisible ? (activeProgram ? `${activeProgram.locationCity || 'Ville non renseignée'} · ${activeProgram.locationCountry || 'Pays non renseigné'}` : 'Ajoutez les informations de programme depuis la rubrique Programmes.') : 'Déverrouillez les chiffres pour consulter les détails du programme.'}
                </p>
              </div>
            </div>

          </div>

          {/* Key Facts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
              <div className="text-[11px] text-[#86868b] font-medium">Lots Attribués</div>
              <div className="text-lg font-bold text-[#1d1d1f] mt-1">{figuresVisible ? `${soldAssets} / ${totalAssets} lots` : '••••••'}</div>
              <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">{figuresVisible ? `${Math.max(0, totalAssets - soldAssets)} disponibles/non attribués` : '••••••'}</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
              <div className="text-[11px] text-[#86868b] font-medium">Prochaine Échéance VEFA</div>
              <div className="text-lg font-bold text-[#1d1d1f] mt-1">{!figuresVisible ? '••••••' : nextPayment ? new Date(nextPayment.dueDate).toLocaleDateString('fr-FR') : 'Aucune'}</div>
              <div className="text-[10px] text-[#86868b] mt-0.5">{!figuresVisible ? '••••••' : nextPayment?.label || 'Échéance non enregistrée'}</div>
            </div>
          </div>
        </div>

        {/* Right Column: Quick Attention & Alert Stack */}
        <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#1d1d1f] flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                <span>Points d'Attention Urgents</span>
              </h3>
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/50">
                {attentionItems.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {attentionItems.slice(0, 3).map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onNavigateTab(item.targetModule)}
                  className="p-3 rounded-2xl border border-black/[0.04] bg-[#f9f9fb] hover:bg-white hover:border-black/[0.1] hover:shadow-xs cursor-pointer transition-all space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      item.priority === 'CRITIQUE' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.priority}
                    </span>
                    <span className="text-[10px] text-[#86868b]">{new Date(item.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="text-xs font-bold text-[#1d1d1f] line-clamp-1">{item.title}</div>
                  <div className="text-[11px] text-[#86868b] line-clamp-1">{item.description}</div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('attention')}
            className="w-full py-2.5 text-xs font-semibold text-center rounded-full bg-[#1d1d1f] hover:bg-black text-white transition-colors shadow-xs"
          >
            Accéder aux décisions prioritaires
          </button>
        </div>
      </div>

      {/* Excellence Path Journey Overview */}
      <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#1d1d1f]">Le Parcours d'Excellence Uriel Group (8 Étapes)</h3>
            <p className="text-xs text-[#86868b]">
              Méthodologie d'accompagnement de la diaspora du besoin initial jusqu'à la valorisation
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('projects')}
            className="text-xs font-semibold text-[#8c6b34] hover:text-[#6b5024] flex items-center space-x-1"
          >
            <span>Voir tous les projets ({projects.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2 pt-2">
          {[
            { num: 1, title: 'Comprendre', count: projects.filter(p => p.currentStep === 1).length },
            { num: 2, title: 'Solvabilité', count: projects.filter(p => p.currentStep === 2).length },
            { num: 3, title: 'Orientation', count: projects.filter(p => p.currentStep === 3).length },
            { num: 4, title: 'Financer', count: projects.filter(p => p.currentStep === 4).length },
            { num: 5, title: 'Sécuriser', count: projects.filter(p => p.currentStep === 5).length },
            { num: 6, title: 'Acquérir', count: projects.filter(p => p.currentStep === 6).length },
            { num: 7, title: 'Chantier', count: projects.filter(p => p.currentStep === 7).length },
            { num: 8, title: 'Patrimoine', count: projects.filter(p => p.currentStep === 8).length },
          ].map((s) => (
            <div 
              key={s.num} 
              onClick={() => onNavigateTab('projects')}
              className="p-3 rounded-2xl bg-[#f9f9fb] hover:bg-white border border-black/[0.04] hover:border-black/[0.08] hover:shadow-xs cursor-pointer transition-all text-center space-y-1.5"
            >
              <div className="w-6 h-6 mx-auto rounded-full bg-white border border-black/[0.08] text-[#1d1d1f] text-[10px] font-bold flex items-center justify-center shadow-2xs">
                {s.num}
              </div>
              <div className="text-xs font-semibold text-[#1d1d1f] truncate">{s.title}</div>
              <div className="text-[10px] text-[#86868b] font-medium">
                {figuresVisible ? `${s.count} dossier${s.count > 1 ? 's' : ''}` : '••••••'}
              </div>
            </div>
          ))}
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
