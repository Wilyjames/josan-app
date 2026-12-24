// ============================================================
//  VERNETZUNG V4 (17.12.2026) — les chaînes côté client (clé vernetzung:kette_1217) :
//   ① ketten.gen.js : 88 chaînes, 434 membres, chaque membre une fois, titres allemands ; généré par script
//   ② stufeFuer : kette false → aucun héritage ; vernetzungQuellen suit les clés (AUS : kette false, aucune ligne)
//   ③ la carte des clés : lecture au passage à AN, relue avec V2, oubliée à AUS
//   ④ l'écran « Ketten » : chaînes nommées, Grund obligatoire, chaîne et membre réglables, paie jamais, refus nommés
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { stufeFuer, VERNETZUNG_SCHALTER } from "../stufe.js";
import { KETTEN, ABLAUF_KETTE } from "../ketten.gen.js";
import { vernetzungLeserKarteSetzen, LESER_SCHALTER, KETTE_SCHALTER, ketteAn, ablaufStufenSetzen, ablaufStufen, ablaufStufenLaden, ketteKarteGekommen, vernetzungQuellen } from "../leser.js";
import KettenRegler from "../../../modules/zwillingRegler/vernetzung/KettenRegler.jsx";
import { ketteKopf, ketteStufe } from "../../../modules/zwillingRegler/vernetzung/ketteHilfe.js";

const karte = (keys) => (k) => keys.includes(k);
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); ablaufStufenSetzen(null); ketteKarteGekommen(null, async () => null); });

describe("VERNETZUNG V4 · ① ketten.gen.js", () => {
  it("88 chaînes, 434 membres, chacun une fois ; titres présents ; à jour", () => {
    const e = Object.entries(KETTEN);
    expect(e.length).toBe(88);
    const ids = e.flatMap(([, g]) => g.map((x) => x.id));
    expect(ids.length).toBe(434); expect(new Set(ids).size).toBe(434);
    for (const [k, g] of e) { expect(g.length).toBeGreaterThanOrEqual(2); for (const x of g) { expect(ABLAUF_KETTE[x.id]).toBe(k); expect(x.titel.length).toBeGreaterThan(3); for (const v of x.von) expect(ABLAUF_KETTE[v]).toBe(k); } }
    expect(() => execFileSync("node", ["scripts/vernetzung/ketten-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
  });
});

describe("VERNETZUNG V4 · ② le lecteur et ses sources", () => {
  const netz = { "ablauf:a": 2 };
  it("stufeFuer : héritage seulement si kette n'est pas false", () => {
    expect(stufeFuer({ ablauf: "b", ausgeloestVon: "a" }, { netz })).toMatchObject({ stufe: 4, quelle: "kette" });
    expect(stufeFuer({ ablauf: "b", ausgeloestVon: "a" }, { netz, kette: false })).toMatchObject({ quelle: "standard" });
    expect(stufeFuer({ ablauf: "b", ausgeloestVon: "a" }, { ablauf: { a: 3 }, kette: true })).toMatchObject({ stufe: 3, quelle: "kette" });
  });
  it("vernetzungQuellen : AUS → kette false, aucune ligne ; AN → lignes et héritage", () => {
    ablaufStufenSetzen({ a: { stufe: 3, quelle: "kette" }, b: { stufe: 1, quelle: "eigen" }, x: { stufe: 9 } });
    vernetzungLeserKarteSetzen(karte([KETTE_SCHALTER]));
    expect(ketteAn()).toBe(false); expect(ablaufStufen()).toBe(null);
    let q = vernetzungQuellen({ standard: 1 });
    expect(q.kette).toBe(false); expect(q.ablauf).toBeUndefined(); expect(q.standard).toBe(1);
    expect(stufeFuer({ ablauf: "c", ausgeloestVon: "a" }, q).quelle).toBe("standard");
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, KETTE_SCHALTER]));
    q = vernetzungQuellen();
    expect(q.kette).toBe(true); expect(q.ablauf).toEqual({ a: 3, b: 1 });
    expect(stufeFuer({ ablauf: "c", ausgeloestVon: "a" }, q)).toMatchObject({ stufe: 3, quelle: "kette" });
    expect(stufeFuer({ ablauf: "b", ausgeloestVon: "a" }, q)).toMatchObject({ stufe: 1, quelle: "ablauf" });   // la ligne propre arrête la chaîne
  });
});

