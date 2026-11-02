// ============================================================
//  S1 (29.10.2026, K3-STORAGE, #36 6490580620) — L'OBJET PÉRIMÉ APRÈS UNE
//  RÉÉCRITURE, ET LA LECTURE `storage` QUI N'EN DÉPEND PLUS.
//
//  Mesuré sur Staging (scripts/w4-storage/cache-sonde.mjs, clé propre) :
//   · même URL signée après réécriture → l'ANCIEN contenu (cf-cache-status HIT,
//     age 2–10 s), `cacheNonce` sur l'URL signée sans effet ;
//   · un NOUVEAU jeton (nouvelle signature) → MISS → le contenu de l'origine ;
//   · `download` sans cacheNonce → l'ancien contenu, même minutes après ;
//     avec `cacheNonce` → l'origine ; `/object/info` (eTag = md5) toujours juste ;
//   · `cacheControl=60` ne change rien à l'immédiat.
//  La doublure ci-dessous reproduit exactement cela : le CDN garde le contenu
//  sous l'URL signée (son jeton), et ne va à l'origine que pour un jeton neuf.
//
//  ① 3.5.5 (`git show de20c45fb:src/lib/dateienSpeicher.js`) : après la
//     réécriture par un AUTRE poste, la lecture `storage` reprend l'URL en cache
//     (600 s) → contenu périmé → l'empreinte le démasque → retour au KV
//     (ausKv = 1, rien du bucket). Jamais de contenu faux, mais le bucket est
//     inutile pendant la fenêtre du cache.
//  ② S1 : l'URL vaut pour UNE empreinte ; l'empreinte du stand a changé → nouvelle
//     signature → jeton neuf → origine → le bucket sert (ausBucket, ausKv = 0).
//  ③ le dépôt par ce poste efface son URL (3.5.5 déjà) : la relecture signe de
//     nouveau → jeton neuf → l'origine. Inchangé, et vérifié.
//  ④ la garde de l'empreinte reste : un CDN qui mentirait même sous un jeton
//     neuf → retour au KV, jamais l'ancien contenu (3.5.5 comme S1).
//  ⑤ en `dual` et `kv`, rien ne change (le journal est celui de 3.5.5).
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
const FILE = (n) => JSON.stringify({ name: `a${n}.pdf`, type: "application/pdf", data: `data:application/pdf;base64,JVBERi${n}=` });

let alt;
beforeAll(async () => {
  const quelle = execFileSync("git", ["show", `${PROD_355}:src/lib/dateienSpeicher.js`], { encoding: "utf8" });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ext28-cdn-"));
  const f = path.join(dir, "dateienSpeicher-355.js");
  fs.writeFileSync(f, quelle);
  alt = await import(pathToFileURL(f).href);
});

/** Le monde : un KV, un bucket (l'origine), un CDN qui garde par URL signée. */
function welt({ cdnLuegt = false } = {}) {
  const zeilen = new Map();
  let v = 1, token = 0;
  const origin = new Map();                          // name → texte (l'origine)
  const cdn = new Map();                             // url (sans cacheNonce) → texte
  const n = { upload: 0, sign: 0, holen: 0, origin: 0 };
  const api = {
    async upload(name, blob) { n.upload += 1; origin.set(name, await blob.text()); return { error: null }; },
    async createSignedUrls(names) {
      n.sign += 1;
      return { data: names.map((p) => ({ path: p, signedUrl: origin.has(p) ? `https://s/${encodeURIComponent(p)}?token=${++token}` : null })), error: null };
    },
  };
  const holen = async (url) => {
    n.holen += 1;
    const u = new URL(url);
    const name = decodeURIComponent(u.pathname.slice(1));
    const schluessel = cdnLuegt ? name : url.replace(/[&?]cacheNonce=[^&]*/, "");   // un CDN menteur ignore même le jeton
    if (cdn.has(schluessel)) return cdn.get(schluessel);
    n.origin += 1;
    const text = origin.has(name) ? origin.get(name) : null;
    if (text != null) cdn.set(schluessel, text);
    return text;
  };
  const stand = async (keys) => { const a = {}; for (const k of keys) if (zeilen.has(k)) { const z = zeilen.get(k); a[k] = { version: z.version, sha256: z.value == null ? null : sha(z.value) }; } return a; };
  const poste = (mod, modus) => {
    const speicher = {
      async get(key) { const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
      async getViele(keys) { const a = {}; for (const k of keys) { const z = zeilen.get(k); if (z) a[k] = { value: z.value, version: z.version, da: true }; } return a; },
      async set(key, value) { v += 1; zeilen.set(key, { value, version: v }); return { version: v }; },
    };
    const ls = new Map();
    mod.dateienAnbinden(speicher, { bucket: () => api, modus: () => modus, stand, holen, hash, warn: () => {},
      localStorage: { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, x) => ls.set(k, x), removeItem: (k) => ls.delete(k) },
      onlineQuelle: null, jetzt: () => 1_700_000_000_000 });
    return speicher;
  };
  return { poste, n, origin, cdn, zeilen };
}

