// ============================================================
//  24.12.2026 · MA-1 — der Verlauf : nicht gelesen ist nicht 0, und zwei Geräte zeigen dasselbe.
//  Rot vorher : gestört stand « 0 Einträge · Keine Einträge für diese Auswahl » ; ein Eintrag des zweiten Geräts fehlte bis zum Neuöffnen.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { abWann, dazu, pauseMs, RAND_MS } from "../../modules/verlauf/frisch.js";

const z = (id, ts) => ({ id, ts });
const A = [z("c", "2026-12-23T08:02:00.000Z"), z("b", "2026-12-23T08:01:00.000Z"), z("a", "2026-12-23T08:00:00.000Z")];

describe("nur das Neue dazu", () => {
  it("gelesen wird ab der jüngsten Zeile, mit Rand für nachgehende Uhren", () => {
    expect(Date.parse(A[0].ts) - Date.parse(abWann(A))).toBe(RAND_MS); expect(abWann([])).toBe(null); expect(abWann([{ id: "x" }])).toBe(null);
  });
  it("jede Zeile einmal, die jüngste zuerst, eine nachgereichte an ihrem Platz", () => {
    expect(dazu(A, [z("d", "2026-12-23T08:03:00.000Z"), A[0], z("s", "2026-12-23T08:00:30.000Z")]).map((e) => e.id)).toEqual(["d", "c", "b", "s", "a"]);
  });
  it("nach einer gefallenen Lesung immer seltener : 30, 60, 120, 120 s", () => { expect([0, 1, 2, 3, 9].map(pauseMs)).toEqual([30000, 60000, 120000, 120000, 120000]); });
  it("das ganze Journal nur nach einem Fehler oder wenn zu viel Neues kam ; leer : seit dem Öffnen", () => {
    const q = readFileSync(new URL("../../modules/verlauf/frisch.js", import.meta.url), "utf8");
    expect(q.match(/(s|stand\.current)\.neuLesen\(\)/g)).toHaveLength(3); expect(q).toContain("abWann(s.liste) || offenSeit"); expect(q).toContain("if (r.abgeschnitten) stand.current.neuLesen()");
  });
  it("nichts Neues : dieselbe Liste, kein neues Bild", () => { expect(dazu(A, [A[0], A[1]])).toBe(A); expect(dazu(A, [])).toBe(A); });
});

describe("der Schirm", () => {
  const V = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
  it("nicht gelesen : ein Satz und « Erneut laden » statt der Zahlen, kein leeres CSV, kein Zwilling-Satz", () => {
    expect(V).toContain("const nichtGelesen = unvollstaendig && !alle.length && !archiv.length;");
    expect(V).toMatch(/\{nichtGelesen \? <div className="hint orange" role="alert"[^\n]*Der Verlauf ist gerade nicht geladen\.[^\n]* : <div className="kpis">/);
    expect(V).toContain('{!nichtGelesen && <div className="vlf-zahl fns">'); expect(V).toContain("{!gefiltert.length && !nichtGelesen &&");
    expect(V).toContain('data-anker="verlauf.erneut"'); expect(V).toContain("disabled={nichtGelesen}"); expect(V).toContain("{!nichtGelesen && <VerlaufZwillingPanel");
  });
  it("eine enge Sicht bleibt eng : das Neue geht durch denselben Filter", () => {
    expect(V).toContain("mehr: (z) => setAlle((l) => dazu(l, erlaubt ? ohneVerdeckteInEngerSicht(z.filter((e) => erlaubt.has(");
  });
});
