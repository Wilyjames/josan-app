// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ① la panne d'un Mitarbeiter (kosten: null) se corrige.
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { isoDay } from "../../lib/dates.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const inTagen = (t) => isoDay(new Date(Date.now() + t * 86400000));
const wagen = (kennzeichen, extra = {}) => fuhrparkRepository.speichern({ kennzeichen, typ: "auto", tuevBis: inTagen(400), ...extra });

describe("① la panne d'un Mitarbeiter se corrige (kosten: null n'est pas « null »)", () => {
  // `zahl` est locale à l'écran (un .jsx n'exporte que des composants) : on la
  // lit dans la source et on la joue telle quelle — l'idiome de la maison
  // (bugs947/l07/S134-S136, S136-S138), qui tourne en node, sans DOM.
  const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
  const i = SRC.indexOf("const zahl = (s) =>");
  const corps = SRC.slice(i, SRC.indexOf("\n};", i) + 2);
  const zahl = new Function("clean", "return " + corps.slice(corps.indexOf("(s)")))((x) => String(x ?? "").replace(/\s+/g, " ").trim());

  it("un champ jamais rempli se lit « vide », pas NaN", () => {
    expect(zahl(null)).toBe(null);
    expect(zahl(undefined)).toBe(null);
    expect(zahl("")).toBe(null);
    // et rien d'autre ne bouge
    expect(zahl("1.234,56")).toBe(1234.56);
    expect(zahl("12.5")).toBe(12.5);
    expect(zahl(380.5)).toBe(380.5);
    expect(zahl(0)).toBe(0);
  });

  it("le geste entier : Panne gemeldet → ✎ → Speichern passe la porte", async () => {
    const fz = await wagen("MOD-P 1");
    const panne = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "m1", maName: "Mara Muster", beschreibung: "Reifen platt" });
    expect(panne.kosten).toBe(null);
    // ce que fait l'écran : `setForm({ ...e })`, puis `ereignisSpeichern({ ...form, kosten: zahl(form.kosten) })`
    const form = { ...panne, beschreibung: "Reifen vorne links platt" };
    const neu = await fuhrparkRepository.ereignisSpeichern({ ...form, kosten: zahl(form.kosten) });
    expect(neu.beschreibung).toBe("Reifen vorne links platt");
    expect(neu.panneStatus).toBe("gemeldet");
  });
});
