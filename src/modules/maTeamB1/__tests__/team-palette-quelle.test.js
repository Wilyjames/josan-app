// 08.11.2026 · LAUF 4 · B1-r5 — SOURCE PALETTE GARDÉE (B point 1/2) : dans le monde palette seulement, l'écran Team lit team.png ligne pour
//  ligne et team_gruppen_meine rend l'Unterweisung de MA-13 { typ, offen, frist, thema } ; hors monde palette rien ne change (null).
//  Point d'appel pour A : src/modules/chat/gruppen.js, demo.meine (1re ligne). Clés du monde : une clé « x:y » est la clé du magasin telle quelle.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { paletteTeam, paletteGruppenMeine } from "../paletteTeam.js";
import { chatsZeilen } from "../chatsZeilen.js";
import { versenPlan } from "../../maDesign2/paletteVersen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
const TEAM_UHR = new Date("2026-11-09T05:30:00Z"), HEUTE_FREI_UHR = new Date("2026-11-08T08:00:00Z");
const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
describe("Team MA · source palette gardée", () => {
  it("hors monde palette : null (la prod est inchangée)", () => { expect(paletteTeam(false)).toBe(null); expect(paletteGruppenMeine(false)).toBe(null); });
  it("monde palette : team.png ligne pour ligne (Alle Mitarbeiter, Abteilungen, BS-014/021 une fois, pas de groupe de démo)", () => {
    const s = paletteTeam(true); const t = chatsZeilen({ ...s, jetzt: new Date(s.jetzt) }).map((r) => r.titel);
    expect(t).toContain("Alle Mitarbeiter"); expect(t).toContain("Qualitätsstelle"); expect(t).toContain("Unterweisung Gleisbereich");
    expect(t.filter((x) => /^BS-014/.test(x))).toHaveLength(1); expect(t.filter((x) => /^BS-021/.test(x))).toHaveLength(1);
    expect(t.join("|")).not.toMatch(/Brückensanierung|Halle 3|BS-040/);
    expect(s.held).toMatchObject({ titel: "BS-014 Nordring", zeit: "07:00–16:00", offen: 13, ueberfaellig: 4 });
    expect(s.zahlen).toEqual({ fuerDich: 14, mitteilungen: 20 });
  });
  it("team_gruppen_meine (monde palette) : l'Unterweisung de MA-13 { typ, offen > 0, frist ISO, thema }", () => {
    const g = paletteGruppenMeine(true, TEAM_UHR).gruppen.find((x) => x.typ === "unterweisung");
    expect(g).toMatchObject({ typ: "unterweisung", frist: "2026-11-10", thema: "Arbeiten im Gleisbereich" }); expect(g.offen).toBeGreaterThan(0);
  });
  it("gruppen.js : la source palette passe AVANT le magasin de démo, par import DYNAMIQUE (jamais statique : le seed ne va pas en prod)", () => {
    const g = readFileSync(join(R, "chat/gruppen.js"), "utf8");
    expect(g).toMatch(/async meine\(\) \{\n\s+const pm = await paletteLaden\(\); const pal = pm && pm\.paletteGruppenMeine\(\); if \(pal\) return pal;/);
    expect(g).not.toMatch(/import [^;\n]*from "\.\.\/maTeamB1\/palette(Team)?\.js"/);
    for (const f of ["useTeamMaChats.js", "TeamMaB1.jsx"]) expect(readFileSync(join(R, "maTeamB1", f), "utf8"), f).not.toMatch(/from "\.\/(paletteTeam|seedPalette\.maTeamB1)\.js"/);
  });
  it("paletteVersen : « chat:… » = clé du magasin telle quelle ; toute autre clé reste state:<clé> (« conf2 » → state:conf2)", () => {
    const k = versenPlan({ paletteWelt: true, demoStates: { "chat:konv:b_x": { messages: [] }, "team-unterweisungen": { items: [] }, conf2: { a: 1 } } }).map((p) => p[0]);
    expect(k).toEqual(["chat:konv:b_x", "state:team-unterweisungen", "state:conf2"]);
  });
  it("TOUT LE MONDE PALETTE (tous les fragments seedPalette.*.js) : seules les clés chat:konv:… changent de clé de magasin (avant : state:<clé>)", () => {
    const w = paletteWelt({ stammdaten: {} }, import.meta.glob("../../**/seedPalette.*.js", { eager: true }));
    const avant = (k) => "state:" + k;   // la règle d'avant ma ligne ; urlaubKonto = cas spécial d'A (SONDER), inchangé par moi
    const geaendert = Object.keys(w.demoStates).map((k) => [k, (versenPlan({ paletteWelt: true, demoStates: { [k]: w.demoStates[k] } })[0] || [])[0]])
      .filter(([k, neu]) => neu && neu !== avant(k) && k !== "urlaubKonto").map(([k, neu]) => k + " : " + avant(k) + " → " + neu);
    expect(geaendert.length).toBeGreaterThan(0);   // la règle agit (au moins le fil Schicht-Chat BS-014)
    // B1-r6 : A (coque, paletteVersen) range aussi `abteilungChat` sous la clé de SON fil (chat:konv:a_<abt>_<ma>) : seule autre clé qui change, et c'est la sienne
    expect(geaendert.every((z) => /^(chat:konv:|abteilungChat : )/.test(z))).toBe(true);
    // les clés qui portent « : » dans le monde : listées, aucune autre que chat:konv:
    expect(Object.keys(w.demoStates).filter((k) => k.includes(":")).every((k) => /^chat:konv:/.test(k))).toBe(true);
  });
  it("B1-r8 (A lw6p) : chaque écran à l'heure de son image — à l'heure de heute-frei aucun groupe g-unt dans Für dich ; à l'heure Team il est là", () => {
    expect(paletteGruppenMeine(true, HEUTE_FREI_UHR).gruppen.filter((x) => x.typ === "unterweisung")).toEqual([]);
    expect(paletteGruppenMeine(true, TEAM_UHR).gruppen.filter((x) => x.typ === "unterweisung")).toHaveLength(1);
  });
});
