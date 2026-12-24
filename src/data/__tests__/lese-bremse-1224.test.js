// MA-3 24.12.2026 — netz:lese_bremse_1224 : une source en panne est redemandée une seule fois, après 2, 4, 8, 10 s. Monde inventé, aucun réseau.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { leseBremse, leseBremseSchalterSetzen, leseBremseVergessen, quelleVon, familie, aufLeseWiederDa, _leseBremseGeste, _leseBremseStand, _leseBremseOnline, LESE_BREMSE_SCHALTER } from "../leseBremse.js";
import { leseWiederDaAnbinden } from "../../lib/leseWiederDa.js";
const U = "https://bank.test/rest/v1/", plan = (n) => U + "app_state?select=value&key=eq.plan%3Aweek%3AW" + n, chat = (n) => U + "app_state?select=value&key=eq.chat%3Akonv%3Ab_" + n;
let tot, rufe, netz, f;
const status = () => 500;
beforeEach(() => { vi.spyOn(Math, "random").mockReturnValue(0); _leseBremseGeste(0); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-24T06:00:00Z")); leseBremseVergessen(); leseBremseSchalterSetzen((k) => k === LESE_BREMSE_SCHALTER); tot = () => true; rufe = [];
  netz = vi.fn(async (u, o = {}) => { rufe.push(String(u) + (o.body || "")); return tot(String(u) + (o.body || "")) ? new Response('{"code":"57014"}', { status: status() }) : new Response("[]", { status: 200 }); }); f = leseBremse(netz); });
