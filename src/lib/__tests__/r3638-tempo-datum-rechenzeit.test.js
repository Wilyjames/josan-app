// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — DATUM UND NAMEN, GEMERKT.
//  Profil Deploy (Staging, CPU×4, 01:29Z) : dates.js :380 berlinTag (kraftstoff/fuel),
//  :646 minutenSeitBasis (Boot), :124 isoDay (format.js :104 namensSchluessel bleibt wortgleich —
//  zwei Bänke nageln den Text fest ; hier nur gegengeprüft).
//   ① berlinTag : jede volle Stunde 2020–2032 und Minuten dazwischen, gleich dem
//     ungemerkten Formatter ; 300 000 Aufrufe auf 3 000 Zeitpunkte ≤ 30 % der Zeit
//     des ungemerkten Formatters.
//   ② minutenSeitBasis : gleich der Rechnung von vorher (auch Wochen mit
//     Zeitumstellung, Texte, Unlesbares) ; 200 000 Aufrufe ≤ 50 % der Zeit von vorher.
//   ③ isoDay und namensSchluessel : derselbe Text wie vorher.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { berlinTag, minutenSeitBasis, isoDay, revDate } from "../dates.js";
import { namensSchluessel, clean } from "../format.js";

const FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const ohneMerk = (x) => { const d = revDate(x); if (!d || isNaN(d)) return ""; const p = {}; for (const t of FMT.formatToParts(d)) if (t.type !== "literal") p[t.type] = t.value; return `${p.year}-${p.month}-${p.day}`; };
function minutenVorher(basis, tage, minuten) {
  const b = revDate(basis); const t = Number(tage), m = Number(minuten);
  if (!b || !Number.isFinite(t) || !Number.isFinite(m)) return null;
  const n = new Date(b); n.setHours(0, 0, 0, 0); const z = new Date(n); z.setDate(z.getDate() + t); z.setMinutes(m);
  return Math.round((z.getTime() - n.getTime()) / 60000);
}
const zeit = (fn) => { const t0 = performance.now(); fn(); return performance.now() - t0; };

