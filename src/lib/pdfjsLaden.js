// ============================================================
//  pdf.js, CHARGÉ À LA DEMANDE, AVEC SON WORKER — une seule règle pour la
//  maison : la lecture des tickets de carburant (kraftstoff/ocr.js) et
//  l'aperçu du vrai PDF des documents (lib/dokument/geraet.js, Wortlaut 258).
//
//  30.09.2026 — MESURÉ, PAS SUPPOSÉ, aux deux étages :
//  · au BUILD, `import("pdfjs-dist/build/pdf.worker.min.mjs?url")` rend
//    l'adresse du fichier émis (« /assets/pdf.worker.min-….mjs ») : c'est ce
//    que pdf.js attend dans `workerSrc` ;
//  · au SERVEUR DE DÉVELOPPEMENT de Vite 8, ce même import rend le script du
//    worker lui-même : `default` vaut `undefined`, et pdf.js 6 refuse d'emblée
//    (« Invalid `workerSrc` type »). En local, l'aperçu des documents ET la
//    lecture des tickets PDF tombaient donc tous les deux.
//  En développement SEULEMENT, le worker passe par `?worker`, que Vite sert :
//  la branche est morte au build (`import.meta.env.DEV` y vaut `false`), elle
//  n'y emporte pas de second worker.
//
//  Le chargement se fait UNE fois : deux lecteurs qui poseraient chacun leur
//  worker se marcheraient dessus dans `GlobalWorkerOptions`, qui est partagé.
// ============================================================
let bereit = null;

/** pdf.js prêt à lire, son worker posé. Un échec ne se garde pas : l'appel
 *  suivant réessaie au lieu de rendre le même refus pour toujours. */
export function pdfjsLaden() {
  if (!bereit) bereit = laden().catch((e) => { bereit = null; throw e; });
  return bereit;
}

async function laden() {
  const pdfjs = await import("pdfjs-dist");
  const G = pdfjs.GlobalWorkerOptions;
  if (G.workerPort || G.workerSrc) return pdfjs;
  const url = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  if (typeof url === "string" && url) {
    G.workerSrc = url;
    return pdfjs;
  }
  if (import.meta.env && import.meta.env.DEV) {
    const { default: PdfWorker } = await import("pdfjs-dist/build/pdf.worker.min.mjs?worker");
    G.workerPort = new PdfWorker();
    return pdfjs;
  }
  throw new Error("Der PDF-Leser konnte nicht geladen werden.");
}
