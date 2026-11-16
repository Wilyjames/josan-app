// ============================================================
//  EXT-28 · STORAGE-UMZUG (Teil 1) — ZWEI SCHALTER, `file` UND `foto`
//  (Entscheid des Koordinators, #36, Frage 3 : Variante a), ET LE RETOUR.
//
//   · `read_from.dateien_file` / `read_from.dateien_foto` (kv|dual|storage)
//     priment, pour leur famille, sur `read_from.dateien` ; absents ou
//     inconnus : `read_from.dateien` décide, comme aujourd'hui ; rien du tout :
//     `kv`. Tant qu'aucun n'est posé, l'application ne change pas.
//   · l'enveloppe décide CLÉ PAR CLÉ : une famille en `kv` ne touche jamais
//     le bucket (ni dépôt, ni empreinte, ni URL), l'autre suit son mode.
//   · le retour : repasser une famille en `kv` relit le KV à l'instant, sans
//     réseau Storage, et le KV n'a jamais été modifié par le chemin Storage.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { dateienAnbinden, dateienModusAus, dateiFamilie } from "../../lib/dateienSpeicher.js";

const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const warte = (ms = 30) => new Promise((r) => setTimeout(r, ms));

function welt(modi, { kaputt = false } = {}) {
  const zeilen = new Map();
  const n = { stand: 0, upload: 0, sign: 0, holen: 0, kvGet: 0 };
  let v = 1;
  const speicher = {
    async get(key) { n.kvGet += 1; const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
    async getViele(keys) { const a = {}; for (const k of keys) { const z = zeilen.get(k); if (z) a[k] = { value: z.value, version: z.version, da: true }; } return a; },
    async set(key, value) { v += 1; zeilen.set(key, { value, version: v }); return { version: v }; },
  };
  const objekte = new Map();
  const zustand = { kaputt };
  const api = {
    async upload(name, blob) { n.upload += 1; if (zustand.kaputt) return { error: new Error("503") }; objekte.set(name, await blob.text()); return { error: null }; },
    async createSignedUrls(names) { n.sign += 1; return { data: names.map((p) => ({ path: p, signedUrl: objekte.has(p) ? "https://s/" + encodeURIComponent(p) : null })), error: null }; },
  };
  const holen = async (url) => { n.holen += 1; const p = decodeURIComponent(url.slice(10)); return objekte.has(p) ? objekte.get(p) : null; };
  const stand = async (keys) => { n.stand += 1; const a = {}; for (const k of keys) if (zeilen.has(k)) { const z = zeilen.get(k); a[k] = { version: z.version, sha256: z.value == null ? null : sha(z.value) }; } return a; };
  const ls = new Map();
  const lsApi = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, x) => ls.set(k, x), removeItem: (k) => ls.delete(k) };
  dateienAnbinden(speicher, { bucket: () => api, modus: (key) => dateienModusAus(modi, dateiFamilie(key)), stand, holen,
    warn: () => {}, localStorage: lsApi, onlineQuelle: null });
  return { s: speicher, zeilen, objekte, n, modi, zustand };
}
const FILE = JSON.stringify({ name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" });
const FOTO = JSON.stringify("data:image/jpeg;base64,/9j/4AAQ");
const abdruck = (zeilen) => [...zeilen].map(([k, z]) => k + "=" + sha(String(z.value))).sort().join("\n");

describe("EXT-28 · la famille d'une clé et le mode qui la gouverne", () => {
  it("dateiFamilie : file / foto (demo: et foto:d: compris), sinon null", () => {
    expect(dateiFamilie("file:a")).toBe("file");
    expect(dateiFamilie("demo:file:a")).toBe("file");
    expect(dateiFamilie("foto:m1")).toBe("foto");
    expect(dateiFamilie("foto:d:anna@probe.test")).toBe("foto");
    expect(dateiFamilie("demo:foto:m1")).toBe("foto");
    for (const k of ["state:fileindex", "fotos:1", "file:a/b", "", null, undefined]) expect(dateiFamilie(k)).toBe(null);
  });

  it("le schalter de famille prime ; inconnu ou absent → read_from.dateien ; rien → kv", () => {
    expect(dateienModusAus(null, "file")).toBe("kv");
    expect(dateienModusAus({}, "foto")).toBe("kv");
    expect(dateienModusAus({ dateien: "storage" }, "foto")).toBe("storage");
    expect(dateienModusAus({ dateien: "storage", dateien_foto: "kv" }, "foto")).toBe("kv");
    expect(dateienModusAus({ dateien: "storage", dateien_foto: "kv" }, "file")).toBe("storage");
    expect(dateienModusAus({ dateien_file: "dual" }, "file")).toBe("dual");
    expect(dateienModusAus({ dateien_file: "dual" }, "foto")).toBe("kv");
    expect(dateienModusAus({ dateien: "dual", dateien_file: "tables" }, "file")).toBe("dual");
    // sans famille : la lecture d'hier, mot pour mot (les schalter de famille ne s'y mêlent pas)
    expect(dateienModusAus({ dateien_file: "storage" })).toBe("kv");
    expect(dateienModusAus({ dateien: "storage" })).toBe("storage");
  });
});

describe("EXT-28 · l'enveloppe décide clé par clé", () => {
  it("file=storage, foto=kv : la photo ne touche jamais le bucket, le fichier si", async () => {
    const w = welt({ dateien_file: "storage", dateien_foto: "kv" });
    await w.s.set("foto:m1", FOTO);
    await w.s.set("file:f1", FILE);
    expect(w.n.upload).toBe(1);
    expect([...w.objekte.keys()]).toEqual(["file:f1"]);
    const n0 = { ...w.n };
    expect((await w.s.get("foto:m1")).value).toBe(FOTO);
    expect(w.n.stand).toBe(n0.stand);            // pas même une empreinte pour la photo
    expect((await w.s.get("file:f1")).value).toBe(FILE);
    expect(w.n.holen).toBe(n0.holen + 1);        // le fichier vient du bucket
    const viele = await w.s.getViele(["file:f1", "foto:m1"]);
    expect(viele["foto:m1"].value).toBe(FOTO);
    expect(viele["file:f1"].value).toBe(FILE);
  });

  it("aucun schalter posé : ni dépôt, ni empreinte, ni URL — l'application d'aujourd'hui", async () => {
    const w = welt({});
    await w.s.set("file:f1", FILE); await w.s.set("foto:m1", FOTO);
    await w.s.get("file:f1"); await w.s.getViele(["file:f1", "foto:m1"]);
    expect(w.n).toMatchObject({ upload: 0, stand: 0, sign: 0, holen: 0 });
  });

  it("le rattrapage suit la famille : la photo repassée en kv reste en attente, le fichier repart", async () => {
    const w = welt({ dateien_file: "dual", dateien_foto: "dual" }, { kaputt: true });
    await w.s.set("file:f1", FILE); await w.s.set("foto:m1", FOTO);
    expect(w.s.dateienStatus().nachholen).toBe(2);
    w.modi.dateien_foto = "kv";
    w.zustand.kaputt = false;
    await w.s.dateienNachholen();
    expect([...w.objekte.keys()]).toEqual(["file:f1"]);
    expect(w.s.dateienStatus().nachholen).toBe(1);
  });
});

describe("EXT-28 · le retour (Rückweg)", () => {
  it("storage → kv pour une famille : lecture KV à l'instant, sans réseau Storage ; le KV n'a jamais bougé", async () => {
    const w = welt({ dateien_file: "storage", dateien_foto: "storage" });
    await w.s.set("file:f1", FILE); await w.s.set("foto:m1", FOTO);
    const vorher = abdruck(w.zeilen);
    await w.s.get("file:f1"); await warte();
    w.modi.dateien_file = "kv";
    const n0 = { ...w.n };
    expect((await w.s.get("file:f1")).value).toBe(FILE);
    expect((await w.s.getViele(["file:f1"]))["file:f1"].value).toBe(FILE);
    expect(w.n).toMatchObject({ stand: n0.stand, sign: n0.sign, holen: n0.holen });
    expect(abdruck(w.zeilen)).toBe(vorher);
    // l'autre famille garde son mode
    await w.s.get("foto:m1");
    expect(w.n.stand).toBe(n0.stand + 1);
  });
});

describe("EXT-28 · le câblage", () => {
  it("backendFlag.dateienModus(key) lit dateien_<famille> avant dateien ; sans clé, la réponse d'hier", async () => {
    const src = fs.readFileSync("src/data/backendFlag.js", "utf8");
    expect(src).toMatch(/export function dateienModus\(key\)/);
    expect(src).toMatch(/"dateien_" \+ fam/);
    const { dateienModus } = await import("../../data/backendFlag.js");
    expect(dateienModus()).toBe("kv");
    expect(dateienModus("file:x")).toBe("kv");
    expect(dateienModus("foto:x")).toBe("kv");
  });

  it("l'Edge Function konfig accepte dateien_file et dateien_foto (kv|dual|storage) et rien d'autre", () => {
    const src = fs.readFileSync("supabase/functions/konfig/index.ts", "utf8");
    expect(src).toMatch(/const DATEI_SCHALTER = \["dateien_file", "dateien_foto"\];/);
    expect(src).toMatch(/!DOMAENEN\.includes\(domain\) && !DATEI_SCHALTER\.includes\(domain\)/);
    expect(src).toMatch(/DATEI_SCHALTER\.includes\(domain\) \? \["kv", "dual", "storage"\]/);
  });
});
