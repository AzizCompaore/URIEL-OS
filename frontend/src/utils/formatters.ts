import { ExcellenceStep, UserRole } from '../types';

export function formatCurrencyEur(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatCurrencyXof(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0
  }).format(amount) + ' FCFA';
}

export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return dateString;
  }
}

export const EXCELLENCE_STEPS: { step: ExcellenceStep; label: string; description: string; milestoneKey: string }[] = [
  {
    step: 1,
    label: '1. Comprendre le projet',
    description: 'Analyse du besoin, des motivations et des objectifs patrimoniaux du client diaspora.',
    milestoneKey: 'QUALIFICATION'
  },
  {
    step: 2,
    label: '2. Étudier la capacité financière',
    description: 'Évaluation réaliste de ce qui est finançable (épargne disponible, solvabilité bancaire bilatérale).',
    milestoneKey: 'FINANCABILITE'
  },
  {
    step: 3,
    label: '3. Trouver la solution adaptée',
    description: 'Orientation stratégique vers le parcours Rentier (lot standing) ou Promoteur (foncier/construction).',
    milestoneKey: 'ORIENTATION'
  },
  {
    step: 4,
    label: '4. Financer et structurer',
    description: 'Montage financier, négociation bancaire et structuration de l\'opération d\'investissement.',
    milestoneKey: 'MONTAGE_FINANCIER'
  },
  {
    step: 5,
    label: '5. Sécuriser juridiquement',
    description: 'Vérifications notariales, purge des recours, contrôle de l\'ACD (Arrêté de Concession Définitive).',
    milestoneKey: 'SECURISATION_NOTARIALE'
  },
  {
    step: 6,
    label: '6. Acquérir / Réaliser',
    description: 'Signature du contrat préliminaire de réservation VEFA, compte séquestre notarial et passation des marchés.',
    milestoneKey: 'CONTRAT_ACQUISITION'
  },
  {
    step: 7,
    label: '7. Suivre à distance',
    description: 'Suivi de chantier rigoureux par Uriel Afrique : rapports photos/vidéos, PV de contrôle technique Veritas.',
    milestoneKey: 'SUIVI_CHANTIER'
  },
  {
    step: 8,
    label: '8. Développer son patrimoine',
    description: 'Remise des clés, conciergerie et valorisation pérenne sur le long terme entre l\'Europe et l\'Afrique.',
    milestoneKey: 'VALORISATION'
  }
];

export function getRoleName(role: UserRole): string {
  switch (role) {
    case 'DIRECTION_GENERALE': return 'Direction Générale (Mireille Le Bouler)';
    case 'RESPONSABLE_IMMODIASPO': return 'Responsable Pôle ImmoDiaspo';
    case 'CHEF_PROJET_AFRIQUE': return 'Directeur Opérations Afrique (Aziz Compaoré)';
    case 'RESPONSABLE_FINANCE': return 'Direction Financière & Crédits';
    case 'JURISTE_NOTAIRE': return 'Notaire Partenaire & Conformité';
    case 'CONSEILLER_COMMERCIAL': return 'Conseiller Clientèle Diaspora';
    default: return role;
  }
}
