// fix:v2_wochenplan_selbst_1221 — src/lib/v2Zufuhr.js `v2WocheLaden` : le Wochenplan lu par le chemin de l'app (index → fenêtre
// passée/courante/suivante → wochenLesen en LECTURE PURE basis:false), base SIMULÉE (jamais la vraie). Échec → null.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";

const listWeeks = vi.fn();
const wochenLesen = vi.fn();
const sGet = vi.fn();
const sSet = vi.fn();
vi.mock("../../data/repositories/planung.js", () => ({ planungRepository: { listWeeks: (...a) => listWeeks(...a) }, wochenLesen: (...a) => wochenLesen(...a) }));
vi.mock("../storage.js", async (orig) => ({ ...(await orig()), sGet: (...a) => sGet(...a), sSet: (...a) => sSet(...a) }));

import { v2WocheLaden } from "../v2Zufuhr.js";

const woche = (tag, monday) => ({ tag, monday, blocks: [] });
const DB = { "app:stammdaten": { mitarbeiter: [{ id: "e01", name: "Person A" }] }, "state:verf": { x: 1 }, "state:antraege": [], "state:qualis": [] };
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-21T10:00:00Z"));
  listWeeks.mockReset(); wochenLesen.mockReset(); sGet.mockReset(); sSet.mockReset();
  sGet.mockImplementation(async (k, d) => (k in DB ? DB[k] : d));
});
afterAll(() => vi.useRealTimers());

describe("v2WocheLaden", () => {
  it("lit la semaine passée, la courante, la suivante — en lecture pure — et choisit la semaine du jour", async () => {
    listWeeks.mockResolvedValue(["01.06-07.06.26", "14.12-20.12.26", "21.12-27.12.26", "28.12-03.01.27", "26.04-02.05.27", "21.12-27.12.26"]);
    wochenLesen.mockImplementation(async (tags) => tags.map((t) => woche(t, { "14.12-20.12.26": "2026-12-14T11:00:00.000Z", "21.12-27.12.26": "2026-12-21T11:00:00.000Z", "28.12-03.01.27": "2026-12-28T11:00:00.000Z" }[t])));
    const r = await v2WocheLaden();
    expect(wochenLesen).toHaveBeenCalledTimes(1);
    expect(wochenLesen.mock.calls[0][0]).toEqual(["14.12-20.12.26", "21.12-27.12.26", "28.12-03.01.27"]);
    expect(wochenLesen.mock.calls[0][1]).toEqual({ basis: false, werfen: true });
    expect(r.weeks.map((w) => w.tag)).toEqual(["14.12-20.12.26", "21.12-27.12.26", "28.12-03.01.27"]);
    expect(r.week.tag).toBe("21.12-27.12.26");
    expect(r.sd).toBe(DB["app:stammdaten"]);
    expect(r.verf).toBe(DB["state:verf"]);
    expect(sSet).not.toHaveBeenCalled();
  });
  it("index illisible ou refusé → null (nicht gelesen)", async () => {
    listWeeks.mockResolvedValue(null);
    expect(await v2WocheLaden()).toBe(null);
    listWeeks.mockRejectedValue(new Error("42501"));
    expect(await v2WocheLaden()).toBe(null);
    expect(wochenLesen).not.toHaveBeenCalled();
  });
  it("lecture d'une semaine en échec → null, jamais une semaine vide inventée", async () => {
    listWeeks.mockResolvedValue(["21.12-27.12.26"]);
    wochenLesen.mockRejectedValue(new Error("réseau"));
    expect(await v2WocheLaden()).toBe(null);
  });
  it("index lu, aucune semaine dans la fenêtre → weeks [] (lu), week null", async () => {
    listWeeks.mockResolvedValue(["01.06-07.06.26"]);
    const r = await v2WocheLaden();
    expect(r.weeks).toEqual([]);
    expect(r.week).toBe(null);
    expect(wochenLesen).not.toHaveBeenCalled();
  });
});

