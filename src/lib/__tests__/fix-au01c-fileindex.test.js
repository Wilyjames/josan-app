// ============================================================
//  FAUTE-ARBEITSUNFALL-01c (audit métier 12.11, fiche m1/audit-ba04-1112 @331c2b615e) — 13.11.2026, M2.s-lib37.
//  `saveFile` ajoutait TOUT id à state:fileindex, l'index commun lu par les 15 profils Dispo : une photo
//  d'accident « unfall-<uuid> » y était listée, l'id disant lui-même « accident ».
//  CORRECTION, sous l'interrupteur AUS read_from["arbeitsunfall:unfall_ohne_fileindex"] (src/lib/files.js) :
//    AN  → un id « unfall-… » est déposé (file:<id>) mais n'entre PAS dans l'index ; tout autre id : inchangé.
//    AUS → identique à la prod (le banc jumeau fix-au01c-fileindex-aus.test.js joue le VRAI backendFlag).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi, onTestFinished } from "vitest";

const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ schalterAn: (k) => KARTE[k] === "an" }));

const { MEM, setDemo, sGet } = await import("../storage.js");
const { saveFile, dateiIndexieren, dateiIndexNachholen, UNFALL_OHNE_INDEX_SCHALTER } = await import("../files.js");
const { FILEINDEX_KEY } = await import("../fileindex.js");

const ID = "unfall-11111111-2222-4333-8444-555555555555";
const blob = (n) => ({ name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4" + n });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); Object.keys(KARTE).forEach((k) => delete KARTE[k]); });

describe("01c · sous AN, la photo d'accident n'est pas listée dans state:fileindex", () => {
  it("le nom de l'interrupteur est celui de la fiche", () => {
    expect(UNFALL_OHNE_INDEX_SCHALTER).toBe("arbeitsunfall:unfall_ohne_fileindex");
  });

  it("AN : le binaire est déposé, l'id « unfall-… » n'est PAS dans l'index, les autres y sont", async () => {
    KARTE[UNFALL_OHNE_INDEX_SCHALTER] = "an";
    expect(await saveFile(ID, blob("u"))).toBe(ID);
    await saveFile("au-krank-1", blob("k"));
    expect(MEM["file:" + ID], "le dépôt lui-même n'est pas touché").toBeTruthy();
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx).toEqual(["au-krank-1"]);
    expect(JSON.stringify(idx)).not.toContain("unfall-");
  });

  it("AN : dateiIndexieren rend false (non indexé exprès) et n'écrit rien", async () => {
    KARTE[UNFALL_OHNE_INDEX_SCHALTER] = "an";
    expect(await dateiIndexieren(ID)).toBe(false);
    expect(MEM[FILEINDEX_KEY]).toBeUndefined();
  });

  it("AN : la ligne différée hors ligne n'est pas rattrapée pour « unfall-… », et la file continue", async () => {
    KARTE[UNFALL_OHNE_INDEX_SCHALTER] = "an";
    const ls = new Map(), vorher = globalThis.localStorage;   // magasin de l'appareil, en mémoire (le banc tourne sans DOM)
    globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) };
    onTestFinished(() => { globalThis.localStorage = vorher; });
    globalThis.localStorage.setItem("dateiindex:nachholen", JSON.stringify([ID, "danach-1"]));
    const rest = await dateiIndexNachholen();
    expect(rest).toEqual([]);
    expect(JSON.parse(ls.get("dateiindex:nachholen"))).toEqual([]);
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["danach-1"]);
  });

  it("AN : seul le PRÉFIXE compte — « xunfall-1 » ou « Unfall-1 » restent indexés", async () => {
    KARTE[UNFALL_OHNE_INDEX_SCHALTER] = "an";
    await saveFile("xunfall-1", blob("x"));
    await saveFile("Unfall-1", blob("y"));
    expect((await sGet(FILEINDEX_KEY, [])).sort()).toEqual(["Unfall-1", "xunfall-1"]);
  });

  it("AUS (clé absente ou autre valeur que « an ») : l'id « unfall-… » est indexé comme aujourd'hui", async () => {
    await saveFile(ID, blob("u"));
    KARTE[UNFALL_OHNE_INDEX_SCHALTER] = "ein";
    await saveFile("unfall-2", blob("v"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([ID, "unfall-2"]);
  });
});
