// ============================================================
//  23.12.2026 · Z5 — À L'OUVERTURE, UNE MÊME LECTURE NE PART QU'UNE FOIS.
//  read_from["perf:start_lesen_1223"] === "an" (AUS par défaut ; fiche docs/schalter/perf-start-lesen-1223.md).
//
//  Pendant les premières secondes, l'index du plan partait sept fois et les trois mêmes semaines six fois : chaque
//  tableau du menu les redemande pour lui. La fenêtre de lecture de C2 (planspielFassung/direkt/leseFenster.js) sait
//  déjà partager sans mentir ; elle est ouverte ici le temps du démarrage, puis fermée. Ses gardes valent telles quelles :
//  toute écriture, toute erreur, tout signal temps réel → on redemande. Un autre compte, la déconnexion : voir plus bas.
//  EN PLUS ICI : un canal temps réel qui se branche vide la fenêtre. Avant lui, un changement fait ailleurs n'a pas pu
//  être annoncé ; ce qui a été lu avant n'est donc plus resservi après.
// ============================================================
import { leseFensterAuf } from "../modules/planspielFassung/direkt/leseFenster.js";
import { aufKanalVerbunden } from "./kanalstatus.js";

export const START_LESEN_SCHALTER = "perf:start_lesen_1223";
/** La fenêtre se ferme après ce temps, quoi qu'il arrive : ensuite l'app lit comme hier. */
export const START_FENSTER_MS = 20_000;

// Des lectures du démarrage dont le nom ne suit pas la règle « _lesen » : sans cette liste, la fenêtre les prend pour des
// écritures et oublie tout. Chacune est STABLE en base ; le banc le vérifie (start-lesen-1223-pglite.test.js).
export const START_LESER = Object.freeze(["audit_probe_lage", "chat_faden_bilanz", "n3_engpass_traeger", "n3_traeger_ohne_recht", "netz_schritt_ende_meine", "planbar_medizinisch",
  "smart_relais_lage", "tagesbericht_vorrat_ruhe", "verlauf_nutzung", "verlauf_seite_brut", "zwilling_ablauf_kontrolle", "zwilling_glocke_ziele",
  "zwilling_meine_ablaeufe", "zwilling_messung_ln_stufen"]);
// Ce que les moteurs écrivent au démarrage : seulement dans les tables du Zwilling. Le magasin, le plan et les documents déjà
// lus restent justes, tout le reste est oublié. Le même banc appelle chacune et relève les tables réellement écrites.
export const START_NUR_ZWILLING = Object.freeze(["zwilling_fakten_melden", "zwilling_vorwarnung_melden", "zwilling_messung_stunden_setzen", "zwilling_prognose_schreiben", "zwilling_mein_zwilling_spiegeln"]);

let schon = false;
/** Une fois par chargement de la page. Rend la fenêtre, ou null si elle a déjà servi. */
export function startFensterAuf(client, { ms = START_FENSTER_MS, uhr = setTimeout } = {}) {
  if (schon || !client) return null; schon = true;
  const f = leseFensterAuf(client, { leser: START_LESER, nurZwilling: START_NUR_ZWILLING }), stumm = aufKanalVerbunden(f.vergessen);
  let auf = true, abo = null, wer;
  const zu = () => { if (!auf) return; auf = false; stumm(); f.zu(); if (abo) try { abo.unsubscribe(); } catch { /* déjà parti */ } };
  // Le jeton n'est PAS dans la clé de la fenêtre (fetchWithAuth l'ajoute après elle, vu par Z4) : une autre personne sur le même
  // appareil aurait reçu les réponses de la première. Déconnexion ou autre compte : tout est oublié et la fenêtre se ferme.
  try { abo = client.auth.onAuthStateChange((e, s) => { const id = (s && s.user && s.user.id) || null;
    if (e === "SIGNED_OUT" || (wer && id !== wer)) { f.vergessen(); setTimeout(zu, 0); } else if (id) wer = id; }).data.subscription; } catch { /* sans auth (banc) */ }
  uhr(zu, ms);
  return { ...f, zu };
}
/** Pour les bancs. */
export function _startFensterVergessen() { schon = false; }
