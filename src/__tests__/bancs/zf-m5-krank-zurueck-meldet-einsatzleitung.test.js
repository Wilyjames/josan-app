// ZF-m5 (B.zf01, 07.11.2026 ; T41 · P1 P17) — la reprise/annulation d'un Krank accordé prévient l'Einsatzleitung
// que la personne redevient disponible (pendant de ZF-05). Sous read_from["zeit:zf_mineurs"]. Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) })); import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */
const gesendet = [];
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { sende: vi.fn(async (n) => { gesendet.push(n); return { ok: true }; }) } }));
vi.mock("../../modules/verwaltung/repository.js", () => ({
  verwaltungRepository: { urlaubVerbuchen: vi.fn(async () => ({ tage: 1 })), urlaubStornieren: vi.fn(async () => ({ tage: 1 })),
    einsatzFreigabeAnfordern: vi.fn(async () => ({})) } }));
let geplant = [];
vi.mock("../../lib/woche.js", async (orig) => ({ ...(await orig()), einsaetzeImZeitraum: () => geplant }));

const { abwesenheitWirkung } = await import("../../modules/abwesenheit/wirkung.js");
const { ZF_MINEURS_SCHALTER } = await import("../../modules/zeitbefund/zfMineurs.js"); beforeEach(() => schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))));   /* 22.11.2026 · n°1051 : depuis 6b2936236a (lohn:gruppe_maid_1122, T2a), abwesenheit → lohn/logic → lohnGruppeMaId.js importe backendFlag : son chargement (import dynamique ci-dessus, APRÈS la pose de la l.6) repose le lecteur de l app (readFromKarte, carte vide) par-dessus celui du banc. Le banc le repose avant chaque cas, comme p103-auswirkungen-urlaub. */
const data = { stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] }, weeks: [] };
const k = { id: "k1", typ: "krank", name: "Anna Muster", maId: "m-1", von: "2026-11-10", bis: "2026-11-10", status: "genehmigt", quelle: "buero" };
const el = () => gesendet.filter((n) => n.an === "dispo:einsatzleiter");
const eineSchicht = () => [{ id: "2026-11-09_0_1_0", baustelle: "Musterstrecke", datum: "2026-11-10" }];

describe("ZF-m5 · Krank zurückgenommen (AN)", () => {
  beforeEach(() => { gesendet.length = 0; geplant = eineSchicht(); schalter.clear(); schalter.add(ZF_MINEURS_SCHALTER); });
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

describe("ZF-m5 · AUS : rien de nouveau", () => {
  beforeEach(() => { gesendet.length = 0; geplant = eineSchicht(); schalter.clear(); });
  it("Krank effacé sur un jour planifié : aucune cloche « wieder verfügbar »", async () => {
    await abwesenheitWirkung({ vorher: k, nachher: null, data, antraege: [] });
    expect(el().filter((n) => String(n.titel || "").includes("zurückgenommen"))).toEqual([]);
  });
});