describe("S1 · lecture `storage` après une réécriture : le CDN garde l'ancien objet sous l'URL signée", () => {
  for (const [titel, mod, erwartet] of [
    ["3.5.5 : URL reprise du cache → objet périmé → empreinte ≠ → retour au KV (jamais de contenu faux)", () => alt, { ausBucket: 1, ausKv: 1, holen: 2, origin: 1 }],
    ["S1 : l'empreinte a changé → nouvelle signature → jeton neuf → l'origine → le bucket sert", () => s1, { ausBucket: 2, ausKv: 0, holen: 2, origin: 2 }],
  ]) {
    it(titel, async () => {
      const w = welt();
      const A = w.poste(mod(), "storage"), B = w.poste(mod(), "storage");
      await A.set("file:x", FILE(1));
      expect((await B.get("file:x")).value).toBe(FILE(1));          // B lit v1 par le bucket : le CDN le garde sous l'URL 1
      await A.set("file:x", FILE(2));                                 // A réécrit : l'origine a v2, le CDN garde v1 sous l'URL 1
      expect(w.origin.get("file:x")).toBe(FILE(2));
      const z = await B.get("file:x");
      expect(z.value).toBe(FILE(2));                                   // dans les deux cas la valeur est juste …
      const st = B.dateienStatus();
      expect({ ausBucket: st.ausBucket, ausKv: st.ausKv, holen: w.n.holen, origin: w.n.origin }).toEqual(erwartet);   // … mais pas par le même chemin
    });
  }

  it("③ 3.5.5 et S1 : le dépôt par ce poste efface son URL ; la relecture signe de nouveau et lit l'origine", async () => {
    for (const mod of [alt, s1]) {
      const w = welt();
      const A = w.poste(mod, "storage");
      await A.set("file:y", FILE(1));
      expect((await A.get("file:y")).value).toBe(FILE(1));
      await A.set("file:y", FILE(2));
      expect((await A.get("file:y")).value).toBe(FILE(2));
      expect(w.n).toMatchObject({ sign: 2, holen: 2, origin: 2 });
      expect(A.dateienStatus()).toMatchObject({ ausBucket: 2, ausKv: 0 });
    }
  });

  it("④ la garde de l'empreinte reste : un CDN qui ment même sous un jeton neuf → KV, jamais l'ancien contenu (3.5.5 et S1)", async () => {
    for (const mod of [alt, s1]) {
      const w = welt({ cdnLuegt: true });
      const A = w.poste(mod, "storage"), B = w.poste(mod, "storage");
      await A.set("file:z", FILE(1));
      expect((await B.get("file:z")).value).toBe(FILE(1));
      await A.set("file:z", FILE(2));
      const z = await B.get("file:z");
      expect(z.value).toBe(FILE(2));
      expect(B.dateienStatus().ausKv).toBe(1);
    }
  });

  it("⑥ une entrée d'URL SANS empreinte (signée alors qu'aucun stand n'était connu) : exactement une nouvelle signature, puis plus rien", async () => {
    // Le seul chemin vers une entrée sans `sha` : la réponse de signature porte un chemin
    // qui n'a pas été demandé (st[path] absent). La doublure le provoque une fois.
    const w = welt();
    let extra = true;
    const echt = w.poste;
    const api = { upload: null, createSignedUrls: null };
    const A = echt(s1, "storage");
    // on greffe l'« extra » sur le bucket de A/B : la première signature renvoie aussi file:extra
    const B = (() => {
      const zeilen = w.zeilen;
      const speicher = {
        async get(key) { const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
        async getViele(keys) { const a = {}; for (const k of keys) { const z = zeilen.get(k); if (z) a[k] = { value: z.value, version: z.version, da: true }; } return a; },
        async set(key, value) { zeilen.set(key, { value, version: (zeilen.get(key) || { version: 0 }).version + 1 }); return { version: zeilen.get(key).version }; },
      };
      api.createSignedUrls = async (names) => {
        w.n.sign += 1;
        const liste = extra ? [...names, "file:extra"] : names;
        extra = false;
        return { data: liste.map((p) => ({ path: p, signedUrl: `https://s/${encodeURIComponent(p)}?token=x${w.n.sign}-${p}` })), error: null };
      };
      api.upload = async () => ({ error: null });
      s1.dateienAnbinden(speicher, { bucket: () => api, modus: () => "storage",
        stand: async (keys) => { const a = {}; for (const k of keys) if (zeilen.has(k)) { const z = zeilen.get(k); a[k] = { version: z.version, sha256: z.value == null ? null : sha(z.value) }; } return a; },
        holen: async (url) => { const name = decodeURIComponent(new URL(url).pathname.slice(1)); return w.origin.get(name) ?? null; },
        hash, warn: () => {}, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, onlineQuelle: null, jetzt: () => 1_700_000_000_000 });
      return speicher;
    })();
    await A.set("file:a", FILE(1));                 // dépose file:a (origine)
    await A.set("file:extra", FILE(7));             // dépose file:extra (origine)
    expect((await B.get("file:a")).value).toBe(FILE(1));     // signature 1 : file:a (avec sha) + file:extra (SANS sha)
    expect(w.n.sign).toBe(1);
    expect((await B.get("file:extra")).value).toBe(FILE(7)); // entrée sans sha, stand connu → exactement une nouvelle signature
    expect(w.n.sign).toBe(2);
    expect((await B.get("file:extra")).value).toBe(FILE(7)); // et plus aucune
    await B.getViele(["file:extra", "file:a"]);
    expect(w.n.sign).toBe(2);
  });

  it("⑤ une URL signée vaut pour une empreinte : pas de nouvelle signature tant que l'empreinte ne change pas", async () => {
    const w = welt();
    const A = w.poste(s1, "storage"), B = w.poste(s1, "storage");
    await A.set("file:u", FILE(1));
    await B.get("file:u"); await B.get("file:u"); await B.getViele(["file:u"]);
    expect(w.n.sign).toBe(1);
    await A.set("file:u", FILE(2));
    await B.get("file:u");
    expect(w.n.sign).toBe(2);
    await B.get("file:u");
    expect(w.n.sign).toBe(2);
  });
});
