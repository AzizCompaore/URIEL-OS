import React, { useState } from 'react';
import { 
  Search, 
  Building2, 
  ChevronDown, 
  ShieldAlert,
  Flame,
  LogOut,
  LockKeyhole,
  UnlockKeyhole
} from 'lucide-react';
import { User, OrganizationCode, OrganizationUnit } from '../../types';

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
  figuresUnlocked: boolean;
  onUnlockFigures: () => void;
  selectedOrg: OrganizationCode | 'ALL';
  onSelectOrg: (org: OrganizationCode | 'ALL') => void;
  orgs: OrganizationUnit[];
  attentionCount: number;
  onOpenAttentionCenter: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onLogout,
  figuresUnlocked,
  onUnlockFigures,
  selectedOrg,
  onSelectOrg,
  orgs,
  attentionCount,
  onOpenAttentionCenter,
  searchQuery,
  onSearchChange
}) => {
  const [showOrgMenu, setShowOrgMenu] = useState(false);

  const currentOrgLabel = selectedOrg === 'ALL' 
    ? 'Toutes les structures' 
    : orgs.find(o => o.code === selectedOrg)?.name || selectedOrg;

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl text-[#1d1d1f] border-b border-black/[0.06] transition-all">
      <div className="flex items-center justify-between px-6 py-2.5 max-w-[1700px] mx-auto">
        {/* Brand & Organization Selector */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#dfcaaa] via-[#c5a880] to-[#b39162] flex items-center justify-center shadow-xs">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[17px] font-bold tracking-tight text-[#1d1d1f]">URIEL <span className="text-[#a6824b]">OS</span></span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60">
                  Système Central
                </span>
              </div>
              <p className="text-[11px] text-[#86868b] hidden sm:block font-normal">Investir · Bâtir · Pérenniser l'Excellence</p>
            </div>
          </div>

          {/* Org Filter Switcher (Apple Segments style) */}
          <div className="relative">
            <button
              onClick={() => setShowOrgMenu(!showOrgMenu)}
              className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1d1d1f] transition-all border border-black/[0.04]"
            >
              <Building2 className="w-3.5 h-3.5 text-[#86868b]" />
              <span className="font-semibold">{currentOrgLabel}</span>
              <ChevronDown className="w-3 h-3 text-[#86868b]" />
            </button>

            {showOrgMenu && (
              <div className="absolute left-0 mt-2 w-64 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3.5 py-1.5 text-[10px] font-bold text-[#86868b] uppercase tracking-wider">
                  Pôle / Structure Opérationnelle
                </div>
                {orgs.map(org => (
                  <button
                    key={org.id}
                    onClick={() => { onSelectOrg(org.code); setShowOrgMenu(false); }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between hover:bg-[#f2f2f7] transition-colors ${selectedOrg === org.code ? 'text-[#a6824b] font-bold bg-[#fbf9f5]' : 'text-[#1d1d1f]'}`}
                  >
                    <div>
                      <div className="font-medium">{org.name}</div>
                      <div className="text-[10px] text-[#86868b]">{org.country === 'CI' ? 'Côte d\'Ivoire' : org.country === 'FR' ? 'France' : 'International'}</div>
                    </div>
                    {selectedOrg === org.code && <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880]"></span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Global Search Bar (iPhone Spotlight style) */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-[#86868b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher dans les données saisies..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#f2f2f7] hover:bg-[#e5e5ea]/80 focus:bg-white text-xs text-[#1d1d1f] placeholder-[#86868b] rounded-full border border-transparent focus:border-black/[0.1] focus:ring-2 focus:ring-black/[0.04] transition-all outline-none"
            />
          </div>
        </div>

        {/* Actions & Account */}
        <div className="flex items-center space-x-2.5">
          {/* Attention Center Button (Apple Alert Pill) */}
          <button
            onClick={onOpenAttentionCenter}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 transition-colors text-xs font-semibold border border-rose-200/60 shadow-xs"
            title="Accéder au Centre d'Attention"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">Attention</span>
            {attentionCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                {attentionCount}
              </span>
            )}
          </button>

          <button
            onClick={onUnlockFigures}
            disabled={!currentUser.permissions.canViewKeyFigures}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] disabled:opacity-50 disabled:cursor-not-allowed text-[#1d1d1f] border border-black/[0.04] transition-all text-xs font-semibold"
            title={currentUser.permissions.canViewKeyFigures ? 'Saisir votre code pour afficher les montants et prix' : 'Votre compte ne dispose pas du droit de consulter les chiffres'}
          >
            {figuresUnlocked ? <UnlockKeyhole className="w-3.5 h-3.5 text-emerald-700" /> : <LockKeyhole className="w-3.5 h-3.5 text-[#86868b]" />}
            <span className="hidden sm:inline">{figuresUnlocked ? 'Chiffres visibles' : 'Chiffres masqués'}</span>
          </button>

          <div className="flex items-center space-x-2 pl-1">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-7 h-7 rounded-full object-cover shadow-xs" />
            <div className="text-left hidden lg:block">
              <div className="text-xs font-bold text-[#1d1d1f] leading-none">{currentUser.name}</div>
              <div className="text-[10px] text-[#86868b] leading-tight font-medium">{currentUser.roleTitle}</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="p-2 rounded-full text-[#86868b] hover:text-rose-700 hover:bg-rose-50 transition-colors"
            title="Se déconnecter"
            aria-label="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
