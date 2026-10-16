import React, { useState } from 'react';
import { 
  Kanban, 
  ArrowRight, 
  Building2, 
  User as UserIcon, 
  TrendingUp, 
  Coins,
  Plus,
  Trash2,
  X,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Opportunity, OpportunityStage, Contact, Program, Asset, User } from '../../types';
import { formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';
import { SensitiveAmount, useKeyFiguresVisible } from '../security/KeyFiguresContext';

interface CrmPipelineViewProps {
  opportunities: Opportunity[];
  contacts: Contact[];
  programs: Program[];
  assets: Asset[];
  users: User[];
  onUpdateOpportunityStage: (oppId: string, newStage: OpportunityStage) => void;
  onAddOpportunity?: (opp: Opportunity) => Promise<Opportunity>;
  onDeleteOpportunity?: (oppId: string) => void;
  onSelectContact: (contactId: string) => void;
}

const STAGES: { id: OpportunityStage; label: string; dotColor: string }[] = [
  { id: 'NOUVEAU', label: '1. Nouveau Lead', dotColor: 'bg-slate-400' },
  { id: 'QUALIFICATION', label: '2. Qualification', dotColor: 'bg-blue-400' },
  { id: 'ETUDE_FINANCIERE', label: '3. Étude Financement', dotColor: 'bg-indigo-400' },
  { id: 'SOLUTION_PROPOSEE', label: '4. Solution Proposée', dotColor: 'bg-purple-400' },
  { id: 'NEGOCIATION', label: '5. Négociation / Option', dotColor: 'bg-amber-400' },
  { id: 'RESERVATION_SIGNEE', label: '6. Réservation Signée', dotColor: 'bg-emerald-500' },
  { id: 'ACTE_NOTARIE', label: '7. Acte Notarié ACD', dotColor: 'bg-teal-500' },
  { id: 'GAGNE', label: '8. Projet Concrétisé', dotColor: 'bg-green-600' }
];

export const CrmPipelineView: React.FC<CrmPipelineViewProps> = ({
  opportunities,
  contacts,
  programs,
  assets,
  users,
  onUpdateOpportunityStage,
  onAddOpportunity,
  onDeleteOpportunity,
  onSelectContact
}) => {
  const figuresVisible = useKeyFiguresVisible();
  const [selectedProgramFilter, setSelectedProgramFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [savingOpportunity, setSavingOpportunity] = useState(false);

  // Form State for manual opportunity entry
  const [formData, setFormData] = useState<{
    title: string;
    contactId: string;
    programId: string;
    assetId: string;
    stage: OpportunityStage;
    amountEur: number;
    amountXof: number;
    probabilityPct: number;
    assignedUserId: string;
    expectedCloseDate: string;
  }>({
    title: '',
    contactId: '',
    programId: '',
    assetId: '',
    stage: 'NOUVEAU',
    amountEur: 0,
    amountXof: 0,
    probabilityPct: 0,
    assignedUserId: '',
    expectedCloseDate: ''
  });

  const handleAssetSelect = (assetId: string) => {
    const selected = assets.find(a => a.id === assetId);
    if (selected) {
      setFormData(prev => ({
        ...prev,
        assetId,
        programId: selected.programId,
        amountEur: selected.priceEur,
        amountXof: selected.priceXof,
        title: `Acquisition ${selected.referenceCode} (${selected.typology})`
      }));
    } else {
      setFormData(prev => ({ ...prev, assetId, amountEur: 0, amountXof: 0 }));
    }
  };

  const handleSaveOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.contactId || !onAddOpportunity) return;

    const newOpp: Opportunity = {
      id: `opp-${Date.now()}`,
      title: formData.title,
      contactId: formData.contactId,
      programId: formData.programId,
      assetId: formData.assetId || undefined,
      stage: formData.stage,
      amountEur: Number(formData.amountEur),
      probabilityPct: Number(formData.probabilityPct),
      assignedUserId: formData.assignedUserId,
      expectedCloseDate: formData.expectedCloseDate || null,
      source: 'SAISIE_MANUELLE_CRM',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setSavingOpportunity(true);
    setFormError('');
    try {
      await onAddOpportunity(newOpp);
      setShowAddModal(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'La création de l’opportunité a échoué.');
    } finally {
      setSavingOpportunity(false);
    }
  };

  const filteredOpportunities = opportunities.filter(opp => {
    return selectedProgramFilter === 'ALL' || opp.programId === selectedProgramFilter;
  });

  const opportunityValues = filteredOpportunities.map(opp => ({
    amount: parseFiniteNumber(opp.amountEur),
    probability: parseFiniteNumber(opp.probabilityPct),
  }));
  const totalValue = opportunityValues.reduce((sum, value) => sum + (value.amount ?? 0), 0);
  const weightedValue = opportunityValues.reduce((sum, value) => (
    value.amount !== null && value.probability !== null
      ? sum + value.amount * value.probability / 100
      : sum
  ), 0);
  const invalidAmountCount = opportunityValues.filter(value => value.amount === null).length;
  const invalidWeightedCount = opportunityValues.filter(value => value.amount === null || value.probability === null).length;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Pipeline Commercial & Affaires VEFA</h1>
          <p className="text-xs text-[#86868b]">
            Suivi manuel des contacts, des programmes et des opportunités commerciales.
          </p>
        </div>

        {/* Actions & Filters */}
        <div className="flex items-center space-x-3 flex-wrap">
          <select
            value={selectedProgramFilter}
            onChange={(e) => setSelectedProgramFilter(e.target.value)}
            className="text-xs bg-white border border-black/[0.08] rounded-full px-3.5 py-2 text-[#1d1d1f] shadow-2xs font-semibold focus:outline-hidden"
          >
            <option value="ALL">Tous les programmes</option>
            {programs.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {onAddOpportunity && (
            <button
              onClick={() => {
                setFormError('');
                setFormData({
                  title: '',
                  contactId: '',
                  programId: '',
                  assetId: '',
                  stage: 'NOUVEAU',
                  amountEur: 0,
                  amountXof: 0,
                  probabilityPct: 0,
                  assignedUserId: '',
                  expectedCloseDate: ''
                });
                setShowAddModal(true);
              }}
              className="px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4 text-[#c5a880]" />
              <span>Créer une Affaire</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-2xs">
          <div className="text-xs text-[#86868b] font-medium">Volume Pipeline Total</div>
          <div className="text-xl font-bold text-[#1d1d1f] mt-1 tabular-nums"><SensitiveAmount>{formatCurrencyEur(totalValue)}</SensitiveAmount></div>
          <div className="text-[10px] text-[#86868b] mt-0.5">{filteredOpportunities.length} opportunités suivies</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-2xs">
          <div className="text-xs text-[#86868b] font-medium">Valeur Pondérée Estimée</div>
          <div className="text-xl font-bold text-[#8c6b34] mt-1 tabular-nums"><SensitiveAmount>{formatCurrencyEur(weightedValue)}</SensitiveAmount></div>
          <div className="text-[10px] text-[#86868b] mt-0.5">Prévisionnel de déblocage</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-2xs">
          <div className="text-xs text-[#86868b] font-medium">Équivalent en FCFA</div>
          <div className="text-xl font-bold text-[#1d1d1f] mt-1 tabular-nums"><SensitiveAmount>{formatCurrencyXof(totalValue * 655.957)}</SensitiveAmount></div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Sécurisation notariée</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-2xs">
          <div className="text-xs text-[#86868b] font-medium">Taux Conversion Réservation</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">60%</div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Cadence supérieure</div>
        </div>
      </div>
      {(invalidAmountCount > 0 || invalidWeightedCount > 0) && (
        <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          Certaines opportunités contiennent des valeurs numériques invalides et ont été exclues des totaux.
          {invalidAmountCount > 0 && ` Montants concernés : ${invalidAmountCount}.`}
          {invalidWeightedCount > invalidAmountCount && ` Probabilités concernées : ${invalidWeightedCount - invalidAmountCount}.`}
        </p>
      )}

      {/* Kanban Board Container (Scrollable Horizontally) */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-[1600px]">
          {STAGES.map((stage, sIdx) => {
            const stageOpps = filteredOpportunities.filter(o => o.stage === stage.id);
            const stageTotal = stageOpps.reduce((sum, o) => sum + (parseFiniteNumber(o.amountEur) ?? 0), 0);

            return (
              <div
                key={stage.id}
                className="w-72 bg-[#f9f9fb] rounded-3xl border border-black/[0.04] p-3 flex flex-col max-h-[720px] shrink-0"
              >
                {/* Column Header */}
                <div className="pb-3 border-b border-black/[0.04] mb-3 px-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#1d1d1f] flex items-center space-x-1.5 truncate">
                      <span className={`w-2 h-2 rounded-full ${stage.dotColor}`}></span>
                      <span className="truncate">{stage.label}</span>
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#1d1d1f] border border-black/[0.06] shadow-2xs">
                      {stageOpps.length}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-[#86868b] mt-1 pl-3.5">
                    <SensitiveAmount>{formatCurrencyEur(stageTotal)}</SensitiveAmount>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {stageOpps.length === 0 ? (
                    <div className="h-24 border border-dashed border-slate-200 rounded-2xl flex items-center justify-center text-[11px] text-[#86868b]">
                      Aucune affaire
                    </div>
                  ) : (
                    stageOpps.map((opp) => {
                      const contact = contacts.find(c => c.id === opp.contactId);
                      const program = programs.find(p => p.id === opp.programId);
                      const asset = assets.find(a => a.id === opp.assetId);
                      const amount = parseFiniteNumber(opp.amountEur);

                      return (
                        <div
                          key={opp.id}
                          className="bg-white rounded-2xl border border-black/[0.06] hover:border-black/[0.12] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md transition-all space-y-2.5 group"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#8c6b34] bg-amber-50/70 border border-amber-200/50 px-2 py-0.5 rounded-full">
                              <SensitiveAmount>{amount === null ? 'Montant indisponible' : formatCurrencyEur(amount)}</SensitiveAmount>
                            </span>
                            <span className="text-[#86868b] font-medium">{opp.probabilityPct}% prob.</span>
                          </div>

                          <h4 className="text-xs font-bold text-[#1d1d1f]">
                            {opp.title}
                          </h4>

                          {/* Contact Info */}
                          {contact && (
                            <button
                              onClick={() => onSelectContact(contact.id)}
                              className="w-full text-left text-[11px] text-[#515154] hover:text-[#1d1d1f] flex items-center space-x-1.5 font-medium truncate"
                            >
                              <UserIcon className="w-3 h-3 text-[#86868b] shrink-0" />
                              <span className="truncate">{contact.firstName} {contact.lastName} ({contact.residenceCity})</span>
                            </button>
                          )}

                          {/* Asset or Program Details */}
                          <div className="flex items-center space-x-1 text-[10px] text-[#86868b]">
                            <Building2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">{asset ? `${asset.referenceCode} · ${asset.typology}` : program?.name || 'Programme non renseigné'}</span>
                          </div>

                          {/* Stage Transition Toolbar */}
                          <div className="flex items-center justify-between pt-2 border-t border-black/[0.04]">
                            {sIdx > 0 ? (
                              <button
                                onClick={() => onUpdateOpportunityStage(opp.id, STAGES[sIdx - 1].id)}
                                className="p-1 rounded-full text-[#86868b] hover:bg-[#f4f4f7] hover:text-[#1d1d1f]"
                                title={`Reculer vers ${STAGES[sIdx - 1].label}`}
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                            ) : <div />}

                            {onDeleteOpportunity && (
                              <button
                                onClick={() => setDeleteConfirmId(opp.id)}
                                className="p-1 rounded-full text-rose-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Supprimer l'affaire"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}

                            {sIdx < STAGES.length - 1 ? (
                              <button
                                onClick={() => onUpdateOpportunityStage(opp.id, STAGES[sIdx + 1].id)}
                                className="px-2 py-0.5 rounded-full bg-[#f4f4f7] hover:bg-[#e5e5ea] text-[#1d1d1f] text-[10px] font-semibold flex items-center space-x-1"
                                title={`Avancer vers ${STAGES[sIdx + 1].label}`}
                              >
                                <span>Avancer</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-emerald-700 font-bold">✓ Acté</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Create Opportunity */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-black/[0.08]">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <h3 className="font-bold text-base text-[#1d1d1f]">Créer une Affaire Commerciale VEFA</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4 text-[#86868b]" />
              </button>
            </div>

            <form onSubmit={handleSaveOpportunity} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Intitulé de l'affaire *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Acquéreur (Contact) *</label>
                  <select
                    required
                    value={formData.contactId}
                    onChange={e => setFormData({ ...formData, contactId: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden bg-white border"
                  >
                    <option value="">Sélectionner un contact</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName} ({c.residenceCity})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Programme</label>
                  <select
                    value={formData.programId}
                    onChange={e => setFormData({
                      ...formData,
                      programId: e.target.value,
                      assetId: '',
                      amountEur: formData.assetId ? 0 : formData.amountEur,
                      amountXof: formData.assetId ? 0 : formData.amountXof
                    })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden bg-white border"
                  >
                    <option value="">Aucun programme sélectionné</option>
                    {programs.map(program => <option key={program.id} value={program.id}>{program.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Lot</label>
                <select
                  value={formData.assetId}
                  onChange={e => handleAssetSelect(e.target.value)}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden bg-white border"
                >
                  <option value="">Aucun lot sélectionné</option>
                  {assets.filter(asset => !formData.programId || asset.programId === formData.programId).map(a => (
                    <option key={a.id} value={a.id}>
                      {a.referenceCode} ({a.typology} · {a.livingAreaM2}m² — {figuresVisible ? formatCurrencyXof(a.priceXof) : '••••••'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#1d1d1f] block mb-1">Responsable</label>
                <select
                  value={formData.assignedUserId}
                  onChange={e => setFormData({ ...formData, assignedUserId: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden bg-white border"
                >
                  <option value="">Non attribué</option>
                  {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Étape Initiale Pipeline</label>
                  <select
                    value={formData.stage}
                    onChange={e => setFormData({ ...formData, stage: e.target.value as OpportunityStage })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden bg-white border"
                  >
                    {STAGES.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Montant VEFA (€)</label>
                  <input
                    type={figuresVisible ? 'number' : 'password'}
                    disabled={!figuresVisible}
                    value={figuresVisible ? formData.amountEur : '••••••'}
                    onChange={e => {
                      const val = Number(e.target.value);
                      setFormData({ ...formData, amountEur: val, amountXof: Math.round(val * 655.957) });
                    }}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Probabilité de closing (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.probabilityPct}
                    onChange={e => setFormData({ ...formData, probabilityPct: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#1d1d1f] block mb-1">Date prévisionnelle signature</label>
                  <input
                    type="date"
                    value={formData.expectedCloseDate}
                    onChange={e => setFormData({ ...formData, expectedCloseDate: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden border"
                  />
                </div>
              </div>

              {formError && <p role="alert" className="text-red-700">{formError}</p>}

              <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingOpportunity}
                  className="px-5 py-2 rounded-full bg-[#1d1d1f] text-white hover:bg-black font-semibold"
                >
                  {savingOpportunity ? 'Création…' : 'Créer l’opportunité'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-rose-100">
            <h3 className="font-bold text-base text-[#1d1d1f]">Supprimer l'opportunité</h3>
            <p className="text-xs text-[#86868b]">
              Voulez-vous retirer cette affaire du pipeline commercial ?
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-xs font-semibold rounded-full hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (onDeleteOpportunity) {
                    onDeleteOpportunity(deleteConfirmId);
                  }
                  setDeleteConfirmId(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-full bg-rose-600 text-white hover:bg-rose-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function parseFiniteNumber(value: unknown): number | null {
  if (typeof value === 'string' && value.trim() === '') return null;
  const parsed = typeof value === 'number' || typeof value === 'string' ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
}
