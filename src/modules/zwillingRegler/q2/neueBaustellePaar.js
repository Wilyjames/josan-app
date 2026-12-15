// ============================================================
//  AUTO-LN · 15.12.2026 — « NEUE BAUSTELLE » : UNE ÉQUIPE INDIVISIBLE (clé hotfix:neue_baustelle_paar_1215).
//  Revue externe du 15.12 (travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md, point 2) : neueBaustelle.js additionnait les
//  jours libres de chaque personne (« Aus freien Tagen deckbar = min(Schichten, Summe) »). Deux SI demandés le même jour,
//  A libre seulement lundi, B seulement mardi : « 2 deckbar, Rest 0 » — faux, ils ne sont jamais libres ensemble.
//  AN : on distingue les JOURS-PERSONNES libres (la somme d'hier, montrée seule) du CRÉNEAU COMMUN — les jours ouvrés où
//  au moins `personen` personnes de la fonction demandée sont libres ensemble. Seuls ces jours couvrent la Baustelle :
//  deckbar = min(tage, jours communs) × personen. Les dates possibles et ce qui serait engagé (personnes × jours) sont
//  rendus ; aucune date quand aucun jour n'est commun. Une estimation, jamais une affectation ; aucun nom ; aucune paie.
//  AUS (absente, ≠ « an », carte illisible) : neueBaustelle.js d'hier, à l'octet. Fiche : docs/schalter/hotfix-neue-baustelle-paar-1215.md
// ============================================================
import { schalterAn as flagAn } from "../../../data/backendFlag.js";
import { dayDate, isoDay } from "../../../lib/dates.js";

export const NEUE_BAUSTELLE_PAAR_SCHALTER = "hotfix:neue_baustelle_paar_1215";
export function paarAn() {
  try { return flagAn(NEUE_BAUSTELLE_PAAR_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const WOCHENTAG = ["Mo", "Di", "Mi", "Do", "Fr"];

/**
 * Le créneau commun d'une équipe indivisible sur la semaine du plan.
 * @param einsaetze ketteVoll(...).einsaetze (seuls les `geplant` comptent, comme freieTage)
 * @param o { funktion, personen, tage, monday }
 * @returns { personen, tage, personentage, jeTag:[{tag, iso, frei}], gemeinsam:[{tag, iso, frei}], gebunden:{personen, tage}, deckbar, machbar }
 */
export function teamFenster(einsaetze = [], { funktion = "", personen = 1, tage = 1, monday = null } = {}) {
  const belegt = new Map();
  const fn = new Map();
  for (const x of einsaetze) {
    if (!x || !x.geplant || !x.e) continue;
    const name = txt(x.e.name);
    if (!name) continue;
    if (!belegt.has(name)) belegt.set(name, new Set());
    const t = Number(x.e.tag);
    if (Number.isInteger(t)) belegt.get(name).add(t);
    const f = txt(x.e.funktion);
    if (f) { const m = fn.get(name) || new Map(); m.set(f, (m.get(f) || 0) + 1); fn.set(name, m); }
  }
  const haupt = (name) => { const m = fn.get(name); return m ? [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0] : ""; };
  const passend = [...belegt].filter(([name]) => !funktion || haupt(name) === funktion);
  const jeTag = [0, 1, 2, 3, 4].map((tag) => {
    const d = monday ? dayDate(monday, tag) : null;
    return { tag, iso: d ? isoDay(d) : null, frei: passend.filter(([, b]) => !b.has(tag)).length };
  });
  const personentage = jeTag.reduce((s, x) => s + x.frei, 0);
  const gemeinsam = jeTag.filter((x) => x.frei >= personen);
  const nTage = Math.min(tage, gemeinsam.length);
  return { personen, tage, personentage, jeTag, gemeinsam, gebunden: { personen: nTage ? personen : 0, tage: nTage }, deckbar: nTage * personen, machbar: gemeinsam.length >= tage };
}

const datum = (x) => `${WOCHENTAG[x.tag]} ${x.iso ? `${x.iso.slice(8, 10)}.${x.iso.slice(5, 7)}.` : ""}`.trim();
const tageWort = (n) => (n === 1 ? "Tag" : "Tage");
const personWort = (n) => (n === 1 ? "Person" : "Personen");

/** La phrase de la comparaison A/B : le créneau commun, les dates possibles, ce qui est engagé. */
export function paarText(p) {
  if (!p) return "";
  const einzeln = `${p.personentage} freie ${p.personentage === 1 ? "Personentag" : "Personentage"} einzeln`;
  if (!p.gemeinsam.length) return `Neue Baustelle: an keinem Tag sind ${p.personen} ${personWort(p.personen)} gemeinsam frei — kein möglicher Tag in dieser Woche (${einzeln} reichen dafür nicht).`;
  const daten = p.gemeinsam.map((x) => `${datum(x)} (${x.frei} frei)`).join(", ");
  const gebunden = `gebunden: ${p.gebunden.personen} ${personWort(p.gebunden.personen)} × ${p.gebunden.tage} ${tageWort(p.gebunden.tage)}`;
  if (!p.machbar) return `Neue Baustelle: nur ${p.gemeinsam.length} gemeinsamer ${tageWort(p.gemeinsam.length)} für ${p.tage} nötige — ${daten}; ${gebunden}; der Rest ist nicht gedeckt.`;
  return `Neue Baustelle: ${p.gemeinsam.length === 1 ? "möglicher Tag" : "mögliche Tage"} für das ganze Team — ${daten}; ${gebunden}.`;
}
