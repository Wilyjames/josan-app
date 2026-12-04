// ============================================================
//  28.11.2026 · URLAUB-MOIS-CLOS — interrupteur `lohn:urlaub_mois_clos_fige_1128`
//  (AUS par défaut ; seule la valeur « an » allume).
//
//  Décision (M3 sur délégation de la propriétaire, 28.11) : pour un mois CLOS,
//  le « pris effectif » affiché (`urlaubGenommenEffektiv`, verwaltung/logic.js)
//  ne bouge plus quand un férié est ajouté ou retiré APRÈS COUP : il garde les
//  jours figés à la réservation (`genommen`, `tageListe`). Mois ouvert : rien
//  ne change.
//
//  « Mois clos » = le verrou de mois du Lohn, `state:monatsabschluss`,
//  `status === "geschlossen"` — la règle de `abschluss/logic.js#geschlosseneMonate`
//  (recopiée en une ligne : ce module est une FEUILLE, sans import du Lohn).
//  Le registre se remplit à chaque `abschlussRepository.list()` SÛRE (crochet en
//  fin de abschluss/repository.js) et, sous AN, par une lecture de fond quand il
//  est inconnu — au plus une par minute. Trois états : clos, ouvert, inconnu ;
//  inconnu = l'affichage d'aujourd'hui (jamais un gel deviné, jamais « tout
//  ouvert » figé pour la session sur un repli {}).
//  AFFICHAGE SEULEMENT : le passage d'année (report écrit) passe par
//  `ohneMonatZuFest` et se calcule comme aujourd'hui.
//
//  Retirer un férié après coup ne bougeait déjà rien (le jour n'est pas dans
//  `tageListe`) ; seul l'AJOUT faisait baisser l'affichage — c'est lui qui se fige.
//  Réservations d'avant le 27.10.2026 (R3.2) : elles portaient encore leurs
//  fériés, et c'est l'affichage qui les en corrige (`feiertageFuerKonto`) —
//  elles gardent la correction d'aujourd'hui.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const URLAUB_MONAT_ZU_FEST_SCHALTER = "lohn:urlaub_mois_clos_fige_1128";
/** Les réservations à partir de ce jour excluent les fériés (R3.2, 27.10.2026). */
export const URLAUB_FEIERTAG_AUSGESCHLOSSEN_AB = "2026-10-27";

