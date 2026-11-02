// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 6): die maId der
//  Erklärung kommt aus der SITZUNG, nie vom Aufrufer.
//
//  Runde 3 hatte `erklaerungAbgeben` eine `maId` des Aufrufers angenommen:
//  wer gezielt eine fremde ID mitschickte, konnte im Namen eines anderen
//  antworten. Jetzt legt die Hülle (App.jsx, Sitzung des Mitarbeiters) die
//  Mitarbeiter-ID in `setVerlaufAkteur`, und die Tür liest nur sie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as NK } from "../nichtkonformitaeten.js";

async function frage() {
  setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
  const { nichtkonformitaet: n } = await NK.erfassen({ herkunft: "kontrolle", titel: "Treffpunkt falsch",
    ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" },
    jetzt: "2026-10-05T08:00:00.000Z" });
  const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel",
    name: "Adel Muster", frage: "Welchen Treffpunkt hast du bekommen?" });
  return { n, e };
}

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · maId aus der Sitzung", () => {
  it("eine fremde maId des Aufrufers öffnet nichts", async () => {
    const { n, e } = await frage();
    setVerlaufAkteur({ name: "Bert Beispiel", drole: "mitarbeiter", maId: "ma-bert" });
    const r = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Nicht ich.",
      von: "Bert Beispiel", maId: "ma-adel" });
    expect(r.refus && r.refus.code).toBe("nicht_angefragt");
  });

  it("die maId der Sitzung zählt — auch nach einer Namenskorrektur", async () => {
    const { n, e } = await frage();
    setVerlaufAkteur({ name: "Adel Mustermann", drole: "mitarbeiter", maId: "ma-adel" });
    const r = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Süd." });
    expect(r.refus).toBeUndefined();
  });

  it("die Hülle legt die Mitarbeiter-ID in die Sitzung, zeilenneutral", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const zeile = app.split("\n").find((z) => z.includes('rolle:"mitarbeiter",drole:"mitarbeiter"') && z.includes("setVerlaufAkteur"));
    expect(zeile, "die Sitzungszeile des Mitarbeiters").toBeTruthy();
    expect(zeile).toMatch(/maId:/);
    const ui = readFileSync("src/modules/audit/components/MaNkErklaerungen.jsx", "utf8");
    expect(ui, "der Bildschirm schickt keine maId mehr").not.toMatch(/maId: person\.maId/);
  });
});
