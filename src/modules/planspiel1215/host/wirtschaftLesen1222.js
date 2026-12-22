// ============================================================
//  PLANSPIEL · WIRTSCHAFT JE PROJEKT — LA LECTURE (compte 2, 22.12.2026, M.7). Chargée à la première ouverture, clé AN et droit aux
//  montants seulement (Wirtschaft1222.jsx). LECTURE SEULE : aucun sSet, aucun dépôt.
//  Le chemin est celui des écrans : statistikDatenLaden (la lecture de la Statistik), buildGeld, firmenErgebnisse (« Jahr »), une
//  fois par année du Wochenplan ; projets, Nachträge, Rechnungsausgang, Entscheidungen : leurs clés, telles que les écrans les lisent.
//  PAIE : state:lohnsaetze n'est PAS lu ; la porte `lohnZaehlt` rend toujours faux → buildGeld ne calcule la paie d'aucune personne ;
//  firmenErgebnisse reçoit alors la somme déposée par Baustelle (lohnkostenRepository.liste / lohnkostenLaden), comme pour la
//  Geschäftsführung dans la Statistik. Les conditions du bureau et l'AZK (firmenQuellen) ne sont pas lues.
//  Une lecture tombée → null (« nicht gelesen »). Le résultat est gardé pour la session (« Neu lesen » le refait).
// ============================================================
import { sGet } from "../../../lib/storage.js";
import { normSd } from "../../../lib/lohn.js";
import { buildGeld, normFin } from "../../../lib/geld.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { planungRepository, wochenLesen } from "../../../data/repositories/planung.js";
import { statistikDatenLaden } from "../../statistik/hooks.js";
import { firmenErgebnisse } from "../../statistik/firmenkosten.js";
import { lohnkostenRepository, lohnkostenLaden, lohnkostenServerAn } from "../../statistik/lohnkosten.js";
import { entscheidungRepository, wirtschaftRegelnRepository } from "../../statistik/entscheidungen.js";
import { ERLOES_SCHICHT_KEY, schichtRechnungKarte } from "../../ln/erloesSchicht.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../../projekte/logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { jahresSumme, wirtschaftBild } from "./wirtschaftModell1222.js";

/** Les portes de lecture (bancs : des portes témoins, jamais la vraie base). */
export const TUEREN = Object.freeze({
  kv: (k, def) => sGet(k, def),
  wochenListe: () => planungRepository.listWeeks(),
  wochen: (tags) => wochenLesen(tags, { basis: false }),
  statistik: () => statistikDatenLaden(),
  arbeit: () => lohnkostenRepository.liste(),
  arbeitMonate: (monate) => (lohnkostenServerAn() ? lohnkostenLaden(monate) : null),
  entscheidungen: () => entscheidungRepository.liste(),
  regeln: () => wirtschaftRegelnRepository.lesen(),
});
const oder = async (f, def = null) => { try { const v = await f(); return v == null ? def : v; } catch { return def; } };

/** Les mois (AAAA-MM) où le Wochenplan a une ligne, par année. */
export function monateJeJahr(einsaetze = []) {
  const J = new Map();
  for (const e of einsaetze) { const d = e && e.date ? new Date(e.date) : null; if (!d || Number.isNaN(d.getTime())) continue;
    if (!(e.wirk && e.wirk.zaehlt)) continue;
    const m = isoDay(d).slice(0, 7), j = m.slice(0, 4); if (!J.has(j)) J.set(j, new Set()); J.get(j).add(m); }
  return new Map([...J].sort(([a], [b]) => (a < b ? -1 : 1)).map(([j, s]) => [j, [...s].sort()]));
}

export async function wirtschaftLesen({ heute, tueren = TUEREN } = {}) {
  const T = tueren;
  const [tags, sdRoh, fin, ist, fuelwk, rechnreg, projekte, nachtraege, zuordnung, erloesSchicht, st, arbeit, entscheidungen, regeln] = await Promise.all([
    oder(T.wochenListe), oder(() => T.kv("app:stammdaten", null)), oder(() => T.kv("state:finanzen", null)), oder(() => T.kv("state:ist", {}), {}), oder(() => T.kv("state:fuelwk", {}), {}),
    oder(() => T.kv("state:rechnreg", null)), oder(() => T.kv(PROJEKTE_KEY, null)), oder(() => T.kv(NACHTRAG_KEY, null)), oder(() => T.kv(RECHNUNG_ZUORDNUNG_KEY, null)),
    oder(() => T.kv(ERLOES_SCHICHT_KEY, {}), {}), oder(T.statistik), oder(T.arbeit), oder(T.entscheidungen), oder(T.regeln)]);
  let weeks = null, wochenFehlen = 0;
  if (Array.isArray(tags)) {
    weeks = [];
    for (let i = 0; i < tags.length; i += 60) { const teil = tags.slice(i, i + 60), r = await oder(() => T.wochen(teil), []); for (let j = 0; j < teil.length; j++) if (r[j]) weeks.push(r[j]); else wochenFehlen += 1; }
    if (tags.length && !weeks.length) { weeks = null; }
  }
  const registerGelesen = !!rechnreg && Array.isArray(rechnreg.rows);
  let jahre = null, forderungen = [];
  if (weeks && sdRoh && st) {
    try {
      const data = { weeks, stammdaten: normSd(sdRoh) };
      const geld = buildGeld(data, normFin(fin), { fuelwk, rechnreg: registerGelesen ? rechnreg : { rows: [] }, ist, lohnZaehlt: () => false, schichtRechnung: schichtRechnungKarte(erloesSchicht) });
      forderungen = geld.forderungen;
      const M = monateJeJahr(geld.all), J = [...M.keys()];
      let agregate = arbeit || {};
      const fehlend = J.filter((j) => !agregate[j]).flatMap((j) => M.get(j));   // l'année n'est pas déposée : ses mois, par la fonction serveur (sommes par Baustelle)
      if (fehlend.length) agregate = (await oder(() => T.arbeitMonate(fehlend))) || agregate;
      const jeJahr = {}; for (const j of J) { const s = jahresSumme(agregate, j, M.get(j)); if (s) jeJahr[j] = s; }
      const R = firmenErgebnisse({ data, ist, st, quellen: null, lohnAgregate: jeJahr, geld, perioden: J.map((j) => ({ periode: "jahr", anker: dayDate(`${j}-07-01`, 0) || new Date(`${j}-07-01T12:00:00`) })) });
      jahre = R.map((r, i) => ({ jahr: J[i], zeilen: r.res.zeilen, arbeit: jeJahr[J[i]] || null }));
    } catch (e) { console.warn("[planspiel] wirtschaft: Kosten nicht gerechnet", e); jahre = null; }
  }
  const N = Array.isArray(nachtraege) ? nachtraege : null;
  return { gelesenAm: new Date().toISOString(), regeln, bild: wirtschaftBild({ projekte, nachtraege: N, jahre, forderungen, registerGelesen, wochenFehlen, weeks, heute, regeln, entscheidungen,
    lvDaten: registerGelesen ? { reg: rechnreg.rows, zuordnung: zuordnung || {}, nachtraege: N || [] } : null }) };
}

let MERK = null;   // { heute, p } — une lecture par session et par jour ; un échec ne se garde pas
export function wirtschaftGemerkt({ heute, neu = false, lesen = wirtschaftLesen } = {}) {
  if (!neu && MERK && MERK.heute === heute) return MERK.p;
  const p = lesen({ heute }); MERK = { heute, p };
  p.catch(() => { if (MERK && MERK.p === p) MERK = null; });
  return p;
}
export function _wirtschaftVergessen() { MERK = null; }
