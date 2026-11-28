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
//  Le registre se remplit à chaque `abschlussRepository.list()` (crochet en fin
//  de abschluss/repository.js) et, sous AN, par UNE lecture de fond la première
//  fois qu'on le consulte vide. Verrou pas (encore) lu : le mois est traité
//  comme aujourd'hui (non figé) — l'affichage d'hier, jamais un gel deviné.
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

let ZU = null;   // Set des mois « AAAA-MM » clos, lu ; null = pas lu
/** Pose le registre depuis la carte entière du verrou (mois → enregistrement). Sous AUS : rien. */
export function urlaubMonateZuMerken(alle) {
  if (!urlaubMonatZuFestAn()) return;
  if (!alle || typeof alle !== "object") return;
  ZU = new Set(Object.keys(alle).filter((m) => alle[m] && alle[m].status === "geschlossen"));   // = abschluss/logic.js#geschlosseneMonate
}
/** Bancs : oublier le registre. */
export function _urlaubMonateZuVergessen() { ZU = null; LAEDT = false; }

let LADER = null, LAEDT = false;
/** Bancs : la lecture du verrou (sinon abschlussRepository.list, chargé à la demande). */
export function _urlaubMonateZuLaderSetzen(fn) { LADER = typeof fn === "function" ? fn : null; }
function nachladen() {
  if (LAEDT) return;
  LAEDT = true;
  Promise.resolve()
    .then(async () => (LADER ? LADER() : (await import("../abschluss/repository.js")).abschlussRepository.list()))
    .then(async (alle) => {
      urlaubMonateZuMerken(alle);
      try { (await import("../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    })
    .catch(() => { LAEDT = false; });
}

/** true = clos (lu) ; false = ouvert ou pas encore lu. Sous AN, un registre vide déclenche une lecture de fond. */
export function urlaubMonatZu(monat) {
  if (!urlaubMonatZuFestAn()) return false;
  if (!ZU) { nachladen(); return false; }
  return ZU.has(String(monat || "").slice(0, 7));
}

/** Les jours réservés d'un mois CLOS qu'un férié ajouté APRÈS la réservation ne reprend plus : ceux des réservations
 *  qui excluaient déjà les fériés (R3.2, à partir du 27.10.2026). AUS : null (verdraengteUrlaubstage d'hier).
 *  `wirksame` = verwaltung/logic.js#wirksameUrlaubstage (passée par l'appelant : pas de cycle). */
export function urlaubFeiertagFesteTage(konto, wirksame) {
  if (!urlaubMonatZuFestAn()) return null;
  const out = new Set();
  for (const e of Object.values((konto && konto.gebuchteAntraege) || {})) {
    if (!e || String(e.am || "").slice(0, 10) < URLAUB_FEIERTAG_AUSGESCHLOSSEN_AB) continue;
    for (const t of wirksame(e)) if (urlaubMonatZu(String(t).slice(0, 7))) out.add(t);
  }
  return out;
}
