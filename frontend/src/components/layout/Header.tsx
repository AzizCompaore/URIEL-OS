import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import urielLogo from '../../assets/Logo Uriel Groupe.webp';
import { 
  Search, 
  Building2, 
  ChevronDown, 
  ShieldAlert,
  LogOut,
  LockKeyhole,
  UnlockKeyhole,
  UserRoundPen,
  X
} from 'lucide-react';
import { User, OrganizationCode, OrganizationUnit } from '../../types';
import { ProfileUpdateInput } from '../../services/api';

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
  onUpdateProfile: (input: ProfileUpdateInput) => Promise<void>;
  figuresUnlocked: boolean;
  onUnlockFigures: () => void;
  selectedOrg: OrganizationCode | 'ALL';
  onSelectOrg: (org: OrganizationCode | 'ALL') => void;
  orgs: OrganizationUnit[];
  attentionCount: number;
  onOpenAttentionCenter: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onLogout,
  onUpdateProfile,
  figuresUnlocked,
  onUnlockFigures,
  selectedOrg,
  onSelectOrg,
  orgs,
  attentionCount,
  onOpenAttentionCenter,
  searchQuery,
  onSearchChange
}) => {
  const canUnlockFigures = currentUser.isSuperAdmin || currentUser.permissions.canViewKeyFigures;
  const [showOrgMenu, setShowOrgMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: currentUser.phone,
    location: currentUser.location,
    password: '',
    passwordConfirmation: '',
    avatarFile: undefined as File | undefined,
  });
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(currentUser.avatar);

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const openProfileModal = () => {
    setProfileData({
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone,
      location: currentUser.location,
      password: '',
      passwordConfirmation: '',
      avatarFile: undefined,
    });
    setAvatarPreview(currentUser.avatar);
    setProfileError('');
    setShowProfileModal(true);
  };

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileError('');
    if (profileData.password !== profileData.passwordConfirmation) {
      setProfileError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setIsSavingProfile(true);
    try {
      await onUpdateProfile({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        location: profileData.location,
        password: profileData.password || undefined,
        avatarFile: profileData.avatarFile,
      });
      setShowProfileModal(false);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Impossible de mettre à jour votre profil.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const currentOrgLabel = selectedOrg === 'ALL' 
    ? 'Toutes les structures' 
    : orgs.find(o => o.code === selectedOrg)?.name || selectedOrg;

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-2xl text-[#1d1d1f] border-b border-black/[0.06] shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-all">
      <div className="flex min-h-[60px] items-center justify-between px-4 sm:px-6 py-2.5 max-w-[1700px] mx-auto">
        {/* Brand & Organization Selector */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <img src={urielLogo} alt="Logo Uriel Group" className="w-9 h-9 rounded-[13px] object-cover shadow-[0_1px_3px_rgba(0,0,0,0.12)]" />
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[17px] font-bold tracking-tight text-[#1d1d1f]">URIEL <span className="text-[#a6824b]">OS</span></span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60">
                  Système Central
                </span>
              </div>
              <p className="text-[11px] text-[#86868b] hidden sm:block font-normal">Investir · Bâtir · Pérenniser l'Excellence</p>
            </div>
          </div>

          {/* Org Filter Switcher (Apple Segments style) */}
          <div className="relative">
            <button
              onClick={() => setShowOrgMenu(!showOrgMenu)}
              className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1d1d1f] transition-all border border-black/[0.04]"
            >
              <Building2 className="w-3.5 h-3.5 text-[#86868b]" />
              <span className="font-semibold">{currentOrgLabel}</span>
              <ChevronDown className="w-3 h-3 text-[#86868b]" />
            </button>

            {showOrgMenu && (
              <div className="absolute left-0 mt-2 w-64 bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3.5 py-1.5 text-[10px] font-bold text-[#86868b] uppercase tracking-wider">
                  Pôle / Structure Opérationnelle
                </div>
                {orgs.map(org => (
                  <button
                    key={org.id}
                    onClick={() => { onSelectOrg(org.code); setShowOrgMenu(false); }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between hover:bg-[#f2f2f7] transition-colors ${selectedOrg === org.code ? 'text-[#a6824b] font-bold bg-[#fbf9f5]' : 'text-[#1d1d1f]'}`}
                  >
                    <div>
                      <div className="font-medium">{org.name}</div>
                      <div className="text-[10px] text-[#86868b]">{org.country === 'CI' ? 'Côte d\'Ivoire' : org.country === 'FR' ? 'France' : 'International'}</div>
                    </div>
                    {selectedOrg === org.code && <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880]"></span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Global Search Bar (iPhone Spotlight style) */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-[#86868b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher dans les données saisies..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#f2f2f7] hover:bg-[#e5e5ea]/80 focus:bg-white text-xs text-[#1d1d1f] placeholder-[#86868b] rounded-full border border-transparent focus:border-black/[0.1] focus:ring-2 focus:ring-black/[0.04] transition-all outline-none"
            />
          </div>
        </div>

        {/* Actions & Account */}
        <div className="flex items-center space-x-2.5">
          {/* Attention Center Button (Apple Alert Pill) */}
          {(currentUser.isSuperAdmin || currentUser.permissions.canManageLeads) && (
            <button
              onClick={onOpenAttentionCenter}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 transition-colors text-xs font-semibold border border-rose-200/60 shadow-xs"
              title="Accéder au Centre d'Attention"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Attention</span>
              {attentionCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {attentionCount}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onUnlockFigures}
            disabled={!canUnlockFigures}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] disabled:opacity-50 disabled:cursor-not-allowed text-[#1d1d1f] border border-black/[0.04] transition-all text-xs font-semibold"
            title={canUnlockFigures ? 'Saisir votre code pour afficher les indicateurs confidentiels de l’entreprise' : 'Votre compte ne dispose pas du droit de consulter les indicateurs confidentiels'}
          >
            {figuresUnlocked ? <UnlockKeyhole className="w-3.5 h-3.5 text-emerald-700" /> : <LockKeyhole className="w-3.5 h-3.5 text-[#86868b]" />}
            <span className="hidden sm:inline">{figuresUnlocked ? 'Chiffres visibles' : 'Chiffres masqués'}</span>
          </button>

          <div className="flex items-center space-x-2 pl-1">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-7 h-7 rounded-full object-cover shadow-xs" />
            <div className="text-left hidden lg:block">
              <div className="text-xs font-bold text-[#1d1d1f] leading-none">{currentUser.name}</div>
              <div className="text-[10px] text-[#86868b] leading-tight font-medium">{currentUser.roleTitle}</div>
            </div>
          </div>

          {currentUser.isSuperAdmin && (
            <button
              onClick={openProfileModal}
              className="p-2 rounded-full text-[#86868b] hover:text-[#1d1d1f] hover:bg-[#f2f2f7] transition-colors"
              title="Modifier mon profil"
              aria-label="Modifier mon profil"
            >
              <UserRoundPen className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onLogout}
            className="p-2 rounded-full text-[#86868b] hover:text-rose-700 hover:bg-rose-50 transition-colors"
            title="Se déconnecter"
            aria-label="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showProfileModal && createPortal(
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/40 backdrop-blur-xs">
          <div className="min-h-full flex items-center justify-center p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-black/[0.08] max-h-[calc(100dvh-2rem)] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
              <div>
                <h2 id="profile-modal-title" className="text-base font-bold text-[#1d1d1f]">Modifier mon profil</h2>
                <p className="text-xs text-[#86868b] mt-1">Vos rôles et privilèges d’administratrice restent inchangés.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-full hover:bg-[#f4f4f7] text-[#86868b]"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-name" className="text-xs font-semibold text-[#1d1d1f]">Nom et prénom *</label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    maxLength={150}
                    autoComplete="name"
                    value={profileData.name}
                    onChange={event => setProfileData({ ...profileData, name: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-email" className="text-xs font-semibold text-[#1d1d1f]">E-mail de connexion *</label>
                  <input
                    id="profile-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={profileData.email}
                    onChange={event => setProfileData({ ...profileData, email: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="text-xs font-semibold text-[#1d1d1f]">Téléphone</label>
                  <input
                    id="profile-phone"
                    type="tel"
                    autoComplete="tel"
                    value={profileData.phone}
                    onChange={event => setProfileData({ ...profileData, phone: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-location" className="text-xs font-semibold text-[#1d1d1f]">Localisation</label>
                  <input
                    id="profile-location"
                    type="text"
                    value={profileData.location}
                    onChange={event => setProfileData({ ...profileData, location: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f9f9fb] border border-black/[0.04]">
                <img src={avatarPreview} alt="Aperçu de la photo de profil" className="w-12 h-12 rounded-xl object-cover bg-white" />
                <div className="flex-1">
                  <label htmlFor="profile-avatar" className="text-xs font-semibold text-[#1d1d1f]">Photo de profil</label>
                  <input
                    id="profile-avatar"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (file) {
                        setProfileData({ ...profileData, avatarFile: file });
                        setAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="block mt-1 w-full text-[10px] text-[#86868b]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-password" className="text-xs font-semibold text-[#1d1d1f]">Nouveau mot de passe (facultatif)</label>
                  <input
                    id="profile-password"
                    type="password"
                    minLength={10}
                    autoComplete="new-password"
                    value={profileData.password}
                    onChange={event => setProfileData({ ...profileData, password: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
                <div>
                  <label htmlFor="profile-password-confirmation" className="text-xs font-semibold text-[#1d1d1f]">Confirmer le nouveau mot de passe</label>
                  <input
                    id="profile-password-confirmation"
                    type="password"
                    required={Boolean(profileData.password)}
                    minLength={profileData.password ? 10 : undefined}
                    autoComplete="new-password"
                    value={profileData.passwordConfirmation}
                    onChange={event => setProfileData({ ...profileData, passwordConfirmation: event.target.value })}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-black/[0.1] focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              {profileError && <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{profileError}</p>}
              <div className="flex justify-end gap-2 border-t border-black/[0.06] pt-4">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.08] text-xs font-semibold text-[#515154] hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-5 py-2 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-xs font-semibold disabled:opacity-60"
                >
                  {isSavingProfile ? 'Enregistrement…' : 'Enregistrer mon profil'}
                </button>
              </div>
            </form>
          </section>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};
