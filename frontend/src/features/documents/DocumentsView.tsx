import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  ShieldCheck, 
  Download, 
  Search, 
  Lock
} from 'lucide-react';
import { DocumentItem, Contact, Program, User } from '../../types';
import { formatDate } from '../../utils/formatters';

interface DocumentsViewProps {
  documents: DocumentItem[];
  contacts: Contact[];
  programs: Program[];
  currentUser: User;
  onValidateDocument: (docId: string, status: 'VALIDE_CONFORME' | 'REJETE') => Promise<void>;
  onAddDocument: (doc: { title: string; category: DocumentItem['category']; contactId?: string; notes: string; file: File }) => Promise<void>;
  onDownloadDocument: (doc: DocumentItem) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  contacts,
  programs,
  currentUser,
  onValidateDocument,
  onAddDocument,
  onDownloadDocument,
  onDeleteDocument
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'IDENTITE_KYC' as const,
    notes: '',
    contactId: ''
  });

  const filteredDocs = documents.filter(d => {
    const matchesCat = filterCategory === 'ALL' || d.category === filterCategory;
    const matchesStat = filterStatus === 'ALL' || d.verificationStatus === filterStatus;
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase()) || d.fileName.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesStat && matchesSearch;
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setFormError('Sélectionnez un fichier à déposer.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await onAddDocument({
        title: formData.title,
        category: formData.category,
        contactId: formData.contactId || undefined,
        notes: formData.notes,
        file: selectedFile
      });
      setShowUploadModal(false);
      setSelectedFile(null);
      setFormData({ title: '', category: 'IDENTITE_KYC', notes: '', contactId: '' });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Le dépôt du document a échoué.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Coffre-fort GED & Conformité Notariale</h1>
          <p className="text-xs text-[#86868b]">
            Sécurisation juridique des actes fonciers (ACD), pièces KYC diaspora et contrats VEFA.
          </p>
        </div>

        {(currentUser.isSuperAdmin || currentUser.permissions.canValidateNotary) && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition-colors shadow-xs self-start sm:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>Déposer un Document Légal</span>
          </button>
        )}
      </div>

      {formError && !showUploadModal && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{formError}</p>
      )}

      {/* Trust Guarantee Box - Apple Clean Champagne Luxe (No dark box) */}
      <div className="bg-[#faf7f2] p-5 rounded-3xl border border-[#e8d7c1] flex items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-2xl bg-white border border-[#e8d7c1] text-[#9a7b4f] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#1d1d1f]">Garantie de Sécurité Juridique Uriel Groupe</h3>
            <p className="text-xs text-[#86868b]">
              Chaque opération foncière est adossée à un ACD (Arrêté de Concession Définitive) vérifié et validé par un notaire assermenté.
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center space-x-2 text-xs text-[#8c6b34] font-semibold bg-white px-3.5 py-1.5 rounded-full border border-[#e8d7c1]">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>          Documents protégés par contrôle d’accès.</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border border-black/[0.06] shadow-2xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#86868b] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher un document, ACD, contrat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#f2f2f7] border border-transparent rounded-full focus:bg-white focus:border-black/[0.1] outline-none"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
        >
          <option value="ALL">Toutes les catégories</option>
          <option value="ACTE_NOTARIE_ACD">Titre foncier / ACD Notarié</option>
          <option value="IDENTITE_KYC">Identité & KYC Diaspora</option>
          <option value="CONTRAT_RESERVATION">Contrats préliminaires VEFA</option>
          <option value="PV_CONTROLE_CHANTIER">PV de contrôle technique</option>
          <option value="ATTESTATION_FINANCIERE">Attestations financières</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
        >
          <option value="ALL">Tous les statuts</option>
          <option value="VALIDE_CONFORME">Validé conforme</option>
          <option value="EN_ATTENTE">En attente d'examen</option>
          <option value="REJETE">Rejeté / Incomplet</option>
        </select>
      </div>

      {/* Documents List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocs.map((doc) => {
          const contact = contacts.find(c => c.id === doc.contactId);
          const isNotaryOrAdmin = currentUser.isSuperAdmin || currentUser.permissions.canValidateNotary;

          return (
            <div
              key={doc.id}
              className="bg-white rounded-3xl border border-black/[0.06] hover:border-black/[0.12] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1] flex items-center justify-center text-[#9a7b4f]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1d1d1f]">{doc.title}</h4>
                      <div className="text-[11px] font-mono text-[#86868b] mt-0.5">{doc.fileName} ({doc.fileSize})</div>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                    doc.verificationStatus === 'VALIDE_CONFORME' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60' :
                    doc.verificationStatus === 'EN_ATTENTE' ? 'bg-amber-50 text-amber-800 border border-amber-200/60' : 'bg-rose-50 text-rose-800 border border-rose-200/60'
                  }`}>
                    {doc.verificationStatus === 'VALIDE_CONFORME' ? '✓ CONFORME' :
                     doc.verificationStatus === 'EN_ATTENTE' ? 'EN ATTENTE' : 'REJETÉ'}
                  </span>
                </div>

                {doc.notes && (
                  <p className="text-xs text-[#515154] bg-[#f9f9fb] p-2.5 rounded-2xl border border-black/[0.03]">
                    {doc.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#86868b] pt-1">
                  <span>Déposé le {formatDate(doc.uploadedAt)} par <strong>{doc.uploadedBy}</strong></span>
                  {contact && <span>Pour : <strong>{contact.firstName} {contact.lastName}</strong></span>}
                  {doc.verifiedBy && <span className="text-emerald-700 font-semibold">Validé par : {doc.verifiedBy}</span>}
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-3 border-t border-black/[0.04] flex items-center justify-between">
                <button
                  onClick={() => onDownloadDocument(doc).catch(error => setFormError(error instanceof Error ? error.message : 'Le téléchargement a échoué.'))}
                  className="flex items-center space-x-1.5 text-xs font-semibold text-[#515154] hover:text-[#1d1d1f]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>

                {doc.verificationStatus === 'EN_ATTENTE' && isNotaryOrAdmin && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onValidateDocument(doc.id, 'REJETE')}
                      className="px-3 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-full"
                    >
                      Rejeter
                    </button>
                    <button
                      onClick={() => onValidateDocument(doc.id, 'VALIDE_CONFORME')}
                      className="px-3.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-full shadow-xs"
                    >
                      Certifier Conforme
                    </button>
                  </div>
                )}
                {isNotaryOrAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Supprimer définitivement le document « ${doc.title} » ?`)) {
                        onDeleteDocument(doc.id).catch(error => setFormError(error instanceof Error ? error.message : 'La suppression a échoué.'));
                      }
                    }}
                    className="text-xs font-semibold text-rose-700 hover:text-rose-900"
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Upload Document */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-black/[0.08] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
              <h3 className="text-lg font-bold text-[#1d1d1f]">Déposer une Pièce Justificative</h3>
              <button onClick={() => setShowUploadModal(false)} className="w-7 h-7 rounded-full bg-[#f2f2f7] text-[#86868b] hover:text-[#1d1d1f] flex items-center justify-center text-xs font-bold">✕</button>
            </div>

            <form onSubmit={handleUpload} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#515154] block mb-1">Intitulé de la Pièce *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Attestation bancaire d'accord de principe"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Catégorie Légale</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl font-medium outline-none"
                >
                  <option value="IDENTITE_KYC">Identité & Justificatif Domicile KYC</option>
                  <option value="ACTE_NOTARIE_ACD">Titre Foncier / ACD Notarié</option>
                  <option value="CONTRAT_RESERVATION">Contrat Préliminaire de Réservation</option>
                  <option value="ATTESTATION_FINANCIERE">Attestation Financement Bancaire</option>
                  <option value="PV_CONTROLE_CHANTIER">PV Contrôle Technique</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Associer à un Client (Optionnel)</label>
                <select
                  value={formData.contactId}
                  onChange={e => setFormData({ ...formData, contactId: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl font-medium outline-none"
                >
                  <option value="">Document général du programme</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.residenceCity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Fichier à déposer *</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                />
                <p className="text-[10px] text-[#86868b] mt-1">PDF, image ou document Office — 20 Mo maximum.</p>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Observations</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Mentions particulières..."
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                />
              </div>

              {formError && <p role="alert" className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2">{formError}</p>}

              <div className="flex justify-end space-x-2 pt-3 border-t border-black/[0.05]">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154] hover:bg-[#f2f2f7]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold"
                >
                  {saving ? 'Dépôt en cours…' : 'Ajouter au Coffre-fort'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
