import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Key, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Check, 
  X, 
  Edit3, 
  UserCheck, 
  UserX, 
  Crown, 
  Lock, 
  Search,
  AlertCircle,
  Trash2,
  ImagePlus
} from 'lucide-react';
import { User, UserRole, OrganizationCode, UserPermissions } from '../../types';
import { ManagedAccountInput } from '../../services/api';

interface TeamManagementViewProps {
  currentUser: User;
  users: User[];
  onAddUser: (user: ManagedAccountInput) => Promise<void>;
  onUpdateUser: (user: User, input: ManagedAccountInput) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
}

const DEFAULT_PERMISSIONS_BY_ROLE: Record<UserRole, UserPermissions> = {
  DIRECTION_GENERALE: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  },
  CHEF_PROJET_AFRIQUE: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  },
  RESPONSABLE_IMMODIASPO: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  },
  CONSEILLER_COMMERCIAL: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  },
  RESPONSABLE_FINANCE: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  },
  JURISTE_NOTAIRE: {
    canManageUsers: false,
    canCreatePrograms: false,
    canEditAssets: false,
    canManageLeads: false,
    canValidateNotary: false,
    canManageFinance: false,
    canAccessAudit: false,
    canViewKeyFigures: false,
    canEditKeyFigures: false
  }
};

