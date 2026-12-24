// 24.12.2026 — LE STOCKAGE NE RÉPOND PAS DU TOUT (ni erreur, ni contenu). La lecture retombe sur la base bien avant
// les 30 s de sGet ; l'écriture, faite à la base, ne passe pas pour perdue. Données inventées, cinq sortes de fichiers.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { dateienAnbinden, standardHolen, FRIST_ABLEGEN_MS, FRIST_SIGNIEREN_MS, FRIST_STILLE_MS, RUHE_NACH_STUMM_MS } from "../../lib/dateienSpeicher.js";

const NIE = () => new Promise(() => {});
const sha = (t) => createHash("sha256").update(t, "utf8").digest("hex");
const datei = (name, type) => JSON.stringify({ name, type, data: `data:${type};base64,${Buffer.from("erfunden " + name).toString("base64")}` });
const SORTEN = { "file:ln-1": datei("Leistungsnachweis.pdf", "application/pdf"), "file:tank-1": datei("Tankbeleg.jpg", "image/jpeg"),
  "file:krank-1": datei("Krankmeldung.pdf", "application/pdf"), "file:foto-1": datei("Baustelle ü.jpg", "image/jpeg"), "file:lohn-1": datei("Lohnabrechnung.pdf", "application/pdf") };

function welt({ sign, holen, upload, modus = "storage" } = {}) {
  const zeilen = new Map(Object.entries(SORTEN)), ruf = { kv: 0, sign: 0, holen: 0 };
  const s = {
    async get(k) { ruf.kv += 1; return zeilen.has(k) ? { value: zeilen.get(k), version: 1, da: true } : null; },
    async getViele(ks) { ruf.kv += 1; return Object.fromEntries(ks.filter((k) => zeilen.has(k)).map((k) => [k, { value: zeilen.get(k), version: 1, da: true }])); },
    async set(k, v) { zeilen.set(k, v); return { version: 2 }; },
  };
  const gut = async (ks) => ({ data: ks.map((k) => ({ path: k, signedUrl: "https://s/" + k })), error: null });
  dateienAnbinden(s, { modus: () => modus, onlineQuelle: null, localStorage: null, warn: () => {}, hash: async (t) => sha(t),
    stand: async (ks) => Object.fromEntries(ks.filter((k) => zeilen.has(k)).map((k) => [k, { version: 1, sha256: sha(zeilen.get(k)) }])),
    bucket: () => ({ createSignedUrls: (ks) => { ruf.sign += 1; return (sign || gut)(ks); }, upload: upload || (async () => ({ error: null })) }),
    holen: (u, o) => { ruf.holen += 1; return (holen || (async (x) => zeilen.get(x.slice(10))))(u, o); } });
  return { s, ruf, zeilen };
}
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const nach = async (p, ms) => { let fertig = false; p.then(() => { fertig = true; }, () => { fertig = true; }); await vi.advanceTimersByTimeAsync(ms); return fertig; };

