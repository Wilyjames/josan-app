// ============================================================
//  PROJEKTIERUNG · LE WORKER pdf.js GARDÉ
//
//  pdf.js lit un document dans un worker. Sans autre consigne il en démarre un
//  NEUF à chaque `getDocument` (chargement du script, 0,43 s mesuré dans le
//  navigateur le 17.11.2026) et ne l'arrête jamais. Ce fichier en garde UN
//  pour le module : toutes ses lectures (Sicherungsplan, Betra, plan de voies)
//  passent par lui, et l'écran peut le démarrer avant que le planificateur ait
//  choisi son fichier (`pdfWorkerVorwaermen`).
//
//  Hors navigateur (bancs sous Node) et quand la maison a déjà posé un worker
//  partagé (`GlobalWorkerOptions.workerPort`) : `null`, pdf.js fait comme avant.
//  Banc : src/modules/projektierung/__tests__/pdfWorker.test.js
// ============================================================

let geteilt = null;

/**
 * Le worker gardé du module, démarré au premier appel.
 * @param {object} pdfjs  le module pdf.js déjà chargé (lib/pdfjsLaden.js)
 * @returns {object|null}  à passer à `getDocument({ worker })` ; `null` : rien à garder ici
 */
export function pdfWorker(pdfjs) {
  if (typeof window === "undefined" || typeof Worker !== "function") return null;
  const G = (pdfjs && pdfjs.GlobalWorkerOptions) || {};
  if (G.workerPort || !G.workerSrc || typeof pdfjs.PDFWorker !== "function") return null;
  try {
    if (!geteilt || geteilt.destroyed) geteilt = new pdfjs.PDFWorker({ name: "projektierung" });
    return geteilt;
  } catch { geteilt = null; return null; }
}

/** Le worker gardé ne répond plus : il est lâché, la lecture suivante en démarre un autre. */
export function pdfWorkerVerwerfen() {
  const alt = geteilt;
  geteilt = null;
  try { if (alt && typeof alt.destroy === "function") alt.destroy(); } catch { /* déjà arrêté */ }
}

/**
 * Lit avec le worker gardé ; si la lecture échoue, UNE reprise avec un worker neuf (un worker gardé qui a
 * mal fini ne doit pas condamner les lectures suivantes). Un échec de la reprise remonte tel quel.
 * @param {object} pdfjs
 * @param {(worker:object|null)=>Promise<any>} lesen
 */
export async function mitPdfWorker(pdfjs, lesen) {
  const worker = pdfWorker(pdfjs);
  if (!worker) return lesen(null);
  try { return await lesen(worker); } catch { pdfWorkerVerwerfen(); return lesen(null); }
}

/** Démarre le worker avant la première lecture. Ne lève jamais : sans lui, la lecture le démarrera. */
export async function pdfWorkerVorwaermen(pdfjsLaden) {
  try {
    const worker = pdfWorker(await pdfjsLaden());
    if (worker && worker.promise) await worker.promise;
    return Boolean(worker);
  } catch { return false; }
}
