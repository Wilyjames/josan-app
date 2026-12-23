// ============================================================
//  VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1219 : le CODE de la ville prêt avant le clic sur « Planspiel ».
//  Mesuré (banc scripts/vitesse-1218/messen.mjs --supa-gzip, Chefin, Fast 3G, CPU ×4 ; docs/plan-1217/vitesse/
//  MESURE-VITESSE4.md §3) : au clic sur l'onglet, planspiel.gen (≈ 590 Ko gz, 3,2 Mo bruts) se télécharge (≈ 4,1 s) et
//  s'exécute (≈ 3,3 s), puis spaet ; la ville n'est dessinée qu'à ≈ 8,2 s.
//  AN : quand le morceau de Mein Zwilling est chargé (src/modules/tagesbericht/index.js, l'hôte non épinglé), pour un
//  profil du bureau (BUERO_PROFILE = public.zwilling_buero_profile(), le même droit que l'onglet), une fois par page :
//  document chargé, puis WARTE_MS, puis un vrai repos du navigateur → import() des deux mêmes modules que l'onglet
//  (./planspiel.gen.js, ./spaet.js). Le navigateur les garde : à l'ouverture, l'import() de PlanspielTor.jsx (inchangé)
//  les trouve prêts. Au clic sur l'onglet, ses lectures partent tout de suite (partie 2, plus bas). Aucune écriture,
//  aucun rendu ne change ; une erreur est avalée (l'onglet recharge, relit).
//  AUS (défaut, clé absente ou ≠ « an ») : rien n'est planifié, aucun minuteur, aucun écouteur, aucun import.
//  Fiche : docs/schalter/perf-planspiel-vorladen-1219.md. Banc : src/__tests__/vitesse4-1219/planspiel-code-vorladen.test.js
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { planspielAn, fassungAn, PLANSPIEL_LEITUNG } from "./schalter.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { chiffresC1217An, heuteBerlin } from "../../../lib/hotfixChiffresC1217.js";

export const PLANSPIEL_VORLADEN_SCHALTER = "perf:planspiel_vorladen_1219";
export const WARTE_MS = 1000;

export const vorladenAn = () => perfSchalterAn(PLANSPIEL_VORLADEN_SCHALTER);
const profilJetzt = () => { try { const a = verlaufAkteur(); return (a && a.drole) || null; } catch { return null; } };
let SPAET = null;   // VITESSE 4 · 2 : le module des lectures, gardé dès le préchargement — le clic l'appelle SANS attendre (un import() attend une tâche, et la ville, ≈ 4 s de calcul, passerait devant)
/** L'onglet ouvre-t-il la nouvelle page (planspiel:fassung_1223, même règle que fassungKnopf1223.jsx#fassungZeigen) ? Alors la ville d'avant n'est ni chargée ni lue d'avance :
 *  ses 46 demandes passaient devant la lecture gardée (production, 23.12.2026). Derrière « Bisherige Ansicht », elle se charge à l'ouverture, comme sans cette clé. */
export const neueSeite = (profil, an = fassungAn) => { try { return an() === true && rechtOderListe1219("sonder.vollzugriff", profil == null ? "" : String(profil), PLANSPIEL_LEITUNG); } catch { return false; } };
const codeLaden = () => Promise.all([import("./planspiel.gen.js"), import("./spaet.js").then((m) => { SPAET = m; return m; })]);

let geplant = false;

/**
 * Planifie le chargement du code de la ville (une fois par page). Rend true si un chargement est planifié.
 * Les paramètres sont les portes des bancs.
 */
export function codeVorladenPlanen({ an = vorladenAn, spiel = planspielAn, profil = profilJetzt, laden = codeLaden, neu = neueSeite,
  fenster = typeof window !== "undefined" ? window : null, dok = typeof document !== "undefined" ? document : null,
  uhr = (f, ms) => setTimeout(f, ms) } = {}) {
  try {
    if (geplant || !an() || !spiel() || !BUERO_PROFILE.includes(profil())) return false;
  } catch { return false; }
  geplant = true;
  klickLauschen(dok);   // VITESSE 4 · 2 : les lectures au clic (AN seulement : on n'arrive ici que clé AN)
  const los = () => { if (neu(profil())) return; try { Promise.resolve().then(laden).catch(() => {}); } catch { /* l'onglet recharge lui-même */ } };
  const ruhig = () => { if (fenster && typeof fenster.requestIdleCallback === "function") fenster.requestIdleCallback(los, { timeout: 5000 }); else los(); };
  const warten = () => uhr(ruhig, WARTE_MS);
  if (!dok || dok.readyState === "complete" || !fenster || typeof fenster.addEventListener !== "function") warten();
  else fenster.addEventListener("load", warten, { once: true });
  return true;
}

// VITESSE 4 · 2 (décision COORD 02:38) — les lectures de la ville partent AU CLIC sur l'onglet, au lieu d'après les ≈ 4 s de
// calcul de son démarrage (CPU ×4). PlanspielTor.jsx (épinglé) n'est PAS touché : un écouteur (capture, passif) voit le clic
// sur [data-geste="planspiel-reiter-planspiel"] et appelle quellenVorziehen (quellen.js) ; la première lecture par défaut
// qui suit (même profil, même jour, < 30 s) reprend cette lecture déjà partie. Même fonction, mêmes arguments.
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/** Le même « heute » que appDaten.jsx#appDatenLaden (l. 38). */
export const heuteWieAppDaten = () => (chiffresC1217An() ? heuteBerlin() || heuteIso() : heuteIso());
export const REITER = '[data-geste="planspiel-reiter-planspiel"]';
const quellen = () => import("./spaet.js");

/** Le geste (survol, appui, focus, clic) : seulement l'onglet « Planspiel » pas encore ouvert, clé AN, une fois par NOCHMAL_MS. Rend true si la lecture est lancée. */
export const NOCHMAL_MS = 10000;
let zuletzt = -Infinity;
export function beimKlick(e, { an = vorladenAn, profil = profilJetzt, daten = quellen, heute = heuteWieAppDaten, sofort = () => SPAET, jetzt = () => Date.now(), neu = neueSeite } = {}) {
  try {
    const t = e && e.target && typeof e.target.closest === "function" ? e.target.closest(REITER) : null;
    if (!t || t.getAttribute("aria-selected") === "true" || !an()) return false;
    const p = profil(); const h = heute();
    if (neu(p)) return false;
    if (jetzt() - zuletzt < NOCHMAL_MS) return false;   // déjà partie (survol, appui) : la même lecture sert
    zuletzt = jetzt();
    const M0 = sofort();
    if (M0 && typeof M0.quellenVorziehen === "function") { M0.quellenVorziehen({ profil: p, heute: h }); return true; }   // déjà chargé : dans le geste même
    Promise.resolve().then(daten).then((M) => (M && typeof M.quellenVorziehen === "function" ? M.quellenVorziehen({ profil: p, heute: h }) : null)).catch(() => {});
    return true;
  } catch { return false; }
}
function klickLauschen(dok) {
  // survol, appui, focus clavier, puis le clic : le premier geste lance la lecture (le fil principal est encore libre ; au
  // clic seul, le client Supabase attend sa session APRÈS les ≈ 4 s de calcul de la ville — mesuré)
  if (dok && typeof dok.addEventListener === "function") for (const ev of ["pointerover", "pointerdown", "focusin", "click"]) dok.addEventListener(ev, (e) => { beimKlick(e); }, { capture: true, passive: true });
}

/** Pour les bancs. */
export function _codeVorladenVergessen() { geplant = false; SPAET = null; zuletzt = -Infinity; }
