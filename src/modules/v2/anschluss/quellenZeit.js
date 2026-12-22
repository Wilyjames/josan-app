// ============================================================
//  V2 · ANSCHLUSS · quellenZeit.js (plan 1217, V2-RACCORD R3) — LES SOURCES ET LE TEMPS À L'ÉCRAN.
//  Clé concept:v2_quellen_zeit_1218, livrée AUS (AUS : le bandeau des sources reste « gelesen / nicht gelesen », à l'octet).
//  AN, pour chaque source du registre (quellen.js) :
//   · un des 6 états de zeit/zeitachse.js `quelleBewerten` (ch. 13.3) : gelesen · teilweise · nicht gelesen · veraltet ·
//     widerspruch · nicht erlaubt — avec ce qu'on peut en conclure (« schluss ») ;
//   · l'heure de lecture : le moment où le relais (appStand.js) a reçu CETTE référence ; jamais lue → « nicht gemessen » ;
//   · « veraltet » seulement avec une durée de validité (`maxAlter`) DÉCIDÉE par le propriétaire métier (LISTE-RESTE §H) :
//     aucune n'est décidée → aucune n'est inventée, l'écran dit « Gültigkeitsdauer nicht festgelegt » ;
//   · « teilweise » : le Wochenplan lu sans la semaine d'avant ou d'après (les jours J−1 / J+1 du calcul ne sont pas lus) ;
//   · « nicht erlaubt » : la source d'un domaine que le profil n'a pas le droit de voir (sicht.js, VERLAUF_RECHT) — ni heure,
//     ni détail ;
//   · « widerspruch » : aucun détecteur de contradiction n'existe encore pour ces sources → jamais affirmé ici.
//  Les semaines voisines (S−1 / S+1) : lues ou non, avec leurs dates. L'affichage ne change AUCUN verdict.
//  PUR : aucune horloge (`jetzt` passé), aucun import hors de la V2.
// ============================================================
import { quelleBewerten } from "../zeit/zeitachse.js";
import { berlinTeile, plusTage, istIsoTag } from "../kern/zeit.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { QUELLEN } from "./quellen.js"; import { quelleVerweigert } from "./vertretungErlaubt1221.js";   // fix:v2_vertretung_nicht_erlaubt_1221 (AUS : jamais vrai)

export const V2_QUELLEN_ZEIT = "concept:v2_quellen_zeit_1218";
export const v2QuellenZeitAn = () => { try { return schalterAn(V2_QUELLEN_ZEIT) === true; } catch { return false; } };

/** Le champ du relais (appStand) qui apporte chaque source. Plusieurs champs : la lecture la PLUS ANCIENNE compte. */
export const FELD_JE_QUELLE = Object.freeze({
  Wochenplan: ["weeks"], Stammdaten: ["sd"], Qualifikationen: ["qualis"], "Mitarbeiter-Dokumente": ["maDokumente", "dokumentTypen"],
  Abwesenheiten: ["antraege"], Schulungen: ["schulungen"], "Verfügbarkeit": ["verf"],
  Fahrzeuge: ["fuhrpark"], "Fahrzeug-Zuordnungen": ["fuhrpark"], "Führerscheine": ["fuhrpark"],
  "Unterkünfte": ["unterkuenfte"], Material: ["material"], "Material-Bewegungen": ["material"],
  Vertretungsplan: ["vertretungsplan"], "Zwilling-Katalog": ["katalog"],
});
/** Le droit (sicht.js `L.darf`) qu'il faut pour voir une source ; absent : le droit « plan ». */
export const RECHT_JE_QUELLE = Object.freeze({
  Fahrzeuge: ["fuhrpark"], "Fahrzeug-Zuordnungen": ["fuhrpark"], "Führerscheine": ["fuhrpark"],
  "Unterkünfte": ["unterkunft"], Material: ["material"], "Material-Bewegungen": ["material"],
  Vertretungsplan: ["verwaltung"], "Mitarbeiter-Dokumente": ["verwaltung", "personalakte"], Abwesenheiten: ["antraege"],
});

