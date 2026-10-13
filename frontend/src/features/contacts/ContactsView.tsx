import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  MessageSquare, 
  MapPin, 
  ShieldCheck, 
  Star, 
  ArrowRight
} from 'lucide-react';
import { Contact, ClientProject, InteractionLog, ProjectArchetype, User } from '../../types';
import { formatDate, formatCurrencyEur, formatCurrencyXof } from '../../utils/formatters';
import { Edit3, Trash2, X, AlertCircle } from 'lucide-react';
import { SensitiveAmount, useKeyFiguresVisible } from '../security/KeyFiguresContext';

interface ContactsViewProps {
  contacts: Contact[];
  projects: ClientProject[];
  interactions: InteractionLog[];
  users: User[];
  onAddContact: (contact: Contact) => Promise<Contact>;
  onUpdateContact?: (contact: Contact) => void;
  onDeleteContact?: (contactId: string) => void;
  onAddInteraction: (interaction: InteractionLog) => void;
  onSelectProject: (projectId: string) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  projects,
  interactions,
  users,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  onAddInteraction,
  onSelectProject
}) => {
  const figuresVisible = useKeyFiguresVisible();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterCountry, setFilterCountry] = useState<string>('ALL');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(contacts[0] || null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<'CALL' | 'WHATSAPP' | 'EMAIL' | 'MEETING'>('WHATSAPP');

  const [formData, setFormData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    whatsappPhone: string;
    residenceCountry: string;
    residenceCity: string;
    archetype: ProjectArchetype | '';
    assignedAgentId: string;
    leadScore: number;
    budgetMinEur: number;
    budgetMaxEur: number;
    source: 'SAISIE_MANUELLE_CRM' | 'WHATSAPP' | 'REFERRAL' | 'DIRECT_CALL' | 'SALON_DIASPORA' | 'RESEAUX_SOCIAUX' | 'AUTRE';
    notes: string;
  }>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    whatsappPhone: '',
    residenceCountry: '',
    residenceCity: '',
    archetype: '',
    assignedAgentId: '',
    leadScore: 0,
    budgetMinEur: 0,
    budgetMaxEur: 0,
    source: 'SAISIE_MANUELLE_CRM',
    notes: ''
  });
  const [formError, setFormError] = useState('');
  const [savingContact, setSavingContact] = useState(false);

  const filteredContacts = contacts.filter(c => {
    const matchesSearch = 
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.residenceCity.toLowerCase().includes(search.toLowerCase());

    const matchesType = filterType === 'ALL' || c.types.includes(filterType as any);
    const matchesCountry = filterCountry === 'ALL' || c.residenceCountry === filterCountry;

    return matchesSearch && matchesType && matchesCountry;
  });

  const activeProjects = selectedContact 
    ? projects.filter(p => p.contactId === selectedContact.id)
    : [];

  const contactInteractions = selectedContact
    ? interactions.filter(i => i.contactId === selectedContact.id)
    : [];

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.archetype) return;
    if (formData.budgetMaxEur > 0 && formData.budgetMinEur > formData.budgetMaxEur) {
      setFormError('Le budget minimum ne peut pas dépasser le budget maximum.');
      return;
    }

    const newContact: Contact = {
      id: '',
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      whatsappPhone: formData.whatsappPhone,
      residenceCountry: formData.residenceCountry,
      residenceCity: formData.residenceCity,
      types: formData.archetype === 'RENTIER'
        ? ['PROSPECT', 'INVESTOR']
        : formData.archetype === 'PROMOTEUR'
          ? ['PROSPECT', 'PROMOTER']
          : ['PROSPECT'],
      projectProfile: formData.archetype,
      kycStatus: 'UNVERIFIED',
      leadScore: formData.leadScore,
      source: formData.source,
      assignedAgentId: formData.assignedAgentId,
      budgetMinEur: Number(formData.budgetMinEur),
      budgetMaxEur: Number(formData.budgetMaxEur),
      notes: formData.notes,
      createdAt: '',
      lastContactedAt: null
    };

    setSavingContact(true);
    setFormError('');
    try {
      const saved = await onAddContact(newContact);
      setSelectedContact(saved);
      setShowAddModal(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'La création du contact a échoué.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact || !newNote.trim()) return;

    const interaction: InteractionLog = {
      id: `inter-${Date.now()}`,
      contactId: selectedContact.id,
      type: noteType,
      summary: noteType === 'WHATSAPP' ? 'Échange WhatsApp avec le client' : 
               noteType === 'CALL' ? 'Point d\'étape téléphonique' : 
               noteType === 'EMAIL' ? 'Courriel récapitulatif transmis' : 'Rendez-vous de cadrage',
      details: newNote,
      authorName: 'Conseiller ImmoDiaspo',
      createdAt: new Date().toISOString()
    };

    onAddInteraction(interaction);
    setNewNote('');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight">Répertoire Contacts 360°</h1>
          <p className="text-xs text-[#86868b]">
            Gestion intégrale de la relation diaspora : investisseurs rentiers, promoteurs et partenaires.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Contact Diaspora</span>
        </button>
      </div>

      {/* Main Grid: Directory + 360 Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Contact Directory (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-black/[0.06] p-4 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-3.5">
          {/* Filters & Search - Apple Style */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#86868b] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher nom, ville, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#f2f2f7] border border-transparent focus:bg-white focus:border-black/[0.1] rounded-full focus:outline-none transition-all"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-1/2 text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
              >
                <option value="ALL">Tous les profils</option>
                <option value="INVESTOR">Investisseur (Rentier)</option>
                <option value="PROMOTER">Promoteur</option>
                <option value="CLIENT">Client Actif</option>
                <option value="PROSPECT">Prospect</option>
                <option value="PARTNER">Partenaire Foncier / Notaire</option>
              </select>

              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="w-1/2 text-xs bg-[#f2f2f7] border border-transparent rounded-full px-3 py-1.5 text-[#1d1d1f] font-medium"
              >
                <option value="ALL">Tous les pays</option>
                <option value="FR">France</option>
                <option value="BE">Belgique</option>
                <option value="CH">Suisse</option>
                <option value="GB">Royaume-Uni</option>
                <option value="CI">Côte d'Ivoire</option>
              </select>
            </div>
          </div>

          {/* Contact List */}
          <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#86868b]">
                Aucun contact ne correspond aux critères
              </div>
            ) : (
              filteredContacts.map((c) => {
                const isSelected = selectedContact?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedContact(c)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#fbf9f5] border-[#c5a880]/50 shadow-xs'
                        : 'border-black/[0.04] bg-[#fbfbfd] hover:bg-white hover:border-black/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-xs text-[#1d1d1f]">
                          {c.firstName} {c.lastName}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white text-[#86868b] border border-black/[0.06]">
                          {c.residenceCountry}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-[#c5a880] fill-[#c5a880]" />
                        <span className="text-xs font-bold text-[#8c6b34]">{c.leadScore}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#86868b] truncate flex items-center space-x-1.5">
                      <MapPin className="w-3 h-3 text-[#86868b]" />
                      <span>{c.residenceCity}</span>
                      <span>·</span>
                      <span className="truncate">{c.email}</span>
                    </div>

                    <div className="flex items-center space-x-1.5 mt-2 flex-wrap gap-y-1">
                      {c.types.map((t, idx) => (
                        <span
                          key={idx}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            t === 'CLIENT' ? 'bg-emerald-50 text-emerald-800' :
                            t === 'INVESTOR' ? 'bg-blue-50 text-blue-800' :
                            t === 'PROMOTER' ? 'bg-purple-50 text-purple-800' :
                            'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                      <span className="text-[9px] text-[#86868b] ml-auto">
                        {c.lastContactedAt ? formatDate(c.lastContactedAt) : 'Aucun échange'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Detailed 360° Contact Sheet (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {selectedContact ? (
            <div className="bg-white rounded-3xl border border-black/[0.06] p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-6">
              {/* Header Profile Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-black/[0.05] gap-4">
                <div className="flex items-start space-x-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1] text-[#9a7b4f] font-bold text-xl flex items-center justify-center shadow-xs">
                    {selectedContact.firstName[0]}{selectedContact.lastName[0]}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2.5">
                      <h2 className="text-xl font-bold text-[#1d1d1f]">
                        {selectedContact.firstName} {selectedContact.lastName}
                      </h2>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        selectedContact.kycStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60' :
                        selectedContact.kycStatus === 'PENDING_REVIEW' ? 'bg-amber-50 text-amber-800 border border-amber-200/60' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        KYC : {selectedContact.kycStatus}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-[#86868b] mt-1">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-[#86868b]" />
                        <span>{selectedContact.residenceCity} ({selectedContact.residenceCountry})</span>
                      </span>
                      <span>·</span>
                      <span>Source : <strong className="text-[#1d1d1f] font-medium">{selectedContact.source}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Actions: Edit and Delete */}
                <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                  {onUpdateContact && (
                    <button
                      onClick={() => setEditingContact(selectedContact)}
                      className="flex items-center space-x-1.5 px-3 py-2 rounded-full bg-white hover:bg-[#f4f4f7] border border-black/[0.08] text-[#1d1d1f] text-xs font-semibold shadow-xs transition-colors"
                      title="Modifier les informations de ce contact"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#86868b]" />
                      <span>Modifier</span>
                    </button>
                  )}

                  {onDeleteContact && (
                    <button
                      onClick={() => setDeleteConfirmId(selectedContact.id)}
                      className="p-2 rounded-full text-rose-600 hover:bg-rose-50 border border-rose-200/50 transition-colors"
                      title="Supprimer ce contact"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                </div>
              </div>

              {/* Quick Contacts Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03] flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#86868b] font-semibold uppercase">Téléphone</div>
                    <div className="text-xs font-bold text-[#1d1d1f] truncate">{selectedContact.phone}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03] flex items-center space-x-3">
                  <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#86868b] font-semibold uppercase">WhatsApp Diaspora</div>
                    <div className="text-xs font-bold text-[#1d1d1f] truncate">{selectedContact.whatsappPhone || selectedContact.phone}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f9f9fb] border border-black/[0.03] flex items-center space-x-3">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#86868b] font-semibold uppercase">Courriel</div>
                    <div className="text-xs font-bold text-[#1d1d1f] truncate">{selectedContact.email}</div>
                  </div>
                </div>
              </div>

              {/* Projects Owned by this Contact */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#86868b]">
                  Projets Uriel Groupe Rattachés ({activeProjects.length})
                </h3>

                {activeProjects.length === 0 ? (
                  <div className="p-4 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-[#86868b]">
                    Aucun projet formalisé pour le moment. Contact au stade de qualification.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => onSelectProject(p.id)}
                        className="p-4 rounded-2xl border border-black/[0.05] bg-[#f9f9fb] hover:bg-white hover:border-[#c5a880]/50 hover:shadow-xs cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-sm text-[#1d1d1f]">{p.title}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/50">
                              Étape {p.currentStep}/8
                            </span>
                          </div>
                          <div className="text-xs text-[#86868b]">
                            Budget : <strong className="text-[#1d1d1f]"><SensitiveAmount>{formatCurrencyEur(p.totalBudgetEur)}</SensitiveAmount></strong> · Apport : <SensitiveAmount>{formatCurrencyEur(p.equityContributionEur)}</SensitiveAmount>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 text-xs font-bold text-[#8c6b34]">
                          <span>Parcours</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Interactions Timeline */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#86868b]">
                  Historique des Échanges & Suivi ({contactInteractions.length})
                </h3>

                {/* Add Note Form */}
                <form onSubmit={handleAddNote} className="space-y-2 bg-[#f9f9fb] p-3.5 rounded-2xl border border-black/[0.04]">
                  <div className="flex items-center space-x-2">
                    {(['WHATSAPP', 'CALL', 'EMAIL', 'MEETING'] as const).map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setNoteType(type)}
                        className={`px-3 py-1 text-[11px] font-semibold rounded-full transition-colors ${
                          noteType === type ? 'bg-[#1d1d1f] text-white' : 'bg-white text-[#515154] border border-black/[0.06]'
                        }`}
                      >
                        {type === 'WHATSAPP' ? 'WhatsApp' : type === 'CALL' ? 'Appel' : type === 'EMAIL' ? 'Email' : 'RDV'}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Consigner un échange, une question foncière, une relance..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1 text-xs px-3.5 py-2 bg-white border border-black/[0.06] rounded-full focus:outline-none focus:border-black/[0.15]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold rounded-full bg-[#1d1d1f] hover:bg-black text-white transition-colors"
                    >
                      Enregistrer
                    </button>
                  </div>
                </form>

                {/* Logged interactions list */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {contactInteractions.map((item) => (
                    <div key={item.id} className="p-3 rounded-2xl border border-black/[0.04] bg-[#fbfbfd] space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1d1d1f]">{item.summary}</span>
                        <span className="text-[10px] text-[#86868b]">{formatDate(item.createdAt)}</span>
                      </div>
                      <p className="text-xs text-[#515154]">{item.details}</p>
                      <div className="text-[10px] text-[#86868b] pt-0.5">Par : {item.authorName}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-[#86868b] bg-white rounded-3xl border border-black/[0.06]">
              Sélectionnez un contact pour afficher sa fiche 360°.
            </div>
          )}
        </div>
      </div>

      {/* Modal: New Contact (Apple White Sheet) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-black/[0.08] shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
              <h3 className="text-lg font-bold text-[#1d1d1f]">Nouveau Contact Diaspora</h3>
              <button onClick={() => setShowAddModal(false)} className="w-7 h-7 rounded-full bg-[#f2f2f7] text-[#86868b] hover:text-[#1d1d1f] flex items-center justify-center text-xs font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Nom de famille *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Courriel *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Téléphone / WhatsApp</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Pays de résidence</label>
                  <input
                    type="text"
                    value={formData.residenceCountry}
                    onChange={e => setFormData({ ...formData, residenceCountry: e.target.value })}
                    placeholder="Pays ou code ISO"
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl font-medium outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Ville de résidence</label>
                  <input
                    type="text"
                    value={formData.residenceCity}
                    onChange={e => setFormData({ ...formData, residenceCity: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">WhatsApp</label>
                  <input
                    type="tel"
                    value={formData.whatsappPhone}
                    onChange={e => setFormData({ ...formData, whatsappPhone: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Responsable</label>
                  <select
                    value={formData.assignedAgentId}
                    onChange={e => setFormData({ ...formData, assignedAgentId: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl font-medium outline-none"
                  >
                    <option value="">Non attribué</option>
                    {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Profil Diaspora</label>
                  <select
                    required
                    value={formData.archetype}
                    onChange={e => setFormData({ ...formData, archetype: e.target.value as ProjectArchetype | '' })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl font-medium outline-none"
                  >
                    <option value="">Sélectionner un profil</option>
                    <option value="RENTIER">Rentier (Investissement locatif)</option>
                    <option value="PROMOTEUR">Promoteur (Terrain / BTP)</option>
                    <option value="RESIDENCE_SECONDAIRE">Résidence Principale / Retour</option>
                    <option value="PATRIMOINE_FAMILIAL">Patrimoine familial</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Score du prospect / 100</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.leadScore}
                    onChange={e => setFormData({ ...formData, leadScore: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Budget minimum (€)</label>
                  <input
                    type={figuresVisible ? 'number' : 'password'}
                    min="0"
                    value={figuresVisible ? formData.budgetMinEur : '••••••'}
                    disabled={!figuresVisible}
                    onChange={e => setFormData({ ...formData, budgetMinEur: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none font-semibold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Budget maximum (€)</label>
                  <input
                    type={figuresVisible ? 'number' : 'password'}
                    min="0"
                    value={figuresVisible ? formData.budgetMaxEur : '••••••'}
                    disabled={!figuresVisible}
                    onChange={e => setFormData({ ...formData, budgetMaxEur: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none font-semibold"
                  />
                </div>
              </div>

              {formError && <p role="alert" className="text-red-700 text-xs">{formError}</p>}

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Notes & Attentes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Projet envisagé, horizon de réalisation..."
                  className="w-full p-2.5 bg-[#f2f2f7] border border-transparent rounded-xl focus:bg-white focus:border-black/[0.1] outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-black/[0.05]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154] hover:bg-[#f2f2f7]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingContact}
                  className="px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold"
                >
                  {savingContact ? 'Création…' : 'Créer le Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contact Modal */}
      {editingContact && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-black/[0.08] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <h3 className="font-bold text-base text-[#1d1d1f]">
                Modifier le Contact : {editingContact.firstName} {editingContact.lastName}
              </h3>
              <button onClick={() => setEditingContact(null)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4 text-[#86868b]" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (onUpdateContact) {
                  onUpdateContact(editingContact);
                  if (selectedContact?.id === editingContact.id) {
                    setSelectedContact(editingContact);
                  }
                }
                setEditingContact(null);
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Prénom</label>
                  <input
                    type="text"
                    required
                    value={editingContact.firstName}
                    onChange={e => setEditingContact({ ...editingContact, firstName: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={editingContact.lastName}
                    onChange={e => setEditingContact({ ...editingContact, lastName: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Téléphone Appel</label>
                  <input
                    type="text"
                    value={editingContact.phone}
                    onChange={e => setEditingContact({ ...editingContact, phone: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">WhatsApp Diaspora</label>
                  <input
                    type="text"
                    value={editingContact.whatsappPhone || ''}
                    onChange={e => setEditingContact({ ...editingContact, whatsappPhone: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Courriel</label>
                <input
                  type="email"
                  value={editingContact.email}
                  onChange={e => setEditingContact({ ...editingContact, email: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Pays Diaspora</label>
                  <select
                    value={editingContact.residenceCountry}
                    onChange={e => setEditingContact({ ...editingContact, residenceCountry: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden font-medium"
                  >
                    <option value="FR">France</option>
                    <option value="BE">Belgique</option>
                    <option value="CH">Suisse</option>
                    <option value="GB">Royaume-Uni</option>
                    <option value="US">États-Unis</option>
                    <option value="CA">Canada</option>
                    <option value="CI">Côte d'Ivoire</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Ville de résidence</label>
                  <input
                    type="text"
                    value={editingContact.residenceCity}
                    onChange={e => setEditingContact({ ...editingContact, residenceCity: e.target.value })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Statut KYC & Notariat</label>
                  <select
                    value={editingContact.kycStatus}
                    onChange={e => setEditingContact({ ...editingContact, kycStatus: e.target.value as any })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden font-medium"
                  >
                    <option value="UNVERIFIED">Non vérifié</option>
                    <option value="PENDING_REVIEW">En cours d'examen</option>
                    <option value="VERIFIED">Vérifié & Conforme</option>
                    <option value="REJECTED">Dossier rejeté</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#515154] block mb-1">Budget Max (€)</label>
                  <input
                    type={figuresVisible ? 'number' : 'password'}
                    value={figuresVisible ? editingContact.budgetMaxEur : '••••••'}
                    disabled={!figuresVisible}
                    onChange={e => setEditingContact({ ...editingContact, budgetMaxEur: Number(e.target.value) })}
                    className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#515154] block mb-1">Notes internes & Attentes</label>
                <textarea
                  rows={2}
                  value={editingContact.notes}
                  onChange={e => setEditingContact({ ...editingContact, notes: e.target.value })}
                  className="w-full p-2.5 bg-[#f2f2f7] rounded-xl outline-hidden focus:bg-white border focus:border-[#c5a880]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setEditingContact(null)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-[#515154]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1d1d1f] text-white hover:bg-black font-semibold"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Contact Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-rose-100">
            <h3 className="font-bold text-base text-[#1d1d1f]">Supprimer le Contact</h3>
            <p className="text-xs text-[#86868b]">
              Êtes-vous sûr de vouloir supprimer définitivement ce contact du CRM ? Cette action retirera également ses liaisons.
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
                  if (onDeleteContact) {
                    onDeleteContact(deleteConfirmId);
                    if (selectedContact?.id === deleteConfirmId) {
                      setSelectedContact(contacts.find(c => c.id !== deleteConfirmId) || null);
                    }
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