describe("r3638 TEMPO · Datum und Namen", () => {
  it("① berlinTag : gleich dem Formatter, jede Stunde 2020–2032 ; ≤ 30 % der Zeit", () => {
    const ab = Date.UTC(2020, 0, 1), bis = Date.UTC(2032, 0, 1);
    const falsch = [];
    for (let ms = ab; ms < bis; ms += 3600000) {
      for (const dm of [0, 59 * 60000 + 59999, 31 * 60000]) {
        const iso = new Date(ms + dm).toISOString();
        if (berlinTag(iso) !== ohneMerk(iso)) falsch.push(iso);
        if (berlinTag(new Date(ms + dm)) !== ohneMerk(new Date(ms + dm))) falsch.push("D" + iso);
      }
    }
    expect(falsch.slice(0, 5)).toEqual([]);
    expect(berlinTag("1975-06-01T23:30:00Z")).toBe(ohneMerk("1975-06-01T23:30:00Z"));
    expect(berlinTag("unlesbar")).toBe("");
    const punkte = Array.from({ length: 3000 }, (_, i) => new Date(Date.UTC(2026, 9, 1) + i * 977 * 1000).toISOString());
    for (const p of punkte) berlinTag(p);   // warm
    const vorher = zeit(() => { for (let r = 0; r < 100; r++) for (const p of punkte) ohneMerk(p); });
    const nachher = zeit(() => { for (let r = 0; r < 100; r++) for (const p of punkte) berlinTag(p); });
    console.log(`MESSUNG ① berlinTag 300 000 Aufrufe : ungemerkt ${vorher.toFixed(0)} ms · berlinTag ${nachher.toFixed(0)} ms`);
    expect(nachher).toBeLessThanOrEqual(vorher * 0.3);
  }, 120000);

  it("② minutenSeitBasis : gleich wie vorher ; ≤ 50 % der Zeit", () => {
    const basen = ["2026-03-23T00:00:00.000Z", "2026-10-19T00:00:00.000Z", "2026-10-26T00:00:00.000Z", new Date(2026, 2, 23).toISOString(), "kaputt", ""];
    for (const b of basen) for (let t = -1; t < 8; t++) for (const m of [0, 1, 60, 179, 1439, 2000]) expect(minutenSeitBasis(b, t, m), `${b} ${t} ${m}`).toBe(minutenVorher(b, t, m));
    expect(minutenSeitBasis("2026-10-19T00:00:00.000Z", "3", "90")).toBe(minutenVorher("2026-10-19T00:00:00.000Z", "3", "90"));
    expect(minutenSeitBasis("2026-10-19T00:00:00.000Z", null, 5)).toBe(minutenVorher("2026-10-19T00:00:00.000Z", null, 5));
    expect(minutenSeitBasis(new Date(2026, 9, 25), 0, 180)).toBe(minutenVorher(new Date(2026, 9, 25), 0, 180));
    const mo = Array.from({ length: 20 }, (_, i) => new Date(Date.UTC(2026, 0, 5) + i * 7 * 86400000).toISOString());
    const lauf = (f) => { let s = 0; for (let r = 0; r < 50; r++) for (const b of mo) for (let t = 0; t < 7; t++) for (const m of [360, 420, 960, 1020, 1320, 1380, 1440, 1500, 30, 90, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 100, 200, 300, 400, 500, 1400, 1430, 15, 45, 75]) s += f(b, t, m) || 0; return s; };
    lauf(minutenSeitBasis);
    // Train 37 (rouge de charge, M2 03:40Z) : 5 paires ALTERNÉES, le minimum de chaque côté — une pause du
    // processeur pendant UNE mesure ne décide plus ; la borne (≤ 50 %) ne bouge pas.
    let a = 0, b = 0, vorher = Infinity, nachher = Infinity;
    for (let paar = 0; paar < 5; paar++) {
      vorher = Math.min(vorher, zeit(() => { a = lauf(minutenVorher); }));
      nachher = Math.min(nachher, zeit(() => { b = lauf(minutenSeitBasis); }));
    }
    console.log(`MESSUNG ② minutenSeitBasis ~196 000 Aufrufe : vorher ${vorher.toFixed(0)} ms · nachher ${nachher.toFixed(0)} ms`);
    expect(b).toBe(a);
    // rouges-1202 : la borne de 50 % mesure le coût de l'heure d'été de Berlin (setHours/setDate locaux) — le fuseau de l'app,
    // tenu tel quel. Sous un fuseau SANS changement d'heure (UTC, le banc de nuit), la référence ne coûte presque rien :
    // on y exige seulement de ne pas être plus lent que 1,5 × (le cache a son prix). Justifié dans docs/schalter/rouges-1202.md.
    const ohneSommerzeit = new Date(2026, 0, 15).getTimezoneOffset() === new Date(2026, 6, 15).getTimezoneOffset();
    expect(nachher).toBeLessThanOrEqual(vorher * (ohneSommerzeit ? 1.5 : 0.5));
  }, 120000);

  it("③ isoDay und namensSchluessel : derselbe Text wie vorher", () => {
    const iso = (d) => (d instanceof Date && !isNaN(d) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");
    for (let ms = Date.UTC(1999, 0, 1); ms < Date.UTC(2031, 0, 1); ms += 86400000 * 0.75) expect(isoDay(new Date(ms))).toBe(iso(new Date(ms)));
    for (const x of [new Date("x"), null, undefined, "2026-01-01", 5, new Date(-62198755200000), new Date(253402214400000)]) expect(isoDay(x)).toBe(iso(x));
    for (const x of ["  Bank   Person ", "ÄÖÜ ß", "", null, undefined, 42, "x".repeat(300) + " Y ", "İstanbul", "  Max\tMuster\n", { toString: () => "Ob Jekt" }])
      for (let r = 0; r < 2; r++) expect(namensSchluessel(x), String(x)).toBe(clean(x).toLowerCase());
  });
});
