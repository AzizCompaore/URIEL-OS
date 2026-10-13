import React, { useState } from 'react';
import { 
  Building2, 
  User as UserIcon, 
  ArrowRight,
  Check,
  Pencil,
  Plus,
  Save,
  Trash2,
  X
} from 'lucide-react';
import { ClientProject, Contact, Program, Asset, ExcellenceStep } from '../../types';
import { formatCurrencyEur, EXCELLENCE_STEPS } from '../../utils/formatters';
import { SensitiveAmount } from '../security/KeyFiguresContext';

interface ExcellencePathViewProps {
  projects: ClientProject[];
  contacts: Contact[];
  programs: Program[];
  assets: Asset[];
  onAdvanceStep: (projectId: string, nextStep: ExcellenceStep) => void;
  onSaveProject: (project: ClientProject) => Promise<ClientProject>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onSelectContact: (contactId: string) => void;
}

export const ExcellencePathView: React.FC<ExcellencePathViewProps> = ({
  projects,
  contacts,
  programs,
  assets,
  onAdvanceStep,
  onSaveProject,
  onDeleteProject,
  onSelectContact
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [projectDraft, setProjectDraft] = useState<ClientProject | null>(null);
  const [projectError, setProjectError] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const contact = contacts.find(c => c.id === activeProject?.contactId);
  const program = programs.find(p => p.id === activeProject?.programId);
  const asset = assets.find(a => a.id === activeProject?.selectedAssetId);

  const startNewProject = () => {
    setProjectError('');
    setProjectDraft({
      id: '',
      referenceNumber: '',
      contactId: '',
      programId: '',
      title: '',
      archetype: '',
      currentStep: 1,
      status: 'DRAFT',
      totalBudgetEur: 0,
      equityContributionEur: 0,
      bankFinancingEur: 0,
      assignedManagerId: '',
      selectedAssetId: '',
      notes: '',
      createdAt: '',
      targetDeliveryDate: '',
    });
  };

  const handleSaveProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projectDraft) return;
    setProjectError('');
    setSavingProject(true);
    try {
      const saved = await onSaveProject(projectDraft);
      setSelectedProjectId(saved.id);
      setProjectDraft(null);
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : 'Impossible d’enregistrer le dossier.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!activeProject || !window.confirm(`Supprimer le dossier « ${activeProject.title} » ?`)) return;
    try {
      await onDeleteProject(activeProject.id);
      setSelectedProjectId('');
    } catch {
      // The parent displays the API error.
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Parcours d'Excellence Uriel Group</h1>
          <p className="text-xs text-[#86868b]">
            Méthodologie standardisée en 8 étapes pour accompagner les projets de la diaspora du besoin initial jusqu'à la valorisation patrimoniale.
          </p>
        </div>

        {/* Project Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-semibold text-[#86868b]">Dossier en cours :</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="text-xs font-semibold bg-white border border-black/[0.06] rounded-full px-3.5 py-2 text-[#1d1d1f] shadow-xs focus:outline-none"
          >
            {projects.map(p => {
              const c = contacts.find(ct => ct.id === p.contactId);
              return (
                <option key={p.id} value={p.id}>
                  {p.referenceNumber} — {c ? `${c.firstName} ${c.lastName}` : p.title} (Étape {p.currentStep}/8)
                </option>
              );
            })}
          </select>
          <button
            type="button"
            onClick={startNewProject}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Nouveau dossier
          </button>
        </div>
      </div>

      {projectDraft && (
        <form onSubmit={handleSaveProject} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{projectDraft.id ? 'Modifier le dossier' : 'Créer un dossier client'}</h2>
            <button type="button" onClick={() => setProjectDraft(null)} aria-label="Fermer le formulaire"><X className="h-4 w-4" /></button>
          </div>
          {projectError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{projectError}</p>}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-xs font-medium">Référence
              <input required value={projectDraft.referenceNumber} onChange={e => setProjectDraft({ ...projectDraft, referenceNumber: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Intitulé
              <input required value={projectDraft.title} onChange={e => setProjectDraft({ ...projectDraft, title: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Contact
              <select required value={projectDraft.contactId} onChange={e => setProjectDraft({ ...projectDraft, contactId: e.target.value })} className="w-full rounded-xl border p-2.5">
                <option value="">Choisir un contact</option>
                {contacts.map(item => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Programme
              <select required value={projectDraft.programId} onChange={e => setProjectDraft({ ...projectDraft, programId: e.target.value })} className="w-full rounded-xl border p-2.5">
                <option value="">Choisir un programme</option>
                {programs.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Profil *
              <select required value={projectDraft.archetype} onChange={e => setProjectDraft({ ...projectDraft, archetype: e.target.value as ClientProject['archetype'] })} className="w-full rounded-xl border p-2.5">
                <option value="">Choisir un profil</option>
                <option value="RENTIER">Rentier</option>
                <option value="PROMOTEUR">Promoteur</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Statut du dossier
              <select value={projectDraft.status} onChange={e => setProjectDraft({ ...projectDraft, status: e.target.value as ClientProject['status'] })} className="w-full rounded-xl border p-2.5">
                <option value="DRAFT">Brouillon</option>
                <option value="STUDY">Étude</option>
                <option value="CONTRACTING">Contractualisation</option>
                <option value="CONSTRUCTION">Construction</option>
                <option value="DELIVERED">Livré</option>
                <option value="ON_HOLD">En pause</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Étape du parcours
              <select value={projectDraft.currentStep} onChange={e => setProjectDraft({ ...projectDraft, currentStep: Number(e.target.value) as ExcellenceStep })} className="w-full rounded-xl border p-2.5">
                {EXCELLENCE_STEPS.map(step => <option key={step.step} value={step.step}>{step.step} — {step.label}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Date cible de livraison
              <input type="date" value={projectDraft.targetDeliveryDate || ''} onChange={e => setProjectDraft({ ...projectDraft, targetDeliveryDate: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Lot sélectionné
              <select value={projectDraft.selectedAssetId || ''} onChange={e => setProjectDraft({ ...projectDraft, selectedAssetId: e.target.value })} className="w-full rounded-xl border p-2.5">
                <option value="">Aucun lot associé</option>
                {assets.map(item => <option key={item.id} value={item.id}>{item.referenceCode} — {item.typology}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Budget total (€)
              <input type="number" min="0" step="0.01" value={projectDraft.totalBudgetEur} onChange={e => setProjectDraft({ ...projectDraft, totalBudgetEur: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Apport (€)
              <input type="number" min="0" step="0.01" value={projectDraft.equityContributionEur} onChange={e => setProjectDraft({ ...projectDraft, equityContributionEur: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Financement bancaire (€)
              <input type="number" min="0" step="0.01" value={projectDraft.bankFinancingEur} onChange={e => setProjectDraft({ ...projectDraft, bankFinancingEur: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
          </div>
          <label className="block space-y-1 text-xs font-medium">Notes
            <textarea value={projectDraft.notes} onChange={e => setProjectDraft({ ...projectDraft, notes: e.target.value })} rows={3} className="w-full rounded-xl border p-2.5" />
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={savingProject || !contacts.length || !programs.length} className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
              <Save className="h-3.5 w-3.5" /> {savingProject ? 'Enregistrement…' : 'Enregistrer le dossier'}
            </button>
          </div>
        </form>
      )}

      {activeProject && (
        <div className="space-y-6">
          {/* Active Project Meta Summary Card - Apple White Luxe */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-black/[0.05]">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2.5">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#f2f2f7] text-[#1d1d1f]">
                    {activeProject.referenceNumber}
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    activeProject.archetype === 'RENTIER' ? 'bg-blue-50 text-blue-800' : 'bg-purple-50 text-purple-800'
                  }`}>
                    {activeProject.archetype === 'RENTIER' ? 'Rentier (Investissement Locatif)' : 'Promoteur (Foncier & BTP)'}
                  </span>
                  <span className="text-xs text-[#86868b]">
                    Livraison : <strong className="text-[#1d1d1f]">{activeProject.targetDeliveryDate}</strong>
                  </span>
                </div>

                <h2 className="text-xl font-bold text-[#1d1d1f]">{activeProject.title}</h2>
                <p className="text-xs text-[#515154] max-w-3xl leading-relaxed">{activeProject.notes}</p>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { setProjectError(''); setProjectDraft({ ...activeProject }); }} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold">
                  <Pencil className="h-3.5 w-3.5" /> Modifier
                </button>
                <button type="button" onClick={() => void handleDeleteProject()} className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer
                </button>
              </div>

              {/* Financial Snapshot */}
              <div className="flex items-center gap-4 bg-[#f9f9fb] p-4 rounded-2xl border border-black/[0.03] shrink-0">
                <div>
                  <div className="text-[10px] text-[#86868b] font-semibold uppercase">Budget Global</div>
                  <div className="text-lg font-bold text-[#1d1d1f]"><SensitiveAmount>{formatCurrencyEur(activeProject.totalBudgetEur)}</SensitiveAmount></div>
                </div>
                <div className="h-8 w-px bg-black/[0.06]"></div>
                <div>
                  <div className="text-[10px] text-[#86868b] font-semibold uppercase">Apport Personnel</div>
                  <div className="text-lg font-bold text-emerald-600"><SensitiveAmount>{formatCurrencyEur(activeProject.equityContributionEur)}</SensitiveAmount></div>
                </div>
                <div className="h-8 w-px bg-black/[0.06]"></div>
                <div>
                  <div className="text-[10px] text-[#86868b] font-semibold uppercase">Financement</div>
                  <div className="text-lg font-bold text-blue-600"><SensitiveAmount>{formatCurrencyEur(activeProject.bankFinancingEur)}</SensitiveAmount></div>
                </div>
              </div>
            </div>

            {/* Related Entities Quick Links */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#515154]">
              {contact && (
                <div className="flex items-center space-x-2">
                  <UserIcon className="w-4 h-4 text-[#86868b]" />
                  <span>Porteur du projet :</span>
                  <button
                    onClick={() => onSelectContact(contact.id)}
                    className="font-semibold text-[#8c6b34] hover:underline"
                  >
                    {contact.firstName} {contact.lastName} ({contact.residenceCity})
                  </button>
                </div>
              )}

              {program && (
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-[#86868b]" />
                  <span>Programme :</span>
                  <strong className="text-[#1d1d1f]">{program.name} ({program.locationCity})</strong>
                </div>
              )}

              {asset && (
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Lot Réservé :</span>
                  <strong className="text-[#1d1d1f]">{asset.referenceCode} ({asset.typology} · {asset.livingAreaM2}m²)</strong>
                </div>
              )}
            </div>
          </div>

          {/* The 8 Steps Horizontal Interactive Stepper - Apple Clean White */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1d1d1f]">Progression dans le Parcours d'Excellence</h3>
                <p className="text-xs text-[#86868b]">
                  Étape actuelle : <strong className="text-[#8c6b34]">Étape {activeProject.currentStep} sur 8</strong>
                </p>
              </div>

              {activeProject.currentStep < 8 && (
                <button
                  onClick={() => onAdvanceStep(activeProject.id, (activeProject.currentStep + 1) as ExcellenceStep)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition-colors shadow-xs"
                >
                  <span>Valider l'Étape {activeProject.currentStep} & Avancer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Stepper Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {EXCELLENCE_STEPS.map((stepItem) => {
                const isCompleted = activeProject.currentStep > stepItem.step;
                const isCurrent = activeProject.currentStep === stepItem.step;

                return (
                  <div
                    key={stepItem.step}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-[#fbf9f5] border-[#c5a880] shadow-xs'
                        : isCompleted
                        ? 'bg-white border-emerald-200/80'
                        : 'bg-[#f9f9fb] border-black/[0.04] opacity-75'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                          isCompleted ? 'bg-emerald-600 text-white' :
                          isCurrent ? 'bg-[#1d1d1f] text-white' :
                          'bg-[#e5e5ea] text-[#86868b]'
                        }`}>
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : stepItem.step}
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCompleted ? 'bg-emerald-50 text-emerald-800' :
                          isCurrent ? 'bg-amber-100/70 text-amber-900 font-semibold' :
                          'bg-[#f2f2f7] text-[#86868b]'
                        }`}>
                          {isCompleted ? 'Validé' : isCurrent ? 'En cours' : 'À venir'}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs text-[#1d1d1f]">{stepItem.label}</h4>
                      <p className="text-xs text-[#515154] leading-relaxed">{stepItem.description}</p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-black/[0.04] flex items-center justify-between text-[11px]">
                      <span className="font-mono text-[10px] text-[#86868b]">{stepItem.milestoneKey}</span>
                      {isCurrent && (
                        <span className="font-bold text-[#8c6b34] text-[10px]">Action Requise</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {!activeProject && !projectDraft && (
        <div className="rounded-3xl border border-dashed border-black/10 bg-white p-8 text-center text-sm text-[#86868b]">
          Aucun dossier client n’est enregistré. Créez-en un après avoir ajouté au moins un contact et un programme.
        </div>
      )}
    </div>
  );
};
