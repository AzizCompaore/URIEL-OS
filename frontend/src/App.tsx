import React, { useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { DashboardView } from './features/dashboard/DashboardView';
import { AttentionCenter } from './features/attention/AttentionCenter';
import { ContactsView } from './features/contacts/ContactsView';
import { CrmPipelineView } from './features/crm/CrmPipelineView';
import { ExcellencePathView } from './features/projects/ExcellencePathView';
import { ProgramsView } from './features/programs/ProgramsView';
import { AssetsView } from './features/assets/AssetsView';
import { FinanceView } from './features/finance/FinanceView';
import { DocumentsView } from './features/documents/DocumentsView';
import { TeamManagementView } from './features/team/TeamManagementView';
import { AuditView } from './features/audit/AuditView';
import { LoginView } from './features/auth/LoginView';
import { FigureCodeModal } from './features/auth/FigureCodeModal';
import { KeyFiguresProvider } from './features/security/KeyFiguresContext';
import { apiClient, ManagedAccountInput, ProfileUpdateInput } from './services/api';

import { ORGANIZATION_UNITS } from './data/organizationUnits';

import { 
  User, 
  OrganizationCode, 
  Contact, 
  ClientProject, 
  Program, 
  Asset, 
  Opportunity, 
  OpportunityStage, 
  PaymentScheduleItem, 
  DocumentItem, 
  AttentionItem, 
  AuditLog, 
  InteractionLog,
  ExcellenceStep,
  KeyFiguresAnalytics,
} from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!sessionStorage.getItem('uriel_access_token')) {
      setAuthChecking(false);
      return;
    }
    apiClient.getCurrentUser()
      .then(user => {
        if (user.status !== 'ACTIVE') {
          apiClient.logout();
          setAuthError('Ce compte n’est plus actif. Veuillez contacter l’administratrice.');
          return;
        }
        setCurrentUser(user);
      })
      .catch(() => {
        apiClient.logout();
        setAuthError('Votre session a expiré ou votre compte n’est plus actif. Veuillez vous reconnecter.');
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      setCurrentUser(null);
      setAuthError('Votre session a expiré ou votre compte n’est plus actif. Veuillez vous reconnecter.');
    };
    window.addEventListener('uriel:session-expired', handleSessionExpired);
    return () => window.removeEventListener('uriel:session-expired', handleSessionExpired);
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setAuthError('');
    try {
      const user = await apiClient.login(email.trim().toLowerCase(), password);
      if (user.status !== 'ACTIVE') {
        apiClient.logout();
        throw new Error('Ce compte n’est plus actif. Veuillez contacter l’administratrice.');
      }
      setCurrentUser(user);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Connexion impossible.');
    }
  };

  const handleLogout = () => {
    apiClient.logout();
    setCurrentUser(null);
  };

  if (authChecking) {
    return <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center text-sm text-[#86868b]">Vérification de la session…</div>;
  }

  if (!currentUser) {
    return <LoginView error={authError} onLogin={handleLogin} />;
  }

  return <AuthenticatedApp key={currentUser.id} currentUser={currentUser} onLogout={handleLogout} onUserUpdated={setCurrentUser} />;
}

interface AuthenticatedAppProps {
  currentUser: User;
  onLogout: () => void;
  onUserUpdated: (user: User) => void;
}

