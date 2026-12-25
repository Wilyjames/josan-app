// ============================================================
//  MOTEUR « MEHRKOSTEN » (ordre du Chef, 25.12.2026 : « ultra performants, ultra précis, juste »). Cas inventés ; l'attendu est calculé ICI, en centimes, à partir des mots du cas,
//  sans rien importer du moteur ; puis comparé à ce que la carte écrit (kostenWort). ZWILLING-SMART-3. Tableau : MOTEURS-PREUVE-1225.md (bus).
// ============================================================
import { describe, expect, it } from "vitest";
import { berlinMinuten } from "../../modules/v2/kern/zeit.js";
import { kostenWort, optionKosten } from "../../modules/planspiel1215/host/plan1222/wirtschaft/mehrkosten.js";

// ---------- le calcul à part ----------
const tagNr = (iso) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000), uhr = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const uhrBis = (s) => uhr(s.bis) + (uhr(s.bis) <= uhr(s.von) ? 1440 : 0);   // la fin après minuit est le lendemain
const reihen = (nrs) => [...new Set(nrs)].sort((a, b) => a - b).reduce((n, x, i, l) => n + (i && l[i - 1] === x - 1 ? 0 : 1), 0);
const deutsch = (cent) => `${String(Math.floor(cent / 100)).replace(/\B(?=(\d{3})+$)/g, ".")},${String(cent % 100).padStart(2, "0")} €`;
function soll(c) {
  let cent = 0, fehlt = false, etwas = false; const orte = new Map();
  for (const s of c.schichten) for (const p of s.neu) { const k = `${p}|${s.ort}`; orte.set(k, [...(orte.get(k) || []), s]); }
  for (const [k, l] of orte) {
    const [p, ort] = k.split("|"); etwas = true;
    if (p.startsWith("+")) { const min = l.reduce((n, s) => n + uhrBis(s) - uhr(s.von) - (s.kuerzer || 0), 0); if (c.hilfe) cent += Math.round(min * c.hilfe * 100 / 60); else fehlt = true; continue; }
    const naechte = l.flatMap((s) => (s.nacht || {})[p] ? [[tagNr(s.tag), s.nacht[p]]] : []), haus = naechte.length > 0;
    if (haus && naechte.every(([, a]) => a === "wohnt")) continue;
    const km = (c.km || {})[p] || c.kmAnnahme || null, weit = !haus && km != null && km >= 400;
    if (km == null) { fehlt = true; }
    const beginn = l.map((s) => [tagNr(s.tag) * 1440 + uhr(s.von), tagNr(s.tag) * 1440 + uhrBis(s)]).sort((a, b) => a[0] - b[0]);
    const ankuenfte = beginn.filter((x, i) => !i || x[0] > beginn[i - 1][1]).length;   // deux Schichten qui se touchent : une seule venue
    const fahrten = haus ? reihen(naechte.map((n) => n[0])) : weit ? reihen(l.map((s) => tagNr(s.tag))) : ankuenfte;
    if (km != null) { if (c.liter) cent += Math.round(fahrten * 2 * km * c.liter.verbrauch * c.liter.preis * (1 + (c.liter.plus || 0) / 100)); else if (c.satz === 0) fehlt = true; else cent += Math.round(fahrten * 2 * km * (c.satz || 30)); }
    const suchen = weit ? new Set(l.map((s) => tagNr(s.tag))).size : new Set(naechte.filter(([, a]) => a === "keins").map((n) => n[0])).size;
    if (suchen) { if (c.nacht) cent += suchen * Math.round(c.nacht * 100); else fehlt = true; }
  }
  for (const s of c.schichten) { if (s.ohneAuto) { etwas = true; if (c.auto) cent += c.auto * 100; else fehlt = true; } }
  return !etwas ? "keine" : fehlt ? (cent ? `ab ${deutsch(cent)}` : "unbekannt") : deutsch(cent);
}
// ---------- le même cas, dans la forme que l'écran donne au moteur ----------
function moteur(c) {
  const art = { wohnt: "nachgewiesen", frei: "kapazitaet", keins: "fehlt" }, x = c.schichten.map((s, i) => ({ engagementId: `e${i}`, baustelle: s.ort, segment: { von: berlinMinuten(s.tag, s.von), bis: berlinMinuten(uhrBis(s) >= 1440 ? new Date((tagNr(s.tag) + 1) * 86400000).toISOString().slice(0, 10) : s.tag, s.bis) } }));
  const rid = (p) => (p.startsWith("+") ? `verstaerkung|100|${p}` : p);
  const verdikte = c.schichten.flatMap((s, i) => (s.nacht ? [{ engagementId: `e${i}`, naechte: [{ iso: s.tag, personen: Object.entries(s.nacht).map(([person, a]) => ({ person, art: art[a], haus: "Haus" })) }] }] : []));
  const g = { betten: { verdikte }, personal: { zuteilungen: [] }, jeEngagement: c.schichten.map((s, i) => ({ engagementId: `e${i}`, luecken: s.ohneAuto ? [{ domaene: "fahrzeug" }] : [] })) };
  const b = { gezeigt: x, netto: false, l: { g: { jeEngagement: [] } }, ressource: new Map(), tafel: { personen: new Map() }, profil: "chefin" };
  const r = { roh: { g, k: { neu: [], weg: new Set() }, je: new Map(c.schichten.map((s, i) => [`e${i}`, { segment: x[i].segment, ersatz: s.neu.map(rid) }])) } };
  const regeln = c.liter ? { fahrtRegel: "tankgeld", verbrauchL100: c.liter.verbrauch, preisEurL: c.liter.preis, wegToleranzProzent: c.liter.plus || 0, kandidatAbKm: 400 } : { fahrtRegel: "km_satz", kmSatzEuro: c.satz === 0 ? null : (c.satz || 30) / 100, kandidatAbKm: 400 };
  return optionKosten(b, r, { regeln, km: (p) => ((c.km || {})[p] ? { km: c.km[p], quelle: "x" } : null), nacht: () => (c.nacht ? { betrag: c.nacht, quelle: "x" } : null) }, { km: c.kmAnnahme, verstaerkung: c.hilfe, fahrzeug: c.auto });
}
const S = (tag, von, bis, ort, neu, mehr = {}) => ({ tag, von, bis, ort, neu, ...mehr });
export const FAELLE = [
  ["ein Tag, 50 km", { km: { a: 50 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["Nacht über Mitternacht, eine Fahrt", { km: { a: 40 }, schichten: [S("2026-12-22", "22:00", "06:00", "Süd", ["a"])] }],
  ["Nacht über Mitternacht, weit: eine Nacht", { km: { a: 420 }, nacht: 70, schichten: [S("2026-12-22", "22:00", "06:00", "Süd", ["a"])] }],
  ["drei Nachtschichten in Folge, weit", { km: { a: 500 }, nacht: 64.5, schichten: ["21", "22", "23"].map((d) => S(`2026-12-${d}`, "22:00", "06:00", "Süd", ["a"])) }],
  ["Feiertag 25.12., nah", { km: { a: 33.3 }, schichten: [S("2026-12-25", "07:00", "15:00", "Süd", ["a"])] }],
  ["nur ein Teil der Woche fehlt (Di und Do)", { km: { a: 50 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"]), S("2026-12-24", "07:00", "15:00", "Süd", ["a"])] }],
  ["weit, Di und Do: zweimal hin, zwei Nächte", { km: { a: 450 }, nacht: 80, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"]), S("2026-12-24", "07:00", "15:00", "Süd", ["a"])] }],
  ["Preis je Nacht fehlt", { km: { a: 500 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["Entfernung fehlt", { nacht: 70, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["Entfernung angenommen", { kmAnnahme: 80, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["kein Kilometersatz", { satz: 0, km: { a: 50 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["zwei Baustellen am selben Tag", { km: { a: 30 }, schichten: [S("2026-12-22", "06:00", "10:00", "Süd", ["a"]), S("2026-12-22", "12:00", "16:00", "Nord", ["a"])] }],
  ["zwei Schichten ohne Pause dazwischen: eine Fahrt", { km: { a: 30 }, schichten: [S("2026-12-22", "06:00", "14:00", "Süd", ["a"]), S("2026-12-22", "14:00", "18:00", "Süd", ["a"])] }],
  ["Nacht, dann Früh, ohne Pause: eine Fahrt", { km: { a: 30 }, schichten: [S("2026-12-22", "22:00", "06:00", "Süd", ["a"]), S("2026-12-23", "06:00", "10:00", "Süd", ["a"])] }],
  ["Fahrzeug in der Werkstatt, Preis bekannt", { km: { a: 50 }, auto: 95, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"], { ohneAuto: true })] }],
  ["Fahrzeug in der Werkstatt, Preis fehlt", { schichten: [S("2026-12-22", "07:00", "15:00", "Süd", [], { ohneAuto: true })] }],
  ["leere Woche", { schichten: [] }],
  ["KW 53 auf 1: 31.12. bis 02.01., eine Reise", { km: { a: 600 }, nacht: 59.9, schichten: ["2026-12-31", "2027-01-01", "2027-01-02"].map((t) => S(t, "07:00", "15:00", "Süd", ["a"])) }],
  ["wohnt schon dort", { km: { a: 500 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"], { nacht: { a: "wohnt" } })] }],
  ["freies Bett im eigenen Haus: nur die Fahrt", { km: { a: 500 }, schichten: ["22", "23"].map((d) => S(`2026-12-${d}`, "07:00", "15:00", "Süd", ["a"], { nacht: { a: "frei" } })) }],
  ["eine Nacht frei, eine Nacht ohne Bett", { km: { a: 200 }, nacht: 55, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"], { nacht: { a: "frei" } }), S("2026-12-23", "07:00", "15:00", "Süd", ["a"], { nacht: { a: "keins" } })] }],
  ["Tankgeld mit Weg-Toleranz", { km: { a: 123.4 }, liter: { verbrauch: 7.3, preis: 1.759, plus: 10 }, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["Verstärkung ohne Stundensatz", { schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["+1"])] }],
  ["Verstärkung mit Stundensatz, Nacht", { hilfe: 41.5, schichten: [S("2026-12-22", "22:00", "06:30", "Süd", ["+1"])] }],
  ["zwei Personen, eine nah, eine weit", { km: { a: 50, b: 700 }, nacht: 70, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a", "b"])] }],
  ["genau an der Grenze, 400 km", { km: { a: 400 }, nacht: 70, schichten: [S("2026-12-22", "07:00", "15:00", "Süd", ["a"])] }],
  ["über 1.000 €", { km: { a: 800, b: 900 }, nacht: 95, schichten: ["21", "22", "23", "24"].map((d) => S(`2026-12-${d}`, "07:00", "15:00", "Süd", ["a", "b"])) }],
  ["Umstellung auf Sommerzeit, Nacht 27. auf 28.03.", { hilfe: 60, schichten: [S("2027-03-27", "22:00", "06:00", "Süd", ["+1"], { kuerzer: 60 })] }],
];
const zeile = (m, name, soll, da) => { if (process.env.TABELLE) console.log(`[tab] ${m} | ${name} | ${soll} | ${da}`); };   // TABELLE=1 : die Zeilen für MOTEURS-PREUVE-1225.md
describe("Mehrkosten : le calcul à part et la carte", () => {
  for (const [name, c] of FAELLE) it(name, () => { zeile("Mehrkosten", name, soll(c), kostenWort(moteur(c)).zahl); expect(kostenWort(moteur(c)).zahl.replace(/\u00a0/g, " ")).toBe(soll(c)); });
  it("schnell: 400 Schichten mit je zwei Neuen, zweimal gerechnet, dasselbe Ergebnis", () => {
    const c = { km: { a: 50, b: 700 }, nacht: 70, schichten: Array.from({ length: 400 }, (_, i) => S(new Date((tagNr("2026-01-01") + (i % 360)) * 86400000).toISOString().slice(0, 10), "07:00", "15:00", `Ort ${i % 25}`, ["a", "b"])) };
    const t0 = performance.now(), e = moteur(c), t = performance.now() - t0; console.log(`[zeit] Mehrkosten 400 Schichten: ${t.toFixed(1)} ms`); expect(moteur(c)).toEqual(e); expect(t).toBeLessThan(200);
  });
});
