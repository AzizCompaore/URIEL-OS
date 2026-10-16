export type OrganizationCode = 'URIEL_GROUPE' | 'IMMODIASPO' | 'URIEL_AFRIQUE';

export type UserRole = 
  | 'DIRECTION_GENERALE' 
  | 'RESPONSABLE_IMMODIASPO' 
  | 'CHEF_PROJET_AFRIQUE' 
  | 'CONSEILLER_COMMERCIAL' 
  | 'RESPONSABLE_FINANCE' 
  | 'JURISTE_NOTAIRE';

export interface UserPermissions {
  canManageUsers: boolean;
  canCreatePrograms: boolean;
  canEditAssets: boolean;
  canManageLeads: boolean;
  canValidateNotary: boolean;
  canManageFinance: boolean;
  canAccessAudit: boolean;
  canViewKeyFigures: boolean;
  canEditKeyFigures: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  organizationCode: OrganizationCode;
  avatar: string;
  phone: string;
  location: string;
  isSuperAdmin?: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  permissions: UserPermissions;
  createdAt?: string;
}

export interface KeyFiguresAnalytics {
  totalAssets: number;
  soldAssets: number;
  totalContacts: number;
  totalProjects: number;
  totalPayments: number;
  totalCollectedEur: number;
  monthlyCollections: { month: string; amountEur: number }[];
  opportunitiesCount: number;
  pipelineEur: number;
  wonVolumeEur: number;
  opportunityStages: { stage: Opportunity['stage']; count: number }[];
  assetStatuses: { status: Asset['status']; count: number }[];
  countries: { country: string; count: number }[];
  projectsByStep: { step: number; count: number }[];
  rentierCount: number;
  promoterCount: number;
}

export interface OrganizationUnit {
  id: string;
  code: OrganizationCode;
  name: string;
  type: 'HOLDING' | 'SUBSIDIARY' | 'BRANCH';
  country: 'FR' | 'CI' | 'INTERNATIONAL';
  description: string;
  leadExecutive: string;
}

export type ProgramType = 
  | 'REAL_ESTATE' 
  | 'PROMOTER_SUPPORT' 
  | 'INVESTMENT_VEHICLE';

export type ProgramStatus = 'PLANNED' | 'ACTIVE' | 'DELIVERY_PHASE' | 'COMPLETED';

export interface Program {
  id: string;
  orgUnitCode: OrganizationCode;
  name: string;
  slug: string;
  type: ProgramType;
  status: ProgramStatus;
  headline: string;
  locationCity: string;
  locationAddress?: string;
  buildingFloors?: string;
  builtSurfaceM2?: number;
  locationCountry: string;
  budgetTargetEur: number | null;
  budgetTargetXof?: number | null;
  revenueCollectedEur: number | null;
  totalAssetsCount?: number;
  marketedVefaCount?: number;
  soldAssetsCount?: number;
  startDate: string | null;
  deliveryDateTarget?: string | null;
  description: string;
  technicalPartners?: string[];
  tags: string[];
}

export type ContactType = 'PROSPECT' | 'CLIENT' | 'INVESTOR' | 'PROMOTER' | 'PARTNER';
export type KYCStatus = 'UNVERIFIED' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';
export type LeadSource = 
  | 'SAISIE_MANUELLE_CRM'
  | 'WHATSAPP' 
  | 'REFERRAL' 
  | 'DIRECT_CALL'
  | 'SALON_DIASPORA'
  | 'RESEAUX_SOCIAUX'
  | 'AUTRE';

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsappPhone?: string;
  residenceCountry: string;
  residenceCity: string;
  types: ContactType[];
  kycStatus: KYCStatus;
  leadScore: number;
  source: LeadSource;
  campaign?: string;
  medium?: string;
  assignedAgentId: string;
  budgetMinEur: number;
  budgetMaxEur: number;
  notes: string;
  createdAt: string;
  lastContactedAt: string | null;
  projectProfile?: ProjectArchetype | '';
}

export type ProjectArchetype = 'RENTIER' | 'PROMOTEUR' | 'RESIDENCE_SECONDAIRE' | 'PATRIMOINE_FAMILIAL';

export type ExcellenceStep = 
  | 1 // Comprendre le projet
  | 2 // Étudier la capacité financière
  | 3 // Trouver la solution adaptée (Rentier vs Promoteur)
  | 4 // Financer et structurer
  | 5 // Sécuriser (Juridique & Notarié)
  | 6 // Acquérir / Réaliser
  | 7 // Suivre à distance (Chantier & Jalons)
  | 8; // Développer son patrimoine

export interface ClientProject {
  id: string;
  referenceNumber: string;
  contactId: string;
  programId: string;
  title: string;
  archetype: ProjectArchetype | '';
  currentStep: ExcellenceStep;
  status: 'DRAFT' | 'STUDY' | 'CONTRACTING' | 'CONSTRUCTION' | 'DELIVERED' | 'ON_HOLD';
  totalBudgetEur: number;
  equityContributionEur: number; // Apport personnel
  bankFinancingEur: number;
  assignedManagerId: string;
  selectedAssetId?: string;
  notes: string;
  createdAt: string;
  targetDeliveryDate: string | null;
}