function AuthenticatedApp({ currentUser, onLogout, onUserUpdated }: AuthenticatedAppProps) {
  // Global State
  const canManageAssets = currentUser.isSuperAdmin === true || currentUser.permissions.canEditAssets;
  const canManagePrograms = currentUser.isSuperAdmin === true || currentUser.permissions.canCreatePrograms;
  const [users, setUsers] = useState<User[]>([]);
  const [orgs] = useState(ORGANIZATION_UNITS);
  const [selectedOrg, setSelectedOrg] = useState<OrganizationCode | 'ALL'>('ALL');

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [figuresUnlocked, setFiguresUnlocked] = useState(false);
  const [showFigureCode, setShowFigureCode] = useState(false);
  const [accountError, setAccountError] = useState('');
  const canEditSensitiveProgramFigures = figuresUnlocked && (
    currentUser.permissions.canEditKeyFigures || currentUser.isSuperAdmin === true
  );

  useEffect(() => {
    if (!currentUser.isSuperAdmin) return;
    apiClient.getUsers()
      .then(setUsers)
      .catch(error => setAccountError(error instanceof Error ? error.message : 'Impossible de charger les comptes.'));
  }, [currentUser.isSuperAdmin]);

  // Entities State
  const [programs, setPrograms] = useState<Program[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [payments, setPayments] = useState<PaymentScheduleItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [attentionItems, setAttentionItems] = useState<AttentionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [interactions, setInteractions] = useState<InteractionLog[]>([]);
  const [keyFiguresAnalytics, setKeyFiguresAnalytics] = useState<KeyFiguresAnalytics | null>(null);

  const showMutationError = (error: unknown) => {
    setAccountError(error instanceof Error ? error.message : 'L’opération a échoué.');
  };

  useEffect(() => {
    let active = true;
    const load = async <T,>(path: string, setValue: (value: T[]) => void) => {
      try {
        const result = await apiClient.list<T>(path);
        if (active) setValue(result);
      } catch (error) {
        if (active) showMutationError(error);
      }
    };
    const refresh = async () => {
      await Promise.all([
        currentUser.permissions.canManageLeads || currentUser.isSuperAdmin
          ? load<Contact>('/api/v1/crm/contacts/', setContacts)
          : Promise.resolve(),
        currentUser.permissions.canManageLeads || currentUser.isSuperAdmin
          ? load<ClientProject>('/api/v1/crm/client-projects/', setProjects)
          : Promise.resolve(),
        currentUser.permissions.canManageLeads || currentUser.isSuperAdmin
          ? load<InteractionLog>('/api/v1/crm/interactions/', setInteractions)
          : Promise.resolve(),
        currentUser.permissions.canManageLeads || currentUser.isSuperAdmin
          ? load<AttentionItem>('/api/v1/crm/attention-items/', setAttentionItems)
          : Promise.resolve(),
        load<DocumentItem>('/api/v1/documents/vault/', setDocuments),
        currentUser.permissions.canAccessAudit || currentUser.isSuperAdmin
          ? load<AuditLog>('/api/v1/core/audit-logs/', setAuditLogs)
          : Promise.resolve(),
      ]);
      if (!active) return;
      const catalogLoads: Promise<void>[] = [];
      if ((figuresUnlocked && (currentUser.permissions.canViewKeyFigures || currentUser.isSuperAdmin))
        || canManagePrograms || canManageAssets) {
        catalogLoads.push(load<Program>('/api/v1/programs/list/', setPrograms));
      } else {
        setPrograms([]);
      }
      if (canManageAssets) {
        catalogLoads.push(load<Asset>('/api/v1/programs/assets/', setAssets));
      } else {
        setAssets([]);
      }
      if (currentUser.permissions.canManageLeads || currentUser.isSuperAdmin) {
        catalogLoads.push(load<Opportunity>('/api/v1/crm/opportunities/', setOpportunities));
      } else {
        setOpportunities([]);
      }
      if (currentUser.permissions.canManageFinance || currentUser.isSuperAdmin) {
        catalogLoads.push(load<PaymentScheduleItem>('/api/v1/finance/schedules/', setPayments));
      } else {
        setPayments([]);
      }
      if (figuresUnlocked && (currentUser.permissions.canViewKeyFigures || currentUser.isSuperAdmin)) {
        try {
          const analytics = await apiClient.get<KeyFiguresAnalytics>('/api/v1/core/analytics/');
          if (active) setKeyFiguresAnalytics(analytics);
        } catch (error) {
          if (active) showMutationError(error);
        }
      } else {
        setKeyFiguresAnalytics(null);
      }
      await Promise.all(catalogLoads);
    };
    void refresh();
    const syncTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 30_000);
    return () => {
      active = false;
      window.clearInterval(syncTimer);
    };
  }, [
    figuresUnlocked,
    canManageAssets,
    canManagePrograms,
    currentUser.permissions.canAccessAudit,
    currentUser.isSuperAdmin,
  ]);

  // 1. Attention Item Resolution
  const handleResolveAttentionItem = async (itemId: string, _note?: string) => {
    try {
      await apiClient.resolveAttentionItem(itemId);
      setAttentionItems(prev => prev.filter(i => i.id !== itemId));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 2. Contacts CRUD
  const handleAddContact = async (newContact: Contact) => {
    try {
      const { id: _id, createdAt: _createdAt, lastContactedAt: _lastContactedAt, ...payload } = newContact;
      const saved = await apiClient.create<Contact>('/api/v1/crm/contacts/', payload);
      setContacts(prev => [saved, ...prev]);
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateContact = async (updatedContact: Contact) => {
    try {
      const { id, createdAt: _createdAt, lastContactedAt: _lastContactedAt, ...payload } = updatedContact;
      const saved = await apiClient.update<Contact>('/api/v1/crm/contacts/', id, payload);
      setContacts(prev => prev.map(c => c.id === id ? saved : c));
    } catch (error) {
      showMutationError(error);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      await apiClient.remove('/api/v1/crm/contacts/', contactId);
      setContacts(prev => prev.filter(c => c.id !== contactId));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 3. Add Interaction
  const handleAddInteraction = async (newInteraction: InteractionLog) => {
    try {
      const saved = await apiClient.addInteraction(newInteraction.contactId, {
        ...newInteraction,
        id: undefined,
        createdAt: undefined,
      }) as InteractionLog;
      setInteractions(prev => [saved, ...prev]);
    } catch (error) {
      showMutationError(error);
    }
  };

  // 4. Opportunities CRUD & Stage Update
  const handleAddOpportunity = async (newOpp: Opportunity) => {
    try {
      const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...payload } = newOpp;
      const saved = await apiClient.create<Opportunity>('/api/v1/crm/opportunities/', payload);
      setOpportunities(prev => [saved, ...prev]);
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateOpportunityStage = async (oppId: string, newStage: OpportunityStage) => {
    try {
      const saved = await apiClient.updateOpportunityStage(oppId, newStage) as Opportunity;
      setOpportunities(prev => prev.map(o => o.id === oppId ? saved : o));
    } catch (error) {
      showMutationError(error);
    }
  };

  const handleDeleteOpportunity = async (oppId: string) => {
    try {
      await apiClient.remove('/api/v1/crm/opportunities/', oppId);
      setOpportunities(prev => prev.filter(o => o.id !== oppId));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 5. Advance Project in Excellence Path (8 steps)
  const handleAdvanceStep = async (projectId: string, nextStep: ExcellenceStep) => {
    try {
      const saved = await apiClient.update<ClientProject>('/api/v1/crm/client-projects/', projectId, { currentStep: nextStep });
      setProjects(prev => prev.map(p => p.id === projectId ? saved : p));
    } catch (error) {
      showMutationError(error);
    }
  };

  const handleSaveProject = async (project: ClientProject) => {
    try {
      const { id, createdAt: _createdAt, ...payload } = project;
      const projectPayload = {
        ...payload,
        targetDeliveryDate: project.targetDeliveryDate || null,
      };
      const saved = id
        ? await apiClient.update<ClientProject>('/api/v1/crm/client-projects/', id, projectPayload)
        : await apiClient.create<ClientProject>('/api/v1/crm/client-projects/', projectPayload);
      setProjects(prev => id
        ? prev.map(item => item.id === id ? saved : item)
        : [saved, ...prev]);
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await apiClient.remove('/api/v1/crm/client-projects/', projectId);
      setProjects(prev => prev.filter(project => project.id !== projectId));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  // 6. Programs CRUD
  const handleAddProgram = async (newProg: Program) => {
    try {
      const {
        id: _id, slug: _slug, budgetTargetEur, budgetTargetXof, revenueCollectedEur, ...basePayload
      } = newProg;
      const payload = {
        ...basePayload,
        ...(canEditSensitiveProgramFigures ? { budgetTargetEur, budgetTargetXof, revenueCollectedEur } : {}),
      };
      const saved = await apiClient.create<Program>('/api/v1/programs/list/', payload);
      setPrograms(prev => [saved, ...prev]);
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateProgram = async (prog: Program) => {
    try {
      const {
        id, slug: _slug, budgetTargetEur, budgetTargetXof, revenueCollectedEur, ...basePayload
      } = prog;
      const payload = {
        ...basePayload,
        ...(canEditSensitiveProgramFigures ? { budgetTargetEur, budgetTargetXof, revenueCollectedEur } : {}),
      };
      const saved = await apiClient.update<Program>('/api/v1/programs/list/', id, payload);
      setPrograms(prev => prev.map(p => p.id === id ? saved : p));
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleDeleteProgram = async (progId: string) => {
    try {
      await apiClient.remove('/api/v1/programs/list/', progId);
      setPrograms(prev => prev.filter(p => p.id !== progId));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 7. Assets CRUD
  const handleAddAsset = async (newAsset: Asset) => {
    const { id: _id, floorLabel: _floorLabel, ...payload } = newAsset;
    try {
      const saved = await apiClient.create<Asset>('/api/v1/programs/assets/', payload);
      setAssets(prev => [saved, ...prev]);
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateAsset = async (updatedAsset: Asset) => {
    const { id, floorLabel: _floorLabel, ...payload } = updatedAsset;
    try {
      const saved = await apiClient.update<Asset>('/api/v1/programs/assets/', id, payload);
      setAssets(prev => prev.map(a => a.id === id ? saved : a));
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      await apiClient.remove('/api/v1/programs/assets/', assetId);
      setAssets(prev => prev.filter(a => a.id !== assetId));
    } catch (error) {
      showMutationError(error);
    }
  };

  const handleReserveAsset = async (assetId: string, contactId: string) => {
    try {
      const saved = await apiClient.update<Asset>('/api/v1/programs/assets/', assetId, {
        status: 'RESERVED',
        reservedByContactId: contactId,
      });
      setAssets(prev => prev.map(a => a.id === assetId ? saved : a));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 8. Users & Team CRUD
  const handleAddUser = async (input: ManagedAccountInput) => {
    try {
      const newUser = await apiClient.createUser(input);
      setUsers(prev => [newUser, ...prev]);
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateUser = async (updatedUser: User, input: ManagedAccountInput) => {
    try {
      const savedUser = await apiClient.updateUser(updatedUser.id, input);
      setUsers(prev => prev.map(u => u.id === savedUser.id ? savedUser : u));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleUpdateProfile = async (input: ProfileUpdateInput) => {
    try {
      const savedUser = await apiClient.updateCurrentUserProfile(input);
      onUserUpdated(savedUser);
      setUsers(prev => prev.map(user => user.id === savedUser.id ? savedUser : user));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleDeleteUser = async (userId: string) => {
    const u = users.find(x => x.id === userId);
    if (!u || u.isSuperAdmin) return;
    try {
      await apiClient.deleteUser(userId);
      setUsers(prev => prev.filter(x => x.id !== userId));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  // 8. Collect Payment
  const handleCollectPayment = async (paymentId: string, amount: number, method: string) => {
    const pay = payments.find(p => p.id === paymentId);
    if (!pay) return;

    try {
      const saved = await apiClient.markPaymentPaid(paymentId, amount, method) as PaymentScheduleItem;
      setPayments(prev => prev.map(p => p.id === paymentId ? saved : p));
      setAttentionItems(prev => prev.filter(i => i.targetId !== paymentId));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleSavePayment = async (payment: PaymentScheduleItem) => {
    try {
      const { id, ...payload } = payment;
      const saved = id
        ? await apiClient.update<PaymentScheduleItem>('/api/v1/finance/schedules/', id, payload)
        : await apiClient.create<PaymentScheduleItem>('/api/v1/finance/schedules/', payload);
      setPayments(prev => id
        ? prev.map(item => item.id === id ? saved : item)
        : [...prev, saved].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));
      return saved;
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    try {
      await apiClient.remove('/api/v1/finance/schedules/', paymentId);
      setPayments(prev => prev.filter(payment => payment.id !== paymentId));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  // 9. Validate Document (Notary / Legal)
  const handleValidateDocument = async (docId: string, status: 'VALIDE_CONFORME' | 'REJETE') => {
    try {
      const saved = await apiClient.verifyDocument(docId, status, currentUser.name) as DocumentItem;
      setDocuments(prev => prev.map(d => d.id === docId ? saved : d));
      setAttentionItems(prev => prev.filter(i => i.targetId !== docId));
    } catch (error) {
      showMutationError(error);
    }
  };

  // 11. Add Document
  const handleAddDocument = async (newDoc: { title: string; category: DocumentItem['category']; contactId?: string; notes: string; file: File }) => {
    const saved = await apiClient.uploadDocument(newDoc) as DocumentItem;
    setDocuments(prev => [saved, ...prev]);
  };

  const handleDownloadDocument = async (doc: DocumentItem) => {
    await apiClient.downloadDocument(doc.id, doc.fileName);
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      await apiClient.remove('/api/v1/documents/vault/', docId);
      setDocuments(prev => prev.filter(document => document.id !== docId));
    } catch (error) {
      showMutationError(error);
      throw error;
    }
  };

  return (
    <KeyFiguresProvider visible={figuresUnlocked && (currentUser.permissions.canViewKeyFigures || currentUser.isSuperAdmin === true)}>
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col font-sans selection:bg-[#c5a880]/30">
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onLogout={onLogout}
        onUpdateProfile={handleUpdateProfile}
        figuresUnlocked={figuresUnlocked}
        onUnlockFigures={() => setShowFigureCode(true)}
        selectedOrg={selectedOrg}
        onSelectOrg={setSelectedOrg}
        orgs={orgs}
        attentionCount={attentionItems.length}
        onOpenAttentionCenter={() => setActiveTab('attention')}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden bg-[#f5f5f7]">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          attentionCount={attentionItems.length}
          currentUser={currentUser}
        />

        {/* Content Pane */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          {accountError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between gap-3">
              {accountError}
              <button type="button" onClick={() => setAccountError('')} aria-label="Fermer le message d’erreur">×</button>
            </div>
          )}
          {activeTab === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              programs={programs}
              contacts={contacts}
              projects={projects}
              assets={assets}
              opportunities={opportunities}
              payments={payments}
              attentionItems={attentionItems}
              keyFiguresAnalytics={keyFiguresAnalytics}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'attention' && (
            <AttentionCenter
              items={attentionItems}
              onResolveItem={handleResolveAttentionItem}
              onNavigateToModule={(mod) => setActiveTab(mod === 'operations' ? 'dashboard' : mod as ActiveTab)}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'contacts' && (
            <ContactsView
              contacts={contacts}
              projects={projects}
              interactions={interactions}
              users={users}
              onAddContact={handleAddContact}
              onUpdateContact={handleUpdateContact}
              onDeleteContact={handleDeleteContact}
              onAddInteraction={handleAddInteraction}
              onSelectProject={() => setActiveTab('projects')}
            />
          )}

          {activeTab === 'crm' && (
            <CrmPipelineView
              opportunities={opportunities}
              contacts={contacts}
              programs={programs}
              assets={assets}
              users={users}
              onUpdateOpportunityStage={handleUpdateOpportunityStage}
              onAddOpportunity={handleAddOpportunity}
              onDeleteOpportunity={handleDeleteOpportunity}
              onSelectContact={() => setActiveTab('contacts')}
            />
          )}

          {activeTab === 'projects' && (
            <ExcellencePathView
              projects={projects}
              contacts={contacts}
              programs={programs}
              assets={assets}
              onAdvanceStep={handleAdvanceStep}
              onSaveProject={handleSaveProject}
              onDeleteProject={handleDeleteProject}
              onSelectContact={() => setActiveTab('contacts')}
            />
          )}

          {activeTab === 'programs' && (
            <ProgramsView
              programs={programs}
              orgs={orgs}
              canManagePrograms={canManagePrograms}
              canEditKeyFigures={canEditSensitiveProgramFigures}
              onAddProgram={handleAddProgram}
              onUpdateProgram={handleUpdateProgram}
              onDeleteProgram={canManagePrograms ? handleDeleteProgram : undefined}
              onNavigateToAssets={() => setActiveTab('assets')}
            />
          )}

          {activeTab === 'assets' && (
            <AssetsView
              assets={assets}
              contacts={contacts}
              programs={programs}
              canViewAssets={canManageAssets || (
                figuresUnlocked && (currentUser.permissions.canViewKeyFigures || currentUser.isSuperAdmin === true)
              )}
              onReserveAsset={canManageAssets ? handleReserveAsset : undefined}
              onAddAsset={canManageAssets ? handleAddAsset : undefined}
              onUpdateAsset={canManageAssets ? handleUpdateAsset : undefined}
              onDeleteAsset={canManageAssets ? handleDeleteAsset : undefined}
              onSelectContact={() => setActiveTab('contacts')}
            />
          )}

          {activeTab === 'finance' && (
            <KeyFiguresProvider visible={figuresUnlocked || currentUser.permissions.canManageFinance || currentUser.isSuperAdmin === true}>
              <FinanceView
                payments={payments}
                projects={projects}
                contacts={contacts}
                currentUser={currentUser}
                onCollectPayment={handleCollectPayment}
                onSavePayment={handleSavePayment}
                onDeletePayment={handleDeletePayment}
                onSelectContact={() => setActiveTab('contacts')}
              />
            </KeyFiguresProvider>
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              documents={documents}
              contacts={contacts}
              programs={programs}
              currentUser={currentUser}
              onValidateDocument={handleValidateDocument}
              onAddDocument={handleAddDocument}
              onDownloadDocument={handleDownloadDocument}
              onDeleteDocument={handleDeleteDocument}
            />
          )}

          {activeTab === 'team' && (
            <TeamManagementView
              currentUser={currentUser}
              users={users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === 'audit' && (
            <AuditView
              logs={auditLogs}
            />
          )}
        </main>
      </div>

    </div>
    {showFigureCode && (
      <FigureCodeModal
        onClose={() => setShowFigureCode(false)}
        onUnlock={async code => {
          await apiClient.unlockKeyFigures(code);
          setFiguresUnlocked(true);
          setShowFigureCode(false);
        }}
      />
    )}
    </KeyFiguresProvider>
  );
}
