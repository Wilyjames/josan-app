// Lot c3/v2-assistent-option-gueltig-1220 — concept 15.3 (l. 1163, 15-21) : « coût connu et validité de l'option ».
// AUS : la réponse est IDENTIQUE à l'octet à celle de la prod 437ee538df (référence calculée à l'exécution : `git show` du fichier de la prod,
// copié à côté sous un nom temporaire, effacé ensuite — aucune empreinte figée). AN : deux lignes ; données absentes = « nicht gelesen ».
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Antworten } from "../assistent.js";
import { mitOption, optionZeilen, optionGueltigAn, OPTION_GUELTIG_SCHALTER } from "../assistentOption1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

const PROD = "437ee538df";
const DIR = fileURLToPath(new URL("..", import.meta.url));
const REF = `${DIR}_prodReferenz1220Option.tmp.js`;
let prodAntworten;
beforeAll(async () => {
  const quelle = execFileSync("git", ["show", `${PROD}:src/modules/v2/anschluss/assistent.js`], { encoding: "utf8" });
  writeFileSync(REF, quelle);
  prodAntworten = (await import(/* @vite-ignore */ REF)).v2Antworten;
});
afterAll(() => { try { unlinkSync(REF); } catch { /* déjà effacé */ } });
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);

const DI_MITTAG = Math.floor(Date.parse("2026-12-15T11:00:00Z"));
const welt = (extra = {}) => { const s = echtStand(); return { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG), ...extra }; };
const FRAGEN = ["Kann ich die Baustelle Ost annehmen?", "Puis-je … Auftrag übernehmen? Baustelle annehmen", "Welche Schichten sind diese Woche nicht möglich?", "Lohnt es sich, mehr Personal kaufen zu investieren?", "Personal einstellen?", "verdikte"];

describe("AUS = octet de la prod", () => {
  it("la clé est AUS par défaut", () => { expect(optionGueltigAn()).toBe(false); });
  for (const text of FRAGEN) it(`« ${text} » : même JSON que la prod, clé AUS`, () => {
    expect(JSON.stringify(v2Antworten({ text }, welt()))).toBe(JSON.stringify(prodAntworten({ text }, welt())));
  });
  it("clé AUS : mitOption rend le MÊME objet", () => {
    const a = { gemessen: true, zeilen: [], rahmen: { fehlendeDaten: [] } };
    expect(mitOption(a, { typ: "baustelle_annehmen" }, welt(), () => false)).toBe(a);
    expect(mitOption(a, { typ: "baustelle_annehmen" }, welt(), () => { throw new Error("x"); })).toBe(a);
  });
  it("clé AN mais un autre type de question : même JSON que la prod", () => {
    karte({ [OPTION_GUELTIG_SCHALTER]: "an" });
    for (const text of FRAGEN.filter((t) => !/annehmen|übernehmen/.test(t))) expect(JSON.stringify(v2Antworten({ text }, welt()))).toBe(JSON.stringify(prodAntworten({ text }, welt())));
  });
});

describe("AN : coût et validité de l'option, jamais inventés", () => {
  it("l'hôte ne fournit pas l'option : « Preis nicht festgelegt » et « nicht gelesen », donnée listée comme manquante", () => {
    karte({ [OPTION_GUELTIG_SCHALTER]: "an" });
    const a = v2Antworten({ text: "Kann ich die Baustelle Ost annehmen?" }, welt());
    const vorher = prodAntworten({ text: "Kann ich die Baustelle Ost annehmen?" }, welt());
    expect(a.zeilen.slice(0, vorher.zeilen.length)).toEqual(vorher.zeilen);
    expect(a.zeilen.slice(vorher.zeilen.length).map((z) => z.text)).toEqual(["Kosten der Option: Preis nicht festgelegt", "Gültigkeit der Option: nicht gelesen"]);
    expect(a.rahmen.fehlendeDaten).toEqual([...vorher.rahmen.fehlendeDaten, "Preis der Option nicht festgelegt", "Gültigkeit der Option nicht gelesen"]);
    expect(a.rahmen.ausgefuehrt).toBe(false);
    expect(JSON.stringify(a)).not.toMatch(/€|\d+,\d\d/);
  });
  it("l'hôte fournit l'option : le prix du hôte et la date TT.MM.JJJJ ; une date illisible reste « nicht gelesen »", () => {
    expect(optionZeilen({ option: { preis: 480, gueltigBis: "2026-12-21" } }).zeilen).toEqual(["Kosten der Option: 480,00\u00a0€", "Gültigkeit der Option: bis 21.12.2026"]);
    expect(optionZeilen({ option: { preis: null, gueltigBis: "21.12." } }).zeilen).toEqual(["Kosten der Option: Preis nicht festgelegt", "Gültigkeit der Option: nicht gelesen"]);
    expect(optionZeilen({}).fehlend).toHaveLength(2);
    expect(optionZeilen(null).zeilen[0]).toBe("Kosten der Option: Preis nicht festgelegt");
  });
  it("aucune écriture, aucun id, rien de paie : le module est pur", () => {
    const q = readFileSync(new URL("../assistentOption1220.js", import.meta.url), "utf8");
    expect(/fetch|supabase|localStorage|insert|update\(/.test(q)).toBe(false);
  });
});