let ZWANG;   // undefined = la carte app_config ; true/false = forcé par un banc
export function urlaubMonatZuFestAn() {
  if (ZWANG !== undefined) return ZWANG;
  try { return schalterAn(URLAUB_MONAT_ZU_FEST_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true/false force, null rend la main à la carte. */
export function urlaubMonatZuFestSetzen(an) { ZWANG = an == null ? undefined : !!an; }

let ZU = null;   // Set des mois « AAAA-MM » clos, lu SÛREMENT ; null = inconnu (jamais lu, ou lecture pas sûre)
/** Pose le registre depuis la carte entière du verrou (mois → enregistrement). Sous AUS : rien.
 *  `sicher === false` (lecture tombée : `sGet` a rendu le repli `{}`) : rien n'est posé — le doute n'ouvre pas tout. */
export function urlaubMonateZuMerken(alle, sicher = true) {
  if (!urlaubMonatZuFestAn()) return;
  if (!sicher || !alle || typeof alle !== "object") return;
  ZU = new Set(Object.keys(alle).filter((m) => alle[m] && alle[m].status === "geschlossen"));   // = abschluss/logic.js#geschlosseneMonate
}
/** Bancs : oublier le registre. */
export function _urlaubMonateZuVergessen() { ZU = null; LAEDT = false; LETZTER = -Infinity; }

/** Une nouvelle lecture d'un verrou inconnu : au plus une par minute. */
export const URLAUB_MONAT_ZU_NEUVERSUCH_MS = 60000;
let LADER = null, NACH_MERKEN = null, LAEDT = false, LETZTER = -Infinity;
/** Bancs : la lecture du verrou — rend la carte, ou null quand elle n'est pas sûre. */
export function _urlaubMonateZuLaderSetzen(fn) { LADER = typeof fn === "function" ? fn : null; }
/** 04.12 (M9, t40) : INJECTION. Ce module est une FEUILLE : il n'importe RIEN de l'app (ni storage, ni supabase,
 *  ni queryClient) — la règle pure (lib/lohn.js, lib/woche.js, kraftstoff, l'edge ks-schaetz-waechter) le traverse
 *  sans tirer le graphe de l'app. L'APP pose au démarrage (main.jsx → urlaubMonatZuApp.js) la lecture du verrou
 *  (`lesen`, comme `_urlaubMonateZuLaderSetzen`) et ce qui suit un registre posé (`nachMerken` : l'invalidation
 *  du cache « verwaltung »). Sans rien de posé (edge, bancs purs) : le registre reste inconnu → false, l'affichage
 *  d'aujourd'hui — jamais une exception. */
export function urlaubMonatZuAnbinden({ lesen = null, nachMerken = null } = {}) {
  LADER = typeof lesen === "function" ? lesen : null;
  NACH_MERKEN = typeof nachMerken === "function" ? nachMerken : null;
}
async function verrouLesen() {
  if (LADER) return LADER();
  return null;   // rien de posé : inconnu (hier : import() littéral de lib/sperrLesung.js et abschluss/repository.js)
}
function nachladen() {
  const jetzt = Date.now();
  if (LAEDT || jetzt - LETZTER < URLAUB_MONAT_ZU_NEUVERSUCH_MS) return;
  LAEDT = true; LETZTER = jetzt;
  Promise.resolve()
    .then(verrouLesen)
    .then(async (alle) => {
      if (alle == null) return;   // pas sûr : reste inconnu, nouvel essai dans une minute
      urlaubMonateZuMerken(alle);
      try { if (NACH_MERKEN) await NACH_MERKEN(); } catch { /* hors React */ }   // 04.12 : posé par l'app (hier : import() littéral de data/queryClient.js)
    })
    .catch(() => { /* inconnu : nouvel essai dans une minute */ })
    .finally(() => { LAEDT = false; });
}

/** true = clos (lu sûrement) ; false = ouvert, ou inconnu (l'affichage d'aujourd'hui). Sous AN, un registre
 *  inconnu déclenche une lecture de fond, au plus une fois par minute. */
export function urlaubMonatZu(monat) {
  if (!urlaubMonatZuFestAn()) return false;
  if (!ZU) { nachladen(); return false; }
  return ZU.has(String(monat || "").slice(0, 7));
}

let SCHREIBEN = 0;
/** Le chemin d'ÉCRITURE (passage d'année : le report STOCKÉ) se calcule comme aujourd'hui, clé AN comme AUS :
 *  pendant `fn` (synchrone), aucun jour n'est figé. La clé ne touche que l'AFFICHAGE. */
export function ohneMonatZuFest(fn) { SCHREIBEN++; try { return fn(); } finally { SCHREIBEN--; } }

/** Les jours réservés d'un mois CLOS qu'un férié ajouté APRÈS la réservation ne reprend plus : ceux des réservations
 *  qui excluaient déjà les fériés (R3.2, à partir du 27.10.2026). AUS : null (verdraengteUrlaubstage d'hier).
 *  `wirksame` = verwaltung/logic.js#wirksameUrlaubstage (passée par l'appelant : pas de cycle). */
export function urlaubFeiertagFesteTage(konto, wirksame) {
  if (!urlaubMonatZuFestAn() || SCHREIBEN > 0) return null;
  const out = new Set();
  for (const e of Object.values((konto && konto.gebuchteAntraege) || {})) {
    if (!e || String(e.am || "").slice(0, 10) < URLAUB_FEIERTAG_AUSGESCHLOSSEN_AB) continue;
    for (const t of wirksame(e)) if (urlaubMonatZu(String(t).slice(0, 7))) out.add(t);
  }
  return out;
}
