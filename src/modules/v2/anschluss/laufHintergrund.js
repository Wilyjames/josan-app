// ============================================================
//  V2 · ANSCHLUSS · laufHintergrund.js (PERF-LAUF, 18.12.2026) — « Plan prüfen » NE BLOQUE PLUS L'ÉCRAN.
//  Mesure R7 (scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs) : le premier pas `lauf` (Lage) tenait le fil principal
//  d'un seul bloc (CPU ×1 : voll 0,9 s, gross 2,8 s). Le gros de ce pas est `gesamtPruefen(welt)` (moteurs personal/ziel) :
//  données seules en entrée et en sortie. Clé AN : il tourne dans un Worker (laufWorker.js) ; la lecture et les outils
//  injectés restent dans la page (echt.js laufVorbereiten), l'assemblage et le cache aussi (laufAbschliessen) — les écrans
//  relisent le même cache, le résultat est le même (banc d'égalité AUS/AN, trois tailles).
//  Pas de Worker (test, vieux navigateur) ou Worker en panne : le calcul se fait dans la page, comme AUS — jamais de trou.
//  Clé AUS (absente ou autre chose que « an ») : personne n'appelle ce fichier ; app identique à l'octet.
//  Fiche : docs/schalter/perf-lauf-worker-1218.md
// ============================================================
import { schalterAn, readFromKarte } from "../../../lib/schalterKarte.js";
import { gesamtPruefen } from "../szenario/gesamt.js";
import { laufVorbereiten, laufAbschliessen, vergleichWelt, vergleichMit, abgeleitetDa, echterVergleich } from "./echt.js";

export const LAUF_WORKER_1218 = "perf:lauf_worker_1218";
export const laufWorkerAn = () => { try { return schalterAn(LAUF_WORKER_1218) === true; } catch { return false; } };

let worker = null, kaputt = false, nr = 0;
const offen = new Map();
let fabrik = () => new Worker(new URL("./laufWorker.js", import.meta.url), { type: "module" });
/** Pour les bancs : la fabrique du Worker (null = pas de Worker → calcul dans la page). */
export function _laufWorkerFabrik(f) { fabrik = f; worker = null; kaputt = false; }

function holen() {
  if (worker || kaputt) return worker;
  try {
    if (!fabrik) { kaputt = true; return null; }
    worker = fabrik();   // sans Worker (jsdom, vieux navigateur) : ReferenceError → calcul dans la page
    worker.onmessage = (e) => { const d = e.data || {}; const o = offen.get(d.nr); if (!o) return; offen.delete(d.nr); if (d.fehler) o.nein(new Error(d.fehler)); else o.ja(d.g); };
    worker.onerror = () => { kaputt = true; for (const o of offen.values()) o.nein(new Error("Worker")); offen.clear(); worker = null; };
  } catch { kaputt = true; worker = null; }
  return worker;
}

// C2-VITESSE (23.12) : `welt.betten.werkzeuge` porte deux FONCTIONS de l'app (suchLinks, suchFiche) — une fonction ne passe pas à un
// Worker : l'envoi levait (DataCloneError) et TOUT le calcul retombait dans la page, à chaque fois, en production aussi. Elles ne décident
// de rien (les liens et la fiche d'une recherche de lits) : le Worker compte sans elles, la page les applique au retour, mêmes arguments.
const ohneFunktionen = (w) => (w && w.betten && w.betten.werkzeuge ? { ...w, betten: { ...w.betten, werkzeuge: {} } } : w);
function suchenNachtragen(g, w) {
  const z = (w && w.betten && w.betten.werkzeuge) || {}, L = typeof z.suchLinks === "function" ? z.suchLinks : null, F = typeof z.suchFiche === "function" ? z.suchFiche : null;
  if (L || F) for (const v of (g && g.betten && g.betten.verdikte) || []) for (const s of v.suche || []) {
    const { ort, anreise, abreise, naechte, personen } = s;
    if (L) s.links = L({ ort, anreise, abreise, personen });
    if (F) s.fiche = F({ ort, anreise, abreise, naechte, personen });
  }
  return g;
}
const imWorker = (welt) => anWorker(ohneFunktionen(welt)).then((g) => suchenNachtragen(g, welt));
const anWorker = (welt) => new Promise((ja, nein) => {
  const w = holen();
  if (!w) { nein(new Error("kein Worker")); return; }
  const n = ++nr; offen.set(n, { ja, nein });
  try { w.postMessage({ nr: n, welt, karte: { ...readFromKarte() } }); } catch (f) { offen.delete(n); nein(f); }
});

/** C2-PS-WENN-EINS (22.12.2026, planspiel:wenn_eins_1222) : `gesamtPruefen(welt)` d'une COPIE dans le même Worker (sinon dans la
 *  page) ; le résultat n'entre dans AUCUN cache (`laufAbschliessen` n'est pas appelé : une Probe n'est pas un état lu). */
export const gesamtImHintergrund = (welt) => imWorker(welt).catch(() => gesamtPruefen(welt));

const laufend = new Map();
/** Le même résultat que `lauf(stand, { heute })`, sans tenir l'écran : → Promise<l>. Deux demandes du même état : une seule. */
export function laufImHintergrund(stand, { heute = "" } = {}) {
  const v = laufVorbereiten(stand, { heute, merken: true });
  if (v.hit) return Promise.resolve(v.hit.wert);
  const sig = v.k;
  for (const [k, p] of laufend) if (k.length === sig.length && k.every((x, i) => x === sig[i])) return p;
  const p = imWorker(v.welt)
    .catch(() => gesamtPruefen(v.welt))   // pas de Worker / Worker en panne : dans la page, comme AUS
    .then((g) => laufAbschliessen(v, g))
    .finally(() => laufend.delete(sig));
  laufend.set(sig, p);
  return p;
}

/** Le Vergleich (P0 / P1) : le second calcul (P1) dans le Worker, le reste dans la page ; même résultat qu'echterVergleich. */
export async function vergleichImHintergrund(stand, { heute = "" } = {}) {
  const l = await laufImHintergrund(stand, { heute });
  if (abgeleitetDa(l, "vergleich")) return echterVergleich(stand, { heute });
  const w1 = vergleichWelt(l);
  if (!w1) return vergleichMit(l, null);
  const g1 = await imWorker(w1).catch(() => gesamtPruefen(w1));
  return vergleichMit(l, g1);
}
