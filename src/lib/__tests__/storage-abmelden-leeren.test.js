// 29.10.2026 · K3-STORAGE-ABMELDEN (r359, Befund 1 PRÜFER-11) — les versions
// lues (`versionen`) et les valeurs gardées d'EGRESS-WEITERE (`geprueftWerte`)
// ne changent pas de propriétaire avec le compte : au changement de compte et à
// la déconnexion elles partent. Le monde ci-dessous rend, pour une MÊME ligne
// (même version, même heure), une valeur propre à chaque compte — le cas où la
// tête (`kopf`) seule ne peut pas voir que le lecteur a changé.
import { describe, it, expect, afterEach, vi } from "vitest";

function teamWelt() {
  let konto = "konto-a"; const n = { get: [], kopf: [], set: [] };
  const lager = new Map();
  const st = {
    kontoId() { return konto; },
    async get(k) { n.get.push([konto, k]); const r = lager.get(k); return r ? { value: JSON.stringify(r.werte[konto] ?? null), version: r.version, am: r.am, da: true } : null; },
    async set(k, v) { n.set.push([konto, k]); const r = lager.get(k); const version = (r ? r.version : 0) + 1; lager.set(k, { werte: { ...(r ? r.werte : {}), [konto]: JSON.parse(v) }, version, am: new Date(Date.parse("2026-10-29T13:00:00Z") + version).toISOString() }); return { version }; },
    async kopf(k) { n.kopf.push([konto, k]); const r = lager.get(k); return r ? { version: r.version, am: r.am, da: true } : { version: null, am: null, da: false }; },
    subscribe() { return () => {}; },
  };
  return { st, n, wechseln: (k) => { konto = k; },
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
});