describe("VERNETZUNG V4 · ③ la carte des clés", () => {
  const AN = { [VERNETZUNG_SCHALTER]: "an", [KETTE_SCHALTER]: "an" };
  it("AUS : rien ; AN : une lecture ; relue avec V2 ; AUS : oubliée", async () => {
    let n = 0; const laden = async () => { n += 1; ablaufStufenSetzen({ a: { stufe: 2, quelle: "kette" } }); };
    expect(ketteKarteGekommen({ [KETTE_SCHALTER]: "an" }, laden)).toBe(null); expect(n).toBe(0);
    await ketteKarteGekommen(AN, laden); await ketteKarteGekommen(AN, laden); expect(n).toBe(1);
    await ketteKarteGekommen({ ...AN, [LESER_SCHALTER]: "an" }, laden); expect(n).toBe(2);
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, KETTE_SCHALTER]));
    expect(ablaufStufen()).toEqual({ a: { stufe: 2, quelle: "kette" } });
    ketteKarteGekommen({}, laden); expect(ablaufStufen()).toBe(null);
  });
  it("ablaufStufenLaden : échec → null", async () => {
    vernetzungLeserKarteSetzen(karte([VERNETZUNG_SCHALTER, KETTE_SCHALTER]));
    await ablaufStufenLaden(async () => ({ stufen: { a: { stufe: 4, quelle: "eigen" } } })); expect(ablaufStufen()).toEqual({ a: { stufe: 4, quelle: "eigen" } });
    await ablaufStufenLaden(async () => { throw new Error("55000"); }); expect(ablaufStufen()).toBe(null);
  });
});

const BANK = {
  "kette:a": [{ id: "a", titel: "Antrag stellen", paie: false, von: [] }, { id: "b", titel: "Antrag entscheiden", paie: false, von: ["a"] }, { id: "l", titel: "Lohn ändern", paie: true, von: ["b"] }],
  "kette:x": [{ id: "x", titel: "Monatsabschluss", paie: true, von: [] }, { id: "y", titel: "Lohnzettel", paie: true, von: ["x"] }],
};
describe("VERNETZUNG V4 · ④ l'écran « Ketten »", () => {
  it("aides : tête de chaîne, niveau commun", () => {
    expect(ketteKopf(BANK["kette:a"]).id).toBe("a");
    expect(ketteStufe(BANK["kette:a"], { a: { stufe: 3, quelle: "kette" }, b: { stufe: 3, quelle: "kette" } })).toBe(3);
    expect(ketteStufe(BANK["kette:a"], { a: { stufe: 3, quelle: "kette" }, b: { stufe: 2, quelle: "eigen" } })).toBe(null);
  });
  it("Grund libre (24.12, K7 : règle non demandée retirée), trop long refusé ; chaîne et membre ; paie jamais ; refus nommé", async () => {
    const P = { lesen: vi.fn(async () => ({ stufen: { a: { stufe: 3, quelle: "kette" }, b: { stufe: 3, quelle: "kette" } }, darf: true })),
      kette: vi.fn(async (a) => (a.p_stufe === 5 ? { fehler: true, code: "42501" } : { kette: a.p_kette })), ablauf: vi.fn(async (a) => ({ ablauf: a.p_ablauf })) };
    const el = createElement(KettenRegler, { porten: P, ketten: BANK });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const t = r.allesText();
    expect(t).toContain("Antrag stellen"); expect(t).toContain("Monatsabschluss"); expect(t).toContain("mit Lohn"); expect(t).toContain("Stufe 3");
    const zahl = (x) => r.finde((k) => k.tag === "button" && k.props.className === "zrg-chip" && r.text(k) === x);
    expect(zahl("4").length).toBe(1);   // une seule chaîne réglable (kette:x n'a que de la paie)
    expect(zahl("4")[0].props.disabled).toBe(false);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "x".repeat(301) } }); r = zeichnen(el); expect(zahl("4")[0].props.disabled).toBe(true);
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc Grund" } }); r = zeichnen(el);
    await zahl("4")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(P.kette).toHaveBeenCalledWith({ p_kette: "kette:a", p_stufe: 4, p_grund: "Banc Grund" });
    expect(r.allesText()).toContain("Antrag stellen: Stufe 4");
    r.finde((k) => k.tag === "button" && r.text(k) === "Abläufe zeigen")[0].props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain("Lohn: beim Menschen");
    expect(zahl("2").length).toBe(3);   // la chaîne + 2 membres hors paie
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc Grund" } }); r = zeichnen(el);
    await zahl("2")[2].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(P.ablauf).toHaveBeenCalledWith({ p_ablauf: "b", p_stufe: 2, p_grund: "Banc Grund" });
    r.finde((k) => k.tag === "input")[0].props.onChange({ target: { value: "Banc Grund" } }); r = zeichnen(el);
    await zahl("5")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Nur die Geschäftsführung stellt eine Kette ein.");
  });
  it("sans droit : aucun bouton de niveau ; règles de l'app (pas de <select>, pas de px)", async () => {
    const el = createElement(KettenRegler, { porten: { lesen: async () => ({ stufen: {}, darf: false }) }, ketten: BANK });
    zeichnen(el); await ruhe(); const r = zeichnen(el);
    expect(r.finde((k) => k.tag === "button" && /^[0-5]$/.test(r.text(k))).length).toBe(0);
    const src = fs.readFileSync("src/modules/zwillingRegler/vernetzung/KettenRegler.jsx", "utf8").replace(/\/\/.*$/gm, "");
    expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false);
  });
});
