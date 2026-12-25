// ============================================================
//  K7 (25.12.2026) — aucun geste perdu avant le pont des Abläufe (pontHoerer.js). Le pont descend après l'écran ; un « Ja » donné tout de suite
//  attend dans une petite file et repart UNE fois. Rouge sans la file (les trois premiers bancs : 0 signal). Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("../../verlaufGanzAus.js", () => ({ verlaufGanzAus: () => true }));
import { PONT_VERLAUF, PONT_RPC, PONT_REPO } from "../pont.gen.js";
import { PONT_DOMAENEN } from "../pontDomaenen/index.js";
import * as H from "../pontHoerer.js";
import { pontInstallieren, repoUmhuellen, meldenMitGesten } from "../pont.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { seriellesRepository } from "../../storage.js";
import { mitWache } from "../../torwache.js";
import { depotTuer } from "../../depotTuer1225.js";

const KARTE = { "concept:vernetzung_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:pont_1218": "an" };
const V = Object.keys(PONT_VERLAUF)[0], R = Object.keys(PONT_RPC)[0], SCHL = Object.keys(PONT_REPO).find((k) => k.startsWith("fuhrpark")) || Object.keys(PONT_REPO)[0], [O, M] = SCHL.split(".");
const warte = () => new Promise((r) => setTimeout(r, 5));
const bald = async (n) => { for (let i = 0; i < 40 && gemeldet.length < n; i += 1) await warte(); await warte(); };
let gemeldet;
const melden = async (e) => { gemeldet.push(e.ref); return { ok: true }; };
const clientNeu = (antwort = { data: { id: "R1" }, error: null }) => ({ rufe: 0, rpc() { this.rufe += 1; return { then: (ok, nein) => Promise.resolve(antwort).then(ok, nein) }; } });
const depotNeu = (f = async () => ({ id: "D1" })) => seriellesRepository("k7:banc", { [M]: f });
const lader = (obj) => ({ [O]: async () => ({ [O]: obj }) });
const an = (o = {}) => H.pontKarteGekommen(KARTE, () => pontInstallieren({ client: clientNeu(), melden, domaenen: {}, lader: {}, ...o }));
beforeEach(() => { H._bancPontLeeren(); akteurLeserSetzen(null); gemeldet = []; });

describe("avant le pont : gardé, puis rejoué une seule fois", () => {
  it("un signal direct (Verlauf)", async () => {
    H.pontGemeldet("verlauf", V, { ref: "FRUEH" }); expect(gemeldet).toEqual([]);
    await an(); await bald(1);
    expect(gemeldet).toEqual(PONT_VERLAUF[V].map(() => "hand:FRUEH"));
    H.pontKarteGekommen(KARTE); await warte(); expect(gemeldet.length).toBe(PONT_VERLAUF[V].length);
  });
  it("un RPC suivi : la requête part une fois, le signal aussi ; après le pont, encore une fois chacun", async () => {
    const c = H.pontFruehRpc(clientNeu()), n = PONT_RPC[R].length;
    expect(await c.rpc(R, { ref: "X" })).toEqual({ data: { id: "R1" }, error: null });
    await an({ client: c }); await bald(n); expect([c.rufe, gemeldet.length]).toEqual([1, n]);
    await c.rpc(R, { ref: "Y" }); await bald(2 * n); expect([c.rufe, gemeldet.length]).toEqual([2, 2 * n]);
  });
  it("une méthode de dépôt ; après le pont, encore une fois", async () => {
    const d = depotNeu(), n = PONT_REPO[SCHL].length;
    expect(await d[M]("D1")).toEqual({ id: "D1" });
    await an({ lader: lader(d) }); await bald(n); expect(gemeldet.length).toBe(n);
    await d[M]("D1"); await bald(2 * n); expect(gemeldet.length).toBe(2 * n);
  });
  it("un geste parti avant et fini après la pose : une fois", async () => {
    let fertig; const d = depotNeu(() => new Promise((r) => { fertig = r; })), n = PONT_REPO[SCHL].length;
    const p = d[M]("D1"); await warte(); await an({ lader: lader(d) }); await warte(); expect(gemeldet.length).toBe(0);
    fertig({ id: "D1" }); await p; await bald(n); expect(gemeldet.length).toBe(n);
  });
  it("un dépôt gardé par mitWache dans un dépôt en série : une fois, pas deux", async () => {
    const d = mitWache(depotNeu(), () => null), n = PONT_REPO[SCHL].length;
    await d[M]("D1"); await an({ lader: lader(d) }); await bald(n); expect(gemeldet.length).toBe(n);
  });
  it("deux gestes : dans l'ordre", async () => {
    H.pontGemeldet("verlauf", V, { ref: "A" }); H.pontGemeldet("verlauf", V, { ref: "B" }); await an(); await bald(2);
    expect([...new Set(gemeldet)]).toEqual(["hand:A", "hand:B"]);
  });
});

