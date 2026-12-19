// ============================================================
//  VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1219 : le CODE de la ville prêt avant le clic sur « Planspiel ».
//  Mesuré (banc scripts/vitesse-1218/messen.mjs --supa-gzip, Chefin, Fast 3G, CPU ×4 ; docs/plan-1217/vitesse/
//  MESURE-VITESSE4.md §3) : au clic sur l'onglet, planspiel.gen (≈ 590 Ko gz, 3,2 Mo bruts) se télécharge (≈ 4,1 s) et
//  s'exécute (≈ 3,3 s), puis spaet ; la ville n'est dessinée qu'à ≈ 8,2 s.
//  AN : quand le morceau de Mein Zwilling est chargé (src/modules/tagesbericht/index.js, l'hôte non épinglé), pour un
//  profil du bureau (BUERO_PROFILE = public.zwilling_buero_profile(), le même droit que l'onglet), une fois par page :
//  document chargé, puis WARTE_MS, puis un vrai repos du navigateur → import() des deux mêmes modules que l'onglet
//  (./planspiel.gen.js, ./spaet.js). Le navigateur les garde : à l'ouverture, l'import() de PlanspielTor.jsx (inchangé)
//  les trouve prêts. Aucune lecture, aucune écriture, aucun rendu ne change ; une erreur est avalée (l'onglet recharge).
//  AUS (défaut, clé absente ou ≠ « an ») : rien n'est planifié, aucun minuteur, aucun import.
//  Fiche : docs/schalter/perf-planspiel-vorladen-1219.md. Banc : src/__tests__/vitesse4-1219/planspiel-code-vorladen.test.js
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { planspielAn } from "./schalter.js";

export const PLANSPIEL_VORLADEN_SCHALTER = "perf:planspiel_vorladen_1219";
export const WARTE_MS = 1000;

export const vorladenAn = () => perfSchalterAn(PLANSPIEL_VORLADEN_SCHALTER);
const profilJetzt = () => { try { const a = verlaufAkteur(); return (a && a.drole) || null; } catch { return null; } };
const codeLaden = () => Promise.all([import("./planspiel.gen.js"), import("./spaet.js")]);

let geplant = false;

/**
 * Planifie le chargement du code de la ville (une fois par page). Rend true si un chargement est planifié.
 * Les paramètres sont les portes des bancs.
 */
export function codeVorladenPlanen({ an = vorladenAn, spiel = planspielAn, profil = profilJetzt, laden = codeLaden,
  fenster = typeof window !== "undefined" ? window : null, dok = typeof document !== "undefined" ? document : null,
  uhr = (f, ms) => setTimeout(f, ms) } = {}) {
  try {
    if (geplant || !an() || !spiel() || !BUERO_PROFILE.includes(profil())) return false;
  } catch { return false; }
  geplant = true;
  const los = () => { try { Promise.resolve().then(laden).catch(() => {}); } catch { /* l'onglet recharge lui-même */ } };
  const ruhig = () => { if (fenster && typeof fenster.requestIdleCallback === "function") fenster.requestIdleCallback(los, { timeout: 5000 }); else los(); };
  const warten = () => uhr(ruhig, WARTE_MS);
  if (!dok || dok.readyState === "complete" || !fenster || typeof fenster.addEventListener !== "function") warten();
  else fenster.addEventListener("load", warten, { once: true });
  return true;
}

/** Pour les bancs. */
export function _codeVorladenVergessen() { geplant = false; }
