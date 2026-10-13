import React, { useEffect, useState } from 'react';
import { Camera, ShieldCheck, HardHat, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { ConstructionMilestone, MilestonePhoto, Program, User } from '../../types';
import { formatDate } from '../../utils/formatters';

interface OperationsViewProps {
  milestones: ConstructionMilestone[];
  programs: Program[];
  currentUser: User;
  onUpdateMilestone: (milestoneId: string, progress: number, status: ConstructionMilestone['status']) => void;
  onSaveMilestone: (milestone: ConstructionMilestone) => Promise<ConstructionMilestone>;
  onDeleteMilestone: (milestoneId: string) => Promise<void>;
  onUploadPhoto: (milestoneId: string, file: File, caption: string) => Promise<ConstructionMilestone>;
  onDeletePhoto: (milestoneId: string, photoId: string) => Promise<void>;
  onLoadPhoto: (path: string) => Promise<string>;
}

export const OperationsView: React.FC<OperationsViewProps> = ({
  milestones,
  programs,
  currentUser,
  onUpdateMilestone,
  onSaveMilestone,
  onDeleteMilestone,
  onUploadPhoto,
  onDeletePhoto,
  onLoadPhoto
}) => {
  const [selectedMilestone, setSelectedMilestone] = useState<ConstructionMilestone | null>(milestones[0] || null);
  const [newProgress, setNewProgress] = useState<number>(milestones[0]?.progressPercentage || 0);
  const [milestoneDraft, setMilestoneDraft] = useState<ConstructionMilestone | null>(null);
  const [milestoneError, setMilestoneError] = useState('');
  const [savingMilestone, setSavingMilestone] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreviews, setPhotoPreviews] = useState<Record<string, string>>({});
  const canManageOperations = currentUser.isSuperAdmin || currentUser.permissions.canCreatePrograms;

  useEffect(() => {
    if (!milestones.length) {
      setSelectedMilestone(null);
      setNewProgress(0);
      return;
    }
    const refreshed = milestones.find(milestone => milestone.id === selectedMilestone?.id) || milestones[0];
    setSelectedMilestone(refreshed);
    setNewProgress(refreshed.progressPercentage);
  }, [milestones]);

  useEffect(() => {
    if (!selectedMilestone) {
      setPhotoPreviews({});
      return;
    }
    let cancelled = false;
    const objectUrls: string[] = [];
    const loadPreviews = async () => {
      const entries = await Promise.all(selectedMilestone.photos.map(async (photo: MilestonePhoto) => {
        if (!photo.id) return [photo.url, photo.url] as const;
        const url = await onLoadPhoto(photo.url);
        objectUrls.push(url);
        return [photo.id, url] as const;
      }));
      if (cancelled) {
        objectUrls.forEach(URL.revokeObjectURL);
        return;
      }
      setPhotoPreviews(Object.fromEntries(entries));
    };
    void loadPreviews().catch(error => {
      if (!cancelled) setPhotoError(error instanceof Error ? error.message : 'Impossible de charger les photos.');
    });
    return () => {
      cancelled = true;
      objectUrls.forEach(URL.revokeObjectURL);
    };
  }, [selectedMilestone?.id, selectedMilestone?.photos, onLoadPhoto]);

  const handleSaveProgress = () => {
    if (!selectedMilestone) return;
    onUpdateMilestone(
      selectedMilestone.id, 
      newProgress, 
      newProgress === 100 ? 'VALIDE_CONTROLE_TECHNIQUE' : 'EN_COURS'
    );
  };

  const startNewMilestone = () => {
    setMilestoneError('');
    setMilestoneDraft({
      id: '',
      programId: '',
      title: '',
      stepNumber: 1,
      category: 'GROS_OEUVRE',
      progressPercentage: 0,
      status: 'A_VENIR',
      targetDate: '',
      technicalInspector: '',
      photos: [],
      comments: '',
      description: '',
    });
  };

  const handleSubmitMilestone = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!milestoneDraft) return;
    setMilestoneError('');
    setSavingMilestone(true);
    try {
      const saved = await onSaveMilestone(milestoneDraft);
      setSelectedMilestone(saved);
      setNewProgress(saved.progressPercentage);
      setMilestoneDraft(null);
    } catch (error) {
      setMilestoneError(error instanceof Error ? error.message : 'Impossible d’enregistrer le jalon.');
    } finally {
      setSavingMilestone(false);
    }
  };

  const handleDeleteMilestone = async () => {
    if (!selectedMilestone || !window.confirm(`Supprimer le jalon « ${selectedMilestone.title} » ?`)) return;
    try {
      await onDeleteMilestone(selectedMilestone.id);
      setSelectedMilestone(null);
    } catch {
      // The parent displays the API error.
    }
  };

  const handleUploadPhoto = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedMilestone || !photoFile) {
      setPhotoError('Sélectionnez une image à déposer.');
      return;
    }
    setPhotoError('');
    setUploadingPhoto(true);
    try {
      const saved = await onUploadPhoto(selectedMilestone.id, photoFile, photoCaption);
      setSelectedMilestone(saved);
      setPhotoFile(null);
      setPhotoCaption('');
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Le dépôt de la photo a échoué.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!selectedMilestone || !window.confirm('Supprimer définitivement cette photo ?')) return;
    try {
      await onDeletePhoto(selectedMilestone.id, photoId);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'La suppression de la photo a échoué.');
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Opérations Terrain & Journal de Chantier</h1>
          <p className="text-xs text-[#86868b]">
            Enregistrez et suivez les jalons, leur progression, les rapports et les preuves terrain.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-black/[0.06] bg-white px-4 py-2 text-xs text-[#86868b]">{milestones.length} jalon{milestones.length === 1 ? '' : 's'}</span>
          {canManageOperations && (
            <button type="button" onClick={startNewMilestone} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-3.5 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Nouveau jalon
            </button>
          )}
        </div>
      </div>

      {milestoneDraft && (
        <form onSubmit={handleSubmitMilestone} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{milestoneDraft.id ? 'Modifier le jalon' : 'Créer un jalon'}</h2>
            <button type="button" onClick={() => setMilestoneDraft(null)} aria-label="Fermer le formulaire"><X className="h-4 w-4" /></button>
          </div>
          {milestoneError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{milestoneError}</p>}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-xs font-medium">Titre
              <input required value={milestoneDraft.title} onChange={e => setMilestoneDraft({ ...milestoneDraft, title: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Programme
              <select value={milestoneDraft.programId || ''} onChange={e => setMilestoneDraft({ ...milestoneDraft, programId: e.target.value })} className="w-full rounded-xl border p-2.5">
                <option value="">Aucun programme associé</option>
                {programs.map(program => <option key={program.id} value={program.id}>{program.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">Catégorie
              <select value={milestoneDraft.category} onChange={e => setMilestoneDraft({ ...milestoneDraft, category: e.target.value as ConstructionMilestone['category'] })} className="w-full rounded-xl border p-2.5">
                <option value="TERRASSEMENT">Terrassement</option>
                <option value="FONDATIONS">Fondations</option>
                <option value="GROS_OEUVRE">Gros œuvre</option>
                <option value="SECOND_OEUVRE">Second œuvre</option>
                <option value="FINITIONS">Finitions</option>
                <option value="LIVRAISON">Livraison</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">N° d'étape
              <input type="number" min="0" value={milestoneDraft.stepNumber} onChange={e => setMilestoneDraft({ ...milestoneDraft, stepNumber: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Date cible
              <input required type="date" value={milestoneDraft.targetDate} onChange={e => setMilestoneDraft({ ...milestoneDraft, targetDate: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Inspecteur technique
              <input value={milestoneDraft.technicalInspector} onChange={e => setMilestoneDraft({ ...milestoneDraft, technicalInspector: e.target.value })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Progression (%)
              <input type="number" min="0" max="100" value={milestoneDraft.progressPercentage} onChange={e => setMilestoneDraft({ ...milestoneDraft, progressPercentage: Number(e.target.value) })} className="w-full rounded-xl border p-2.5" />
            </label>
            <label className="space-y-1 text-xs font-medium">Statut
              <select value={milestoneDraft.status} onChange={e => setMilestoneDraft({ ...milestoneDraft, status: e.target.value as ConstructionMilestone['status'] })} className="w-full rounded-xl border p-2.5">
                <option value="A_VENIR">À venir</option>
                <option value="EN_COURS">En cours</option>
                <option value="RETARD">En retard</option>
                <option value="VALIDE_CONTROLE_TECHNIQUE">Terminé / contrôlé</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs font-medium">Description
            <textarea value={milestoneDraft.description || ''} onChange={e => setMilestoneDraft({ ...milestoneDraft, description: e.target.value })} rows={2} className="w-full rounded-xl border p-2.5" />
          </label>
          <label className="block space-y-1 text-xs font-medium">Rapport terrain
            <textarea value={milestoneDraft.comments} onChange={e => setMilestoneDraft({ ...milestoneDraft, comments: e.target.value })} rows={3} className="w-full rounded-xl border p-2.5" />
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={savingMilestone} className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
              <Save className="h-3.5 w-3.5" /> {savingMilestone ? 'Enregistrement…' : 'Enregistrer le jalon'}
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: Milestones timeline + Detailed photo log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Milestones Timeline (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-black/[0.06] p-5 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.04]">
            <h3 className="font-bold text-sm text-[#1d1d1f] flex items-center space-x-2">
              <HardHat className="w-4 h-4 text-[#8c6b34]" />
              <span>Jalons de chantier</span>
            </h3>
            <span className="text-xs text-[#86868b] font-medium">{milestones.length}</span>
          </div>

          <div className="space-y-2.5">
            {milestones.map((m) => {
              const isSelected = selectedMilestone?.id === m.id;
              const isDone = m.progressPercentage === 100;

              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setSelectedMilestone(m);
                    setNewProgress(m.progressPercentage);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#fbf9f5] border-[#c5a880] shadow-xs'
                      : 'bg-[#f9f9fb] border-black/[0.04] hover:bg-white hover:border-black/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1d1d1f] flex items-center space-x-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        isDone ? 'bg-emerald-600 text-white' : 'bg-[#1d1d1f] text-white'
                      }`}>
                        {isDone ? '✓' : m.stepNumber}
                      </span>
                      <span>{m.title}</span>
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isDone ? 'bg-emerald-50 text-emerald-800' :
                      m.status === 'EN_COURS' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {m.progressPercentage}%
                    </span>
                  </div>

                  {/* Progress mini-bar */}
                  <div className="w-full h-1.5 bg-[#e5e5ea] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isDone ? 'bg-emerald-500' : 'bg-[#c5a880]'}`}
                      style={{ width: `${m.progressPercentage}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#86868b] pt-0.5">
                    <span>Cible : {formatDate(m.targetDate)}</span>
                    <span className="font-semibold text-[#515154]">{m.technicalInspector}</span>
                  </div>
                </div>
              );
            })}
            {milestones.length === 0 && (
              <div className="rounded-2xl border border-dashed border-black/10 p-6 text-center text-xs text-[#86868b]">
                Aucun jalon n’a encore été saisi.
              </div>
            )}
          </div>
        </div>

        {/* Right: Milestone Details, Inspection & Photos (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {selectedMilestone && (
            <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/[0.05] gap-3">
                <div>
                  <div className="text-[10px] font-bold text-[#8c6b34] uppercase tracking-wider">
                    Jalon {selectedMilestone.stepNumber} · {selectedMilestone.category}
                  </div>
                  <h3 className="text-xl font-bold text-[#1d1d1f] mt-0.5">{selectedMilestone.title}</h3>
                </div>

                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-xs font-semibold text-[#515154]">{selectedMilestone.technicalInspector}</span>
                  {canManageOperations && (
                    <>
                      <button type="button" aria-label="Modifier le jalon" onClick={() => { setMilestoneError(''); setMilestoneDraft({ ...selectedMilestone }); }} className="rounded-full border p-1.5"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" aria-label="Supprimer le jalon" onClick={() => void handleDeleteMilestone()} className="rounded-full border border-rose-200 p-1.5 text-rose-700"><Trash2 className="h-3.5 w-3.5" /></button>
                    </>
                  )}
                </div>
              </div>

              {/* Progress Slider (Interactive for Chef de Projet) */}
              {canManageOperations && (<div className="p-4 rounded-2xl bg-[#f9f9fb] border border-black/[0.03] space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#1d1d1f]">Mettre à jour l'avancement physique :</span>
                  <span className="text-base font-bold text-[#8c6b34]">{newProgress}%</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={newProgress}
                  onChange={(e) => setNewProgress(Number(e.target.value))}
                  className="w-full accent-[#c5a880]"
                />

                <div className="flex justify-between items-center pt-1">
                  <span className="text-[10px] text-[#86868b]">
                    Modifié par : <strong>{currentUser.name}</strong> ({currentUser.roleTitle})
                  </span>

                  <button
                    onClick={handleSaveProgress}
                    className="px-4 py-1.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition-colors shadow-xs"
                  >
                    Enregistrer l'Avancement
                  </button>
                </div>
              </div>)}

              {/* Field Comments */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-[#86868b] uppercase tracking-wider">Rapport Technique Terrain</h4>
                <p className="text-xs text-[#515154] bg-[#f9f9fb] p-3.5 rounded-2xl border border-black/[0.03] leading-relaxed">
                  {selectedMilestone.comments}
                </p>
              </div>

              {/* Site Photos Gallery */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#86868b] uppercase tracking-wider flex items-center space-x-2">
                    <Camera className="w-4 h-4 text-[#86868b]" />
                    <span>Photos & Preuves Horodatées</span>
                  </h4>
                  <span className="text-[10px] text-[#86868b]">Partagées avec les acquéreurs diaspora</span>
                </div>

                {canManageOperations && (
                  <form onSubmit={handleUploadPhoto} className="grid gap-2 rounded-2xl bg-[#f9f9fb] p-3 sm:grid-cols-[1fr_1fr_auto]">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={event => setPhotoFile(event.target.files?.[0] || null)}
                      className="min-w-0 text-xs"
                    />
                    <input
                      value={photoCaption}
                      onChange={event => setPhotoCaption(event.target.value)}
                      placeholder="Légende (facultative)"
                      maxLength={255}
                      className="rounded-xl border bg-white px-3 py-2 text-xs"
                    />
                    <button type="submit" disabled={!photoFile || uploadingPhoto} className="rounded-full bg-[#1d1d1f] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                      {uploadingPhoto ? 'Dépôt…' : 'Ajouter la photo'}
                    </button>
                  </form>
                )}
                {photoError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{photoError}</p>}

                {selectedMilestone.photos.length === 0 ? (
                  <div className="p-8 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-[#86868b]">
                    Aucune photo n’est enregistrée pour ce jalon.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedMilestone.photos.map((ph, idx) => (
                      <div key={ph.id || `${ph.url}-${idx}`} className="rounded-2xl overflow-hidden border border-black/[0.06] group shadow-xs">
                        <div className="h-44 overflow-hidden relative">
                          <img
                            src={photoPreviews[ph.id || ph.url] || ph.url}
                            alt={ph.caption}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-mono px-2 py-0.5 rounded-full">
                            {ph.date}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 p-3 bg-white text-xs font-medium text-[#1d1d1f]">
                          <span>{ph.caption}</span>
                          {canManageOperations && ph.id && (
                            <button type="button" onClick={() => { if (ph.id) void handleDeletePhoto(ph.id); }} className="text-[10px] font-semibold text-rose-700">
                              Supprimer
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
