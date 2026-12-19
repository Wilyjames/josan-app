// ============================================================
//  VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1218 : le Planspiel prêt AVANT qu'on clique sur son onglet.
//  Mesuré (banc scripts/vitesse-1218/messen.mjs --supa-gzip, Chefin, Fast 3G, CPU ×4) : à l'ouverture de l'onglet
//  « Planspiel » de Mein Zwilling, le navigateur télécharge planspiel.gen (≈ 590 Ko gz, 3,2 Mo à analyser, tâche longue
//  ≈ 3,3 s) puis spaet, PUIS lance les lectures de la ville (zwilling_katalog_lesen, zwilling_autonomie_lesen…) :
//  ≈ 8 s avant la ville, ≈ 11 s avant ses données (docs/plan-1217/vitesse/MESURE-VITESSE4.md).
//  AN : quand l'onglet du Planspiel est À L'ÉCRAN (Mein Zwilling, profil du bureau), au repos du navigateur
//  (VORLAUF_MS puis requestIdleCallback), le code (planspiel.gen + spaet) et les lectures de la ville partent ; à l'ouverture,
//  la ville reprend ces lectures si elles ont moins de FRISCH_MS (60 s, le rythme de sa propre relecture) et le même jour,
//  une seule fois — sinon elle lit comme hier. Rien n'est gardé au-delà ; aucune écriture n'est anticipée.
//  AUS (défaut) : vorladenPlanen ne fait rien, vorgeladen rend null → le chemin d'hier, au même tour.
//  Fiche : docs/schalter/perf-planspiel-vorladen-1218.md. Banc : src/__tests__/vitesse4-1218/planspiel-vorladen.test.js
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";
import { chiffresC1217An, heuteBerlin } from "../../../lib/hotfixChiffresC1217.js";

export const PLANSPIEL_VORLADEN_SCHALTER = "perf:planspiel_vorladen_1218";
export const VORLAUF_MS = 500;
export const FRISCH_MS = 60000;

export const vorladenAn = () => perfSchalterAn(PLANSPIEL_VORLADEN_SCHALTER);

const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** Le même « heute » que appDaten.jsx#appDatenLaden (l. 38). */
export const heuteWieAppDaten = () => (chiffresC1217An() ? heuteBerlin() || heuteIso() : heuteIso());

let vorrat = null;   // { profil, heute, t, p } — une lecture anticipée, prise une seule fois
let geplant = false;

/**
 * Planifie le préchargement (une fois par page). `gen` et `daten` : les chargeurs de PlanspielTor.jsx (le même import()),
 * `profil` : le profil de la personne. Rend la fonction qui annule l'attente.
 */
export function vorladenPlanen({ gen, daten, profil, an = vorladenAn, jetzt = () => Date.now(), uhr = (f, ms) => setTimeout(f, ms), ruhe = null } = {}) {
  if (!an() || geplant || !profil) return () => {};
  geplant = true;
  let aus = false;
  const leerlauf = ruhe || ((f) => { const w = typeof window !== "undefined" ? window : null; if (w && typeof w.requestIdleCallback === "function") w.requestIdleCallback(f, { timeout: 5000 }); else f(); });
  const los = async () => {
    if (aus) return;
    try {
      const [, M] = await Promise.all([Promise.resolve().then(gen), Promise.resolve().then(daten)]);
      if (aus || !M || typeof M.quellenLesen !== "function") return;
      const heute = heuteWieAppDaten();
      const p = Promise.resolve().then(() => M.quellenLesen({ profil, heute }));
      p.catch(() => {});
      vorrat = { profil, heute, t: jetzt(), p };
    } catch { /* un préchargement ne casse jamais l'écran : la ville lira à l'ouverture */ }
  };
  const t = uhr(() => leerlauf(los), VORLAUF_MS);
  return () => { aus = true; try { clearTimeout(t); } catch { /* rien */ } };
}

/**
 * À l'ouverture de la ville : le lecteur anticipé (même profil, même jour, moins de FRISCH_MS), pris UNE fois ; sinon null.
 * Le lecteur rendu a la forme de quellenLesen : ({ profil, heute }) → Promise.
 */
export function vorgeladen(profil, { an = vorladenAn, jetzt = () => Date.now() } = {}) {
  if (!an() || !vorrat) return null;
  const v = vorrat; vorrat = null;
  if (v.profil !== profil || jetzt() - v.t > FRISCH_MS) return null;
  return (arg) => (arg && arg.heute === v.heute && arg.profil === v.profil ? v.p : null);
}

/** Pour les bancs. */
export function _vorladenVergessen() { vorrat = null; geplant = false; }
