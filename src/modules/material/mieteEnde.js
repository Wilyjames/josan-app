// ============================================================
//  11.11.2026 · MIETMATERIAL — LA FIN DE BAUSTELLE, selon la DÉCISION
//  adoptée (bus 20261111T034038Z-M1-A-sisj, complément …035316Z-M1-A-qs4m).
//
//  (ii) LE PLAN L'EMPORTE tant qu'il porte un jour ≥ aujourd'hui. L'archive
//       de la Baustelle (Stammdaten `baustellenArchiv`, réversible) ne vaut
//       fin QUE sans jour planifié à venir ; alors la fin est la plus ancienne
//       des deux dates connues (dernier jour planifié, jour de l'archive).
//  (iii) « Baustelle nicht (mehr) im Plan » : une location ouverte dont le
//       Beginn est passé, sur une Baustelle qui n'a AUCUN jour planifié et
//       n'est pas archivée, ne recevait jamais « Baustelle beendet ». Signal
//       en LECTURE SEULE (analogie S77) : aucun statut stocké ne change.
//
//  `miete.js` est gelé (lots J et C) : ce fichier ENVELOPPE ses juges sans les
//  réécrire. L'écran, l'en-tête du module et le CSV lisent CE leser — un seul
//  juge (relecture C7).
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { mieteEndeVon, mieteHinweise, mieteKennzahlen, mieteTag, tageZwischen, istArchiviert } from "./miete.js";
import { projektEndeLeser } from "./mieteEndeProjekt.js";   // 14.11 · train 42 : la clôture du projet, 3e date (interrupteur AUS)

export const MIETE_NICHT_IM_PLAN_TEXT = "Baustelle nicht (mehr) im Plan — Rückgabe an den Vermieter klären";

const sauber = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const normName = (s) => sauber(s).toLowerCase();

/** Le jour de Berlin où la Baustelle a été archivée, ou "" (même norme de
 *  nom que lib/baustellenArchiv.js : espaces resserrées, casse ignorée). */
export function baustelleArchivTag(stammdaten, name) {
  const a = (stammdaten && stammdaten.baustellenArchiv) || {};
  const n = normName(name);
  if (!n) return "";
  const k = Object.keys(a).find((x) => normName(x) === n);
  const e = k ? a[k] : null;
  if (!e) return "";
  const d = e.am ? new Date(e.am) : null;
  return d && !isNaN(d) ? berlinTag(d) : "";
}

/** Le leser de fin : `ende(b)` (« JJJJ-MM-TT » ou "") et `imPlan(b)`
 *  (au moins un jour planifié), pour un jour `heute` donné.
 *  14.11 · train 42 : `projekte` est OPTIONNEL. Sans lui — ou l'interrupteur
 *  de `mieteEndeProjekt.js` AUS — la réponse est celle du 11.11, au jour près. */
export function mieteEndeLeser(weeks, stammdaten, heute, projekte = null) {
  const plan = mieteEndeVon(weeks);
  const tag = mieteTag(heute);
  const projektTag = projektEndeLeser(projekte);   // 14.11 · train 42 : la clôture du projet, ou () => ""
  const memo = new Map();
  const ende = (b) => {
    const k = normName(b);
    if (memo.has(k)) return memo.get(k);
    const p = plan(b);
    let e = p;
    if (!(p && tag && p >= tag)) {           // le plan porte un jour ≥ aujourd'hui : il l'emporte
      // la plus ancienne des dates connues : dernier jour planifié, archive de
      // la Baustelle, clôture du projet (14.11 · train 42, interrupteur AUS).
      const bekannt = [p, baustelleArchivTag(stammdaten, b), projektTag(b)].filter(Boolean).sort();
      e = bekannt.length ? bekannt[0] : "";
    }
    memo.set(k, e);
    return e;
  };
  const imPlan = (b) => !!plan(b);
  return { ende, imPlan, archiviert: (b) => !!baustelleArchivTag(stammdaten, b) };
}

const istZurueck = (m) => !!(m && (mieteTag(m.rueckgabeIst) || m.status === "zurueckgegeben"));

/** Les signaux d'une location : ceux de `mieteHinweise` (fin selon (ii)) et,
 *  après « Baustelle beendet », le signal (iii). */
export function mieteHinweiseVoll(m, heute, leser) {
  const L = leser || { ende: () => "", imPlan: () => true };
  const h = mieteHinweise(m, heute, L.ende(m && m.baustelle));
  if (!m || istZurueck(m) || istArchiviert(m) || !sauber(m.baustelle)) return h;
  const beginnVorbei = tageZwischen(m.beginn, heute) > 0;
  if (!beginnVorbei || L.imPlan(m.baustelle) || L.ende(m.baustelle)) return h;
  const neu = { art: "nicht_im_plan", text: MIETE_NICHT_IM_PLAN_TEXT };
  const i = h.findIndex((x) => x.art === "bald");
  return i < 0 ? [...h, neu] : [...h.slice(0, i), neu, ...h.slice(i)];
}

/** Les chiffres du suivi : ceux de `mieteKennzahlen` + `nichtImPlan`, et
 *  `faellig` = toute location qui porte au moins un signal (en-tête = liste). */
export function mieteKennzahlenVoll(liste, heute, leser) {
  const L = leser || { ende: () => "", imPlan: () => true };
  const k = { ...mieteKennzahlen(liste, heute, L.ende), nichtImPlan: 0 };
  for (const m of liste || []) {
    if (!m || istArchiviert(m) || istZurueck(m)) continue;
    const h = mieteHinweiseVoll(m, heute, L);
    if (!h.some((x) => x.art === "nicht_im_plan")) continue;
    k.nichtImPlan += 1;
    if (h.length === 1) k.faellig += 1;
  }
  return k;
}