describe("ce qui ne part pas", () => {
  it("clé AUS : la file est vidée et rien n'est plus gardé ; la clé rallumée ne rejoue rien d'ancien", async () => {
    H.pontGemeldet("verlauf", V, { ref: "ALT" }); expect(H.pontWartet()).toBe(1);
    H.pontKarteGekommen({ ...KARTE, "vernetzung:pont_1218": "aus" }); expect(H.pontWartet()).toBe(0);
    H.pontGemeldet("verlauf", V, { ref: "ALT" }); await depotNeu()[M]("D1"); await warte(); expect(H.pontWartet()).toBe(0);
    await an(); await warte(); expect(gemeldet).toEqual([]);
  });
  it("carte pas encore lue (null) : la file attend", () => { H.pontGemeldet("verlauf", V, {}); H.pontKarteGekommen(null); expect(H.pontWartet()).toBe(1); });
  it("un échec, un refus, un geste du Zwilling", async () => {
    const c = H.pontFruehRpc(clientNeu({ data: null, error: { message: "x" } })), tot = depotNeu(async () => { throw new Error("x"); }), gut = depotNeu();
    await c.rpc(R, {}); await expect(tot[M]()).rejects.toThrow("x");
    await H.alsZwilling(async () => { await gut[M]("D1"); await H.pontFruehRpc(clientNeu()).rpc(R, {}); H.pontGemeldet("verlauf", V, {}); });
    await warte(); expect(H.pontWartet()).toBe(0);
  });
  it("un autre compte entre-temps : le geste du premier ne part pas sous son nom", async () => {
    let wer = { id: "A" }; akteurLeserSetzen(() => wer); H.pontGemeldet("verlauf", V, { ref: "VON-A" });
    wer = { id: "B" }; H.pontGemeldet("verlauf", V, { ref: "VON-B" }); await an(); await bald(1);
    expect([...new Set(gemeldet)]).toEqual(["hand:VON-B"]);
  });
  it("la file est petite ; une méthode ou un RPC non suivi n'est pas touché", async () => {
    for (let i = 0; i < H.FRUEH_MAX + 50; i += 1) H.pontGemeldet("verlauf", V, {}); expect(H.pontWartet()).toBe(H.FRUEH_MAX); H._bancPontLeeren();
    const f = async () => 1, o = H.pontFrueh({ irgendwas: f, wert: 3 }); expect(o.irgendwas).toBe(f); expect(o.wert).toBe(3);
    await H.pontFruehRpc(clientNeu()).rpc("irgendein_rpc", {}); expect(H.pontWartet()).toBe(0);
  });
});

describe("les branchements", () => {
  it("les noms gardés ici sont ceux du pont, ni plus ni moins", () => {
    const zeilen = Object.values(PONT_DOMAENEN).flat();
    expect([...H.PONT_RPC_NAMEN].sort()).toEqual([...new Set([...Object.keys(PONT_RPC), ...zeilen.filter((e) => e.rpc).map((e) => e.rpc)])].sort());
    expect([...H.PONT_METHODEN].sort()).toEqual([...new Set([...Object.keys(PONT_REPO).map((k) => k.split(".")[1]), ...zeilen.filter((e) => e.objekt).map((e) => e.methode)])].sort());
  });
  it("chaque dépôt suivi garde ses gestes dès sa naissance", async () => {
    const paare = new Map(); const { PONT_LADER } = await import("../pont.gen.js");
    for (const k of Object.keys(PONT_REPO)) { const [o, m] = k.split("."); paare.set(k, [PONT_LADER[o], o, m]); }
    for (const e of Object.values(PONT_DOMAENEN).flat()) if (e.objekt) paare.set(`${e.objekt}.${e.methode}`, [e.lader, e.objekt, e.methode]);
    const ohne = []; for (const [k, [l, o, m]] of paare) { const obj = (await l())[o]; if (obj && obj[m] && !H.pontFruehAm(obj, m)) ohne.push(k); }
    expect(ohne).toEqual([]);
  }, 60000);
  it("une méthode remplacée par une plus large : un geste, un signal", async () => {
    const d = depotNeu(), eng = H.pontRoh(d[M]); d[M] = async (...a) => ({ ...(await eng(...a)), mehr: 1 }); H.pontFrueh(d); await d[M]("D1"); await warte(); expect(H.pontWartet()).toBe(1);
  });
  it("une porte (gros dépôt) pas encore arrivée : le pont attend le vrai dépôt au lieu de le manquer", async () => {
    const echt = depotNeu(), t = depotTuer(async () => { await warte(); return { [O]: echt }; }), tuer = t.objekt(O);
    const r = await repoUmhuellen(lader(tuer), {}); expect(r.fehlt).not.toContain(SCHL);
    H.pontHoererSetzen((art, name) => { gemeldet.push(name); }); await tuer[M]("D1"); await warte(); expect(gemeldet).toEqual([SCHL]);
  });
  it("les gestes des suites sont chargés avant le premier signal", async () => {
    const reihe = []; await meldenMitGesten({}, { laden: async () => { await warte(); reihe.push("gesten"); }, melden: async () => { reihe.push("signal"); } }); expect(reihe).toEqual(["gesten", "signal"]);
  });
});