// ---------- étape 2 : v2VertretungLaden (chemin de l'écran Vertretungsplan, base simulée) ----------
const vertretungAn = vi.fn();
const planLesen = vi.fn();
vi.mock("../../modules/tagesbericht/schalter.js", () => ({ tagesberichtVertretungAn: (...a) => vertretungAn(...a) }));
vi.mock("../../modules/tagesbericht/repository.js", () => ({ vertretungRepository: { planLesen: (...a) => planLesen(...a) } }));
import { v2VertretungLaden } from "../v2Zufuhr.js";

describe("v2VertretungLaden", () => {
  beforeEach(() => { vertretungAn.mockReset(); planLesen.mockReset(); });
  it("clé de l'app éteinte : rien demandé, null", async () => {
    vertretungAn.mockReturnValue(false);
    expect(await v2VertretungLaden()).toBe(null);
    expect(planLesen).not.toHaveBeenCalled();
  });
  it("allumée : la période de l'écran (lundi + 11 jours), projetée par planProjizieren", async () => {
    vertretungAn.mockReturnValue(true);
    planLesen.mockResolvedValue({ von: "2026-12-21", bis: "2027-01-01", funktionen: [], tage: [] });
    const r = await v2VertretungLaden();
    expect(planLesen).toHaveBeenCalledWith({ von: "2026-12-21", bis: "2027-01-01" });
    expect(r && typeof r === "object").toBe(true);
    expect(sSet).not.toHaveBeenCalled();
  });
  it("refus du serveur ({ fehler }) ou échec → null (nicht gelesen)", async () => {
    vertretungAn.mockReturnValue(true);
    planLesen.mockResolvedValue({ fehler: "Keine Berechtigung", code: "42501" });
    expect(await v2VertretungLaden()).toBe(null);
    planLesen.mockRejectedValue(new Error("réseau"));
    expect(await v2VertretungLaden()).toBe(null);
  });
});

// ---------- étape 3 : v2BestaetigungLaden (porte de confirmation, base simulée) ----------
const torLesen = vi.fn();
const confList = vi.fn();
vi.mock("../woche.js", async (orig) => ({ ...(await orig()), bestaetigungsTorLesen: (...a) => torLesen(...a) }));
vi.mock("../../modules/bestaetigung/repository.js", () => ({ bestaetigungRepository: { list: (...a) => confList(...a) } }));
import { v2BestaetigungLaden } from "../v2Zufuhr.js";
import { appTorTeil, appTorSetzen, _appTorLeeren } from "../../modules/v2/kern/appTor.js";

describe("v2BestaetigungLaden", () => {
  beforeEach(() => { torLesen.mockReset(); confList.mockReset(); _appTorLeeren(); });
  it("porte déjà chargée par l'app : le résultat est posé, rien n'est relu", async () => {
    torLesen.mockReturnValue({ conf: {}, conf2: {} });
    expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(true);
    expect(appTorTeil("bestaetigungsTorGeladen")).toBe(true);
    expect(confList).not.toHaveBeenCalled();
  });
  it("porte pas encore chargée : le chemin de l'app (bestaetigungRepository.list de la semaine) ; il pose le résultat", async () => {
    torLesen.mockReturnValue(null);
    confList.mockImplementation(async () => { appTorSetzen({ bestaetigungsTorGeladen: true }); return { conf: {}, conf2: {} }; });
    expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(true);
    expect(confList).toHaveBeenCalledWith("21.12-27.12.26");
    expect(sSet).not.toHaveBeenCalled();
  });
  it("échec de lecture, ou pas de semaine : false, le résultat n'est pas posé (Bestätigung « nicht gelesen », jamais 100 %)", async () => {
    torLesen.mockReturnValue(null);
    confList.mockRejectedValue(new Error("réseau"));
    expect(await v2BestaetigungLaden("21.12-27.12.26")).toBe(false);
    expect(await v2BestaetigungLaden(null)).toBe(false);
    expect(appTorTeil("bestaetigungsTorGeladen")).toBe(null);
  });
});
