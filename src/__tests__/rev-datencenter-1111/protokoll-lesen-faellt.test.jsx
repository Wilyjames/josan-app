// ============================================================
//  REV-DATENCENTER 1111 · A4 — LA LECTURE DU PROTOCOLE DES CHANTIERS
//  SUPPRIMÉS PEUT TOMBER.
//
//  `sGet(BAUSTELLE_DELETE_AUDIT_KEY)` partait sans `catch` : magasin hors
//  ligne → promesse rejetée sans témoin (« Unhandled Rejection »), et une
//  réponse tardive écrivait l'état d'un écran déjà quitté. Attendu : rien ne
//  remonte, le protocole reste vide ; après le démontage, rien n'est écrit.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest"; import process from "node:process";

const welt = vi.hoisted(() => ({ dz: {}, effekte: [], lesen: null }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  const r = reactDoppel(await orig());
  return { ...r, useEffect: (f) => { welt.effekte.push(f); } };
});
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: (k, d) => (k === "state:baustelle_delete_audit" ? welt.lesen() : Promise.resolve(d)) }));
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));

const { krochen, krochenNeu, rendern } = await import("../mod-datencenter-1111/_werkbank.js");
const { BAUSTELLE_DELETE_AUDIT_KEY } = await import("../../lib/baustelleCascade.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const tick = () => new Promise((r) => setTimeout(r, 0));
beforeEach(() => { krochenNeu(); welt.effekte = []; welt.dz = {}; });

/** Lance l'effet qui lit le protocole (celui qui appelle `sGet`). */
async function effekteStarten() {
  const aufraeumen = [];
  for (const f of welt.effekte) { let r; try { r = f(); } catch { /* autre effet, hors sujet */ } if (typeof r === "function") aufraeumen.push(r); }
  return aufraeumen;
}

describe("A4 · le protocole se lit sans faire tomber l'écran", () => {
  it("magasin en panne : aucune promesse rejetée ne remonte", async () => {
    const rejets = [];
    const h = (e) => rejets.push(e);
    process.on("unhandledRejection", h);
    welt.lesen = () => Promise.reject(new Error("offline"));
    rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole: "lnb" });
    await effekteStarten();
    await tick(); await tick();
    process.off("unhandledRejection", h);
    expect(rejets.map(String)).toEqual([]);
  });

  it("réponse après le démontage : l'état n'est plus écrit", async () => {
    let geben;
    welt.lesen = () => new Promise((r) => { geben = r; });
    rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole: "lnb" });
    const vorher = krochen.zustaende.map((x) => x);
    const auf = await effekteStarten();
    auf.forEach((f) => f());
    geben([{ id: "p1" }]);
    await tick();
    expect(krochen.zustaende.some((z) => Array.isArray(z) && z.some((x) => x && x.id === "p1"))).toBe(false);
    expect(krochen.zustaende.length).toBe(vorher.length);
  });
});
it("la clé du banc est celle du protocole", () => expect(BAUSTELLE_DELETE_AUDIT_KEY).toBe("state:baustelle_delete_audit"));
