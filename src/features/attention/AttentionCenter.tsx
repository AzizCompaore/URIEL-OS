import React from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Building,
  PhoneCall,
  Coins,
  FileCheck
} from 'lucide-react';
import { AttentionItem, User } from '../../types';
import { formatDate } from '../../utils/formatters';

interface AttentionCenterProps {
  items: AttentionItem[];
  onResolveItem: (itemId: string, note?: string) => void;
  onNavigateToModule: (module: string, targetId: string) => void;
  currentUser: User;
}

export const AttentionCenter: React.FC<AttentionCenterProps> = ({
  items,
  onResolveItem,
  onNavigateToModule,
  currentUser
}) => {
  const criticalCount = items.filter(i => i.priority === 'CRITIQUE').length;
  const highCount = items.filter(i => i.priority === 'HAUTE').length;
  const mediumCount = items.filter(i => i.priority === 'MOYENNE').length;

  const getCategoryIcon = (category: AttentionItem['category']) => {
    switch (category) {
      case 'FINANCE': return Coins;
      case 'KYC_LEGAL': return FileCheck;
      case 'COMMERCIAL': return PhoneCall;
      case 'CHANTIER': return Building;
    }
  };

  const getPriorityBadge = (priority: AttentionItem['priority']) => {
    switch (priority) {
      case 'CRITIQUE':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">CRITIQUE</span>;
      case 'HAUTE':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/60">PRIORITAIRE</span>;
      case 'MOYENNE':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200/60">SUIVI</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header Banner - Apple Clean White */}
      <div className="bg-white p-7 rounded-3xl border border-black/[0.06] shadow-[0_4px_24px_rgba(0,0,0,0.03)] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-3 mb-1.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200/60 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Centre d'Attention</h1>
                <p className="text-xs text-[#86868b]">
                  Vue consolidée des actions prioritaires et blocages nécessitant une décision immédiate
                </p>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-[#f9f9fb] border border-black/[0.04] text-center min-w-[70px]">
              <div className="text-xl font-bold text-rose-600">{criticalCount}</div>
              <div className="text-[10px] text-[#86868b] uppercase font-semibold">Critiques</div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#f9f9fb] border border-black/[0.04] text-center min-w-[70px]">
              <div className="text-xl font-bold text-amber-600">{highCount}</div>
              <div className="text-[10px] text-[#86868b] uppercase font-semibold">Prioritaires</div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#f9f9fb] border border-black/[0.04] text-center min-w-[70px]">
              <div className="text-xl font-bold text-blue-600">{mediumCount}</div>
              <div className="text-[10px] text-[#86868b] uppercase font-semibold">En Suivi</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Items List */}
      {items.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-black/[0.06] text-center shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#1d1d1f]">Aucun point de blocage en attente</h3>
          <p className="text-sm text-[#86868b] max-w-md mx-auto mt-1">
            Toutes les échéances financières et vérifications notariales sont sous contrôle.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {items.map((item) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <div 
                key={item.id} 
                className="bg-white rounded-2xl border border-black/[0.06] hover:border-black/[0.12] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center ${
                    item.priority === 'CRITIQUE' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                    item.priority === 'HAUTE' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                    'bg-blue-50 text-blue-600 border border-blue-100'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                      {getPriorityBadge(item.priority)}
                      <span className="text-xs font-semibold text-[#86868b] uppercase tracking-wider">
                        {item.category === 'FINANCE' ? 'Financement & VEFA' :
                         item.category === 'KYC_LEGAL' ? 'Conformité & Notaire' :
                         item.category === 'COMMERCIAL' ? 'ImmoDiaspo Commercial' : 'Chantier Uriel Afrique'}
                      </span>
                      <span className="text-xs text-[#86868b]">· {formatDate(item.createdAt)}</span>
                    </div>

                    <h4 className="text-base font-bold text-[#1d1d1f]">
                      {item.title}
                    </h4>

                    <p className="text-xs text-[#515154] max-w-2xl leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2.5 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => onNavigateToModule(item.targetModule, item.targetId)}
                    className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#1d1d1f] hover:bg-black text-white transition-colors shadow-xs"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onResolveItem(item.id)}
                    className="px-3.5 py-2 text-xs font-semibold rounded-full border border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                    title="Marquer comme traité"
                  >
                    Résolu
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Process Note */}
      <div className="bg-white rounded-2xl border border-black/[0.05] p-4 text-xs text-[#515154] flex items-center space-x-3 shadow-xs">
        <AlertTriangle className="w-4 h-4 text-[#a6824b] shrink-0" />
        <div>
          <span className="font-semibold text-[#1d1d1f]">Traçabilité Uriel Groupe :</span> Chaque action validée dans le Centre d'Attention alimente l'Audit Trail immuable pour synchroniser l'Europe et l'Afrique.
        </div>
      </div>
    </div>
  );
};
