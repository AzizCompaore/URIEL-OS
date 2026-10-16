import React from 'react';
import { AlertCircle, Flame } from 'lucide-react';
import {
  User,
  Program,
  Contact,
  ClientProject,
  Asset,
  Opportunity,
  PaymentScheduleItem,
  AttentionItem,
  KeyFiguresAnalytics,
} from '../../types';
import { VisualIntelligenceRoom } from './VisualIntelligenceRoom';

interface DashboardViewProps {
  currentUser: User;
  programs: Program[];
  contacts: Contact[];
  projects: ClientProject[];
  assets: Asset[];
  opportunities: Opportunity[];
  payments: PaymentScheduleItem[];
  attentionItems: AttentionItem[];
  keyFiguresAnalytics: KeyFiguresAnalytics | null;
  onNavigateTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  attentionItems,
  keyFiguresAnalytics,
  onNavigateTab,
}) => (
  <div className="mx-auto max-w-[1600px] space-y-5">
    <header className="relative overflow-hidden rounded-3xl border border-white bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.035)] sm:p-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9a7b4f]">
            <Flame className="h-4 w-4 fill-[#c5a880] text-[#c5a880]" />
            <span>Système Central Uriel Groupe · Vue {currentUser.roleTitle}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1d1d1f] lg:text-3xl">
            Bonjour, {currentUser.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6e6e73]">
            Retrouvez les indicateurs commerciaux, financiers, immobiliers et clients dans une seule vue.
          </p>
        </div>
        {(currentUser.isSuperAdmin || currentUser.permissions.canManageLeads) && (
          <button
            type="button"
            onClick={() => onNavigateTab('attention')}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#f0d7d7] bg-[#fff7f7] px-4 py-2.5 text-xs font-semibold text-[#9e4f53] transition-colors hover:bg-[#fff0f0] sm:self-auto"
          >
            <AlertCircle className="h-4 w-4" />
            <span>{attentionItems.length} point{attentionItems.length === 1 ? '' : 's'} d’attention</span>
          </button>
        )}
      </div>
    </header>

    {keyFiguresAnalytics ? (
      <VisualIntelligenceRoom analytics={keyFiguresAnalytics} onNavigateTab={onNavigateTab} />
    ) : (
      <div className="rounded-2xl border border-[#e4e6eb] bg-white p-6 text-sm text-[#6e6e73] shadow-sm">
        Les indicateurs sont verrouillés ou indisponibles. Si votre compte y est autorisé, déverrouillez les chiffres depuis la barre supérieure.
      </div>
    )}
  </div>
);
