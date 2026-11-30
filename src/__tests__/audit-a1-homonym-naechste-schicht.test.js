// AUDIT A1 (30.11.2026) — BANC ROUGE : la liste des Schichten du formulaire
// d'Antrag (AntragModal) et le calendrier ICS « Wecker laden » lisent la personne par le NOM, alors que la clé
// ma:homonym_rest_maid_1121 est « an » en production et que Smart / Sakra-Mappe lisent déjà par maId
// (lib/homonymRestMaId.js naechsteSchichtenVon). Deux fiches au même nom : chacun voit la Schicht de l'autre.
// Sites : src/modules/maDesign2/plan/Plan.jsx:167 → lib/woche.js:1400 buildICS (nextShifts par nom), src/legacy/App.jsx:20067 (AntragModal shifts), src/lib/woche.js:1400/1437 (ICS).
// DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { nextShifts, buildICSWecker } from "../lib/woche.js";
import { naechsteSchichtenVon } from "../lib/homonymRestMaId.js";
import { _readFromFuerBank } from "../data/backendFlag.js";

const NAME = "Max Probe";
const JETZT = new Date("2026-09-28T04:00:00.000Z");
const leer = () => Array.from({ length: 7 }, () => ({}));
function welt() {
  const kasten = (titel, pd) => { const t = leer(); t[2] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" };
    return { titles: ["", "", titel, "", "", "", ""], days: t, pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? pd : {})) }] }; };
  return { weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
    blocks: [kasten("Baustelle Nord", { gemeldet: NAME, maId: "m1", funktion: "100 SI" }),
      kasten("Baustelle Süd", { gemeldet: NAME, maId: "m2", funktion: "100 SI" })] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }, { id: "m2", name: NAME }] } };
}
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
afterEach(() => _readFromFuerBank(null));

describe("AUDIT A1 · homonymes : la prochaine Schicht du Plan MA", () => {
  it("la règle par maId existe et sépare les deux fiches (clé an, comme en prod)", () => {
    _readFromFuerBank({ "ma:homonym_rest_maid_1121": "an", "mae:client": "an" });
    expect(naechsteSchichtenVon(welt(), NAME, "m1", JETZT).map((s) => s.baustelle)).toEqual(["Baustelle Nord"]);
    expect(nextShifts(welt(), NAME, JETZT).map((s) => s.baustelle).sort()).toEqual(["Baustelle Nord", "Baustelle Süd"]);
  });
  it("« Wecker laden » (Plan.jsx:167) ne pose pas la Schicht de l'homonyme dans le calendrier", () => {
    _readFromFuerBank({ "ma:homonym_rest_maid_1121": "an", "mae:client": "an" });
    // correctif A1 : Plan.jsx:167 passe `{ maId: me && me.id }` (4ᵉ argument) ; sans maId, la lecture par le nom d'hier
    const ics = buildICSWecker(NAME, welt(), {}, { maId: "m1" });
    expect(ics).toContain("Baustelle Nord");
    expect(ics).not.toContain("Baustelle Süd");   // ROUGE : la Schicht de m2 entre chez m1, avec ses trois rappels
    const ics2 = buildICSWecker(NAME, welt(), {}, { maId: "m2" });
    expect(ics2).toContain("Baustelle Süd"); expect(ics2).not.toContain("Baustelle Nord");
  });
  it("le formulaire d'Antrag (AntragModal) propose les Schichten de LA personne", () => {
    const q = lies("src/legacy/App.jsx");
    expect(q).not.toMatch(/shifts=\{nextShifts\(data,name\)/);   // ROUGE : Tausch/Urlaub proposent la Schicht de l'autre
  });
});
