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
    const g = paletteGruppenMeine(true).gruppen.find((x) => x.typ === "unterweisung");
    expect(g).toMatchObject({ typ: "unterweisung", frist: "2026-11-10", thema: "Arbeiten im Gleisbereich" }); expect(g.offen).toBeGreaterThan(0);
  });
  it("gruppen.js : la source palette passe AVANT le magasin de démo, et seulement si elle rend quelque chose", () => {
    expect(readFileSync(join(R, "chat/gruppen.js"), "utf8")).toMatch(/async meine\(\) \{\n\s+const pal = paletteGruppenMeine\(\); if \(pal\) return pal;/);
  });
  it("paletteVersen : « chat:konv:… » et « state:… » sont les clés du magasin ; « conf2 » reste state:conf2", () => {
    const k = versenPlan({ paletteWelt: true, demoStates: { "chat:konv:b_x": { messages: [] }, "state:team-unterweisungen": { items: [] }, conf2: { a: 1 } } }).map((p) => p[0]);
    expect(k).toEqual(["chat:konv:b_x", "state:team-unterweisungen", "state:conf2"]);
  });
});
