// fix:v2_experte_ohne_codes_1219 — aucun code technique en texte dans la Lage complète (lignes, volet, Experte) ;
// les ids restent en attributs (data-v2-kennung, data-v2-rechnung). Contre-épreuve : AUS, les codes sont là.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT } from "../../lage/kopie.js";
import { objektText, experteOhneCodes, kennungText, kennungAttr, V2_OHNE_CODES_SCHALTER } from "../ohneCodes.js";

afterEach(() => schalterLeserSetzen(null));
const AN = () => true, AUS = () => false;
const BASIS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const KOPF = { rechnungsId: "r-7f3a9c2e", von: "2026-12-14", bis: "2026-12-20", datum: "2026-12-14" };
const echt = () => r(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand: "2026-12-14", kopf: KOPF, quellen: { Wochenplan: "gelesen" } }, kette: null, einsaetze: null, heute: "2026-12-14" }));
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

describe("helpers", () => {
  it("objektText : sans code, « Baustelle » devant", () => {
    expect(objektText("v2·b9d2 · A · Mo 14.12., 22–6 Uhr")).toBe("Baustelle A · Mo 14.12., 22–6 Uhr");
    expect(objektText("v2-36cd8b0639c6f02e · B")).toBe("Baustelle B");
    expect(objektText("v2·b9d2")).toBe("ein Objekt");
    expect(objektText("— · Mo")).toBe("— · Mo");
  });
  it("experteOhneCodes : Rechnung lue → « Rechnung gelesen » + rechnungId ; doublons numérotés ; AUS = même objet", () => {
    const ex = { version: "Rechnung r-7f3a9c2e", objekte: ["v2·aaaa · A · Mo", "v2·bbbb · A · Mo"], regeln: [] };
    expect(experteOhneCodes(ex, { an: AN })).toMatchObject({ version: "Rechnung gelesen", rechnungId: "r-7f3a9c2e", objekte: ["Baustelle A · Mo", "Baustelle A · Mo (2)"] });
    expect(experteOhneCodes({ version: "Rechnung nicht gelesen", objekte: [] }, { an: AN })).toEqual({ version: "Rechnung nicht gelesen", objekte: [] });
    expect(experteOhneCodes(ex, { an: AUS })).toBe(ex);
    expect(kennungText("v2·x", { an: AUS })).toBe("v2·x"); expect(kennungText("v2·x", { an: AN })).toBe("");
    expect(kennungAttr("v2-1", { an: AUS })).toEqual({}); expect(kennungAttr("v2-1", { an: AN })).toEqual({ "data-v2-kennung": "v2-1" });
  });
});

describe("la Lage complète", () => {
  it("contre-épreuve AUS : les codes sont en texte", () => {
    schalterLeserSetzen(() => BASIS);
    const t = text(echt());
    expect(t).toMatch(/v2·[0-9a-f]{4}/);
    expect(t).toContain("Rechnung r-7f3a9c2e");
  });
  it("AN : aucun code en texte (lignes, volet, Experte) ; ids en attributs ; Experte lisible", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_OHNE_CODES_SCHALTER]: "an" }));
    const html = echt(), t = text(html);
    expect(t).not.toMatch(/v2·[0-9a-f]{3}|r-7f3a9c2e|v2-[0-9a-f]{6}/);
    expect(t).toContain("Rechnung gelesen");
    expect(t).toContain("Baustelle A · Mo 14.12., 22–6 Uhr");
    expect(html).toContain('data-v2-rechnung="r-7f3a9c2e"');
    expect(html).toMatch(/data-v2-kennung="v2-[0-9a-f]{16}"/);
  });
  it("règles : pas de lookbehind, pas de <select>, pas de px ; fiche complète", () => {
    const s = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/ansicht/ohnecodes/ohneCodes.js"), "utf8");
    expect(s).not.toMatch(/\(\?<[!=]/); expect(s).not.toMatch(/<select|\d+px\b/);
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/fix-v2-experte-ohne-codes-1219.md"), "utf8");
    expect(f).toMatch(/^# fix:v2_experte_ohne_codes_1219/);
    for (const m of [/^\*\*Profil\*\* :/m, /Rückweg/, /Empfehlung: an/, /Lohn\/Projekte : manuell, auf Wunsch des Chefs/, /Standardwerte/]) expect(f).toMatch(m);
  });
});
