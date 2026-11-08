// R3.3 Etappe 2 · Inhaber-Entscheid (1) — Das Ablegen des Lohnkosten-Aggregats
// wurde in `useRentabilitaet` mit `.catch(() => {})` geschluckt. Gemessen
// (Runde 2, PGlite): die Rolle „lohn“ hat die Sätze, der Client-Wächter
// `schreiben.kosten` verweigert aber — der Statistiker las danach für immer
// „Lohn fehlt“, und niemand erfuhr warum. Rechte bleiben unverändert; der
// Fehler wird jetzt SICHTBAR (Hinweis am Rentabilitäts-Schirm).
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import * as lk from "../lohnkosten.js";

const ICI = dirname(fileURLToPath(import.meta.url));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); lk._ablageVersuchtLeeren(); });   // R3.4 : un essai par période et page

describe("R3.3 E2 (1) — die verweigerte Lohn-Ablage wird gemeldet", () => {
  // 27.10.2026 R3.3 Inhaber-Entscheid (schreiben.lohnkosten_ablage) : die Rolle lohn legt jetzt ab ;
  // der sichtbare Fehler wird an einer Rolle OHNE das Recht geprüft (statistiker).
  it("lohnkostenAblegen rendert den Grund statt zu werfen (Rolle ohne Recht: statistiker)", async () => {
    expect(typeof lk.lohnkostenAblegen).toBe("function");
    setVerlaufAkteur({ name: "Statistik", rolle: "Statistiker", drole: "statistiker" });
    const r = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
    expect(r.geschrieben).toBe(false);
    expect(r.fehler).toMatch(/Berechtigung/);
  });
  it("Lohn legt ab (Inhaber-Entscheid 27.10.2026)", async () => {
    setVerlaufAkteur({ name: "Lohnbüro", rolle: "Lohn", drole: "lohn" });
    const r = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
    expect(r.geschrieben).toBe(true);
  });
  it("Geschäftsführung legt ab", async () => {
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    const r = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
    expect(r.geschrieben).toBe(true);
    expect(r.fehler).toBeFalsy();
  });
  it("der Schirm schluckt nichts mehr und zeigt den Hinweis", () => {
    const src = readFileSync(join(ICI, "..", "components", "StatistikBereich.jsx"), "utf8");
    expect(src).not.toMatch(/hinterlegen\([^)]*\)[^;]*\.catch\(\(\) => \{\}\)/s);
    expect(src).toMatch(/lohnkostenAblegen\(/);
    expect(src).toMatch(/Lohnkosten konnten nicht für die Statistik abgelegt werden/);
  });
});