export const TeamManagementView: React.FC<TeamManagementViewProps> = ({
  currentUser,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser
}) => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirmUserId, setDeleteConfirmUserId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const canManage = currentUser.isSuperAdmin === true;

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role: UserRole;
    roleTitle: string;
    organizationCode: OrganizationCode;
    phone: string;
    location: string;
    avatar: string;
    avatarFile?: File;
    password: string;
    passwordConfirmation: string;
    accessCode: string;
    accessCodeConfirmation: string;
    permissions: UserPermissions;
  }>({
    name: '',
    email: '',
    role: 'CONSEILLER_COMMERCIAL',
    roleTitle: '',
    organizationCode: 'IMMODIASPO',
    phone: '',
    location: '',
    avatar: '',
    password: '',
    passwordConfirmation: '',
    accessCode: '',
    accessCodeConfirmation: '',
    permissions: DEFAULT_PERMISSIONS_BY_ROLE['CONSEILLER_COMMERCIAL']
  });

  const toManagedInput = (form: typeof formData, status: User['status']): ManagedAccountInput => {
    return {
      name: form.name,
      email: form.email.trim().toLowerCase(),
      role: form.role,
      roleTitle: form.roleTitle,
      organizationCode: form.organizationCode,
      phone: form.phone,
      location: form.location,
      status,
      password: form.password || undefined,
      accessCode: form.accessCode || undefined,
      avatarFile: form.avatarFile,
      permissions: form.permissions
    };
  };

  const handleTogglePermission = (permKey: keyof UserPermissions) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permKey]: !prev.permissions[permKey],
        ...(permKey === 'canEditKeyFigures' && !prev.permissions.canEditKeyFigures
          ? { canViewKeyFigures: true }
          : {}),
        ...(permKey === 'canViewKeyFigures' && prev.permissions.canViewKeyFigures
          ? { canEditKeyFigures: false }
          : {})
      }
    }));
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if ((formData.password || !editingUser) && formData.password !== formData.passwordConfirmation) {
      setFormError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    if ((formData.accessCode || !editingUser) && formData.accessCode !== formData.accessCodeConfirmation) {
      setFormError('Les deux codes personnels ne correspondent pas.');
      return;
    }
    try {
      const payload = toManagedInput(formData, editingUser?.status || 'ACTIVE');
      if (editingUser) {
        await onUpdateUser(editingUser, payload);
        setEditingUser(null);
      } else {
        await onAddUser(payload);
        setShowAddModal(false);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Impossible d’enregistrer ce compte.');
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      roleTitle: user.roleTitle,
      organizationCode: user.organizationCode,
      phone: user.phone,
      location: user.location,
      avatar: user.avatar,
      avatarFile: undefined,
      password: '',
      passwordConfirmation: '',
      accessCode: '',
      accessCodeConfirmation: '',
      permissions: user.permissions
    });
  };

  const handleToggleUserStatus = (user: User) => {
    if (user.isSuperAdmin) return; // Cannot suspend super admin
    const newStatus: User['status'] = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const updated = {
      ...user,
      status: newStatus
    };
    void onUpdateUser(updated, toManagedInput({
      ...formData,
      name: user.name,
      email: user.email,
      role: user.role,
      roleTitle: user.roleTitle,
      organizationCode: user.organizationCode,
      phone: user.phone,
      location: user.location,
      avatar: user.avatar,
      permissions: user.permissions,
      password: '',
      accessCode: '',
      avatarFile: undefined
    }, newStatus)).catch(error => setFormError(error instanceof Error ? error.message : 'Impossible de modifier le statut.'));
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.roleTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-black/[0.06] shadow-[0_2px_16px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#9a7b4f]">
            <Crown className="w-4 h-4 text-[#c5a880]" />
            <span>Gouvernance & Sécurité des Accès · Uriel OS</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] tracking-tight mt-1">
            Gestion de l'Équipe & Habilitations RBAC
          </h1>
          <p className="text-xs text-[#86868b] mt-1 max-w-2xl leading-relaxed">
            Seule la Présidente Fondatrice (<strong className="text-[#1d1d1f]">Mireille Le Bouler</strong>) dispose du privilège Super Administrateur pour provisionner de nouveaux comptes, définir les rôles et attribuer les droits d'accès granulaires.
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => {
              setEditingUser(null);
              setFormError('');
              setFormData({
                name: '',
                email: '',
                role: 'CONSEILLER_COMMERCIAL',
                roleTitle: '',
                organizationCode: 'IMMODIASPO',
                phone: '',
                location: '',
                avatar: '',
                password: '',
                passwordConfirmation: '',
                accessCode: '',
                accessCodeConfirmation: '',
                permissions: DEFAULT_PERMISSIONS_BY_ROLE['CONSEILLER_COMMERCIAL']
              });
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold flex items-center space-x-2 shadow-xs transition-all self-start md:self-auto"
          >
            <UserPlus className="w-4 h-4 text-[#c5a880]" />
            <span>Créer un Compte Collaborateur</span>
          </button>
        )}
      </div>

      {!canManage && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <strong className="font-semibold">Mode Consultation Seule :</strong> Vous êtes actuellement connecté avec le compte <strong>{currentUser.name}</strong> ({currentUser.roleTitle}). Seule Madame Mireille Le Bouler peut créer ou modifier les accès des collaborateurs.
          </div>
        </div>
      )}

      {/* Search and stats bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868b]" />
          <input
            type="text"
            placeholder="Rechercher un collaborateur, rôle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white rounded-full border border-black/[0.08] text-xs text-[#1d1d1f] placeholder-[#86868b] focus:outline-hidden focus:border-[#c5a880] transition-colors"
          />
        </div>

        <div className="text-xs text-[#86868b]">
          Total collaborateurs : <strong className="text-[#1d1d1f]">{users.length} comptes</strong> (dont {users.filter(u => u.status === 'ACTIVE').length} actifs)
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map((user) => {
          const isCurrent = currentUser.id === user.id;
          const isSuper = user.isSuperAdmin;

          return (
            <div 
              key={user.id}
              className={`bg-white rounded-3xl p-5 border transition-all space-y-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md ${
                isCurrent 
                  ? 'border-[#c5a880] ring-2 ring-[#c5a880]/20' 
                  : user.status === 'SUSPENDED' 
                    ? 'border-rose-200/80 bg-rose-50/20 opacity-80' 
                    : 'border-black/[0.06]'
              }`}
            >
              {/* User Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <img 
                      src={user.avatar} 
                      alt={user.name} 
                      className="w-12 h-12 rounded-2xl object-cover shadow-xs border border-black/[0.04]"
                    />
                    {isSuper && (
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#1d1d1f] text-[#c5a880] flex items-center justify-center border border-white shadow-xs" title="Super Administrateur">
                        <Crown className="w-3 h-3" />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-1.5">
                      <h3 className="font-bold text-sm text-[#1d1d1f]">{user.name}</h3>
                      {isCurrent && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Vous
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#9a7b4f] font-medium">{user.roleTitle}</div>
                    <div className="text-[11px] text-[#86868b] flex items-center space-x-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#86868b]" />
                      <span>{user.location}</span>
                    </div>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  user.status === 'ACTIVE' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                    : 'bg-rose-50 text-rose-700 border border-rose-200/50'
                }`}>
                  {user.status === 'ACTIVE' ? 'Actif' : 'Suspendu'}
                </span>
              </div>

              {/* Coordinates */}
              <div className="space-y-1 text-xs text-[#515154] pt-1 border-t border-black/[0.04]">
                <div className="flex items-center space-x-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#86868b] shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2 truncate">
                  <Phone className="w-3.5 h-3.5 text-[#86868b] shrink-0" />
                  <span className="truncate">{user.phone}</span>
                </div>
                <div className="flex items-center space-x-2 truncate">
                  <Building2 className="w-3.5 h-3.5 text-[#86868b] shrink-0" />
                  <span className="truncate">{user.organizationCode}</span>
                </div>
              </div>

              {/* Permissions Checklist Badge Pills */}
              <div className="space-y-1.5 pt-1 border-t border-black/[0.04]">
                <div className="text-[10px] font-bold text-[#86868b] uppercase tracking-wider">
                  Habilitations système :
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  <div className={`flex items-center space-x-1 ${user.permissions.canManageUsers ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canManageUsers ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Gestion Équipe</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canCreatePrograms ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canCreatePrograms ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Nouveaux Progs</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canEditAssets ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canEditAssets ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Lots & Prix</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canManageLeads ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canManageLeads ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Contacts Diaspora</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canManageFinance ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canManageFinance ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Trésorerie VEFA</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canValidateNotary ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canValidateNotary ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Actes Notariés</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canViewKeyFigures ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canViewKeyFigures ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Graphiques confidentiels</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${user.permissions.canEditKeyFigures ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    {user.permissions.canEditKeyFigures ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-300" />}
                    <span className="truncate">Édition chiffres clés</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end pt-2 border-t border-black/[0.04]">
                {canManage && !isSuper && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleStartEdit(user)}
                      className="p-1.5 rounded-full text-[#86868b] hover:text-[#1d1d1f] hover:bg-[#f4f4f7] transition-colors"
                      title="Modifier le compte et ses permissions"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleToggleUserStatus(user)}
                      className={`p-1.5 rounded-full transition-colors ${
                        user.status === 'ACTIVE' 
                          ? 'text-rose-600 hover:bg-rose-50' 
                          : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                      title={user.status === 'ACTIVE' ? 'Suspendre le compte' : 'Réactiver le compte'}
                    >
                      {user.status === 'ACTIVE' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => { setDeleteError(''); setDeleteConfirmUserId(user.id); }}
                      className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Supprimer définitivement ce compte"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add or Edit User */}
      {(showAddModal || editingUser) && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-black/[0.08] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <div className="flex items-center space-x-2">
                <Crown className="w-5 h-5 text-[#c5a880]" />
                <h3 className="text-base font-bold text-[#1d1d1f]">
                  {editingUser ? `Modifier : ${editingUser.name}` : 'Créer un Nouveau Compte Collaborateur'}
                </h3>
              </div>
              <button 
                onClick={() => { setShowAddModal(false); setEditingUser(null); }}
                className="p-1.5 rounded-full hover:bg-[#f4f4f7] text-[#86868b]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Nom & Prénom *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Aziz Compaoré"
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>

                <div>
                  <label htmlFor="user-email" className="text-xs font-semibold text-[#1d1d1f]">E-mail de connexion CRM *</label>
                  <input
                    id="user-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={event => setFormData({ ...formData, email: event.target.value })}
                    placeholder="prenom.nom@urielgroupe.com"
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              {!editingUser && (
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9a7b4f]">
                  Identifiants de connexion au CRM
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">
                    {editingUser ? 'Nouveau mot de passe CRM (laisser vide pour conserver)' : 'Mot de passe de connexion CRM *'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    minLength={10}
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={event => setFormData({ ...formData, password: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">
                    Confirmer le mot de passe{!editingUser ? ' *' : ''}
                  </label>
                  <input
                    type="password"
                    required={!editingUser || Boolean(formData.password)}
                    minLength={formData.password ? 10 : undefined}
                    autoComplete="new-password"
                    value={formData.passwordConfirmation}
                    onChange={event => setFormData({ ...formData, passwordConfirmation: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">
                    {editingUser ? 'Nouveau code personnel (laisser vide pour conserver)' : 'Code personnel chiffres clés *'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required={!editingUser}
                    autoComplete="off"
                    aria-label="Code personnel à six chiffres"
                    value={formData.accessCode}
                    onChange={event => {
                      const accessCode = event.target.value.replace(/\D/g, '').slice(0, 6);
                      setFormData(previous => ({ ...previous, accessCode }));
                    }}
                    className="uriel-numeric-mask w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">
                    Confirmer le code personnel{!editingUser ? ' *' : ''}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required={!editingUser || Boolean(formData.accessCode)}
                    autoComplete="off"
                    aria-label="Confirmer le code personnel à six chiffres"
                    value={formData.accessCodeConfirmation}
                    onChange={event => {
                      const accessCodeConfirmation = event.target.value.replace(/\D/g, '').slice(0, 6);
                      setFormData(previous => ({ ...previous, accessCodeConfirmation }));
                    }}
                    className="uriel-numeric-mask w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f9f9fb] border border-black/[0.04]">
                  <img src={formData.avatar} alt="Aperçu de la photo de profil" className="w-12 h-12 rounded-xl object-cover bg-white" />
                  <div className="flex-1">
                    <label htmlFor="user-avatar-file" className="text-xs font-semibold text-[#1d1d1f] flex items-center gap-1.5 cursor-pointer">
                      <ImagePlus className="w-4 h-4 text-[#9a7b4f]" />
                      Photo de profil
                    </label>
                    <input
                      id="user-avatar-file"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={event => {
                        const file = event.target.files?.[0];
                        if (file) setFormData({ ...formData, avatarFile: file, avatar: URL.createObjectURL(file) });
                      }}
                      className="block mt-1 w-full text-[10px] text-[#86868b]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="user-role-title" className="text-xs font-semibold text-[#1d1d1f]">Titre du poste *</label>
                  <input
                    id="user-role-title"
                    type="text"
                    required
                    maxLength={150}
                    value={formData.roleTitle}
                    onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                    placeholder="Ex. Responsable commercial"
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Pôle / Entité</label>
                  <select
                    value={formData.organizationCode}
                    onChange={(e) => setFormData({ ...formData, organizationCode: e.target.value as OrganizationCode })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white focus:outline-hidden focus:border-[#c5a880]"
                  >
                    <option value="URIEL_GROUPE">Uriel Groupe (Holding)</option>
                    <option value="IMMODIASPO">ImmoDiaspo</option>
                    <option value="URIEL_AFRIQUE">Uriel Group Afrique</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Téléphone / WhatsApp</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+225 07..."
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1d1d1f]">Localisation</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Ville et pays"
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              {/* Permissions Granular Checkboxes */}
              <div className="p-4 rounded-2xl bg-[#faf7f2] border border-[#e8d7c1]/60 space-y-2.5">
                <div className="flex items-center space-x-2 text-xs font-bold text-[#1d1d1f]">
                  <ShieldCheck className="w-4 h-4 text-[#9a7b4f]" />
                  <span>Attribution des Permissions & Habilitations</span>
                </div>
                <p className="text-[11px] text-[#86868b]">
                  Cochez les modules auxquels ce collaborateur aura accès pour créer, modifier ou valider des données.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canCreatePrograms}
                      onChange={() => handleTogglePermission('canCreatePrograms')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Création Nouveaux Programmes</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canEditAssets}
                      onChange={() => handleTogglePermission('canEditAssets')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Édition des lots, plans et prix</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canManageLeads}
                      onChange={() => handleTogglePermission('canManageLeads')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Gestion Contacts & Pipeline CRM</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canManageFinance}
                      onChange={() => handleTogglePermission('canManageFinance')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Finance & Quittances Séquestre</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canValidateNotary}
                      onChange={() => handleTogglePermission('canValidateNotary')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Validation Actes & Notariat</span>
                  </label>
                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canAccessAudit}
                      onChange={() => handleTogglePermission('canAccessAudit')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Consultation Journal d’Audit</span>
                  </label>
                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canViewKeyFigures}
                      onChange={() => handleTogglePermission('canViewKeyFigures')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Consulter les chiffres clés et graphiques (code requis)</span>
                  </label>
                  <label className="flex items-center space-x-2 p-2 rounded-xl bg-white border border-black/[0.04] cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.permissions.canEditKeyFigures}
                      onChange={() => handleTogglePermission('canEditKeyFigures')}
                      className="accent-[#c5a880] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">Modifier les chiffres clés des programmes (code requis)</span>
                  </label>
                </div>
              </div>

              {formError && <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{formError}</p>}

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingUser(null); setFormError(''); }}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#86868b] hover:bg-[#f4f4f7]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold shadow-xs"
                >
                  {editingUser ? 'Enregistrer les modifications' : 'Créer le compte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteConfirmUserId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-black/[0.08]">
            <div className="flex items-center space-x-3 text-rose-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-base text-[#1d1d1f]">Confirmer la suppression</h3>
            </div>
            <p className="text-xs text-[#515154] leading-relaxed">
              Êtes-vous sûr de vouloir supprimer le compte de <strong>{users.find(u => u.id === deleteConfirmUserId)?.name}</strong> ? Cette action est irréversible et révoquera immédiatement tous ses accès.
            </p>
            <div className="flex justify-end space-x-2 pt-2 border-t border-black/[0.06]">
              <button
                onClick={() => setDeleteConfirmUserId(null)}
                className="px-4 py-2 rounded-full border border-black/[0.08] text-xs font-semibold text-[#515154] hover:bg-slate-100"
              >
                Annuler
              </button>
              {deleteError && <p role="alert" className="text-xs text-rose-700">{deleteError}</p>}
              <button
                onClick={async () => {
                  try {
                    await onDeleteUser(deleteConfirmUserId);
                    setDeleteConfirmUserId(null);
                  } catch (error) {
                    setDeleteError(error instanceof Error ? error.message : 'Impossible de supprimer ce compte.');
                  }
                }}
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs"
              >
                Supprimer le Compte
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
