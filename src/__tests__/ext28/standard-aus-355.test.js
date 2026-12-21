// ============================================================
//  S1 (29.10.2026, K3-STORAGE, #36 6488691272 Punkt 5) — LE STANDARD RESTE
//  COUPÉ : SANS SCHALTER DE FAMILLE, L'APPLICATION SE COMPORTE COMME 3.5.5.
//
//  Le témoin est le VRAI fichier de 3.5.5 : `src/lib/dateienSpeicher.js` tel
//  que Prod le porte (`de20c45fb`, ext/train-r355), relu par `git show` (le
//  dépôt doit avoir son histoire : `git fetch --unshallow`). Les deux
//  enveloppes (3.5.5 et S1) reçoivent la MÊME suite d'appels, sur la même
//  doublure du KV et de Storage, sans `dateien_file` ni `dateien_foto` posé ;
//  tout ce qui en sort — appels à l'adaptateur, appels à Storage, valeurs
//  rendues, compteurs — doit être identique, octet pour octet (JSON).
//   · konfig vide (rien de posé) : `kv` ;
//   · `read_from.dateien = dual` (l'état de Prod au 28.10., #36 6478931754) ;
//   · `read_from.dateien = storage` ; une valeur inconnue.
//  Seule différence tolérée : `dateienStatus().modi` (diagnostic, lu par
//  personne dans l'application — grep src hors bancs).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import * as s1 from "../../lib/dateienSpeicher.js";

const PROD_355 = "de20c45fb";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const hash = async (t) => sha(t);

let alt;   // le module de 3.5.5
beforeAll(async () => {
  const quelle = execFileSync("git", ["show", `${PROD_355}:src/lib/dateienSpeicher.js`], { encoding: "utf8" });
  expect(quelle).toMatch(/export function dateienModusAus\(konfig\)/);          // la signature d'hier, sans famille
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ext28-355-"));
  const f = path.join(dir, "dateienSpeicher-355.js");
  fs.writeFileSync(f, quelle);
  alt = await import(pathToFileURL(f).href);
});

// La doublure : KV + Storage + empreintes, et un JOURNAL de tout ce qui se passe.
function welt(mod, modus, journal) {
  const zeilen = new Map();
  let v = 1;
  const j = (was, ...args) => journal.push([was, ...args]);
  const speicher = {
    async get(key, frisch) { j("kv.get", key, !!frisch); const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
    async getViele(keys) { j("kv.getViele", keys); const a = {}; for (const k of keys) { const z = zeilen.get(k); if (z) a[k] = { value: z.value, version: z.version, da: true }; } return a; },
    async set(key, value, erwartung) { j("kv.set", key, value, erwartung ?? null); v += 1; zeilen.set(key, { value, version: v }); return { version: v }; },
  };
  const objekte = new Map();
  const zustand = { kaputt: false };
  const api = {
    async upload(name, blob, opts) { const t = await blob.text(); j("st.upload", name, t, opts ?? null); if (zustand.kaputt) return { error: new Error("503") }; objekte.set(name, t); return { error: null }; },
    async createSignedUrls(names, sek) { j("st.sign", names, sek); return { data: names.map((p) => ({ path: p, signedUrl: objekte.has(p) ? "https://s/" + encodeURIComponent(p) : null })), error: null }; },
  };
  const holen = async (url) => { j("st.holen", url); const p = decodeURIComponent(url.slice(10)); return objekte.has(p) ? objekte.get(p) : null; };
  const stand = async (keys) => { j("kv.stand", keys); const a = {}; for (const k of keys) if (zeilen.has(k)) { const z = zeilen.get(k); a[k] = { version: z.version, sha256: z.value == null ? null : sha(z.value) }; } return a; };
  const ls = new Map();
  const lsApi = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, x) => { j("ls.set", k, x); ls.set(k, x); }, removeItem: (k) => { j("ls.del", k); ls.delete(k); } };
  let t = 1_700_000_000_000;
  mod.dateienAnbinden(speicher, { bucket: () => api, modus, stand, holen, hash, warn: (...a) => j("warn", a.map(String)),
    localStorage: lsApi, onlineQuelle: null, jetzt: () => (t += 1000) });
  return { s: speicher, zeilen, objekte, zustand };
}

