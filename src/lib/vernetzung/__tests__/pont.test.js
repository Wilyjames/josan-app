// ============================================================
//  LOT 56 (18.12.2026, B) — le pont, sans base : registre, oreille, trois points de passage, clé AUS.
//   ① registre : à jour (--check), exclusif, un écrivain par Ablauf, jamais la paie, jamais l'écrivain trop large ;
//   ② clé AUS (ou maîtresse/V7 AUS) : pont.js pas chargé, oreille vide, logEreignis ne signale rien ;
//   ③ Verlauf : logEreignis signale son `aktion` (même journal éteint) ; le Zwilling (alsZwilling) : rien ;
//   ④ RPC : la requête part UNE fois, la réponse revient intacte ; erreur → rien ; RPC hors registre : non touché ;
//   ⑤ dépôts : la méthode enveloppée rend la même valeur ; échec / exception / Zwilling → rien ; objet gelé → laissé ;
//   ⑥ pontMelden : chaque Ablauf du registre reçoit ereignisMelden({ art: "ablauf_ende", ref: "hand:…", ablauf, objekt }).
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("../../verlaufGanzAus.js", () => ({ verlaufGanzAus: () => true }));   // le journal éteint : logEreignis n'écrit rien ici
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_LADER } from "../pont.gen.js";
import { pontKarteGekommen, pontGemeldet, pontHoererSetzen, pontHoert, alsZwilling, _bancPontLeeren } from "../pontHoerer.js";
import { pontMelden, pontObjekt, pontZiele, rpcUmhuellen, repoUmhuellen, pontInstallieren } from "../pont.js";
import { logEreignis } from "../../verlauf.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const KARTE = { "concept:vernetzung_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:pont_1218": "an" };
const warte = () => new Promise((r) => setTimeout(r, 0));
let gehoert;
beforeEach(() => { _bancPontLeeren(); gehoert = []; });
const ohr = () => pontHoererSetzen((...a) => { gehoert.push(a); });

describe("LOT 56 · ① le registre", () => {
  it("à jour, exclusif, un écrivain par Ablauf, jamais la paie ni l'écrivain trop large", () => {
    execFileSync("node", ["scripts/vernetzung/pont-bauen.mjs", "--check"], { cwd: process.cwd() });
    const alle = [...Object.values(PONT_VERLAUF), ...Object.values(PONT_RPC), ...Object.values(PONT_REPO)].flat();
    expect(alle.length).toBe(new Set(alle).size);
    expect(alle.length).toBeGreaterThanOrEqual(60);   // LOT 57 : 92 → 67, les fins de retour sorties
    for (const a of alle) expect(ABLAUF_DOMAENE[a], a).toBeTruthy();
    for (const k of [...Object.keys(PONT_VERLAUF), ...Object.keys(PONT_RPC), ...Object.keys(PONT_REPO)]) expect(k).not.toMatch(/lohn/i);
    expect(PONT_REPO["planungRepository.writeWeekZusammengefuehrt"]).toBeUndefined();
    for (const n of Object.keys(PONT_LADER)) expect(String(PONT_LADER[n])).not.toMatch(/modules\/lohn|lib\/lohn/);
    for (const k of Object.keys(PONT_REPO)) expect(PONT_LADER[k.split(".")[0]], k).toBeTypeOf("function");
  });
});

describe("LOT 56 · ② clé AUS", () => {
  it("rien n'est chargé ; l'oreille reste vide ; logEreignis ne signale rien", async () => {
    const laden = vi.fn(async () => ohr());
    for (const k of [null, {}, { ...KARTE, "vernetzung:pont_1218": "aus" }, { ...KARTE, "vernetzung:ereignis_1217": undefined }, { ...KARTE, "concept:vernetzung_1217": "aus" }]) {
      expect(pontKarteGekommen(k, laden)).toBe(null);
    }
    expect(laden).not.toHaveBeenCalled(); expect(pontHoert()).toBe(false);
    await logEreignis({ aktion: Object.keys(PONT_VERLAUF)[0], akteur: "Banc", rolle: "chefin", ref: "R-0" });
    expect(gehoert).toEqual([]);
  });
  it("AN : installé une fois ; repassé AUS : l'oreille se vide", async () => {
    const laden = vi.fn(async () => ohr());
    await pontKarteGekommen(KARTE, laden); await pontKarteGekommen(KARTE, laden);
    expect(laden).toHaveBeenCalledTimes(1); expect(pontHoert()).toBe(true);
    pontKarteGekommen({ ...KARTE, "vernetzung:pont_1218": "aus" }, laden);
    expect(pontHoert()).toBe(false);
    pontKarteGekommen(KARTE, laden);   // de retour à AN : l'oreille revient, rien n'est rechargé
    expect(pontHoert()).toBe(true); expect(laden).toHaveBeenCalledTimes(1);
  });
});

describe("LOT 56 · ③ Verlauf", () => {
  it("logEreignis signale son aktion et son entrée ; le Zwilling : rien", async () => {
    ohr();
    const aktion = Object.keys(PONT_VERLAUF)[0];
    await logEreignis({ aktion, akteur: "Banc", rolle: "chefin", domaene: "app", ref: "R-1", details: { id: "R-1", monat: "2026-12" } });
    expect(gehoert.length).toBe(1);
    expect(gehoert[0][0]).toBe("verlauf"); expect(gehoert[0][1]).toBe(aktion); expect(gehoert[0][2]).toMatchObject({ ref: "R-1", aktion });
    await alsZwilling(() => logEreignis({ aktion, akteur: "Zwilling", rolle: "chefin", ref: "R-2" }));
    expect(gehoert.length).toBe(1);
  });
});

