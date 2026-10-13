import React, { useState } from 'react';
import { 
  Download, 
  X, 
  FolderArchive, 
  FileCode2, 
  CheckCircle2, 
  Sparkles, 
  Laptop, 
  AlertTriangle, 
  HelpCircle,
  Copy,
  Check,
  Terminal,
  FileCheck
} from 'lucide-react';
import { downloadSourceArchive } from '../../utils/downloadHelper';

interface SourceDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SourceDownloadModal: React.FC<SourceDownloadModalProps> = ({ isOpen, onClose }) => {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'success' | 'error'>('idle');
  const [activeTab, setActiveTab] = useState<'start' | 'troubleshoot' | 'files'>('start');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleDownloadClick = async () => {
    setDownloadState('downloading');
    const res = await downloadSourceArchive();
    if (res.success) {
      setDownloadState('success');
      setTimeout(() => setDownloadState('idle'), 5000);
    } else {
      setDownloadState('error');
    }
  };

  const copyDirectUrl = () => {
    const directUrl = `${window.location.origin}/uriel-os-source-code.zip`;
    navigator.clipboard.writeText(directUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const fileManifest = [
    { name: 'LANCER_URIEL_OS.bat', type: 'Lanceur Windows', desc: 'Menu intelligent 1-clic : teste Node & Python et démarre l\'app' },
    { name: 'LANCER_FRONTEND_REACT.bat', type: 'Lanceur React', desc: 'Démarrage direct du CRM React sans besoin de Python' },
    { name: 'start.bat', type: 'Script Windows', desc: 'Démarrage automatique compatible Windows' },
    { name: 'start.sh', type: 'Script Unix', desc: 'Démarrage automatique 1-clic pour macOS et Linux' },
    { name: 'STRUCTURE_DU_PROJET.txt', type: 'Guide', desc: 'Plan détaillé de tous les dossiers et fichiers' },
    { name: 'README.md', type: 'Documentation', desc: 'Guide complet pas-à-pas d\'installation et d\'utilisation' },
    { name: 'package.json', type: 'NPM Config', desc: 'Dépendances React 19, Lucide, Tailwind 4, Vite, TypeScript' },
    { name: 'index.html', type: 'HTML Entry', desc: 'Point d\'entrée avec détection et guidage convivial' },
    { name: 'src/App.tsx', type: 'React SPA', desc: 'Orchestrateur global d\'état et navigation multi-pôles' },
    { name: 'src/features/assets/', type: 'Catalogue', desc: 'Catalogue interactif des 39 lots Résidence NOEMA (T2, T3, Penthouses)' },
    { name: 'src/features/crm/', type: 'CRM Diaspora', desc: 'Pipeline Kanban et fiches investisseurs de la diaspora' },
    { name: 'src/features/finance/', type: 'Finance', desc: 'Gestion des échéanciers VEFA & Quittances conformes' },
    { name: 'src/features/operations/', type: 'Opérations', desc: 'Suivi de chantier Angré Djorogobité & rapports Bureau Veritas' },
    { name: 'backend/manage.py', type: 'Django CLI', desc: 'Gestionnaire de commandes Django 5.0' },
    { name: 'backend/requirements.txt', type: 'Python', desc: 'Django 5.0, DRF, SimpleJWT, psycopg2, google-genai' },
    { name: 'docker-compose.yml', type: 'DevOps', desc: 'Orchestration multi-conteneurs PostgreSQL + Django + React' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-black/[0.08] max-w-xl w-full overflow-hidden flex flex-col max-h-[92vh] text-[#1d1d1f]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-black/[0.06] flex items-center justify-between bg-white/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#fbf9f5] border border-amber-200/80 flex items-center justify-center text-[#a6824b]">
              <FolderArchive className="w-5 h-5 text-[#9e763b]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1d1d1f] tracking-tight">Code Source URIEL OS</h2>
              <p className="text-xs text-[#86868b]">Téléchargement, extraction et guide d'ouverture</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] flex items-center justify-center text-[#86868b] hover:text-[#1d1d1f] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Big Action Download Card */}
        <div className="p-6 bg-gradient-to-b from-[#fafafc] to-white border-b border-black/[0.05]">
          <div className="p-5 rounded-2xl bg-white border border-black/[0.08] shadow-sm space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-base text-[#1d1d1f]">uriel-os-source-code.zip</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Archive Vérifiée (~258 Ko)</span>
                  </span>
                </div>
                <p className="text-xs text-[#86868b] mt-1">
                  Format ZIP universel compatible Windows Explorer (sans erreur), macOS Finder et Linux.
                </p>
              </div>
            </div>

            {/* Direct Download Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
              <button
                onClick={handleDownloadClick}
                disabled={downloadState === 'downloading'}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl bg-[#1d1d1f] hover:bg-black text-white text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] text-center disabled:opacity-60 cursor-pointer"
              >
                <Download className="w-4 h-4 text-white" />
                <span>
                  {downloadState === 'downloading' ? 'Téléchargement en cours...' : 'Télécharger l\'archive ZIP (1-Clic)'}
                </span>
              </button>

              <button
                onClick={copyDirectUrl}
                title="Copier l'URL directe du fichier ZIP pour le télécharger dans un nouvel onglet"
                className="flex items-center justify-center space-x-1.5 px-3.5 py-3.5 rounded-2xl bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1d1d1f] text-xs font-semibold border border-black/[0.06] transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#86868b]" />}
                <span className="hidden sm:inline">{copiedLink ? 'Lien copié !' : 'Copier lien'}</span>
              </button>
            </div>

            {downloadState === 'success' && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Téléchargement réussi ! Le fichier se trouve dans votre dossier <strong>Téléchargements</strong>.</span>
              </div>
            )}
          </div>
        </div>

        {/* Tab switcher */}
        <div className="px-6 pt-3 pb-1 border-b border-black/[0.05] bg-white flex items-center justify-between">
          <div className="flex space-x-1 p-1 rounded-xl bg-[#f2f2f7]">
            <button
              onClick={() => setActiveTab('start')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'start'
                  ? 'bg-white text-[#1d1d1f] shadow-xs'
                  : 'text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              🚀 Comment Ouvrir & Lancer
            </button>
            <button
              onClick={() => setActiveTab('troubleshoot')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 ${
                activeTab === 'troubleshoot'
                  ? 'bg-white text-[#1d1d1f] shadow-xs'
                  : 'text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              <HelpCircle className="w-3 h-3 text-amber-600" />
              <span>Dépannage</span>
            </button>
            <button
              onClick={() => setActiveTab('files')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'files'
                  ? 'bg-white text-[#1d1d1f] shadow-xs'
                  : 'text-[#86868b] hover:text-[#1d1d1f]'
              }`}
            >
              Fichiers Inclus ({fileManifest.length})
            </button>
          </div>
        </div>

        {/* Tab content */}
        <div className="p-6 overflow-y-auto space-y-4 max-h-[300px] text-xs">
          {activeTab === 'start' && (
            <div className="space-y-3">
              {/* Étape 1 */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-slate-800">
                  <div className="w-5 h-5 rounded-full bg-[#1d1d1f] text-white flex items-center justify-center text-[10px]">1</div>
                  <span>Extraire le dossier ZIP :</span>
                </div>
                <div className="text-slate-600 pl-7 space-y-1">
                  <p>• <strong>Sous Windows :</strong> Clic-droit sur <code>uriel-os-source-code.zip</code> &gt; <em>Extraire tout...</em> (ne pas exécuter directement depuis l'intérieur du zip sans extraire).</p>
                  <p>• <strong>Sous Mac :</strong> Double-cliquez simplement sur le fichier <code>.zip</code>.</p>
                </div>
              </div>

              {/* Étape 2 */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-amber-950">
                  <div className="w-5 h-5 rounded-full bg-[#a6824b] text-white flex items-center justify-center text-[10px]">2</div>
                  <span>Lancer l'application en 1-clic :</span>
                </div>
                <div className="text-amber-900 pl-7 space-y-1.5">
                  <p>• <strong>Sous Windows :</strong> Double-cliquez sur le fichier <strong><code>LANCER_URIEL_OS.bat</code></strong> ou <strong><code>LANCER_FRONTEND_REACT.bat</code></strong>.</p>
                  <p>• <strong>Sous macOS / Linux :</strong> Ouvrez le terminal dans le dossier et tapez <code>./start.sh</code>.</p>
                  <p>• <strong>En ligne de commande universelle :</strong> Tapez <code>npm install</code> puis <code>npm run dev</code>.</p>
                  <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/60 p-1.5 rounded-lg">
                    ✨ L'application s'ouvre automatiquement dans votre navigateur sur <code>http://localhost:3000</code> !
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'troubleshoot' && (
            <div className="space-y-3">
              {/* Problème 1 : Page blanche index.html */}
              <div className="p-3 rounded-2xl bg-red-50/70 border border-red-200/70 space-y-1.5">
                <div className="font-bold text-red-900 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span>J'ai une page blanche quand j'ouvre index.html ?</span>
                </div>
                <p className="text-red-800 text-[11px] leading-relaxed">
                  C'est tout à fait normal ! Une application moderne React + Vite ne s'ouvre pas en double-cliquant sur <code>index.html</code> (les navigateurs bloquent les modules en protocole <code>file://</code>).
                  <br />
                  👉 <strong>Solution :</strong> Double-cliquez sur <code>LANCER_URIEL_OS.bat</code> ou tapez <code>npm run dev</code>.
                </p>
              </div>

              {/* Problème 2 : Windows message dossier compressé invalide */}
              <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 space-y-1.5">
                <div className="font-bold text-amber-950 flex items-center space-x-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Windows affiche "Le dossier compressé n'est pas valide" ?</span>
                </div>
                <p className="text-amber-900 text-[11px] leading-relaxed">
                  Si le téléchargement a été interrompu ou bloqué par la sécurité de votre système :
                  <br />
                  1. Clic-droit sur le fichier ZIP &gt; <strong>Propriétés</strong> &gt; cochez la case <strong>"Débloquer"</strong> en bas à droite &gt; Appliquer.
                  <br />
                  2. Ou ouvrez PowerShell dans le dossier et tapez : <code>Expand-Archive uriel-os-source-code.zip -DestinationPath uriel-os</code>.
                </p>
              </div>

              {/* Problème 3 : Pas de Python sur le PC */}
              <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200/70 space-y-1.5">
                <div className="font-bold text-blue-950 flex items-center space-x-1.5">
                  <Terminal className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Je n'ai pas Python ou Django sur mon ordinateur ?</span>
                </div>
                <p className="text-blue-900 text-[11px] leading-relaxed">
                  Aucun problème ! Vous n'avez pas besoin de Python pour faire tourner l'interface. Double-cliquez sur <strong><code>LANCER_FRONTEND_REACT.bat</code></strong> : l'application fonctionne de manière 100% autonome avec le catalogue Noema et les données pré-intégrées.
                </p>
              </div>

              {/* Problème 4 : Node.js manquant */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                  <Laptop className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span>Erreur "node n'est pas reconnu" ?</span>
                </div>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  Installez simplement Node.js gratuitement depuis <a href="https://nodejs.org" target="_blank" rel="noreferrer" className="text-[#a6824b] font-bold underline">nodejs.org</a> (version LTS). L'installation prend 1 minute.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'files' && (
            <div className="space-y-1.5">
              {fileManifest.map((f, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-[#f2f2f7] transition-colors border border-transparent hover:border-black/[0.04] text-xs"
                >
                  <div className="flex items-center space-x-2.5 truncate pr-2">
                    <FileCode2 className="w-3.5 h-3.5 text-[#86868b] shrink-0" />
                    <span className="font-mono font-medium text-[#1d1d1f] truncate">{f.name}</span>
                    <span className="text-[10px] text-[#86868b] hidden sm:inline truncate">— {f.desc}</span>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#f2f2f7] text-[#1d1d1f] border border-black/[0.04]">
                    {f.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#f8f9fa] border-t border-black/[0.06] flex items-center justify-between">
          <span className="text-xs text-[#86868b]">
            Besoin d'aide ? Consultez le fichier <strong>README.md</strong> dans l'archive.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-xs font-semibold text-[#1d1d1f] transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