afterEach(() => { leseBremseVergessen(); leseBremseSchalterSetzen(null); vi.restoreAllMocks(); vi.useRealTimers(); });
const ruhe = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
describe("la source", () => {
  it("porte + famille ; une écriture n'en est pas une", () => {
    expect(quelleVon(plan(1), "GET").name).toBe("app_state|plan"); expect(quelleVon(U + "app_state?key=in.(plan:week:a,plan:index)", "GET").name).toBe("app_state|plan");
    expect(quelleVon(U + "rpc/kv_tabellen_lesen", "POST", '{"p_keys":["chat:konv:a","chat:konv:b"]}').name).toBe("rpc/kv_tabellen_lesen|chat");
    expect(quelleVon(U + "rpc/app_state_eigen_viele_lesen", "POST", '{"p_keys":["state:a","plan:index"]}').name).toBe("rpc/app_state_eigen_viele_lesen|gemischt");
    for (const [u, m, b] of [["rpc/plan_wochen_lesen", "POST", '{"p_tags":["W1"]}'], ["rpc/plan_woche_lesen", "POST", '{"p_tag":"W1"}'], ["plan_wochen?select=tag,monday", "GET"]]) expect(quelleVon(U + u, m, b).fam).toBe("plan");
    expect(quelleVon(U + "rpc/plan_woche_schreiben", "POST", "{}")).toBe(null); expect(quelleVon(U + "app_state", "POST", "{}")).toBe(null); expect(quelleVon(U + "app_state?key=eq.plan:index", "PATCH", "{}")).toBe(null);
    expect(familie("demo:state:conf")).toBe("state:conf"); expect(familie("chat:konv:x")).toBe("chat");
  });
});
describe("la panne", () => {
  it("AUS : le fetch d'hier, demande pour demande", async () => {
    leseBremseSchalterSetzen(() => false);
    for (let i = 0; i < 5; i++) await f(plan(i), {}); await ruhe(60000);
    expect(netz).toHaveBeenCalledTimes(5); expect(_leseBremseStand()).toEqual([]);
  });
  it("fermée : un essai après 2, 4, 8, 10 s, jamais en rafale, quel que soit le nombre de lecteurs", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); expect(netz).toHaveBeenCalledTimes(2);
    const viele = Promise.all([...Array(40)].map((_, i) => f(plan(i), {}))); await ruhe(1900); expect(netz).toHaveBeenCalledTimes(2);
    await ruhe(200); expect(netz).toHaveBeenCalledTimes(3); expect((await viele).every((r) => r.status === 500)).toBe(true);
    const zeiten = []; let n = 3; for (let s = 1; s <= 45; s++) { await Promise.all([f(plan(3), {}), f(plan(4), {})]); await ruhe(1000); if (netz.mock.calls.length > n) { zeiten.push(s); expect(netz.mock.calls.length).toBe(n + 1); n += 1; } }
    expect(zeiten.map((z, i) => z - (zeiten[i - 1] || 0))).toEqual([4, 8, 10, 10, 10]);
  });
  it("la porte de secours d'une famille tombée : une demande d'abord, les 190 autres attendent son résultat", async () => {
    await f(U + "rpc/kv_tabellen_lesen", { method: "POST", body: '{"p_keys":["chat:konv:a","chat:konv:b"]}' });
    const rs = await Promise.all([...Array(190)].map((_, i) => f(chat(i), {})));
    expect(netz).toHaveBeenCalledTimes(2); expect(rs.every((r) => r.status === 500)).toBe(true);
  });
  it("la famille a déjà attendu ses 2 s : la porte de secours tombée répond tout de suite, pas 2 s de plus", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(2100); const auf = f(U + "rpc/kv_tabellen_lesen", { method: "POST", body: '{"p_keys":["plan:week:a"]}' }); await auf;
    const zweite = f(U + "rpc/kv_tabellen_lesen", { method: "POST", body: '{"p_keys":["plan:week:a"]}' }); let da = 0; zweite.then(() => { da = Date.now(); }); const t0 = Date.now(); await ruhe(10); expect(da - t0).toBe(0); expect(netz).toHaveBeenCalledTimes(4);
  });
  it("la porte de secours répond : tout le monde passe", async () => {
    tot = (u) => u.includes("kv_tabellen_lesen"); await f(U + "rpc/kv_tabellen_lesen", { method: "POST", body: '{"p_keys":["chat:konv:a","chat:konv:b"]}' });
    const rs = await Promise.all([...Array(20)].map((_, i) => f(chat(i), {}))); expect(rs.every((r) => r.status === 200)).toBe(true); expect(netz).toHaveBeenCalledTimes(21);
  });
  it("une panne d'une seconde ne se voit pas", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); tot = () => false; const p = f(plan(3), {}); await ruhe(2100); expect((await p).status).toBe(200);
  });
  it("une seule clé tombée ne ferme qu'elle ; un refus n'est pas une panne", async () => {
    tot = (u) => u.includes("W1"); await f(plan(1), {}); expect((await f(plan(2), {})).status).toBe(200); expect((await f(plan(3), {})).status).toBe(200);
    netz.mockImplementation(async () => new Response("{}", { status: 403 })); await f(chat(1), {}); await f(chat(2), {}); await f(chat(3), {}); expect(netz).toHaveBeenCalledTimes(6);
  });
  it("chaque appareil attend un peu moins, au hasard : jamais plus de 10 s, jamais moins de 8", async () => {
    Math.random.mockReturnValue(1); await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(1500); expect(netz).toHaveBeenCalledTimes(2); await ruhe(200); expect(netz).toHaveBeenCalledTimes(3);
    await ruhe(3200 + 6400 + 50); expect(netz).toHaveBeenCalledTimes(5); await ruhe(7800); expect(netz).toHaveBeenCalledTimes(5); await ruhe(200); expect(netz).toHaveBeenCalledTimes(6);
  });
  it("les écritures ne sont jamais freinées", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(2100);
    const n = netz.mock.calls.length; await f(U + "rpc/plan_woche_schreiben", { method: "POST", body: "{}" }); expect(netz).toHaveBeenCalledTimes(n + 1);
  });
  it("le réseau rejette : le rejet est rendu, sans reprise de la bibliothèque", async () => {
    netz.mockImplementation(async () => { throw new TypeError("Failed to fetch"); });
    await expect(f(plan(1), {})).rejects.toThrow("Failed to fetch"); await expect(f(plan(2), {})).rejects.toThrow(); await ruhe(2100); const n = netz.mock.calls.length;
    await expect(f(plan(3), {})).rejects.toMatchObject({ message: "Failed to fetch", code: "ABORT_ERR" }); expect(netz).toHaveBeenCalledTimes(n);
  });
  it("la personne touche « Erneut laden » : un essai tout de suite, un seul", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(7500); const n = netz.mock.calls.length; await ruhe(3000);
    tot = () => false; _leseBremseGeste(); const rs = await Promise.all([f(plan(1), {}), f(plan(2), {}), f(plan(3), {})]);
    expect(rs.every((r) => r.status === 200)).toBe(true); expect(netz).toHaveBeenCalledTimes(n + 4);
  });
  it("un lecteur qui abandonne n'attend plus ; l'essai continue pour les autres", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); const c = new AbortController(), p = f(plan(3), { signal: c.signal }); const q = expect(p).rejects.toBeTruthy(); c.abort(); await q; tot = () => false;
    const r = f(plan(4), {}); await ruhe(2100); expect((await r).status).toBe(200);
  });
});
describe("le réseau revient", () => {
  const S = U + "app_state";
  it("la saisie part tout de suite, les lectures suivent par petits groupes, dans l'ordre", async () => {
    tot = () => false; vi.spyOn(Math, "random").mockReturnValue(0); _leseBremseOnline(); const alle = Promise.all([...Array(20)].map((_, i) => f(plan(i), {})));
    await f(S, { method: "POST", body: "{}" }); expect(rufe).toEqual([S + "{}"]);
    await ruhe(310); expect(netz).toHaveBeenCalledTimes(1 + 2); await ruhe(200); expect(netz).toHaveBeenCalledTimes(1 + 4); await ruhe(1700); expect(netz).toHaveBeenCalledTimes(21);
    expect((await alle).every((r) => r.status === 200)).toBe(true); expect(rufe[1]).toBe(plan(0));
  });
  it("tant qu'une saisie est en route : une seule lecture à la fois ; elle peut en avoir besoin, rien ne se bloque", async () => {
    tot = () => false; vi.spyOn(Math, "random").mockReturnValue(0); let fertig; const n0 = netz.getMockImplementation(); netz.mockImplementation((u, o = {}) => (o.method === "POST" ? new Promise((r) => { fertig = () => r(new Response("{}")); }) : n0(u, o)));
    _leseBremseOnline(); const p = f(S, { method: "POST", body: "{}" }); for (let i = 0; i < 10; i++) f(plan(i), {}); await ruhe(310); expect(rufe).toHaveLength(1); await ruhe(200); expect(rufe).toHaveLength(2); fertig(); await p; await ruhe(200); expect(rufe).toHaveLength(4);   // la saisie est arrivée : deux de nouveau
  });
  it("ce que la personne ouvre passe devant ; après quinze secondes, plus de queue ; clé éteinte, rien", async () => {
    tot = () => false; _leseBremseOnline(); _leseBremseGeste(); await f(plan(1), {}); expect(netz).toHaveBeenCalledTimes(1);
    await ruhe(17000); await f(plan(2), {}); expect(netz).toHaveBeenCalledTimes(2); leseBremseSchalterSetzen(() => false); _leseBremseOnline(); await f(plan(3), {}); expect(netz).toHaveBeenCalledTimes(3);
  });
  it("un lecteur qui abandonne libère sa place", async () => {
    tot = () => false; _leseBremseOnline(); const c = new AbortController(), p = expect(f(plan(1), { signal: c.signal })).rejects.toBeTruthy(); c.abort(); await p; await ruhe(2000); expect(netz).toHaveBeenCalledTimes(0);
  });
});
describe("le retour", () => {
  it("une panne d'une seconde : les soixante qui attendaient l'essai passent aussi par la queue, pas d'un coup", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); tot = () => false; const alle = Promise.all([...Array(60)].map((_, i) => f(plan(i), {}))); let max = 0, vor = netz.mock.calls.length;
    for (let i = 0; i < 45; i++) { await ruhe(100); max = Math.max(max, netz.mock.calls.length - vor); vor = netz.mock.calls.length; }
    expect(max).toBeLessThanOrEqual(9); expect((await alle).every((r) => r.status === 200)).toBe(true);
  });
  it("la source revient : cent lecteurs passent en quelques secondes, jamais plus de quarante par seconde, dans l'ordre", async () => {
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(2100); tot = () => false; await ruhe(4000); const n = netz.mock.calls.length, alle = Promise.all([...Array(100)].map((_, i) => f(plan(i), {})));
    await ruhe(1000); const m = netz.mock.calls.length - n; expect(m).toBeGreaterThanOrEqual(32); expect(m).toBeLessThanOrEqual(48); await ruhe(2000); expect((await alle).every((r) => r.status === 200)).toBe(true); expect(rufe[n]).toBe(plan(0));
  });
  it("l'essai réussit : la source s'ouvre et le dit une fois", async () => {
    const da = vi.fn(), ab = aufLeseWiederDa(da); await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(2100); tot = () => false; await ruhe(5000); ab();
    expect(da).toHaveBeenCalledTimes(1); expect(da.mock.calls[0][0].fam).toBe("plan"); expect(_leseBremseStand()).toEqual([]); const p = f(plan(9), {}); await ruhe(250); expect((await p).status).toBe(200);
  });
  it("une porte du plan répond : les autres portes essaient tout de suite, pas à la fin de leur attente (K7)", async () => {
    const rpc = () => f(U + "rpc/plan_wochen_lesen", { method: "POST", body: '{"p_tags":["W1"]}' }); await Promise.all([f(plan(1), {}), f(plan(2), {})]); await ruhe(3000); await rpc(); await ruhe(4200);
    tot = (u) => u.includes("plan_wochen_lesen"); const n = netz.mock.calls.length; await ruhe(100); while (_leseBremseStand().some((x) => x.k.startsWith("q:app_state"))) await ruhe(100);
    tot = () => false; const vor = netz.mock.calls.length; expect(vor).toBeGreaterThan(n); await ruhe(2100); expect(_leseBremseStand()).toEqual([]); const p = rpc(); await ruhe(250); expect((await p).status).toBe(200);
  });
  it("les clés tombées de la famille, les semaines et les lectures en erreur sont relues, rien d'autre", async () => {
    const erneut = vi.fn(async () => {}), planNeu = vi.fn(async () => {}), inv = vi.fn(async () => {});
    const ab = leseWiederDaAnbinden({ invalidateQueries: inv }, { lader: async () => [{ leseFehlerListe: () => [{ key: "plan:index" }, { key: "state:conf" }], leseFehlerFuer: () => ({}), leseFehlerErneut: erneut }, { wochenUngelesen: () => [], planGanzUngelesen: () => true, planNeuLesen: planNeu }] });
    await Promise.all([f(plan(1), {}), f(plan(2), {})]); tot = () => false; await ruhe(2600); ab();
    expect(planNeu).toHaveBeenCalledTimes(1); expect(erneut).toHaveBeenCalledWith(["plan:index"]);
    const p = inv.mock.calls[0][0].predicate; expect(p({ state: { status: "error" } })).toBe(true); expect(p({ state: { status: "success", error: null } })).toBe(false);
  });
});
