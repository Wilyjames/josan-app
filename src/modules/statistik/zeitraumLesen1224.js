// ============================================================
//  Z2, 24.12.2026 (COORD) — die Rentabilität einer Woche oder eines Monats, außerhalb eines Schirms gelesen : für Wily (wi-f34).
//  Dieselbe Rechnung wie « Rentabilität je Baustelle » : firmenErgebnisse, dieselben Quellen, dieselbe Pforte des Lohns. Nur lesen.
//  LOHN : nur Summen der Firma und das Ergebnis je Baustelle kommen heraus, nie ein Satz, nie eine Person. Wer die Sätze nicht liest, bekommt die Summe des Servers je Monat ;
//  für eine Woche ihren Anteil nach Stunden (`anteilig`). Fehlt sie : `ohneLohn`, und kein Gewinn.
// ============================================================
import { normSd } from "../../lib/lohn.js"; import { buildGeld, normFin } from "../../lib/geld.js"; import { isoDay } from "../../lib/dates.js"; import { clean } from "../../lib/format.js";
import { ERLOES_SCHICHT_KEY, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { KOSTEN_TUEREN, oder } from "./baustellenKosten1222.js";
import { firmenErgebnisse, kostenPostenAus } from "./firmenkosten.js"; import { periodenFenster, kostenInventar, kostenPositionLabel } from "./logic.js"; import { istSeau, freiOrt } from "./lohnkosten.js";

export const KLEINE_GRUPPE = 3;
const rund = (x) => Math.round((+x || 0) * 100) / 100, tag = (e) => (e && e.date ? isoDay(new Date(e.date)) : "");

/** Die Türen (Bänke : eigene, nie die echte Datenbank). */
export const ZEIT_TUEREN = Object.freeze({ ...KOSTEN_TUEREN,
  async wochen() { const { planungRepository, wochenLesen } = await import("../../data/repositories/planung.js"), tags = await planungRepository.listWeeks(), out = []; for (let i = 0; i < tags.length; i += 60) out.push(...await wochenLesen(tags.slice(i, i + 60), { basis: false, werfen: true })); return out.filter(Boolean); },
  register: async (roh) => (await import("../ln/useRechnregEineQuelle1213.js")).rechnregMitZahlungLesen(roh),
  firma: async () => (await import("./firmenQuellen.js")).firmenQuellenLesen(),
  pforte: async (data) => (await import("./lohnPforte.js")).lohnQuellenLesen((await import("../../lib/storage.js")).sGet, data),
  saetze: () => KOSTEN_TUEREN.kv("state:lohnsaetze", {}),
});

/** Der Anteil einer Woche an den Monatssummen, nach den Stunden im Plan. `monate` : { « 2026-12 » : { Baustelle : Cent } } ; ein Monat fehlt : null. */
export function wochenAnteil({ monate, einsaetze, netBy = {}, von, bis }) {
  const M = [...new Set([von, bis].map((t) => t.slice(0, 7)))], out = {};
  for (const mk of M) {
    const a = monate && monate[mk]; if (!a) return null; const ganz = new Map(), teil = new Map(); let alles = 0, hier = 0;
    for (const e of einsaetze || []) { const t = tag(e), h = +netBy[e.id] || 0; if (t.slice(0, 7) !== mk || !(h > 0) || (e.wirk && e.wirk.zaehlt === false)) continue; const b = clean(e.baustelle), da = t >= von && t <= bis; ganz.set(b, (ganz.get(b) || 0) + h); alles += h; if (da) { teil.set(b, (teil.get(b) || 0) + h); hier += h; } }
    for (const [b, cent] of Object.entries(a)) { if (!Number.isFinite(cent)) continue; const o = freiOrt(b) || b, q = istSeau(b) ? (alles ? hier / alles : 0) : ganz.get(o) ? (teil.get(o) || 0) / ganz.get(o) : 0; if (q) out[b] = Math.round((out[b] || 0) + cent * q); }
  }
  return out;
}

/** Die Summe eines Quartals oder Jahres aus ihren Monaten : nur, wenn jeder Monat mit Schichten da ist. */
export function monateSumme({ monate, einsaetze, von, bis }) {
  const da = new Set((einsaetze || []).filter((e) => { const t = tag(e); return t >= von && t <= bis && !(e.wirk && e.wirk.zaehlt === false); }).map((e) => tag(e).slice(0, 7))), out = {};
  for (const mk of da) if (!(monate && monate[mk])) return null;
  for (const mk of da) for (const [b, cent] of Object.entries(monate[mk])) if (Number.isFinite(cent)) out[b] = (out[b] || 0) + cent;
  return out;
}
const monateIn = (f) => { const l = []; let [j, m] = f.von.slice(0, 7).split("-").map(Number); for (let k = `${j}-${String(m).padStart(2, "0")}`; k <= f.bis.slice(0, 7) && l.length < 36; k = `${j}-${String(m).padStart(2, "0")}`) { l.push(k); if (++m > 12) { m = 1; j++; } } return l; };

/** → { « monat:2026-12 » : { erloes, kosten, gewinn, marge, posten, zeilen, ohneLohn, anteilig, fehlt } } ; null : eine Quelle ist nicht gelesen. */
export async function zeitraeumeLesen({ zeiten = [], jePerson = false, positionen = false, tueren = ZEIT_TUEREN } = {}) {
  const T = tueren, [weeks, sd, saetze, fin, ist, fuelwk, reg0, schicht, st, quellen] = await Promise.all([oder(T.wochen), oder(() => T.kv("app:stammdaten", null)), oder(T.saetze), oder(() => T.kv("state:finanzen", {})), oder(() => T.kv("state:ist", {})), oder(() => T.kv("state:fuelwk", {})), oder(() => T.kv("state:rechnreg", { rows: [] })), oder(() => T.kv(ERLOES_SCHICHT_KEY, {})), oder(T.statistik), oder(T.firma)]);
  if (!weeks || !sd || !fin || !ist || !fuelwk || !reg0 || !schicht || !st) return null;
  const data = { weeks, stammdaten: normSd({ ...sd, ...(saetze || {}) }) }, lq = (await oder(() => T.pforte(data))) || { befund: null, lohnZaehlt: null };
  const geld = buildGeld(data, normFin(fin), { fuelwk, rechnreg: (await oder(() => T.register(reg0))) || reg0, ist, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt, schichtRechnung: schichtRechnungKarte(schicht) });
  const perioden = zeiten.map((p) => ({ periode: p.art, anker: new Date(`${p.anker}T12:00:00`) })), rechne = (agregate, welche = perioden) => firmenErgebnisse({ data, ist, st, quellen, lohnAgregate: agregate, geld, befund: lq.befund, perioden: welche });
  let R = rechne((await oder(T.arbeit)) || {}); const anteilig = new Set();
  if (R.some((r) => r.lohnFehlt)) {   // ohne Sätze und ohne hinterlegte Summe : die Monatssummen des Servers
    const F = zeiten.map((p) => periodenFenster(p.art, `${p.anker}`)), mk = [...new Set(zeiten.flatMap((p, i) => (R[i].lohnFehlt ? monateIn(F[i]) : [])))];
    const monate = await oder(() => T.arbeitMonate(mk));
    if (monate) R = R.map((r, i) => { if (!r.lohnFehlt) return r; const p = zeiten[i], a = p.art === "monat" ? monate[p.anker.slice(0, 7)] : p.art === "quartal" || p.art === "jahr" ? monateSumme({ monate, einsaetze: geld.all, von: F[i].von, bis: F[i].bis }) : wochenAnteil({ monate, einsaetze: geld.all, netBy: geld.netBy, von: F[i].von, bis: F[i].bis }); if (!a) return r; if (p.art === "woche" || p.art === "tag") anteilig.add(i); return rechne({ [r.res.ankerKey]: a }, [perioden[i]])[0]; });
  }
  return Object.fromEntries(R.map((r, i) => {
    const s = r.res.summe || {}, f = periodenFenster(zeiten[i].art, `${zeiten[i].anker}`), personen = new Set(geld.all.filter((e) => { const t = tag(e); return t >= f.von && t <= f.bis && (+geld.netBy[e.id] || 0) > 0; }).map((e) => clean(e.name).toLowerCase())).size;
    const ohneLohn = !!r.lohnFehlt, zu = !jePerson && personen > 0 && personen < KLEINE_GRUPPE;   // ein oder zwei Personen : ihre Summe wäre ihr Verdienst
    return [zeiten[i].key, { erloes: rund(s.erloes), kosten: rund(s.kosten), gewinn: ohneLohn ? null : rund(s.gewinn), marge: ohneLohn ? null : s.marge ?? null, ohneLohn, anteilig: anteilig.has(i), fehlt: [],
      posten: zu ? [] : kostenPostenAus(s).map((p) => ({ key: p.key, label: p.key === "lohn" ? "Arbeitskosten" : p.label, betrag: rund(p.betrag) })).sort((a, b) => b.betrag - a.betrag),
      ...(positionen ? { positionen: kostenInventar({ kostenPositionen: st.alleKosten || [], einstellungen: st.einstellungen, periode: zeiten[i].art, ankerIso: zeiten[i].anker, mitPosten: true }).flatMap((k) => (k.posten || []).map((p) => ({ label: clean(kostenPositionLabel(p.kp)) || clean(p.kp.bezeichnung) || "Kosten", ort: clean(p.kp.baustelle), datum: clean(p.kp.datum), betrag: rund(p.betrag) }))).filter((p) => p.betrag > 0).sort((a, b) => b.betrag - a.betrag).slice(0, 40) } : {}),
      zeilen: (r.res.zeilen || []).map((z) => ({ baustelle: z.baustelle, kunde: clean(z.kunde), anr: clean(z.anr), kraftstoff: rund(z.kraftstoff), material: rund(z.material), unterkunft: rund(z.unterkunft), kfz: rund(z.kfz), erloes: rund(z.erloes), kosten: rund(z.kosten), gewinn: ohneLohn || z.lohnkostenFehlen ? null : rund(z.gewinn), marge: z.marge ?? null })) }];
  }));
}
