// 12.11.2026 · M2.fautes-app — banc de scripts/noms-ersetzen.mjs (remplacer les noms de personnes, sans en écrire un).
// Monde : un dépôt git temporaire, des noms INVENTÉS (aucune personne réelle), une table hors du dépôt.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { lauf, tabelleLesen, plan, ersetzen } from "../../../scripts/noms-ersetzen.mjs";

let wurzel, tabDatei;
const schreib = (f, t) => { fs.mkdirSync(path.dirname(path.join(wurzel, f)), { recursive: true }); fs.writeFileSync(path.join(wurzel, f), t); };
const lies = (f) => fs.readFileSync(path.join(wurzel, f), "utf8");
const TAB = [
  { von: "Quirin Erfundmann", nach: "Person Eins", slug: true },
  { von: "Quirin", nach: "Person" },
  { von: "Erfundmann", nach: "Eins" },
  { von: "Ottilie", nach: "der Inhaber" },
];

beforeEach(() => {
  wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "noms-"));
  const aussen = fs.mkdtempSync(path.join(os.tmpdir(), "noms-tab-"));
  tabDatei = path.join(aussen, "tabelle.json");
  fs.writeFileSync(tabDatei, JSON.stringify(TAB));
  execFileSync("git", ["init", "-q"], { cwd: wurzel });
  schreib("docs/a.md", "Quirin Erfundmann a dit. Puis Quirin seul, puis Erfundmann. Ottilie décide.\nid: quirin-erfundmann, Quirin_Erfundmann, QuirinErfundmann\n");
  schreib("docs/b.md", "Quirinus et Erfundmannshof ne sont pas des noms visés. Mitottilie non plus.\n");
  schreib("RAPPORT-x.md", "Ottilie 16.10\n");
  schreib("supabase/migrations/20260101_x.sql", "-- Ottilie\n");
  schreib("src/app.js", "// Ottilie\n");
  schreib("scripts/bild.png", "Ottilie");
  schreib("docs/ORAKEL-x.json", '{"n":"Ottilie"}');
  schreib("docs/WELT-DUMP.json", '{"n":"Ottilie"}');
  schreib("docs/BEWEIS-1.md", "Ottilie");
  schreib("scripts/gate-sweep/drehbuch-a.md", "Ottilie");
  schreib("docs/JOURS-BANC.md", "Ottilie");
  schreib("docs/JOUBAR-2.md", "Ottilie");
  execFileSync("git", ["add", "-A"], { cwd: wurzel });
});
afterEach(() => { fs.rmSync(wurzel, { recursive: true, force: true }); fs.rmSync(path.dirname(tabDatei), { recursive: true, force: true }); });

const BEREICH = ["docs/", "scripts/", "RAPPORT-*.md"];

