import React, { useState } from 'react';
import { History, ShieldCheck, Search } from 'lucide-react';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/formatters';

interface AuditViewProps {
  logs: AuditLog[];
}

export const AuditView: React.FC<AuditViewProps> = ({ logs }) => {
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const filteredLogs = logs.filter(l => {
    const matchesAction = filterAction === 'ALL' || l.action === filterAction;
    const matchesSearch = l.description.toLowerCase().includes(search.toLowerCase()) || 
                          l.userName.toLowerCase().includes(search.toLowerCase()) ||
                          l.entityType.toLowerCase().includes(search.toLowerCase());
    return matchesAction && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Registre d'Audit & Traçabilité Immuable</h1>
          <p className="text-xs text-[#86868b]">
            Journal complet des mutations d'états, validations notariales, modifications de prix et webhooks.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/60 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Intégrité cryptographique active</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border border-black/[0.06] shadow-2xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#86868b] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher collaborateur, entité, action..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#f2f2f7] border border-transparent rounded-full focus:bg-white focus:border-black/[0.1] outline-none"
          />
        </div>

        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          className="text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
        >
          <option value="ALL">Toutes les actions</option>
          <option value="STAGE_CHANGE">Changement d'étape commerciale</option>
          <option value="DOCUMENT_APPROVAL">Validation notariée</option>
          <option value="WEBHOOK_INGESTION">Ingestion API externe</option>
          <option value="UPDATE">Mise à jour paramètres / budget</option>
          <option value="PAYMENT_RECORDED">Encaissement financier</option>
        </select>
      </div>

      {/* Audit Log Table - Apple White */}
      <div className="bg-white rounded-3xl border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f9f9fb] border-b border-black/[0.04] text-[#86868b] font-semibold">
              <tr>
                <th className="p-3.5">Horodatage</th>
                <th className="p-3.5">Collaborateur</th>
                <th className="p-3.5">Action & Entité</th>
                <th className="p-3.5">Description de l'Opération</th>
                <th className="p-3.5">Détail des Valeurs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#fbfbfd] transition-colors">
                  <td className="p-3.5 font-mono text-[#86868b] whitespace-nowrap text-[11px]">
                    {formatDateTime(log.timestamp)}
                  </td>

                  <td className="p-3.5">
                    <div className="font-semibold text-[#1d1d1f]">{log.userName}</div>
                    <div className="text-[10px] text-[#86868b]">{log.userRole}</div>
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      log.action === 'DOCUMENT_APPROVAL' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/50' :
                      log.action === 'WEBHOOK_INGESTION' ? 'bg-blue-50 text-blue-800 border border-blue-200/50' :
                      log.action === 'STAGE_CHANGE' ? 'bg-amber-50 text-amber-800 border border-amber-200/50' :
                      'bg-[#f2f2f7] text-[#515154]'
                    }`}>
                      {log.action}
                    </span>
                    <div className="text-[10px] text-[#86868b] font-mono mt-0.5">{log.entityType}</div>
                  </td>

                  <td className="p-3.5 text-[#515154] font-medium max-w-md">
                    {log.description}
                  </td>

                  <td className="p-3.5 text-[11px]">
                    {log.previousValue && (
                      <span className="line-through text-rose-500 mr-2">{log.previousValue}</span>
                    )}
                    {log.newValue && (
                      <span className="font-semibold text-emerald-700 font-mono">{log.newValue}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
