// P051-F3 / P051-F4 (parcours 051, routés par M1.c-durch) — part zeitbefund de la Durchführung.
// F4 : la porte zeitbefund transmet à `durchfuehrungRepository.setzen` le statut que l'écran voyait (`gesehen`).
// F3 : la porte rend la pièce de `setzen` telle quelle — `krankmeldung: { angelegt:false }` arrive à l'écran
//      (Zeiterfassung : toast KRANKMELDUNG_NICHT_ANGELEGT). MONDE INVENTÉ.
import { describe, it, expect, beforeEach, vi } from "vitest";

const appels = [];
vi.mock("../../durchfuehrung/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, durchfuehrungRepository: { ...echt.durchfuehrungRepository,
    list: async () => ({}),
    setzen: async (a) => { appels.push(a); return { st: a.status, unveraendert: false, krankmeldung: { angelegt: false, grund: "403 (erfunden)" } }; } } };
});
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { MEM, setDemo, setGlobalDemo } = await import("../../../lib/storage.js");
const { zeitbefundRepository, KRANKMELDUNG_NICHT_ANGELEGT } = await import("../repository.js");
const { readFileSync } = await import("node:fs");

const BASIS = { sid: "sid-p051", tag: "2026-11-09", schichtDatum: "2026-11-09", person: { name: "Muster, Erika (erfunden)" },
  ort: { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 0 }, akteur: "EL (erfunden)", rolle: "einsatzleiter" };

beforeEach(() => { appels.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("P051-F4 · `gesehen` voyage jusqu'à la porte de la Durchführung", () => {
  it("avec `erwartet` : setzen reçoit `gesehen`", async () => {
    await zeitbefundRepository.durchfuehrungSetzen({ ...BASIS, status: "durchgefuehrt", erwartet: "offen" });
    expect(appels[0].gesehen).toBe("offen");
  });
  it("sans `erwartet` : rien n'est ajouté (appelant d'avant)", async () => {
    await zeitbefundRepository.durchfuehrungSetzen({ ...BASIS, status: "durchgefuehrt" });
    expect("gesehen" in appels[0]).toBe(false);
  });
});

describe("P051-F3 · la Krankmeldung manquée arrive à l'écran", () => {
  it("la porte rend `krankmeldung` de setzen", async () => {
    const r = await zeitbefundRepository.durchfuehrungSetzen({ ...BASIS, status: "nicht_durchgefuehrt", grundId: "krank", notiz: "krank (erfunden)", erwartet: "offen" });
    expect(r.eintrag.krankmeldung).toEqual({ angelegt: false, grund: "403 (erfunden)" });
  });
  it("l'écran la dit (Zeiterfassung : toast « Krankmeldung nicht angelegt »)", () => {
    expect(KRANKMELDUNG_NICHT_ANGELEGT).toMatch(/^Krankmeldung nicht angelegt/);
    const vue = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(vue).toMatch(/r\.eintrag\.krankmeldung; if \(km && !km\.angelegt\) sage\(tt\(KRANKMELDUNG_NICHT_ANGELEGT\), "err"\)/);
  });
});
