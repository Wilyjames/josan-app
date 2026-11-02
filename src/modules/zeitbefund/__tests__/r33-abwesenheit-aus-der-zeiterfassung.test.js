// R3.3 — „Abwesenheit über einen Zeitraum“ (Zeiterfassung):
//  ① der Eintrag trug kein `erstellt`: die Antragsliste zeigte „Invalid Date“,
//    und „Meine Anträge“ (MaAntraege) stürzte beim Sortieren ab
//    (b.erstellt.localeCompare → TypeError, weißer Schirm beim Mitarbeiter);
//  ② „anna meier“ (andere Schreibweise) buchte Urlaub und Lohn, aber der
//    Wochenplan sah die Person weiter als verfügbar.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { zeitbefundRepository } = await import("../repository.js");
const { abwesenheitPerson, ABWESENHEIT_PERSON_UNBEKANNT } = await import("../zeiterfassung.js");
const { buildAbsences, isAbsent } = await import("../../../lib/woche.js");

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ZE = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("R3.3 ① Abwesenheit aus der Zeiterfassung hat ein Erstelldatum", () => {
  it("die Tür schreibt erstellt", async () => {
    const e = await zeitbefundRepository.abwesenheitEintragen({ person: { name: "Anna Meier" },
      art: "Urlaub", von: "2026-11-02", bis: "2026-11-04", akteur: "Lena Lohn", rolle: "lohn", kanal: "lohn" });
    expect(e.erstellt).toBe(e.ts);
    expect(isNaN(new Date(e.erstellt))).toBe(false);
    const liste = await sGet("state:antraege", []);
    expect(liste[0].erstellt).toBeTruthy();
  });
  it("„Meine Anträge“ sortiert auch alte Einträge ohne erstellt, ohne abzustürzen", () => {
    const i = APP.indexOf("const meine=antraege.filter(a=>gleicherName(a.name,name)).sort(");
    expect(i).toBeGreaterThan(0);
    const zeile = APP.slice(i, APP.indexOf("\n", i));
    const cmp = zeile.slice(zeile.indexOf(".sort(") + 6, zeile.lastIndexOf(");"));
    const sortiere = new Function(`return ${cmp}`)();
    const alt = [{ id: "a", erstellt: "2026-10-01T08:00:00Z" }, { id: "z", ts: "2026-10-20T08:00:00Z" }, { id: "b", erstellt: "2026-10-10T08:00:00Z" }];
    expect(() => [...alt].sort(sortiere)).not.toThrow();
    expect([...alt].sort(sortiere).map((x) => x.id)).toEqual(["z", "b", "a"]);
    expect(APP).not.toContain("new Date(a.erstellt).toLocaleDateString(activeLocale())");
  });
});

describe("R3.3 ② der Name wird über die Stammdaten aufgelöst", () => {
  const sd = { mitarbeiter: [{ id: "m-anna", name: "Anna Meier" }] };
  it("andere Schreibweise → Schreibweise und ID der Akte", () => {
    expect(abwesenheitPerson(sd, "anna meier")).toEqual({ name: "Anna Meier", maId: "m-anna", fehler: "" });
  });
  it("unbekannter Name wird benannt abgelehnt", () => {
    expect(abwesenheitPerson(sd, "Anan Meier").fehler).toBe(ABWESENHEIT_PERSON_UNBEKANNT);
  });
  it("ohne geladene Stammdaten bleibt die Eingabe", () => {
    expect(abwesenheitPerson({}, "anna meier")).toEqual({ name: "anna meier", maId: null, fehler: "" });
  });
  it("mit der Akte-Schreibweise sperrt der Wochenplan den Tag", () => {
    const p = abwesenheitPerson(sd, "anna meier");
    const abs = buildAbsences([{ name: p.name, typ: "urlaub", art: "Urlaub", status: "genehmigt", von: "2026-11-02", bis: "2026-11-04" }]);
    expect(isAbsent(abs, "Anna Meier", new Date(2026, 10, 3))).toBeTruthy();
  });
  it("der Schirm gibt Name und maId aus der Akte an die Tür", () => {
    expect(ZE).toContain("const person = abwesenheitPerson(data && data.stammdaten, eingabeName);");
    expect(ZE).toContain("abwesenheitEintragen({ person: { name }, maId: person.maId, art,");
  });
});