export type AssetTypology = 'T2' | 'T3' | 'T4' | 'PENTHOUSE' | 'COMMERCIAL';
export type AssetStatus = 'AVAILABLE' | 'OPTIONED' | 'RESERVED' | 'SOLD' | 'BLOCKED';
export type AssetCommercialPhase = 'LANCEMENT' | 'GROS_OEUVRE' | 'HORS_D_EAU';

export interface Asset {
  id: string;
  programId: string;
  referenceCode: string;
  building: string;
  floor: number;
  floorLabel?: string;
  typology: AssetTypology;
  livingAreaM2: number;
  terraceAreaM2: number;
  phase: AssetCommercialPhase;
  priceXof: number;
  priceEur: number;
  priceLaunchXof: number;
  priceGrosOeuvreXof: number;
  priceHorsDeauXof: number;
  status: AssetStatus;
  orientation: string;
  parkingIncluded: boolean;
  features: string[];
  reservedByContactId?: string;
  assignedProjectId?: string;
}

export type OpportunityStage = 
  | 'NOUVEAU'
  | 'QUALIFICATION'
  | 'ETUDE_FINANCIERE'
  | 'SOLUTION_PROPOSEE'
  | 'NEGOCIATION'
  | 'RESERVATION_SIGNEE'
  | 'ACTE_NOTARIE'
  | 'GAGNE'
  | 'PERDU';

export interface Opportunity {
  id: string;
  title: string;
  contactId: string;
  projectId?: string;
  programId: string;
  assetId?: string;
  stage: OpportunityStage;
  amountEur: number;
  probabilityPct: number;
  assignedUserId: string;
  expectedCloseDate: string | null;
  source: LeadSource;
  lostReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentScheduleItem {
  id: string;
  projectId: string;
  projectLabel?: string;
  contactId: string;
  lotNumber?: string;
  label: string; // Ex: "Dépôt de garantie réservation (10%)"
  percentage: number;
  amountEur: number;
  amountXof: number;
  dueDate: string;
  status: 'PENDING' | 'OVERDUE' | 'PAID' | 'PARTIAL';
  paidAmountEur: number;
  paidDate?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  linkedMilestone?: string;
  transactions?: PaymentTransaction[];
}

export interface PaymentTransaction {
  id: string;
  amountEur: number;
  paidDate: string;
  paymentMethod: string;
  receiptNumber: string;
  createdBy: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: 
    | 'IDENTITE_KYC' 
    | 'CONTRAT_RESERVATION' 
    | 'ACTE_NOTARIE_ACD' 
    | 'ATTESTATION_FINANCIERE' 
    | 'PLAN_ARCHITECTURAL' 
    | 'PV_CONTROLE_CHANTIER' 
    | 'RECU_PAIEMENT';
  fileName: string;
  fileSize: string;
  contactId?: string;
  projectId?: string;
  programId?: string;
  uploadedAt: string;
  uploadedBy: string;
  verificationStatus: 'EN_ATTENTE' | 'VALIDE_CONFORME' | 'REJETE' | 'EXPIRE';
  verifiedBy?: string;
  notes?: string;
}

export interface ConstructionMilestone {
  id: string;
  programId: string;
  title: string;
  stepNumber: number;
  category: 'TERRASSEMENT' | 'FONDATIONS' | 'GROS_OEUVRE' | 'SECOND_OEUVRE' | 'FINITIONS' | 'LIVRAISON';
  progressPercentage: number;
  status: 'A_VENIR' | 'EN_COURS' | 'VALIDE_CONTROLE_TECHNIQUE' | 'RETARD';
  targetDate: string;
  completedDate?: string;
  technicalInspector: string;
  description?: string;
  photos: MilestonePhoto[];
  comments: string;
}

export interface MilestonePhoto {
  id?: string;
  url: string;
  caption: string;
  date: string;
}

export interface InteractionLog {
  id: string;
  contactId: string;
  projectId?: string;
  type: 'CALL' | 'WHATSAPP' | 'EMAIL' | 'MEETING' | 'NOTE' | 'EVENT_VISIT';
  summary: string;
  details: string;
  authorName: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  userRole: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'STAGE_CHANGE' | 'PAYMENT_RECORDED' | 'DOCUMENT_APPROVAL' | 'PRICE_OVERRIDE' | 'WEBHOOK_INGESTION';
  entityType: string;
  entityId: string;
  description: string;
  previousValue?: string;
  newValue?: string;
}

export interface AttentionItem {
  id: string;
  priority: 'CRITIQUE' | 'HAUTE' | 'MOYENNE';
  category: 'FINANCE' | 'KYC_LEGAL' | 'COMMERCIAL' | 'CHANTIER';
  title: string;
  description: string;
  actionLabel: string;
  targetModule: string;
  targetId: string;
  createdAt: string;
}
