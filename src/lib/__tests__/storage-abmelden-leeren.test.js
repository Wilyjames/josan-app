// 29.10.2026 · K3-STORAGE-ABMELDEN (r359, Befund 1 PRÜFER-11) — les versions
// lues (`versionen`) et les valeurs gardées d'EGRESS-WEITERE (`geprueftWerte`)
// ne changent pas de propriétaire avec le compte : au changement de compte et à
// la déconnexion elles partent. Le monde ci-dessous rend, pour une MÊME ligne
// (même version, même heure), une valeur propre à chaque compte — le cas où la
// tête (`kopf`) seule ne peut pas voir que le lecteur a changé.
import { describe, it, expect, afterEach, vi } from "vitest";

function teamWelt() {
  let konto = "konto-a"; const n = { get: [], kopf: [], set: [] };
  const lager = new Map(); const halt = new Map(); let weg = false;
  const zeile = (k) => { const r = lager.get(k); return r ? { value: JSON.stringify(r.werte[konto] ?? null), version: r.version, am: r.am, da: true } : null; };
  const st = {
    kontoId() { return konto; },
    async get(k) { if (weg) throw new Error("offline"); n.get.push([konto, k]); const z = zeile(k); if (halt.has(k)) await halt.get(k); return z; },
    async getViele(ks) { const aus = {}; for (const k of ks) { n.get.push([konto, k]); aus[k] = zeile(k); } for (const k of ks) if (halt.has(k)) await halt.get(k); return aus; },
    async set(k, v, erw) { n.set.push([konto, k, erw]); if (halt.has(k)) await halt.get(k); const r = lager.get(k); const version = (r ? r.version : 0) + 1; lager.set(k, { werte: { ...(r ? r.werte : {}), [konto]: JSON.parse(v) }, version, am: new Date(Date.parse("2026-10-29T13:00:00Z") + version).toISOString() }); return { version }; },
    async kopf(k) { n.kopf.push([konto, k]); const r = lager.get(k); return r ? { version: r.version, am: r.am, da: true } : { version: null, am: null, da: false }; },
    subscribe() { return () => {}; },
  };
  return { st, n, wechseln: (k) => { konto = k; }, offline: () => { weg = true; },
    halten: (k) => { let los; halt.set(k, new Promise((r) => { los = r; })); return () => { halt.delete(k); los(); }; },
    legen: (k, werte) => lager.set(k, { werte, version: 7, am: "2026-10-29T12:00:00.000Z" }),
    gets: (k, wer) => n.get.filter(([kt, x]) => x === k && (!wer || kt === wer)).length,
    sets: (k, wer) => n.set.filter(([kt, x]) => x === k && (!wer || kt === wer)).length };
}
function ls() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; }
let welt, S;
async function aufbauen() {
  welt = teamWelt(); vi.stubGlobal("window", { storage: welt.st }); vi.stubGlobal("localStorage", ls());
  vi.resetModules(); S = await import("../storage.js"); S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const KEYS = ["state:fuhrpark", "state:fuelreq", "state:koordination", "state:conf", "state:verwaltung"];
const A = { von: "A" }, B = { von: "B" };

describe("K3-STORAGE-ABMELDEN — rien du compte A ne reste au compte B", () => {
  it.each(KEYS)("%s : A lit, passe à B → lecture pleine, valeur de B, version oubliée", async (k) => {
    await aufbauen(); welt.legen(k, { "konto-a": A, "konto-b": B });
    expect(await S.sGet(k, null)).toEqual(A);
    expect(S.gelesenVersion(k)).toEqual({ da: true, v: 7 });
    welt.wechseln("konto-b");
    expect(await S.sGet(k, null)).toEqual(B);
    expect(welt.gets(k, "konto-b")).toBe(1);
    for (let i = 0; i < 3; i++) expect(await S.sGet(k, null)).toEqual(B);   // B garde ensuite SA valeur
    expect(welt.gets(k, "konto-b")).toBe(1);
  });
  it("même compte : rien n'est oublié (10 passes → toujours 1 lecture)", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A });
    for (let i = 0; i < 11; i++) expect(await S.sGet("state:conf", null)).toEqual(A);
    expect(welt.gets("state:conf")).toBe(1);
  });
  it("déconnexion (compte → personne) puis B : lecture pleine, rien de A", async () => {
    await aufbauen(); welt.legen("state:koordination", { "konto-a": A, "konto-b": B });
    await S.sGet("state:koordination", null);
    welt.wechseln(null); welt.wechseln("konto-b");
    expect(await S.sGet("state:koordination", null)).toEqual(B);
    expect(welt.gets("state:koordination", "konto-b")).toBe(1);
  });
  it("kontoWerteVergessen (Abmelden) : versions et valeurs gardées partent tout de suite", async () => {
    await aufbauen(); welt.legen("state:fuhrpark", { "konto-a": A });
    await S.sGet("state:fuhrpark", null);
    S.kontoWerteVergessen();
    expect(S.gelesenVersion("state:fuhrpark")).toBe(null);
    expect(S.frischGelesen("state:fuhrpark")).toBe(false);
    expect(await S.sGet("state:fuhrpark", null)).toEqual(A);
    expect(welt.gets("state:fuhrpark")).toBe(2);
  });
  it("verwaltung : B réécrit la valeur que A avait lue → elle part (pas d'écriture avalée)", async () => {
    await aufbauen(); welt.legen("state:verwaltung", { "konto-a": A, "konto-b": B });
    await S.sGet("state:verwaltung", null);
    welt.wechseln("konto-b");
    await S.sSet("state:verwaltung", { ...A });
    expect(welt.sets("state:verwaltung", "konto-b")).toBe(1);
  });
  // Delta ROT PRÜFER-21 (P1/P1b/P2/P3, H1, H3 du Koordinator)
  it("P1 une lecture de A en vol par-dessus le changement → B ne reçoit rien de A", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A, "konto-b": B }); welt.legen("state:fuhrpark", { "konto-a": A, "konto-b": B });
    const los = welt.halten("state:conf");
    const flug = S.sGet("state:conf", null); await Promise.resolve();
    welt.wechseln("konto-b"); await S.sGet("state:fuhrpark", null);
    los(); expect(await flug).toEqual(B);
    expect(await S.sGet("state:conf", null)).toEqual(B);
  });
  it("P1b même chose avec la déconnexion explicite (kontoWerteVergessen) puis B", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A, "konto-b": B });
    const los = welt.halten("state:conf");
    const flug = S.sGet("state:conf", null); await Promise.resolve();
    welt.wechseln(null); S.kontoWerteVergessen();
    welt.wechseln("konto-b"); await S.sGet("state:koordination", null);
    los(); await flug;
    expect(await S.sGet("state:conf", null)).toEqual(B);
  });
  it("P2 B lit par sGetViele puis écrit → avec CAS (version 7), lecture fraîche", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A, "konto-b": B });
    await S.sGet("state:conf", null);
    welt.wechseln("konto-b");
    expect((await S.sGetViele(["state:conf"], null))["state:conf"]).toEqual(B);
    expect(S.frischGelesen("state:conf")).toBe(true);
    await S.sSet("state:conf", { von: "B2" });
    const s = welt.n.set.filter(([kt, k]) => kt === "konto-b" && k === "state:conf");
    expect(s).toHaveLength(1); expect(s[0][2]).toEqual({ da: true, v: 7 });
  });
  it("P3 sGetViele de B (autre clé) puis sGet → la version lue par B reste", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A, "konto-b": B }); welt.legen("state:wa", { "konto-a": A, "konto-b": B });
    await S.sGet("state:conf", null);
    welt.wechseln("konto-b");
    await S.sGetViele(["state:wa"], null); await S.sGet("state:conf", null);
    expect(S.gelesenVersion("state:wa")).toEqual({ da: true, v: 7 });
  });
  it("H1 gelesenVersion / frischGelesen après le changement : rien de A", async () => {
    await aufbauen(); welt.legen("state:conf", { "konto-a": A });
    await S.sGet("state:conf", null);
    welt.wechseln("konto-b");
    expect(S.gelesenVersion("state:conf")).toBe(null);
    expect(S.frischGelesen("state:conf")).toBe(false);
  });
  it("H3 A → B puis hors ligne : le repli de B n'est ni MEM ni le miroir de A", async () => {
    await aufbauen(); welt.legen("state:x", { "konto-a": A, "konto-b": B });
    await S.sSet("state:x", { von: "A2" }); expect(await S.sGet("state:x", null)).toEqual({ von: "A2" });
    welt.wechseln("konto-b"); welt.offline();
    const v = await S.sGet("state:x", { leer: true });
    expect(v).toEqual({ leer: true });
    expect([...Array(localStorage.length).keys()].map((i) => localStorage.key(i)).filter((k) => k && k.startsWith("spiegel"))).toEqual([]);
  });
  // Delta 2 ROT PRÜFER-21 (avec EGRESS-NOTIF-2 : sGetViele garde aussi des valeurs)
  it.each(["state:notifv2", "state:conf"])("P7 %s : lecture groupée de A en vol par-dessus le changement → sGet de B : rien de A", async (k) => {
    await aufbauen(); welt.legen(k, { "konto-a": A, "konto-b": B }); welt.legen("state:fuhrpark", { "konto-a": A, "konto-b": B });
    const los = welt.halten(k);
    const flug = S.sGetViele([k], null); await Promise.resolve();
    welt.wechseln("konto-b"); await S.sGet("state:fuhrpark", null);
    los(); expect((await flug)[k]).toEqual(B);
    expect(await S.sGet(k, null)).toEqual(B);
  });
  it.each(["state:notifv2", "state:conf"])("P7b %s : idem, puis B relit groupé → rien de A", async (k) => {
    await aufbauen(); welt.legen(k, { "konto-a": A, "konto-b": B }); welt.legen("state:fuhrpark", { "konto-a": A, "konto-b": B });
    const los = welt.halten(k);
    const flug = S.sGetViele([k], null); await Promise.resolve();
    welt.wechseln("konto-b"); await S.sGet("state:fuhrpark", null);
    los(); await flug;
    expect((await S.sGetViele([k], null))[k]).toEqual(B);
  });
  it("H1 une écriture de A en vol par-dessus le changement : la file se vide, rien de A n'est gardé", async () => {
    await aufbauen(); welt.legen("state:x", { "konto-a": A, "konto-b": B }); welt.legen("state:fuhrpark", { "konto-a": A, "konto-b": B });
    await S.sGet("state:x", null);
    const los = welt.halten("state:x");
    const flug = S.sSet("state:x", { von: "A2" }); await Promise.resolve(); await Promise.resolve();
    welt.wechseln("konto-b"); await S.sGet("state:fuhrpark", null);
    los(); await flug;
    expect(S.gelesenVersion("state:x")).toBe(null);
    expect(S.ausstehendeSchreibungen().filter((e) => (e.key || e) === "state:x")).toEqual([]);
    expect([...Array(localStorage.length).keys()].map((i) => localStorage.key(i)).filter((k) => k && k.startsWith("spiegel") && k.includes("state:x"))).toEqual([]);
  });
});
