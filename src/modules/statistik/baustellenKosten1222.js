// ============================================================
//  STATISTIK · DIE BETRÄGE JE BAUSTELLE UND JAHR (compte 2, 22.12.2026, M.7) — pour la ville du Planspiel (planspiel:wirtschaft_1222 et
//  planspiel:innen_modell_1222, AUS : jamais chargé). Le Planspiel n'importe aucun module de paie ; la Statistik, qui possède ces sommes, lit et
//  calcule ICI comme ses écrans (statistikDatenLaden, buildGeld, firmenErgebnisse « Jahr ») et ne rend que des lignes SANS travail à part.
//  PAIE : state:lohnsaetze n'est PAS lu ; `lohnZaehlt` rend toujours faux → aucune paie de personne n'est calculée ; seule la somme déjà
//  déposée par Baustelle (state:lohnkosten, celle que la Geschäftsführung lit dans la Statistik) entre dans Kosten.
//  LECTURE SEULE. Une source non lue → null, jamais un total trop bas.
// ============================================================
import { sGet, frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { normSd } from "../../lib/lohn.js";
import { buildGeld, normFin } from "../../lib/geld.js";
import { isoDay } from "../../lib/dates.js";
import { ERLOES_SCHICHT_KEY, schichtRechnungKarte } from "../ln/erloesSchicht.js";
import { statistikDatenLaden } from "./hooks.js";
import { firmenErgebnisse } from "./firmenkosten.js";
import { abwesendBezahltVon, ohneAbwesendBezahlte } from "./abwesendBezahlt1224.js"; import { abwesendSofortPruefer, freigabenJeAntrag } from "../lohn/abwesendSofort1224.js";
import { lohnkostenRepository, lohnkostenLaden, lohnkostenServerAn } from "./lohnkosten.js";

/** Une clé lue pour de vrai : sa valeur, `leer` si elle n'existe pas encore, null si la lecture n'a pas abouti (jamais le repli). */
export async function schluesselLesen(k, leer) { const v = await sGet(k, null); return !frischGelesen(k) || leseFehlerFuer(k) ? null : v ?? leer; }
export const oder = async (f) => { try { return (await f()) ?? null; } catch { return null; } };

/** Les portes de lecture (bancs : des portes témoins, jamais la vraie base). */
export const KOSTEN_TUEREN = Object.freeze({
  kv: schluesselLesen,
  async statistik() { const st = await statistikDatenLaden(); return leseFehlerFuer(["state:fuelreq", "app:stammdaten", "state:unterkunft", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:finanzen"]) ? null : st; },
  arbeit: () => lohnkostenRepository.liste(),
  arbeitMonate: (monate) => (lohnkostenServerAn() ? lohnkostenLaden(monate) : null),
});

/** Les mois (AAAA-MM) où le Wochenplan a une ligne qui compte, par année. */
export function monateJeJahr(einsaetze = []) {
  const J = new Map();
  for (const e of einsaetze) {
    const d = e && e.date ? new Date(e.date) : null;
    if (!d || Number.isNaN(d.getTime()) || !(e.wirk && e.wirk.zaehlt)) continue;
    const m = isoDay(d).slice(0, 7), j = m.slice(0, 4); if (!J.has(j)) J.set(j, new Set()); J.get(j).add(m);
  }
  return new Map([...J].sort(([a], [b]) => (a < b ? -1 : 1)).map(([j, s]) => [j, [...s].sort()]));
}
/** La somme d'une année : celle déposée pour l'année ; sinon celle de ses mois, si CHAQUE mois avec des Schichten est là ; sinon null. */
export function jahresSumme(agregate, jahr, monate = []) {
  const j = agregate && agregate[String(jahr)];
  if (j) return j;
  if (!monate.length || !agregate || !monate.every((m) => agregate[m])) return null;
  const out = {};
  for (const m of monate) for (const [b, c] of Object.entries(agregate[m])) if (Number.isFinite(c)) out[b] = (out[b] || 0) + c;
  return out;
}
/** La ligne sans son poste de travail : seulement les sommes et les autres natures ; `arbeitFehlt` = la somme de travail n'est pas déposée. */
function ohneArbeit(z, summe) {
  const { kosten, erloes, kraftstoff, material, unterkunft, kfz, pauschal, sonstigeRest } = z._ct || {};
  return { baustelle: z.baustelle, anr: z.anr, kunde: z.kunde, anzahl: z.anzahl, kosten: z.kosten, erloes: z.erloes, eingegangen: z.eingegangen, margeBasis: z.margeBasis,
    arbeitFehlt: (+z.anzahl || 0) > 0 && !Number.isFinite(summe && summe[String(z.baustelle).trim()]), _ct: { kosten, erloes, kraftstoff, material, unterkunft, kfz, pauschal, sonstigeRest } };
}

/** Ce que l'entreprise paie sans chantier (Büro, absences, Gemeinkosten, non attribué) : le total de la Statistik moins ses lignes. 25.12.2026 : la ville l'oubliait dans « Kosten ». */
const ohneBaustelleCt = (res) => Math.round((+((res && res.summe) || {}).kosten || 0) * 100) - ((res && res.zeilen) || []).reduce((a, z) => a + Math.round((+z.kosten || 0) * 100), 0);

/** Keine Schicht wird hier bezahlt gerechnet ; wer krank oder im Urlaub ist, zählt aber wie in der Statistik nicht als Einsatz (sonst bekam seine Baustelle einen Kopf-Tag zu viel Umlage).
 *  25.12.2026 (Z2). Anträge nicht gelesen : das Bild wie ohne die Regel, wie in der Statistik. Kein Betrag einer Person wird gelesen. */
export async function keineArbeit(T = KOSTEN_TUEREN, { weeks, ist, heute }) {
  const [antraege, verwaltung, abschluesse, durchfuehrung] = await Promise.all([oder(() => T.kv("state:antraege", [])), oder(() => T.kv("state:verwaltung", {})), oder(() => T.kv("state:monatsabschluss", {})), oder(() => T.kv("state:durchfuehrung", {}))]);
  const tor = () => false, freigaben = freigabenJeAntrag(verwaltung && verwaltung.urlaubFreigaben), weg = Array.isArray(antraege) ? abwesendBezahltVon({ antraege, freigaben, ...(heute ? { heute } : {}) }) : null; if (!weg) return tor;
  const sofort = abwesendSofortPruefer({ antraege, freigaben, abschluesse, durchfuehrung, ist }), woche = new Map(weeks.filter(Boolean).map((w) => [w.tag, w]));
  tor.ohneAbwesende = (G) => ohneAbwesendBezahlte({ ...G, weg: weg({ einsaetze: G.all, sd: G.sd, ist: G.ist, befund: G.befund, lohnZaehlt: (e) => !sofort(e, woche.get(e.weekTag) || null) }) });
  return tor;
}

/** → { jahre: [{ jahr, zeilen, ohneBaustelle }], forderungen } ; null = une source des coûts n'est pas lue. Aucune année à venir. */
export async function baustellenKostenLesen({ weeks, rechnreg = null, heute = null, tueren = KOSTEN_TUEREN } = {}) {
  const T = tueren;
  const [sd, fin, ist, fuelwk, erloesSchicht, st, arbeit] = await Promise.all([oder(() => T.kv("app:stammdaten", null)), oder(() => T.kv("state:finanzen", {})), oder(() => T.kv("state:ist", {})),
    oder(() => T.kv("state:fuelwk", {})), oder(() => T.kv(ERLOES_SCHICHT_KEY, {})), oder(T.statistik), oder(T.arbeit)]);
  if (!weeks || !sd || !fin || !ist || !fuelwk || !erloesSchicht || !st) return null;
  const data = { weeks, stammdaten: normSd(sd) };
  const geld = buildGeld(data, normFin(fin), { fuelwk, rechnreg: rechnreg || { rows: [] }, ist, befund: null, lohnZaehlt: await keineArbeit(T, { weeks, ist, heute }), schichtRechnung: schichtRechnungKarte(erloesSchicht) });   // befund: null : les heures confirmées ne servent qu’à la paie, et ici aucune n’est calculée (lohnZaehlt toujours faux)
  const M = monateJeJahr(geld.all), J = [...M.keys()].filter((j) => !heute || j <= String(heute).slice(0, 4));
  let agregate = arbeit || {};
  const fehlend = J.filter((j) => !agregate[j]).flatMap((j) => M.get(j));   // l'année n'est pas déposée : ses mois, par la fonction serveur (sommes par Baustelle)
  if (fehlend.length) agregate = (await oder(() => T.arbeitMonate(fehlend))) || agregate;
  const jeJahr = {}; for (const j of J) { const s = jahresSumme(agregate, j, M.get(j)); if (s) jeJahr[j] = s; }
  const R = firmenErgebnisse({ data, ist, st, quellen: null, lohnAgregate: jeJahr, geld, perioden: J.map((j) => ({ periode: "jahr", anker: new Date(+j, 6, 1, 12) })) });
  return { jahre: R.map((r, i) => ({ jahr: J[i], ohneBaustelle: ohneBaustelleCt(r.res) / 100, zeilen: r.res.zeilen.map((z) => ohneArbeit(z, jeJahr[J[i]])) })), forderungen: geld.forderungen };
}
