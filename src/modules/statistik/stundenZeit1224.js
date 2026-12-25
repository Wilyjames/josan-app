// ============================================================
//  Z2, 24.12.2026 — Stunden, Schichten und Leute eines Zeitraums für Wily (wi-f35), wie « Monat & Statistik » sie zählt :
//  dieselben Schichten (nur was zählt), dieselbe Ist-Regel (istStunden.js : bestätigte Zeit, sonst der Plan). Nur Stunden, nie ein Satz oder ein Euro. PUR bis auf die Türen.
// ============================================================
import { normSd } from "../../lib/lohn.js"; import { allEinsaetze } from "../../lib/woche.js"; import { isoDay, berlinTag, dayDate } from "../../lib/dates.js"; import { clean, namensSchluessel, parseHM } from "../../lib/format.js";
import { nachtMinutenImDienst, ARBZG_NACHT_MINUTEN } from "../../lib/arbzg.js"; import { istEinsatz } from "../../lib/lohn.js"; import { istVonQuelle } from "./istStunden.js"; import { periodenFenster } from "./logic.js"; import { oder } from "./baustellenKosten1222.js"; import { ZEIT_TUEREN } from "./zeitraumLesen1224.js";

export const nachtMin = (e) => { const a = parseHM(e.von || ""), b = parseHM(e.bis || ""); if (a == null || b == null) return 0; return nachtMinutenImDienst(e.monday, e.tag, e.tag * 1440 + a, e.tag * 1440 + b + (b <= a ? 1440 : 0)); };
/** Die Zahlen einer Zeit. `min` : bis heute ; `dann` : was danach noch im Plan steht. */
export function stundenZaehlen({ einsaetze, istVon = null, von, bis, heute }) {
  const S = { min: 0, plan: 0, dann: 0, ohneIst: 0, schichten: 0, schichtenDann: 0, nacht: 0, nachtschichten: 0, wochenende: 0, tage: 0, kopfTage: 0, je: { person: {}, baustelle: {}, kunde: {}, funktion: {}, auftrag: {} } }, tage = new Set(), koepfe = new Set();
  for (const e of einsaetze || []) {
    const t = isoDay(e.date); if (t < von || t > bis) continue; const plan = +e.net || 0;
    const nm = nachtMin(e), istNacht = nm > ARBZG_NACHT_MINUTEN.nachtarbeit;
    if (t > heute) { S.dann += plan; S.schichtenDann++; if (istNacht) S.nachtDann = (S.nachtDann || 0) + 1; continue; }
    const r = istEinsatz(e, istVon ? istVon(e) : null, e.date), min = r.ist ? +r.e.net || 0 : plan, wt = (e.date.getDay() + 6) % 7, person = namensSchluessel(e.name);
    S.min += min; S.plan += plan; if (!r.ist) S.ohneIst++; S.schichten++; if (istNacht) S.nachtschichten++; const nn = Math.min(nm, min); if (wt >= 5) S.wochenende += min; else S.nacht += nn;
    tage.add(t); koepfe.add(`${t}|${person}`);
    for (const [k, name] of [["person", clean(e.name)], ["baustelle", clean(e.baustelle)], ["kunde", clean(e.kunde)], ["funktion", clean(e.funktion)], ["auftrag", clean(e.anr)]]) { if (!name) continue; const key = k === "person" ? person : name, z = S.je[k][key] || (S.je[k][key] = { name, min: 0, n: 0, nacht: 0, nachtMin: 0 }); z.min += min; z.n++; if (istNacht) z.nacht++; if (wt < 5) z.nachtMin += nn; }
  }
  S.tage = tage.size; S.kopfTage = koepfe.size; for (const k of Object.keys(S.je)) S.je[k] = Object.values(S.je[k]).sort((a, b) => b.min - a.min || a.name.localeCompare(b.name, "de")); return S;
}
/** → { « monat:2026-12 » : Zahlen } ; null : der Plan oder die Ist-Zeiten sind nicht gelesen. */
export async function stundenLesen({ zeiten = [], heute = berlinTag(new Date()), tueren = ZEIT_TUEREN } = {}) {
  const T = tueren, [weeks, sd, ist] = await Promise.all([oder(T.wochen), oder(() => T.kv("app:stammdaten", null)), oder(() => T.kv("state:ist", {}))]); if (!weeks || !sd || !ist) return null;
  const data = { weeks, stammdaten: normSd(sd) }, lq = await oder(() => T.pforte(data)), istVon = istVonQuelle((lq && lq.befund) || null, ist);
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date && e.wirk.zaehlt);
  return Object.fromEntries(zeiten.map((p) => { const f = periodenFenster(p.art, p.anker); return [p.key, stundenZaehlen({ einsaetze, istVon, von: f.von, bis: f.bis, heute })]; }));
}
