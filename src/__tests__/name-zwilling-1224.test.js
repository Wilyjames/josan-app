// Chef, 23.12.2026, 23:57 et 24.12., 00:01 : l'ancien Planspiel (la ville) s'appelle « Digitaler Zwilling » ; la page du Ressort (Übersicht, Kalender, Berichte …) « Leitwerk ».
// Un nouveau texte avec un ancien nom rend ce banc rouge : node scripts/name-zwilling.mjs --schreiben
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { umbenennen } from "../../scripts/name-zwilling.mjs";
import { MODUL_KARTE } from "../modules/zwillingRegler/etape5/modulKarte.js";
import { ZWILLING_TITEL } from "../modules/tagesbericht/schalter.js";
const WURZEL = join(import.meta.dirname, "..", ".."), SEITE = join(WURZEL, "public/planspiel-fassung");

describe("les noms « Digitaler Zwilling » et « Leitwerk »", () => {
  it("aucun texte lisible de l'app ne donne encore un ancien nom à la ville", () => {
    let aus = "";
    try { aus = execFileSync("node", ["scripts/name-zwilling.mjs", "--alles"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1e8 }); } catch (e) { aus = String(e.stdout || e.message); }
    expect(aus.split("\n").filter((z) => z.startsWith("neu | ") && !/__tests__|\.test\./.test(z))).toEqual([]);
    expect(aus).toMatch(/davon 0 in der App/);
  }, 90000);
  it("la page du Ressort s'appelle « Leitwerk », dans le menu, sur sa ligne et dans la page de la ville", () => {
    expect(MODUL_KARTE.tagesberichte_team.modul).toBe("Leitwerk"); expect(ZWILLING_TITEL).toBe("Leitwerk");
    const direkt = readFileSync(join(SEITE, readdirSync(SEITE).find((f) => /^direkt-[0-9a-f]{8}\.js$/.test(f))), "utf8");
    expect(direkt).toMatch(/tagesberichte_team: \['chart', 'Leitwerk'/);
  });
  it("la ville : son titre, et aucun ancien nom dans l'entête", () => {
    const seite = readFileSync(join(SEITE, "stadt.html"), "utf8") + readFileSync(join(SEITE, "direkt.html"), "utf8");
    expect(seite).toContain("Digitaler Zwilling"); expect(seite.replace(/planspiel-fassung/g, "")).not.toMatch(/Leitwerk|Planspiel/);
  });
  it("l'article et la terminaison suivent", () => {
    for (const [alt, neu] of [["Das Leitwerk rechnet neu.", "Der Digitale Zwilling rechnet neu."], ["im Leitwerk ansehen", "im Digitalen Zwilling ansehen"], ["öffne das Planspiel", "öffne den Digitalen Zwilling"],
      ["die Zeit des Leitwerks", "die Zeit des Digitalen Zwillings"], ["Leitwerk öffnen", "Digitalen Zwilling öffnen"], ["für das Leitwerk", "für den Digitalen Zwilling"]]) expect(umbenennen(alt), alt).toBe(neu);
  });
});