const zwei = (n) => String(n).padStart(2, "0");
const tagKurz = (iso) => { const [, m, d] = String(iso).split("-"); return `${d}.${m}.`; };
export const uhrText = (minute) => { if (!Number.isInteger(minute)) return "nicht gemessen"; const t = berlinTeile(minute); return `${tagKurz(t.tag)} ${zwei(t.stunde)}:${zwei(t.minute)}`; };

const montage = (weeks) => new Set((Array.isArray(weeks) ? weeks : []).map((w) => {
  const m = w && w.monday ? String(w.monday) : "";
  if (!m) return "";
  const d = new Date(m);
  if (Number.isNaN(d.getTime())) return "";
  return berlinTeile(Math.floor(d.getTime() / 60000)).tag;
}).filter(Boolean));

/** La semaine d'avant et celle d'après la semaine montrée (lundi `von`) : lues ou non. */
export function nachbarWochen(weeks, von) {
  if (!istIsoTag(von)) return null;
  const m = montage(weeks);
  const eine = (montag) => ({ von: montag, bis: plusTage(montag, 6), gelesen: m.has(montag) });
  return { vorwoche: eine(plusTage(von, -7)), folgewoche: eine(plusTage(von, 7)) };
}

/**
 * @param a       la lecture (`anschlussLesen` : a.stand[{ quelle, stand, grund }])
 * @param o       { zeiten: { [feld]: minute }, weeks, von, L (lecteur sicht.js), jetzt: minute, maxAlter?: { [quelle]: minutes } }
 * @returns { zeilen[{ quelle, zustand, schluss, verhalten, um, text }], wochen, gueltigkeit, zaehlung }
 */
export function quellenZeit(a, { zeiten = {}, weeks = null, von = "", L = null, jetzt = null, maxAlter = {} } = {}) {
  const stand = a && Array.isArray(a.stand) ? a.stand : [];
  const wochen = nachbarWochen(weeks, von);
  const darf = (q) => { const r = RECHT_JE_QUELLE[q] || ["plan"]; return !!(L && L.darf && r.some((x) => L.darf[x])) && !quelleVerweigert(q); };   // P3 : le serveur a refusé (42501) → « nicht erlaubt »
  const zeilen = QUELLEN.map(({ name }) => {
    const s = stand.find((x) => x.quelle === name) || { stand: "nicht gelesen" };
    const erlaubt = darf(name);
    const um = (FELD_JE_QUELLE[name] || []).map((f) => zeiten[f]).filter(Number.isInteger);
    const t = um.length ? Math.min(...um) : null;
    const teilweise = name === "Wochenplan" && !!wochen && (!wochen.vorwoche.gelesen || !wochen.folgewoche.gelesen);
    const m = Number.isInteger(maxAlter[name]) ? maxAlter[name] : null;
    const b = quelleBewerten({ name, erlaubt, gelesen: s.stand === "gelesen", vollstaendig: !teilweise, stand: t, maxAlter: m }, Number.isInteger(jetzt) ? jetzt : t);
    const zeit = b.zustand === "nicht erlaubt" ? "" : ` · Stand ${uhrText(t)}`;
    return { quelle: name, zustand: b.zustand, schluss: b.schluss, verhalten: b.verhalten, um: b.zustand === "nicht erlaubt" ? null : t, text: `${name}: ${b.zustand}${zeit}` };
  });
  const zaehlung = {};
  for (const z of zeilen) zaehlung[z.zustand] = (zaehlung[z.zustand] || 0) + 1;
  const wtext = (w, wort) => `${wort} ${tagKurz(w.von)}–${tagKurz(w.bis)}: ${w.gelesen ? "gelesen" : "nicht gelesen"}`;
  return {
    zeilen,
    wochen: wochen ? { ...wochen, text: `${wtext(wochen.vorwoche, "Vorwoche")} · ${wtext(wochen.folgewoche, "Folgewoche")}` } : null,
    gueltigkeit: Object.keys(maxAlter || {}).length ? null : "Gültigkeitsdauer der Quellen nicht festgelegt: „veraltet“ wird nicht beurteilt.",
    zaehlung,
  };
}
