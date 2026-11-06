// AUDIT ZEITERFASSUNG · ZF-05 (Majeur, notification) — un Krank saisi PAR LE BUREAU
// (« telefonisch gemeldet », App.jsx:13281 telErfassen ; ou Zeiterfassung.jsx:623
// abwesenheitEintragen), accordé sur-le-champ, sur un jour où l'homme est planifié :
// la suite unique `abwesenheitWirkung` ne sonne PAS l'Einsatzleitung. Le même Krank
// déclaré par le MA sonne `dispo:einsatzleiter` en « kritisch » (App.jsx:19688).
// Wortlaut, grand scénario n°3 : « MA-07 déclare Krank → Einsatzleitung = kritisch ».
// DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";

const gesendet = [];
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { sende: vi.fn(async (n) => { gesendet.push(n); return { ok: true }; }) } }));
vi.mock("../../modules/verwaltung/repository.js", () => ({
  verwaltungRepository: { urlaubVerbuchen: vi.fn(async () => ({ tage: 1 })), einsatzFreigabeAnfordern: vi.fn(async () => ({})) } }));
vi.mock("../../lib/woche.js", async (orig) => ({ ...(await orig()),
  einsaetzeImZeitraum: () => [{ id: "2026-11-09_0_1_0", baustelle: "Musterstrecke", datum: "2026-11-10" }] }));

const { abwesenheitWirkung } = await import("../../modules/abwesenheit/wirkung.js");
const data = { stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] }, weeks: [] };

describe("ZF-05 · Krank telefonisch, Schicht geplant", () => {
  beforeEach(() => { gesendet.length = 0; });
  it("témoin : un Urlaub accordé sur un jour planifié sonne l'Einsatzleitung", async () => {
    const u = { id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-10", bis: "2026-11-10", status: "genehmigt" };
    await abwesenheitWirkung({ vorher: null, nachher: u, data, antraege: [u], herkunft: "telefon" });
    expect(gesendet.some((n) => n.an === "dispo:einsatzleiter")).toBe(true);
  });
  it("un Krank accordé (téléphone) sur un jour planifié sonne l'Einsatzleitung", async () => {
    const k = { id: "k1", typ: "krank", name: "Anna Muster", maId: "m-1", von: "2026-11-10", bis: "2026-11-10", status: "genehmigt", quelle: "buero" };
    await abwesenheitWirkung({ vorher: null, nachher: k, data, antraege: [k], herkunft: "telefon" });
    expect(gesendet.filter((n) => n.an === "dispo:einsatzleiter").length).toBeGreaterThan(0);   // prod : 0
  });
});