describe("noms-ersetzen", () => {
  it("--pruefen compte sans rien écrire, par zone et par NUMÉRO d'entrée", () => {
    const vorher = lies("docs/a.md");
    const r = lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH });
    expect(r.modus).toBe("pruefen");
    expect(lies("docs/a.md")).toBe(vorher);
    expect(r.treffer).toBe(8);
    expect(r.zonen["docs/"]).toEqual({ dateien: 1, treffer: 7 });
    expect(r.zonen["(racine)"]).toEqual({ dateien: 1, treffer: 1 });
    expect(r.jeEintrag).toEqual({ 1: 4, 2: 1, 3: 1, 4: 2 });
    expect(JSON.stringify(r)).not.toMatch(/Quirin|Erfundmann|Ottilie/);   // la sortie ne cite aucun nom
  });
  it("--anwenden remplace en mot entier, séparateurs et slug compris", () => {
    lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH, schreiben: true });
    expect(lies("docs/a.md")).toBe("Person Eins a dit. Puis Person seul, puis Eins. der Inhaber décide.\nid: person-eins, Person_Eins, PersonEins\n");
    expect(lies("docs/b.md")).toBe("Quirinus et Erfundmannshof ne sont pas des noms visés. Mitottilie non plus.\n");
    expect(lies("RAPPORT-x.md")).toBe("der Inhaber 16.10\n");
  });
  it("jamais : migrations, hors bereich, binaires", () => {
    lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH, schreiben: true });
    expect(lies("supabase/migrations/20260101_x.sql")).toBe("-- Ottilie\n");
    expect(lies("src/app.js")).toBe("// Ottilie\n");
    expect(lies("scripts/bild.png")).toBe("Ottilie");
  });
  it("règles permanentes : ORAKEL, WELT-DUMP, BEWEIS, drehbuch, JOURS-BANC, JOUBAR jamais réécrits, et comptés", () => {
    const r = lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH, schreiben: true });
    for (const f of ["docs/ORAKEL-x.json", "docs/WELT-DUMP.json", "docs/BEWEIS-1.md", "scripts/gate-sweep/drehbuch-a.md", "docs/JOURS-BANC.md", "docs/JOUBAR-2.md"]) expect(lies(f)).toContain("Ottilie");
    expect(r.geschuetzt).toBe(6);
  });
  it("nommer un fichier protégé dans --bereich est REFUSÉ", () => {
    expect(() => lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: ["docs/WELT-DUMP.json"] })).toThrow(/protégé/);
  });
  it("idempotent : un second passage ne trouve plus rien et ne change rien", () => {
    lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH, schreiben: true });
    const nach1 = lies("docs/a.md");
    const r2 = lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH, schreiben: true });
    expect(r2.treffer).toBe(0);
    expect(lies("docs/a.md")).toBe(nach1);
  });
  it("refuse une table non idempotente (le remplacement contient un texte cherché)", () => {
    expect(() => plan([{ nr: 1, von: "Ottilie", nach: "Frau Ottilie", slug: false }])).toThrow(/non idempotent/);
  });
  it("refuse une table vide ou mal formée, sans citer de nom", () => {
    const f = path.join(path.dirname(tabDatei), "leer.json");
    fs.writeFileSync(f, "[]");
    expect(() => tabelleLesen(f)).toThrow(/table vide/);
    fs.writeFileSync(f, JSON.stringify([{ von: "Ottilie" }]));
    expect(() => tabelleLesen(f)).toThrow(/entrée 1/);
  });
  it("le plus long d'abord : le nom complet n'est pas coupé par son prénom", () => {
    const p = plan(tabelleLesen(tabDatei));
    expect(ersetzen("Quirin Erfundmann", p).text).toBe("Person Eins");
  });
  it("formes collées (Capitale) : échappement, camelCase, texte DOM, génitif — remplacées", () => {
    const p = plan(tabelleLesen(tabDatei));
    const ein = '"\\nQuirin" fuerQuirin(d) chezErfundmann 26Quirin ErfundmannMannheim Erfundmann150 SIQuirin Quirins Box';
    expect(ersetzen(ein, p).text).toBe('"\\nPerson" fuerPerson(d) chezEins 26Person EinsMannheim Eins150 SIPerson Persons Box');
  });
  it("formes collées : JAMAIS devant une minuscule, jamais en MAJUSCULES ou minuscules collées, jamais dans un bloc base64", () => {
    const p = plan(tabelleLesen(tabDatei));
    const b64 = "q79qACGqqaGdohBBdl3znOOOA9y5RQuirin8vVXEAcGjkOC2NEUBERAREQFRzQ5pa4Ag8";
    for (const t of ["Quirinus", "Erfundmannshof", "Quirint", "xQUIRIN2", "fuerquirin", b64]) expect(ersetzen(t, p).text).toBe(t);
  });
  it("slug : la forme minuscules AVEC espace (« prenom nom ») suit aussi", () => {
    const p = plan(tabelleLesen(tabDatei));
    expect(ersetzen('gleich("quirin erfundmann")', p).text).toBe('gleich("person eins")');
  });
  it("COLLISION : un nom fictif déjà présent avant la passe est signalé par numéro (--pruefen), sans nom", () => {
    schreib("docs/c.md", "Person Eins existe déjà. Eins aussi.\n");
    execFileSync("git", ["add", "-A"], { cwd: wurzel });
    const r = lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH });
    expect(r.kollision).toEqual({ 1: 1, 3: 1 });             // « der Inhaber » est un rôle : pas compté
    expect(JSON.stringify(r)).not.toMatch(/Quirin|Erfundmann|Ottilie/);
  });
  it("`dieselbe` : l'ancien nom va vers le nom inventé que la même personne porte déjà — pas une collision", () => {
    schreib("docs/c.md", "Person Eins existe déjà.\n");
    execFileSync("git", ["add", "-A"], { cwd: wurzel });
    const tab = TAB.map((e, i) => (i < 3 ? { ...e, dieselbe: true } : e));
    fs.writeFileSync(tabDatei, JSON.stringify(tab));
    const r = lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH });
    expect(r.kollision).toEqual({});
    expect(r.treffer).toBe(8);
  });
  it("sans collision, `kollision` est vide", () => {
    expect(lauf({ wurzel, tabelle: tabelleLesen(tabDatei), bereiche: BEREICH }).kollision).toEqual({});
  });
  it("le génitif explicite de la table gagne sur le génitif déduit", () => {
    const p = plan([{ nr: 1, von: "Ottilie", nach: "der Inhaber" }, { nr: 2, von: "Ottilies", nach: "des Inhabers" }]);
    expect(ersetzen("Ottilies Plan", p).text).toBe("des Inhabers Plan");
  });
  it("l'outil lui-même ne contient aucun nom de la table", () => {
    const quelle = fs.readFileSync(new URL("../../../scripts/noms-ersetzen.mjs", import.meta.url), "utf8");
    for (const e of TAB) expect(quelle).not.toContain(e.von);
  });
});
