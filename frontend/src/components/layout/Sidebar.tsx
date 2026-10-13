import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  Users,
  Kanban,
  Building,
  KeyRound,
  GitBranch,
  Coins,
  FileCheck2,
  History
} from 'lucide-react';
import { User } from '../../types';

export type ActiveTab = 
  | 'dashboard'
  | 'attention'
  | 'contacts'
  | 'crm'
  | 'programs'
  | 'assets'
  | 'projects'
  | 'finance'
  | 'documents'
  | 'team'
  | 'audit';

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: string;
  highlight?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  attentionCount: number;
  currentUser: User;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  attentionCount,
  currentUser
}) => {
  const isSuper = currentUser.isSuperAdmin || currentUser.permissions?.canManageUsers;

  const navSections: NavSection[] = [
    {
      title: 'PILOTAGE STRATÉGIQUE',
      items: [
        { id: 'dashboard', label: 'Tableau de Bord & Cockpit', icon: LayoutDashboard },
        { 
          id: 'attention', 
          label: 'Centre d\'Attention', 
          icon: ShieldAlert, 
          badge: attentionCount > 0 ? attentionCount : undefined,
          badgeColor: 'bg-rose-500 text-white'
        },
      ]
    },
    {
      title: 'RELATION CLIENT & AFFAIRES',
      items: [
        { id: 'contacts', label: 'Contacts 360° (Diaspora)', icon: Users },
        { id: 'crm', label: 'Pipeline Commercial VEFA', icon: Kanban },
        { id: 'projects', label: 'Parcours d\'Excellence (8 étapes)', icon: GitBranch },
      ]
    },
    {
      title: 'PROGRAMMES & FONCIER',
      items: [
        { id: 'programs', label: 'Programmes de Construction', icon: Building },
        { id: 'assets', label: 'Lots & Biens', icon: KeyRound },
      ]
    },
    {
      title: 'FINANCE & CONFORMITÉ',
      items: [
        { id: 'finance', label: 'Finance & Échéanciers VEFA', icon: Coins },
        { id: 'documents', label: 'Coffre-fort GED & Légal', icon: FileCheck2 },
      ]
    },
    {
      title: 'GOUVERNANCE & SYSTÈME',
      items: [
        { 
          id: 'team', 
          label: 'Équipe & Habilitations', 
          icon: Users,
          highlight: isSuper 
        },
        { id: 'audit', label: 'Audit Trail & Sécurité', icon: History },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-[#fbfbfd] border-r border-black/[0.06] flex flex-col justify-between h-[calc(100vh-57px)] sticky top-[57px] select-none text-[#1d1d1f]">
      <div className="overflow-y-auto py-5 px-3 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx}>
            <div className="px-3 mb-1.5 text-[10px] font-bold text-[#86868b] tracking-wider uppercase">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-white text-[#1d1d1f] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-black/[0.04]'
                        : 'text-[#515154] hover:bg-black/[0.03] hover:text-[#1d1d1f]'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-[#b89150]' : 'text-[#86868b] group-hover:text-[#1d1d1f]'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      {item.badge !== undefined && (
                        <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${item.badgeColor || 'bg-slate-200 text-slate-700'}`}>
                          {item.badge}
                        </span>
                      )}
                      {item.highlight && !isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-black/[0.05] bg-[#fbfbfd]">
        <div className="flex items-center space-x-2.5 p-2 rounded-xl bg-white border border-black/[0.04] shadow-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#1d1d1f] truncate">Instance Uriel OS</div>
            <div className="text-[10px] text-[#86868b] truncate">Plateforme Sécurisée v1.0</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
