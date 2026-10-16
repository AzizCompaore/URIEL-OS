import React, { useState } from 'react';
import { 
  Building, 
  Plus, 
  MapPin, 
  CalendarDays,
  Coins,
  KeyRound,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  X,
  Sparkles,
  Building2,
  Tag,
  Edit3,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { OrganizationCode, OrganizationUnit, Program, ProgramStatus, ProgramType } from '../../types';
import { formatCurrencyEur, formatCurrencyXof, formatDate } from '../../utils/formatters';
import { SensitiveAmount, useKeyFiguresVisible } from '../security/KeyFiguresContext';

interface ProgramsViewProps {
  programs: Program[];
  orgs: OrganizationUnit[];
  canManagePrograms: boolean;
  canEditKeyFigures: boolean;
  onAddProgram: (program: Program) => Promise<Program>;
  onUpdateProgram?: (program: Program) => Promise<Program>;
  onDeleteProgram?: (programId: string) => void;
  onNavigateToAssets: () => void;
}

export const ProgramsView: React.FC<ProgramsViewProps> = ({
  programs,
  orgs,
  canManagePrograms,
  canEditKeyFigures,
  onAddProgram,
  onUpdateProgram,
  onDeleteProgram,
  onNavigateToAssets,
}) => {
  const figuresVisible = useKeyFiguresVisible();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [deleteConfirmProgramId, setDeleteConfirmProgramId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [savingProgram, setSavingProgram] = useState(false);

  const [formData, setFormData] = useState<{
    orgUnitCode: OrganizationCode | '';
    name: string;
    type: ProgramType | '';
    status: ProgramStatus | '';
    headline: string;
    buildingFloors: string;
    locationCity: string;
    locationAddress: string;
    locationCountry: string;
    builtSurfaceM2: number;
    totalAssetsCount: number;
    marketedVefaCount: number;
    budgetTargetEur: number;
    budgetTargetXof: number;
    revenueCollectedEur: number;
    startDate: string;
    deliveryDateTarget: string;
    description: string;
    technicalPartners: string;
    tags: string;
  }>({
    orgUnitCode: '',
    name: '',
    type: '',
    status: '',
    headline: '',
    buildingFloors: '',
    locationCity: '',
    locationAddress: '',
    locationCountry: '',
    builtSurfaceM2: 0,
    totalAssetsCount: 0,
    marketedVefaCount: 0,
    budgetTargetEur: 0,
    budgetTargetXof: 0,
    revenueCollectedEur: 0,
    startDate: '',
    deliveryDateTarget: '',
    description: '',
    technicalPartners: '',
    tags: ''
  });

  const handleOpenAdd = () => {
    setEditingProgram(null);
    setFormData({
      orgUnitCode: '',
      name: '',
      type: '',
      status: '',
      headline: '',
      buildingFloors: '',
      locationCity: '',
      locationAddress: '',
      locationCountry: '',
      builtSurfaceM2: 0,
      totalAssetsCount: 0,
      marketedVefaCount: 0,
      budgetTargetEur: 0,
      budgetTargetXof: 0,
      revenueCollectedEur: 0,
      startDate: '',
      deliveryDateTarget: '',
      description: '',
      technicalPartners: '',
      tags: ''
    });
    setShowAddModal(true);
  };

  const handleStartEdit = (prog: Program) => {
    setEditingProgram(prog);
    setFormData({
      orgUnitCode: prog.orgUnitCode,
      name: prog.name,
      type: prog.type,
      status: prog.status,
      headline: prog.headline,
      buildingFloors: prog.buildingFloors || '',
      locationCity: prog.locationCity,
      locationAddress: prog.locationAddress || '',
      locationCountry: prog.locationCountry || '',
      builtSurfaceM2: prog.builtSurfaceM2 ?? 0,
      totalAssetsCount: prog.totalAssetsCount ?? 0,
      marketedVefaCount: prog.marketedVefaCount ?? 0,
      budgetTargetEur: prog.budgetTargetEur ?? 0,
      budgetTargetXof: prog.budgetTargetXof ?? Math.round((prog.budgetTargetEur ?? 0) * 655.957),
      revenueCollectedEur: prog.revenueCollectedEur ?? 0,
      startDate: prog.startDate || '',
      deliveryDateTarget: prog.deliveryDateTarget || '',
      description: prog.description,
      technicalPartners: prog.technicalPartners ? prog.technicalPartners.join(', ') : '',
      tags: prog.tags ? prog.tags.join(', ') : ''
    });
    setShowAddModal(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.orgUnitCode || !formData.type || !formData.status) {
      setFormError('Renseignez le nom, l’unité, le type et le statut du programme.');
      return;
    }

    const newProg: Program = {
      id: editingProgram ? editingProgram.id : '',
      name: formData.name.trim(),
      slug: formData.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '-'),
      orgUnitCode: formData.orgUnitCode,
      type: formData.type,
      status: formData.status,
      headline: formData.headline,
      locationCity: formData.locationCity,
      locationAddress: formData.locationAddress,
      buildingFloors: formData.buildingFloors,
      builtSurfaceM2: Number(formData.builtSurfaceM2),
      locationCountry: formData.locationCountry,
      budgetTargetEur: Number(formData.budgetTargetEur),
      budgetTargetXof: Number(formData.budgetTargetXof),
      revenueCollectedEur: Number(formData.revenueCollectedEur),
      totalAssetsCount: Number(formData.totalAssetsCount),
      marketedVefaCount: Number(formData.marketedVefaCount),
      soldAssetsCount: editingProgram ? editingProgram.soldAssetsCount : 0,
      startDate: formData.startDate || null,
      deliveryDateTarget: formData.deliveryDateTarget || null,
      description: formData.description,
      technicalPartners: formData.technicalPartners.split(',').map(p => p.trim()).filter(Boolean),
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    setFormError('');
    setSavingProgram(true);
    try {
      if (editingProgram && onUpdateProgram) {
        await onUpdateProgram(newProg);
        setEditingProgram(null);
      } else {
        await onAddProgram(newProg);
      }
      setShowAddModal(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'L’enregistrement du programme a échoué.');
    } finally {
      setSavingProgram(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#9a7b4f]">
            <Building2 className="w-4 h-4 text-[#c5a880]" />
            <span>Promotion & Maîtrise d'Ouvrage · Uriel Group Afrique</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight mt-1">
            Programmes Immobiliers de Construction
          </h1>
          <p className="text-xs text-[#86868b] mt-1 max-w-2xl leading-relaxed">
            Créez et gérez les programmes ainsi que leurs informations opérationnelles et financières.
          </p>
        </div>

        {canManagePrograms && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition-colors shadow-xs self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-[#c5a880]" />
            <span>Créer un Nouveau Programme</span>
          </button>
        )}
      </div>

      {/* Programs List */}
      <div className="grid grid-cols-1 gap-6">
        {programs.map((prog) => {
          const fundingPct = figuresVisible && (prog.budgetTargetEur ?? 0) > 0
            ? Math.min(100, Math.round(((prog.revenueCollectedEur ?? 0) / (prog.budgetTargetEur ?? 1)) * 100))
            : null;

          return (
            <div
              key={prog.id}
              className="bg-white rounded-3xl border border-black/[0.06] p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-6"
            >
              {/* Program Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/[0.06]">
                <div className="flex items-start space-x-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1] text-[#9a7b4f] flex items-center justify-center shrink-0">
                    <Building className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <h2 className="text-xl font-bold text-[#1d1d1f]">{prog.name}</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60 uppercase">
                        {{
                          PLANNED: 'À l’étude',
                          ACTIVE: 'En cours',
                          DELIVERY_PHASE: 'En livraison',
                          COMPLETED: 'Terminé'
                        }[prog.status]}
                      </span>
                    </div>

                    <p className="text-xs text-[#86868b] mt-1 font-medium">
                      {prog.headline}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#515154] mt-2">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-[#86868b]" />
                        <span>{prog.locationAddress || prog.locationCity || 'Localisation non renseignée'}</span>
                      </span>
                      <span>·</span>
                      <span className="font-semibold text-[#1d1d1f]">{prog.buildingFloors || 'Structure non renseignée'}</span>
                      <span>·</span>
                      <span>Surface bâtie : <strong className="text-[#1d1d1f]">{prog.builtSurfaceM2 ? `${prog.builtSurfaceM2} m²` : 'Non renseignée'}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Quick actions for this program */}
                <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
                  <button
                    onClick={onNavigateToAssets}
                    className="px-3.5 py-2 rounded-full bg-[#f4f4f7] hover:bg-[#e5e5ea] text-[#1d1d1f] text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#86868b]" />
                    <span>Voir les {prog.totalAssetsCount ?? 0} lots</span>
                  </button>

                  {canManagePrograms && (
                    <button
                      onClick={() => handleStartEdit(prog)}
                      className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#1d1d1f] text-xs transition-colors"
                      title="Modifier les paramètres du programme"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-700" />
                    </button>
                  )}

                  {onDeleteProgram && (
                    <button
                      onClick={() => setDeleteConfirmProgramId(prog.id)}
                      className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs transition-colors"
                      title="Supprimer ce programme"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-[#515154] leading-relaxed">
                {prog.description}
              </p>

              {/* Technical Partners & Ecosystem */}
              {prog.technicalPartners && prog.technicalPartners.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/50 space-y-2">
                  <div className="text-xs font-bold text-[#1d1d1f] flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-[#9a7b4f]" />
                    <span>Partenaires Techniques & Écosystème Officiel :</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {prog.technicalPartners.map((partner, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#e8d7c1] text-[#1d1d1f] shadow-2xs">
                        {partner}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantitative Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <div className="text-[11px] text-[#86868b] font-medium">Logements au Total</div>
                  <div className="text-xl font-bold text-[#1d1d1f] mt-1 tabular-nums">
                    {prog.totalAssetsCount ?? 0} lots
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                    {prog.marketedVefaCount ?? 0} commercialisés
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <div className="text-[11px] text-[#86868b] font-medium">Budget Cible Construction</div>
                  <div className="text-xl font-bold text-[#1d1d1f] mt-1 tabular-nums">
                    <SensitiveAmount>{formatCurrencyEur(prog.budgetTargetEur ?? 0)}</SensitiveAmount>
                  </div>
                  <div className="text-[10px] text-[#86868b] mt-0.5">
                    <SensitiveAmount>{formatCurrencyXof(prog.budgetTargetXof ?? (prog.budgetTargetEur ?? 0) * 655.957)}</SensitiveAmount>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <div className="text-[11px] text-[#86868b] font-medium">Trésorerie Séquestre Encaissée</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                    <SensitiveAmount>{formatCurrencyEur(prog.revenueCollectedEur ?? 0)}</SensitiveAmount>
                  </div>
                  <div className="text-[10px] text-[#86868b] mt-0.5">
                    {fundingPct === null ? 'Budget cible non renseigné' : `${fundingPct}% du budget sécurisé`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03]">
                  <div className="text-[11px] text-[#86868b] font-medium">Livraison Prévisionnelle</div>
                  <div className="text-xl font-bold text-[#9a7b4f] mt-1">
                    {prog.deliveryDateTarget ? formatDate(prog.deliveryDateTarget) : 'Non renseignée'}
                  </div>
                  <div className="text-[10px] text-[#86868b] mt-0.5">Remise solennelle des clés</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Create or Edit Real Estate Program */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-black/[0.08] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <div className="flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-[#c5a880]" />
                <h3 className="font-bold text-base text-[#1d1d1f]">
                  {editingProgram ? `Modifier : ${editingProgram.name}` : 'Créer un Nouveau Programme de Construction'}
                </h3>
              </div>
              <button 
                onClick={() => { setShowAddModal(false); setEditingProgram(null); }} 
                className="p-1 hover:bg-slate-100 rounded-full"
              >
                <X className="w-4 h-4 text-[#86868b]" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Unité organisationnelle *</label>
                  <select
                    required
                    value={formData.orgUnitCode}
                    onChange={e => setFormData({ ...formData, orgUnitCode: e.target.value as OrganizationCode | '' })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border bg-white"
                  >
                    <option value="">Sélectionner une unité</option>
                    {orgs.map(org => <option key={org.id} value={org.code}>{org.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Type de programme *</label>
                  <select
                    required
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as ProgramType | '' })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border bg-white"
                  >
                    <option value="">Sélectionner un type</option>
                    <option value="REAL_ESTATE">Immobilier</option>
                    <option value="PROMOTER_SUPPORT">Accompagnement promoteur</option>
                    <option value="INVESTMENT_VEHICLE">Véhicule d’investissement</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Statut *</label>
                <select
                  required
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as ProgramStatus | '' })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border bg-white"
                >
                  <option value="">Sélectionner un statut</option>
                  <option value="PLANNED">À l’étude</option>
                  <option value="ACTIVE">En cours</option>
                  <option value="DELIVERY_PHASE">En livraison</option>
                  <option value="COMPLETED">Terminé</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Nom du Programme Immobilier *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Accroche Commerciale / Slogan</label>
                <input
                  type="text"
                  value={formData.headline}
                  onChange={e => setFormData({ ...formData, headline: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Structure BTP (Niveaux)</label>
                  <input
                    type="text"
                    value={formData.buildingFloors}
                    onChange={e => setFormData({ ...formData, buildingFloors: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Surface Bâtie Totale (m²)</label>
                  <input
                    type="number"
                    value={formData.builtSurfaceM2}
                    onChange={e => setFormData({ ...formData, builtSurfaceM2: Number(e.target.value || 0) })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Ville</label>
                  <input
                    type="text"
                    value={formData.locationCity}
                    onChange={e => setFormData({ ...formData, locationCity: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Adresse / Quartier</label>
                  <input
                    type="text"
                    value={formData.locationAddress}
                    onChange={e => setFormData({ ...formData, locationAddress: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Pays</label>
                <input
                  type="text"
                  value={formData.locationCountry}
                  onChange={e => setFormData({ ...formData, locationCountry: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Nombre Total de Logements</label>
                  <input
                    type="number"
                    value={formData.totalAssetsCount}
                    onChange={e => setFormData({ ...formData, totalAssetsCount: Number(e.target.value || 0) })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Lots Commercialisés en VEFA</label>
                  <input
                    type="number"
                    value={formData.marketedVefaCount}
                    onChange={e => setFormData({ ...formData, marketedVefaCount: Number(e.target.value || 0) })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Date de début</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Date Livraison Cible</label>
                  <input
                    type="date"
                    value={formData.deliveryDateTarget}
                    onChange={e => setFormData({ ...formData, deliveryDateTarget: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Budget cible (€)</label>
                <input
                  type={figuresVisible ? 'number' : 'password'}
                  disabled={!figuresVisible || !canEditKeyFigures}
                  value={figuresVisible && canEditKeyFigures ? formData.budgetTargetEur : '••••••'}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setFormData({ ...formData, budgetTargetEur: val, budgetTargetXof: Math.round(val * 655.957) });
                  }}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Trésorerie encaissée enregistrée (€)</label>
                <input
                  type={figuresVisible ? 'number' : 'password'}
                  disabled={!figuresVisible || !canEditKeyFigures}
                  value={figuresVisible && canEditKeyFigures ? formData.revenueCollectedEur : '••••••'}
                  onChange={e => setFormData({ ...formData, revenueCollectedEur: Number(e.target.value) })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden font-mono"
                />
                <p className="mt-1 text-[10px] text-[#86868b]">Correction réservée aux comptes habilités à modifier les chiffres clés.</p>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Partenaires Techniques (séparés par des virgules)</label>
                <input
                  type="text"
                  value={formData.technicalPartners}
                  onChange={e => setFormData({ ...formData, technicalPartners: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Étiquettes (séparées par des virgules)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={e => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Description Détaillée du Programme</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              {formError && <p role="alert" className="text-red-700">{formError}</p>}

              <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingProgram(null); }}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingProgram}
                  className="px-5 py-2 rounded-full bg-[#1d1d1f] text-white hover:bg-black font-semibold disabled:opacity-60"
                >
                  {savingProgram ? 'Enregistrement…' : editingProgram ? 'Enregistrer les modifications' : 'Créer le programme'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmProgramId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-black/[0.08]">
            <div className="flex items-center space-x-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-base text-[#1d1d1f]">Confirmer la suppression</h3>
            </div>
            <p className="text-xs text-[#515154] leading-relaxed">
              Êtes-vous sûr de vouloir supprimer ce programme de construction ? Cette action est irréversible et supprimera le rattachement opérationnel.
            </p>
            <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
              <button
                onClick={() => setDeleteConfirmProgramId(null)}
                className="px-4 py-2 rounded-full border border-black/[0.08] text-xs font-semibold text-[#515154] hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (onDeleteProgram) {
                    onDeleteProgram(deleteConfirmProgramId);
                  }
                  setDeleteConfirmProgramId(null);
                }}
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs"
              >
                Supprimer Définitivement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
