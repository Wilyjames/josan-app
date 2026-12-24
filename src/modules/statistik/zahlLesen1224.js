// ============================================================
//  FONCTIONS-1, 24.12.2026 (COORD) — dieselbe Zahl wie die Rentabilität, ohne ihren Schirm : für Wilys Antworten « Woraus besteht die Zahl? ».
//  Gelesen wird wie dort (statistikDatenLaden, lohnQuellenLesen, firmenQuellenLesen), gerechnet mit ihrer Funktion (firmenkosten.js#firmenErgebnisse). Nur lesen.
//  Eine Quelle, die nicht kommt : null, « nicht gelesen », nie eine zu kleine Zahl.
// ============================================================
import { planungRepository, wochenLesen } from "../../data/repositories/planung.js"; import { verschmelzen } from "../../lib/lohnsaetze.js";
import { sGet } from "../../lib/storage.js"; import { normSd } from "../../lib/lohn.js"; import { buildGeld, normFin } from "../../lib/geld.js"; import { isoDay } from "../../lib/dates.js";
import { siehtLohnJePerson } from "../../lib/roles.js"; import { letzteZahl } from "../../lib/navigation/zielImFeld1224.js";
import { ERLOES_SCHICHT_KEY, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { rechnregMitZahlungLesen } from "../ln/useRechnregEineQuelle1213.js";
import { KOSTEN_TUEREN, oder } from "./baustellenKosten1222.js"; import { lohnQuellenLesen } from "./lohnPforte.js"; import { firmenQuellenLesen } from "./firmenQuellen.js"; import { firmenErgebnisse } from "./firmenkosten.js"; import { periodeLesen } from "./logic.js";

/** Die Türen (Bänke : eigene, nie die echte Datenbank). */
export const ZAHL_TUEREN = Object.freeze({ ...KOSTEN_TUEREN, lesen: sGet, wochenListe: () => planungRepository.listWeeks(), wochen: (tags) => wochenLesen(tags, { basis: false }), stamm: async () => { const [sd, saetze] = await Promise.all([KOSTEN_TUEREN.kv("app:stammdaten", null), sGet("state:lohnsaetze", null).catch(() => null)]); return sd && verschmelzen(sd, saetze); }, quellen: firmenQuellenLesen });

async function alleWochen(T) {
  const tags = await oder(T.wochenListe); if (!Array.isArray(tags)) return null;
  const aus = []; for (let i = 0; i < tags.length; i += 60) { const r = await oder(() => T.wochen(tags.slice(i, i + 60))); if (!r) return null; for (const w of r) { if (!w) return null; aus.push(w); } }
  return aus;
}
export const tabPeriode = () => { try { return periodeLesen(typeof sessionStorage !== "undefined" ? sessionStorage : null); } catch { return "jahr"; } };

/** → { periode, fuer(periode, anker) → was zahlTeile braucht } oder null. */
export async function zahlLesen({ drole, tueren = ZAHL_TUEREN } = {}) {
  const T = tueren, kv = (k, leer) => oder(() => T.kv(k, leer));
  const [weeks, stamm, fin, ist, fuelwk, rechnreg, erloesSchicht, st, agregate, quellen] = await Promise.all([alleWochen(T), oder(T.stamm), kv("state:finanzen", {}), kv("state:ist", {}), kv("state:fuelwk", {}), kv("state:rechnreg", { rows: [] }), kv(ERLOES_SCHICHT_KEY, {}), oder(T.statistik), oder(T.arbeit), oder(T.quellen)]);
  if (!weeks || !stamm || !fin || !ist || !fuelwk || !rechnreg || !erloesSchicht || !st || !quellen) return null;
  const data = { weeks, stammdaten: normSd(stamm) }, { befund, lohnZaehlt } = await lohnQuellenLesen(T.lesen, data);
  const geld = buildGeld(data, normFin(fin), { fuelwk, rechnreg: await rechnregMitZahlungLesen(rechnreg), ist, befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(erloesSchicht) }), merk = new Map();
  const fuer = (periode, anker) => {
    const s = `${periode}|${anker instanceof Date ? isoDay(anker) : anker}`; if (merk.has(s)) return merk.get(s);
    const [e] = firmenErgebnisse({ data, ist, st, quellen, lohnAgregate: agregate, geld, befund, perioden: [{ periode, anker }] });
    const jePerson = siehtLohnJePerson(drole);   // W4 → hatRecht('sonder.verdienst_je_person')
    const q = { res: e.res, geld, weeks, alleKosten: st.alleKosten, periode, anker, lohnUnbekannt: e.lohnDatenFehlen && !e.ausAgregat, jePerson, agregatTs: e.ausAgregat ? ((agregate || {})[e.res.ankerKey] || {})._ts || anker : null }; merk.set(s, q); return q;
  };
  return { periode: tabPeriode(), fuer };
}
/** Was auf dem Schirm offen ist, genügt oft : dann wird nichts gelesen. */
export const offeneZahlWelt = (drole) => { const l = letzteZahl(drole); return l && l.q ? { periode: l.periode, fuer: (p, a) => (p === l.periode && +new Date(a) === +new Date(l.anker) ? l.q : null) } : null; };
