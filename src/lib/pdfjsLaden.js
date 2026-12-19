// ============================================================
//  pdf.js, CHARGÉ À LA DEMANDE, AVEC SON WORKER — une seule règle pour la
//  maison : la lecture des tickets de carburant (kraftstoff/ocr.js) et
//  l'aperçu du vrai PDF des documents (lib/dokument/geraet.js, Wortlaut 258).
//
//  30.09.2026 — MESURÉ, PAS SUPPOSÉ, aux deux étages :
//  · au BUILD, `import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")` rend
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
//
//  03.11.2026 · HOTFIX — LA VERSION « LEGACY » DE PDF.JS, TOUJOURS.
//  Inhaber, au téléphone : « les documents n'arrivent pas à être lus ».
//  Mesuré : la version moderne de pdf.js 6 appelle `Map.prototype.
//  getOrInsertComputed`, `Math.sumPrecise`, `Uint8Array.fromBase64` — des
//  fonctions que la WebView Android, Samsung Internet et un Chrome pas à
//  jour n'ont pas encore. pdf.js y jetait « getOrInsertComputed is not a
//  function » dès l'ouverture, et l'aperçu retombait sur un cadre vide.
//  La version `legacy/` du même paquet porte ses polyfills (core-js) : même
//  moteur, mêmes appels, elle tourne aussi sur ces appareils.
// ============================================================
//
//  18.12.2026 · COMPAT-IOS (audit QUELLEN, docs/plan-1217/audit/COMPAT-IOS.md) —
//  `?url` copiait le worker legacy TEL QUEL : il porte un bloc `static {}`
//  (Safari 16.4) et ne se lisait pas sur iOS 15.0–16.3 ; le « fake worker »
//  importe le même fichier → lecture des tickets PDF et aperçu tombaient.
//  `?worker&url` fait passer le worker par le bundler (cible safari14 de
//  vite.config.js) : même code, mêmes polyfills core-js, plus de `static {}`.
//  Navigateur récent : même lecture (banc src/__tests__/hf-ios/pdf-worker-ios-1218).
// ============================================================
let bereit = null;

/** pdf.js prêt à lire, son worker posé. Un échec ne se garde pas : l'appel
 *  suivant réessaie au lieu de rendre le même refus pour toujours. */
export function pdfjsLaden() {
  if (!bereit) bereit = laden().catch((e) => { bereit = null; throw e; });
  return bereit;
}

async function laden() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const G = pdfjs.GlobalWorkerOptions;
  if (G.workerPort || G.workerSrc) return pdfjs;
  const url = (await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker&url")).default;
  if (typeof url === "string" && url) {
    G.workerSrc = url;
    return pdfjs;
  }
  if (import.meta.env && import.meta.env.DEV) {
    const { default: PdfWorker } = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker");
    G.workerPort = new PdfWorker();
    return pdfjs;
  }
  throw new Error("Der PDF-Leser konnte nicht geladen werden.");
}
