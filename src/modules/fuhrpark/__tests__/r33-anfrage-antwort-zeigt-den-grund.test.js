// ============================================================
//  R33 · FUHRPARK — « ANFRAGE BEANTWORTEN » ZEIGTE DEN GRUND NICHT.
//
//  Rolle Fuhrpark (und GF/Admin), Ansicht Fahrzeugliste, Karte « Fahrzeug-
//  Anfragen der Mitarbeiter » → « ✓ Beantworten ». Die Box las `a.text` ;
//  die Anfrage trägt aber `grund` (fahrzeugAnfrageStellen). Wer antwortete,
//  sah in der Box nur den Namen, nicht wofür das Fahrzeug gebraucht wird.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("R33 — die Antwort-Box zeigt, wofür das Fahrzeug gebraucht wird", () => {
  it("die Anfrage trägt grund, keinen text", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "m1", maName: "Marlène", grund: "Baustelle Alzey, Mo–Fr" });
    const a = ((await fuhrparkRepository.uebersicht()).fahrzeugAnfragen || [])[0];
    expect(a.grund).toBe("Baustelle Alzey, Mo–Fr");
    expect(a.text).toBeUndefined();
  });
  it("die Box liest grund", () => {
    const src = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
    const box = src.slice(src.indexOf('titel: tt("Anfrage beantworten")'), src.indexOf('okLabel: tt("Antworten & erledigen")'));
    expect(box).toMatch(/details: a\.grund/);
  });
});