const FILE = JSON.stringify({ name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" });
const FILE2 = JSON.stringify({ name: "b.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi1=" });
const FOTO = JSON.stringify("data:image/jpeg;base64,/9j/4AAQ");
const AVATAR = JSON.stringify("data:image/png;base64,iVBORw0KGgo=");
const SONST = JSON.stringify({ a: 1 });

// La même suite d'appels, celle de l'application : dépôts, lectures (une, en
// lot, fraîche), modification, effacement (`set(…, null)`), panne de Storage
// puis rattrapage, demo:, foto:d:, clés hors familles.
async function szenario(w, journal) {
  const r = (was, x) => journal.push(["→", was, x === undefined ? "undefined" : x]);
  r("set file", await w.s.set("file:a", FILE));
  r("set foto", await w.s.set("foto:m", FOTO));
  r("set foto:d", await w.s.set("foto:d:x@y.z", AVATAR));
  r("set demo:file", await w.s.set("demo:file:d", FILE2));
  r("set sonst", await w.s.set("state:x", SONST));
  r("get file", await w.s.get("file:a"));
  r("get file frisch", await w.s.get("file:a", true));
  r("get foto", await w.s.get("foto:m"));
  r("get sonst", await w.s.get("state:x"));
  r("get fehlt", await w.s.get("file:fehlt"));
  r("getViele", await w.s.getViele(["file:a", "foto:m", "state:x", "file:fehlt", "demo:file:d", "foto:d:x@y.z"]));
  r("getViele nur sonst", await w.s.getViele(["state:x", "state:y"]));
  r("getViele leer", await w.s.getViele([]));
  r("set file 2", await w.s.set("file:a", FILE2, { version: 2 }));
  r("get file 2", await w.s.get("file:a"));
  r("set file null", await w.s.set("file:a", null));
  r("get file null", await w.s.get("file:a"));
  w.zustand.kaputt = true;
  r("set file b kaputt", await w.s.set("file:b", FILE));
  r("get file b", await w.s.get("file:b"));
  w.zustand.kaputt = false;
  r("nachholen", await w.s.dateienNachholen());
  r("get file b 2", await w.s.get("file:b"));
  r("getViele 2", await w.s.getViele(["file:b", "file:a", "foto:m"]));
  const st = w.s.dateienStatus();
  r("status", st);
  r("zeilen", [...w.zeilen].map(([k, z]) => [k, z.value, z.version]));
  r("objekte", [...w.objekte]);
}

const KONFIGS = [
  ["rien de posé", {}],
  ["read_from.dateien = dual (Prod 28.10.)", { dateien: "dual" }],
  ["read_from.dateien = storage", { dateien: "storage" }],
  ["read_from.dateien inconnu", { dateien: "tables" }],
  ["read_from.dateien = kv, autres domaines posés", { dateien: "kv", planung: "tables", verlauf: "dual" }],
];

describe("S1 · sans dateien_file / dateien_foto, l'enveloppe S1 = l'enveloppe 3.5.5 (" + PROD_355 + ")", () => {
  for (const [titel, konfig] of KONFIGS) {
    it(`${titel} : même journal d'appels, mêmes valeurs rendues, mêmes compteurs`, async () => {
      const jAlt = [], jNeu = [];
      // 3.5.5 : un seul mode pour toutes les clés ; S1 : le mode par famille,
      // lu dans la même konfig — câblage réel (backendFlag.dateienModus(key)).
      const wAlt = welt(alt, () => alt.dateienModusAus(konfig), jAlt);
      const wNeu = welt(s1, (key) => s1.dateienModusAus(konfig, s1.dateiFamilie(key)), jNeu);
      await szenario(wAlt, jAlt);
      await szenario(wNeu, jNeu);
      const statusNeu = jNeu.find((e) => e[1] === "status")[2];
      expect(Object.keys(statusNeu)).toContain("modi");
      delete statusNeu.modi;                      // le seul ajout : diagnostic par famille
      expect(JSON.stringify(jNeu)).toBe(JSON.stringify(jAlt));
      expect(jNeu.length).toBeGreaterThan(40);
      // et le journal n'est pas vide côté Storage quand le schalter global l'ouvre
      const stAufrufe = jNeu.filter((e) => String(e[0]).startsWith("st.")).length;
      if (konfig.dateien === "dual" || konfig.dateien === "storage") expect(stAufrufe).toBeGreaterThan(0);
      else expect(stAufrufe).toBe(0);
    });
  }

  it("le mode, sans famille posée : dateienModusAus S1 = dateienModusAus 3.5.5 pour toute konfig", () => {
    const werte = [undefined, null, {}, { dateien: "kv" }, { dateien: "dual" }, { dateien: "storage" }, { dateien: "x" }, { dateien: 1 },
      { planung: "tables" }, { dateien_file: undefined, dateien: "dual" }];
    for (const k of werte) for (const key of ["file:a", "foto:m", "foto:d:x", "demo:file:d", "demo:foto:z", "state:x", undefined]) {
      expect(s1.dateienModusAus(k, s1.dateiFamilie(key)), JSON.stringify([k, key])).toBe(alt.dateienModusAus(k));
    }
  });

  it("le câblage de 3.5.5 est intact : dateienAnbindung.js et les lecteurs de dateienStatus", () => {
    const jetzt = fs.readFileSync("src/lib/dateienAnbindung.js", "utf8");
    const vorher = execFileSync("git", ["show", `${PROD_355}:src/lib/dateienAnbindung.js`], { encoding: "utf8" });
    expect(jetzt).toBe(vorher);
    // `modi` n'est lu par personne hors bancs : l'ajout au status ne change rien à l'application.
    let aus = "";
    try { aus = execFileSync("git", ["grep", "-l", "dateienStatus", "--", "src", ":!src/__tests__", ":!src/lib/dateienSpeicher.js", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { encoding: "utf8" }); }   // K-TOUT-4a (20.12) : exclusions littérales de la règle de paie (comme 345cbadc5d)
    catch (e) { if (e.status !== 1) throw e; }      // git grep : 1 = aucun résultat
    const treffer = aus.split("\n").filter(Boolean);
    expect(treffer).toEqual([]);
  });
});