describe("LOT 56 · ④ RPC", () => {
  const name = Object.keys(PONT_RPC)[0];
  const client = () => {
    const c = { aufrufe: 0 };
    c.rpc = (n, args) => { c.aufrufe += 1; const fail = args && args.fail; return { then: (ok, nein) => Promise.resolve(fail ? { data: null, error: { code: "42501" } } : { data: { id: "S-1" }, error: null }).then(ok, nein), single() { return this; } }; };
    return c;
  };
  it("une requête, réponse intacte ; signalée ; erreur → rien ; hors registre → non touché ; Zwilling → rien", async () => {
    ohr(); const c = client(); expect(rpcUmhuellen(c)).toBe(true); expect(rpcUmhuellen(c)).toBe(false);
    const r = await c.rpc(name, { p_id: "X-1" });
    expect(r).toEqual({ data: { id: "S-1" }, error: null }); expect(c.aufrufe).toBe(1);
    expect(gehoert).toEqual([["rpc", name, { p_id: "X-1" }, { id: "S-1" }]]);
    await c.rpc(name, { p_id: "X-2", fail: true }); expect(gehoert.length).toBe(1);
    const fremd = c.rpc("gibt_es_nicht_im_register", {}); expect(fremd.then).toBeTypeOf("function"); await fremd; expect(gehoert.length).toBe(1);
    await alsZwilling(() => c.rpc(name, { p_id: "X-3" })); expect(gehoert.length).toBe(1);
  });
});

describe("LOT 56 · ⑤ dépôts", () => {
  const schluessel = Object.keys(PONT_REPO)[0]; const [obj, methode] = schluessel.split(".");
  it("même valeur ; signalé ; échec, exception, Zwilling → rien ; objet gelé laissé", async () => {
    ohr();
    const repo = { [methode]: vi.fn(async (x) => (x === "kaputt" ? { ok: false } : x === "wirft" ? Promise.reject(new Error("x")) : { id: x, ok: true })) };
    const gefroren = Object.freeze({ [methode]: async () => ({}) });
    const r = await repoUmhuellen({ [obj]: async () => ({ [obj]: repo }) }, {});
    expect(r.gesetzt).toBe(1);
    expect(await repo[methode]("A-1")).toEqual({ id: "A-1", ok: true }); await warte();
    expect(gehoert).toEqual([["repo", schluessel, ["A-1"], { id: "A-1", ok: true }]]);
    await repo[methode]("kaputt"); await expect(repo[methode]("wirft")).rejects.toThrow("x"); await warte();
    await alsZwilling(() => repo[methode]("A-2")); await warte();
    expect(gehoert.length).toBe(1);
    expect((await repoUmhuellen({ [obj]: async () => ({ [obj]: gefroren }) }, {})).fehlt).toContain(schluessel);
  });
});

describe("LOT 56 · ⑥ pontMelden", () => {
  it("chaque Ablauf du registre reçoit son signal de fin, avec la référence et l'objet", async () => {
    const melden = vi.fn(async () => ({ lief: true, folgen: [] }));
    const aktion = Object.keys(PONT_VERLAUF).find((k) => PONT_VERLAUF[k].length === 1);
    const r = await pontMelden("verlauf", aktion, { ref: "R-9", details: { id: "R-9", monat: "2026-12", tief: { x: 1 } } }, undefined, melden);
    expect(r.length).toBe(1);
    expect(melden).toHaveBeenCalledWith({ art: "ablauf_ende", ref: "hand:R-9", ablauf: PONT_VERLAUF[aktion][0], objekt: { id: "R-9", monat: "2026-12", ref: "R-9" } });
    expect(await pontMelden("verlauf", "gibt_es_nicht", {}, undefined, melden)).toEqual([]);
    expect(await pontMelden("repo", Object.keys(PONT_REPO)[0], ["A"], { ok: false }, melden)).toEqual([]);
    expect(pontObjekt("rpc", { p_id: "P-1", p_monat: "2026-12" }, { id: "Z" })).toEqual({ ref: "P-1", objekt: { id: "Z", monat: "2026-12" } });
    expect(pontObjekt("repo", [{ id: "O-1", tag: "2026-12-14" }], { ok: true })).toEqual({ ref: "O-1", objekt: { id: "O-1", tag: "2026-12-14", ok: true } });
    expect(pontZiele("rpc", "gibt_es_nicht")).toEqual([]);
  });
  it("pontInstallieren : l'oreille mène à pontMelden (melden injecté)", async () => {
    const melden = vi.fn(async () => ({ lief: true, folgen: [] }));
    const c = { rpc: () => ({ then: (ok) => Promise.resolve({ data: null, error: null }).then(ok) }) };
    const r = await pontInstallieren({ lader: {}, client: c, melden, domaenen: {} });
    expect(r).toMatchObject({ rpc: true, gesetzt: 0 });
    const aktion = Object.keys(PONT_VERLAUF)[0];
    pontGemeldet("verlauf", aktion, { ref: "R-5" }, undefined, false); await warte(); await warte();
    expect(melden).toHaveBeenCalledTimes(PONT_VERLAUF[aktion].length);
  });
});