describe("lecture : stockage muet", () => {
  it("la signature ne vient jamais : chaque sorte se lit à la base après 5 s ; ensuite, sans attendre, pendant une minute", async () => {
    const { s, ruf } = welt({ sign: NIE });
    const p = s.getViele(Object.keys(SORTEN));
    expect(await nach(p, FRIST_SIGNIEREN_MS - 50)).toBe(false);
    expect(await nach(p, 100)).toBe(true);
    const r = await p; for (const [k, v] of Object.entries(SORTEN)) expect(r[k].value, k).toBe(v);
    const q = s.get("file:ln-1", true); expect(await nach(q, 50)).toBe(true); expect((await q).value).toBe(SORTEN["file:ln-1"]); expect(ruf.sign).toBe(1);
    expect(s.dateienStatus().stumm).toBe(1);
    await vi.advanceTimersByTimeAsync(RUHE_NACH_STUMM_MS);
    const e = s.get("file:ln-1", true); await vi.advanceTimersByTimeAsync(FRIST_SIGNIEREN_MS + 50); await e; expect(ruf.sign).toBe(2);   // il redemande après la pause
  });
  it("les octets ne viennent jamais : la base, avant les 30 s de la lecture", async () => {
    vi.stubGlobal("fetch", vi.fn(NIE));
    const { s } = welt({ holen: standardHolen });
    const p = s.get("file:krank-1", true); expect(await nach(p, FRIST_STILLE_MS + 100)).toBe(true); expect((await p).value).toBe(SORTEN["file:krank-1"]);
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);   // la connexion est rendue
  });
  it("un fichier lent mais vivant n'est pas coupé, à l'octet près ; le silence au milieu l'est", async () => {
    const roh = new TextEncoder().encode(SORTEN["file:foto-1"]), stueck = (n, stumm) => { let i = 0; return { ok: true, body: { getReader: () => ({ read: () => (i >= roh.length ? Promise.resolve({ done: true })
      : stumm && i > 0 ? NIE() : new Promise((r) => { const a = roh.slice(i, i + n); i += n; setTimeout(() => r({ done: false, value: a }), FRIST_STILLE_MS - 1000); })) }) } }; };
    vi.stubGlobal("fetch", async () => stueck(7));
    const p = standardHolen("https://s/x"); await vi.advanceTimersByTimeAsync(FRIST_STILLE_MS * roh.length); expect(await p).toBe(SORTEN["file:foto-1"]);
    vi.stubGlobal("fetch", async () => stueck(7, true));
    const q = standardHolen("https://s/x").catch((e) => e); await vi.advanceTimersByTimeAsync(FRIST_STILLE_MS * 3); expect((await q).stumm).toBe(true);
  });
  it("le stockage répond : rien ne va à la base, aucune montre ne reste", async () => {
    const { s, ruf } = welt(); const r = await s.getViele(Object.keys(SORTEN));
    for (const [k, v] of Object.entries(SORTEN)) expect(r[k].value, k).toBe(v);
    expect(ruf.kv).toBe(0); expect(s.dateienStatus()).toMatchObject({ ausBucket: 5, ausKv: 0 }); expect(s.dateienStatus()).not.toHaveProperty("stumm"); expect(vi.getTimerCount()).toBe(0);
  });
});

describe("écriture : stockage muet, aussi en « dual » (la production d'aujourd'hui)", () => {
  for (const modus of ["dual", "storage"]) it(`${modus} : enregistré à la base, l'app n'attend que 10 s, la clé est notée`, async () => {
    const { s, zeilen } = welt({ upload: NIE, modus }), neu = datei("neu.pdf", "application/pdf");
    const p = s.set("file:neu", neu); expect(await nach(p, FRIST_ABLEGEN_MS + 100)).toBe(true);
    expect(await p).toEqual({ version: 2 }); expect(zeilen.get("file:neu")).toBe(neu); expect(s.dateienStatus()).toMatchObject({ nachholen: 1, ablageFehler: 1 });
  });
  it("un dépôt lent qui aboutit après 10 s n'est pas refait ; si un autre est parti depuis, la clé reste notée", async () => {
    const lang = () => new Promise((r) => setTimeout(() => r({ error: null }), FRIST_ABLEGEN_MS + 5000));
    const a = welt({ upload: lang, modus: "dual" }), p = a.s.set("file:x", "\"1\""); await vi.advanceTimersByTimeAsync(FRIST_ABLEGEN_MS + 50); await p;
    expect(a.s.dateienStatus().nachholen).toBe(1); await vi.advanceTimersByTimeAsync(6000); expect(a.s.dateienStatus()).toMatchObject({ nachholen: 0, abgelegt: 1 });
    let n = 0; const b = welt({ upload: () => (++n === 1 ? lang() : NIE()), modus: "dual" });
    b.s.set("file:x", "\"1\""); b.s.set("file:x", "\"2\""); await vi.advanceTimersByTimeAsync(FRIST_ABLEGEN_MS + 20000); expect(b.s.dateienStatus().nachholen).toBe(1);
  });
});
