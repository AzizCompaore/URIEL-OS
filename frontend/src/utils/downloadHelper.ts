/**
 * Utilitaire de téléchargement résilient pour l'archive source URIEL OS.
 * Compatible avec les restrictions d'iframes, les navigateurs stricts et Windows Explorer.
 */
export async function downloadSourceArchive(): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Stratégie prioritaire : Blob fetch
    // Permet de vérifier que l'archive est reçue à 100% sans coupure réseau avant de la confier à l'explorateur
    const res = await fetch('/api/v1/download-source');
    if (res.ok) {
      const blob = await res.blob();
      if (blob.size > 1000) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'uriel-os-source-code.zip';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          if (document.body.contains(link)) document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }, 2000);
        return { success: true };
      }
    }
  } catch (err) {
    console.warn('Échec téléchargement par flux Blob, tentative via Base64...', err);
  }

  try {
    // 2. Deuxième stratégie : Endpoint JSON Base64 (immunisé contre les blocages d'iframe sandboxes)
    const b64Res = await fetch('/api/v1/download-source-base64');
    if (b64Res.ok) {
      const data = await b64Res.json();
      if (data && data.base64) {
        const byteCharacters = atob(data.base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/zip' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'uriel-os-source-code.zip';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          if (document.body.contains(link)) document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }, 2000);
        return { success: true };
      }
    }
  } catch (err2) {
    console.warn('Échec téléchargement Base64, bascule vers lien direct...', err2);
  }

  try {
    // 3. Troisième stratégie : Navigation directe
    const link = document.createElement('a');
    link.href = '/uriel-os-source-code.zip';
    link.setAttribute('download', 'uriel-os-source-code.zip');
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
    }, 2000);
    return { success: true };
  } catch (err3: any) {
    return { success: false, error: err3.message || 'Impossible de télécharger' };
  }
}
