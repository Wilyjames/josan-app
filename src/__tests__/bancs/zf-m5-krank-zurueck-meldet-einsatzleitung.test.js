// ZF-m5 (B.zf01, 07.11.2026) — la reprise/annulation d'un Krank accordé prévient l'Einsatzleitung que la
// personne redevient disponible (pendant de ZF-05). Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";

const gesendet = [];
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { sende: vi.fn(async (n) => { gesendet.push(n); return { ok: true }; }) } }));
vi.mock("../../modules/verwaltung/repository.js", () => ({
  verwaltungRepository: { urlaubVerbuchen: vi.fn(async () => ({ tage: 1 })), urlaubStornieren: vi.fn(async () => ({ tage: 1 })),
    einsatzFreigabeAnfordern: vi.fn(async () => ({})) } }));
let geplant = [{ id: "2026-11-09_0_1_0", baustelle: "Musterstrecke", datum: "2026-11-10" }];
vi.mock("../../lib/woche.js", async (orig) => ({ ...(await orig()), einsaetzeImZeitraum: () => geplant }));

const { abwesenheitWirkung } = await import("../../modules/abwesenheit/wirkung.js");
const data = { stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] }, weeks: [] };
const k = { id: "k1", typ: "krank", name: "Anna Muster", maId: "m-1", von: "2026-11-10", bis: "2026-11-10", status: "genehmigt", quelle: "buero" };
const el = () => gesendet.filter((n) => n.an === "dispo:einsatzleiter");

describe("ZF-m5 · Krank zurückgenommen", () => {
  beforeEach(() => { gesendet.length = 0; geplant = [{ id: "2026-11-09_0_1_0", baustelle: "Musterstrecke", datum: "2026-11-10" }]; });
  it("Krank effacé sur un jour planifié : l'Einsatzleitung apprend que la personne est de nouveau disponible", async () => {
    await abwesenheitWirkung({ vorher: k, nachher: null, data, antraege: [] });
    expect(el().length).toBe(1);
    expect(el()[0].id).toBe("antrag:k1");   // même affaire que la Krankmeldung : remplace la cloche « kritisch »
    expect(el()[0].prioritaet).not.toBe("kritisch");
  });
  it("Krank storniert (statut) : même cloche", async () => {
    await abwesenheitWirkung({ vorher: k, nachher: { ...k, status: "storniert" }, data, antraege: [] });
    expect(el().length).toBe(1);
  });
  it("témoin : sans Schicht planifiée, rien", async () => {
    geplant = [];
    await abwesenheitWirkung({ vorher: k, nachher: null, data, antraege: [] });
    expect(el()).toEqual([]);
  });
});
