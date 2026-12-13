// N4 (13.12) · app-A MOYEN — wirkung.js:101,127,145,163 · ausDurchfuehrung.js:45 : une cloche Krank/Urlaub
// tombée n'est plus muette. Avant : `.catch(() => {})`, personne ne savait que l'Einsatzleitung/Verwaltung
// n'était pas prévenue.
import { describe, it, expect, vi, beforeEach } from "vitest";
const netz = { tombe: true, gesendet: [] };
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: {
  sende: vi.fn(async (n) => { if (netz.tombe) throw new Error("Failed to fetch"); netz.gesendet.push(n); return n; }) } }));
vi.mock("../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: {
  urlaubVerbuchen: vi.fn(async () => ({ tage: 2 })), einsatzFreigabeAnfordern: vi.fn(async () => ({})) } }));
vi.mock("../../modules/zeitbefund/zfMineurs.js", () => ({ zfMineursAn: () => true }));
vi.mock("../../modules/abwesenheit/repository.js", () => ({ abwesenheitTor: { erfassen: vi.fn(async () => ({ ok: true })) } }));
vi.mock("../../lib/woche.js", async (orig) => ({ ...(await orig()), einsaetzeImZeitraum: () => [{ baustelle: "B1", datum: "2026-11-16" }] }));
import { urlaubGenehmigtWirkung, krankImUrlaubWirkung, krankGeplantWirkung, krankZurueckWirkung } from "../../modules/abwesenheit/wirkung.js";
import { krankAusDurchfuehrung } from "../../modules/abwesenheit/ausDurchfuehrung.js";
import { KRANK_DF_GLOCKE_NICHT_GESENDET } from "../../modules/abwesenheit/krankDfTexte.js";

const ruhe = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); };
const DATA = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Kim Bank" }] }, weeks: [] };
const URLAUB = { id: "u1", typ: "urlaub", art: "Urlaub", maId: "m1", name: "Kim Bank", von: "2026-11-16", bis: "2026-11-17", status: "genehmigt" };
const KRANK = { id: "k1", typ: "krank", maId: "m1", name: "Kim Bank", von: "2026-11-16", bis: "2026-11-17", status: "genehmigt" };
const nichtGesendet = (calls, wem) => calls.some(([t, art]) => art === "warn" && /Benachrichtigung an/.test(t) && t.includes(wem) && /nicht gesendet/.test(t));

describe("cloches Krank/Urlaub — l'envoi tombé se dit", () => {
  beforeEach(() => { netz.tombe = true; netz.gesendet = []; vi.spyOn(console, "warn").mockImplementation(() => {}); });
  it("Urlaub genehmigt — Einsatz freigeben? (wirkung.js:101) → « Benachrichtigung an die Einsatzleitung nicht gesendet »", async () => {
    const sage = vi.fn(); await urlaubGenehmigtWirkung(URLAUB, { data: DATA, sage }); await ruhe();
    expect(nichtGesendet(sage.mock.calls, "die Einsatzleitung")).toBe(true);
  });
  it("Krank im genehmigten Urlaub (l.127) → Verwaltung ET Lohnbüro nommés", async () => {
    const sage = vi.fn();
    const r = krankImUrlaubWirkung({ ...KRANK, id: "k2" }, { antraege: [URLAUB], sage }); await ruhe();
    expect(r.tage).toBeGreaterThan(0);
    expect(nichtGesendet(sage.mock.calls, "die Verwaltung")).toBe(true);
    expect(nichtGesendet(sage.mock.calls, "das Lohnbüro")).toBe(true);
  });
  it("Neu: Krankmeldung, kritisch (l.145) → Einsatzleitung nommée", async () => {
    const sage = vi.fn(); krankGeplantWirkung(KRANK, { data: DATA, sage }); await ruhe();
    expect(nichtGesendet(sage.mock.calls, "die Einsatzleitung")).toBe(true);
  });
  it("Krankmeldung zurückgenommen (l.163) → Einsatzleitung nommée", async () => {
    const sage = vi.fn(); krankZurueckWirkung(KRANK, { data: DATA, sage }); await ruhe();
    expect(nichtGesendet(sage.mock.calls, "die Einsatzleitung")).toBe(true);
  });
  it("envoi réussi : aucun avertissement", async () => {
    netz.tombe = false;
    const sage = vi.fn(); krankGeplantWirkung(KRANK, { data: DATA, sage }); await ruhe();
    expect(sage.mock.calls.some(([t]) => /nicht gesendet/.test(t))).toBe(false);
    expect(netz.gesendet.length).toBe(1);
  });
  it("Krankmeldung aus Durchführung (ausDurchfuehrung.js:45) → `benachrichtigt: false`", async () => {
    const r = await krankAusDurchfuehrung({ name: "Kim Bank", tag: "2026-11-16" });
    expect(r.angelegt).toBe(true);
    expect(r.benachrichtigt).toBe(false);
    netz.tombe = false;
    expect((await krankAusDurchfuehrung({ name: "Kim Bank", tag: "2026-11-17" })).benachrichtigt).toBeUndefined();
  });
  it("le constat le dit à l'écran (Durchführung-Board et Zeiterfassung)", async () => {
    const { readFileSync } = await import("node:fs");
    const board = readFileSync("src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx", "utf8");
    const ze = readFileSync("src/modules/zeitbefund/components/Zeiterfassung.jsx", "utf8");
    const repo = readFileSync("src/modules/durchfuehrung/repository.js", "utf8");
    expect(repo).toMatch(/kr\.benachrichtigt === false \? \{ benachrichtigt: false \}/);
    expect(board).toMatch(/km\.benachrichtigt === false\) toast && toast\(tt\(KRANK_DF_GLOCKE_NICHT_GESENDET\), "warn"\)/);
    expect(ze).toMatch(/km\.benachrichtigt === false\) sage\(tt\(KRANK_DF_GLOCKE_NICHT_GESENDET\), "warn"\)/);
    expect(KRANK_DF_GLOCKE_NICHT_GESENDET).toMatch(/^⚠ Benachrichtigung an die Verwaltung nicht gesendet/);
  });
});
