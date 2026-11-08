// ============================================================
//  W2 STUFE D + W4 STORAGE (27.10.2026) — file:* / foto:* aussi dans Supabase
//  Storage (bucket `kv-dateien`), coupé par défaut. Banc de l'enveloppe de
//  l'adaptateur (lib/dateienSpeicher.js) et du script d'übernahme :
//   ① kv (défaut) : l'adaptateur est appelé tel quel, le bucket jamais ;
//   ② dual : KV d'abord, puis la valeur telle quelle ; lecture au KV ;
//   ③ storage : l'objet ne se lit que s'il porte l'EMPREINTE du serveur
//     (kv_dateien_stand) — une écriture sans changement de version (upsert)
//     ne sert JAMAIS l'ancien contenu (le défaut de Stufe D) ;
//   ④ une ligne effacée (JSON null) garde sa forme et sa version ;
//   ⑤ N lectures = UNE requête d'empreintes + UNE signature (lot), cache ;
//   ⑥ un dépôt tombé ne fait pas tomber l'écriture, il est rattrapé ;
//   ⑦ l'übernahme : trockenlauf, --erwartet, sauvegarde, journal, reprise,
//     rollback, le KV jamais touché.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { dateienAnbinden, dateiSchluessel, dateienModusAus, objektText, sha256Hex, DATEIEN_BUCKET, URL_GUELTIG_S }
  from "../../lib/dateienSpeicher.js";
import { uebernahme, rueckweg, journalLesen, sha256, kurz, SICHERUNG_PRAEFIX } from "../../../scripts/w2-kv/dateien-uebernahme.mjs";

const warte = (ms = 30) => new Promise((r) => setTimeout(r, ms));

// L'adaptateur KV de banc. `upsert: true` imite l'écriture inconditionnelle
// de src/supabase.js : la valeur change, la VERSION NON.
function kvDouble(start = {}) {
  const zeilen = new Map(Object.entries(start));
  const aufrufe = { get: 0, getViele: 0, set: 0, stand: 0 };
  let v = 100;
  const speicher = {
    async get(key) { aufrufe.get += 1; const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
    async getViele(keys) {
      aufrufe.getViele += 1;
      const aus = {};
      for (const k of keys) { const z = zeilen.get(k); if (z) aus[k] = { value: z.value, version: z.version, da: true }; }
      return aus;
    },
    async set(key, value, erwartung) {
      aufrufe.set += 1;
      if (erwartung === "kollision") { const e = new Error("Kollision: " + key); e.kollision = true; throw e; }
      if (erwartung === "upsert" && zeilen.has(key)) { zeilen.set(key, { value, version: zeilen.get(key).version }); return { version: null }; }
      v += 1; zeilen.set(key, { value, version: v }); return { version: v };
    },
  };
  // kv_dateien_stand : tenu « par déclencheur » = calculé sur la ligne du moment.
  const stand = async (keys) => {
    aufrufe.stand += 1;
    const aus = {};
    for (const k of keys) if (zeilen.has(k)) {
      const z = zeilen.get(k);
      aus[k] = { version: z.version, sha256: z.value == null ? null : sha256(z.value) };
    }
    return aus;
  };
  return { speicher, zeilen, aufrufe, stand };
}
// Le bucket de banc : upload + createSignedUrls, et le fetch des URL signées.
function bucketDouble({ kaputt = false } = {}) {
  const objekte = new Map();
  const aufrufe = { upload: 0, sign: 0, signKeys: 0, holen: 0 };
  const zustand = { kaputt, signKaputt: false };
  const api = {
    async upload(name, blob, opt) {
      aufrufe.upload += 1;
      if (zustand.kaputt) return { error: new Error("503") };
      expect(opt).toMatchObject({ upsert: true, contentType: "application/json" });
      objekte.set(name, await blob.text());
      return { data: { path: name }, error: null };
    },
    async createSignedUrls(names, ttl) {
      aufrufe.sign += 1; aufrufe.signKeys += names.length;
      expect(ttl).toBe(URL_GUELTIG_S);
      if (zustand.signKaputt) return { data: null, error: new Error("403") };
      return { data: names.map((n) => (objekte.has(n) ? { path: n, signedUrl: "https://s/" + encodeURIComponent(n) + "?t=" + aufrufe.sign, error: null }
        : { path: n, signedUrl: null, error: "Object not found" })), error: null };
    },
  };
  const holen = async (url) => {
    aufrufe.holen += 1;
    const n = decodeURIComponent(url.slice("https://s/".length).split("?")[0]);
    return objekte.has(n) ? objekte.get(n) : null;
  };
  return { api, objekte, aufrufe, holen, zustand };
}
function aufbau(modus, start, extra = {}) {
  const kv = kvDouble(start);
  const b = bucketDouble();
  const m = { wert: modus };
  const ls = new Map();
  const lsApi = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, v), removeItem: (k) => ls.delete(k) };
  const warnungen = [];
  const uhr = { t: 1_000_000 };
  dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => m.wert, stand: kv.stand, holen: b.holen,
    warn: (...a) => warnungen.push(a), localStorage: lsApi, jetzt: () => uhr.t, onlineQuelle: null, ...extra });
  return { kv, b, m, s: kv.speicher, ls, warnungen, uhr };
}
const FILE = JSON.stringify({ name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=", sha256: "x" });
const FILE2 = JSON.stringify({ name: "b.pdf", type: "application/pdf", data: "data:application/pdf;base64,QUJD", sha256: "y" });
const FOTO = JSON.stringify("data:image/jpeg;base64,/9j/4AAQ");

describe("W4 · la clé, le mode, l'objet", () => {
  it("seules file:/foto: (et leur demo:) ont un objet ; un nom hors des caractères de Storage reste au KV", () => {
    for (const k of ["file:abc", "foto:m1", "foto:d:anna@probe.test", "demo:file:x", "demo:foto:y"]) expect(dateiSchluessel(k)).toBe(true);
    for (const k of ["state:fileindex", "fotos:1", "file:", "file:a/b", "file:ü", "", null]) expect(dateiSchluessel(k)).toBe(false);
  });
  it("le mode : kv par défaut et pour toute valeur inconnue", () => {
    expect(dateienModusAus(null)).toBe("kv");
    expect(dateienModusAus({ dateien: "storage" })).toBe("storage");
    expect(dateienModusAus({ dateien: "tables" })).toBe("kv");
  });
  it("l'objet EST la valeur KV, octet pour octet ; l'empreinte cliente = celle du serveur", async () => {
    expect(objektText(FILE)).toBe(FILE);
    expect(objektText(null)).toBe("null");
    expect(await sha256Hex(FILE)).toBe(sha256(FILE));
    expect(await sha256Hex("ä€")).toBe(sha256("ä€"));   // UTF-8, comme convert_to(value, 'UTF8')
  });
  it("le bucket du client est celui de la migration", () => {
    expect(DATEIEN_BUCKET).toBe("kv-dateien");
    expect(fs.readFileSync("supabase/migrations/20261027030000_dateien_storage_bucket.sql", "utf8")).toContain("'kv-dateien'");
  });
});

describe("W4 · ① kv : rien ne change", () => {
  it("écriture et lecture passent par l'adaptateur seul, le bucket n'est jamais appelé", async () => {
    const { s, b, kv } = aufbau("kv");
    await s.set("file:f1", FILE);
    expect(await s.get("file:f1")).toMatchObject({ value: FILE });
    expect(await s.getViele(["file:f1"])).toHaveProperty("file:f1");
    expect(b.aufrufe).toMatchObject({ upload: 0, sign: 0, holen: 0 });
    expect(kv.aufrufe.stand).toBe(0);
  });
  it("un mode qui lève vaut kv", async () => {
    const { s, b } = aufbau("kv", {}, { modus: () => { throw new Error("x"); } });
    await s.set("file:f1", FILE);
    expect(b.aufrufe.upload).toBe(0);
  });
  it("anbinden deux fois n'enveloppe pas deux fois", async () => {
    const { s, b, kv } = aufbau("dual");
    dateienAnbinden(s, { bucket: () => b.api, modus: () => "dual", stand: kv.stand });
    await s.set("file:f1", FILE);
    expect(b.aufrufe.upload).toBe(1);
  });
});

describe("W4 · ② dual", () => {
  it("KV d'abord, puis la valeur telle quelle ; la lecture reste au KV", async () => {
    const { s, b, kv } = aufbau("dual");
    await s.set("file:f1", FILE);
    expect(b.objekte.get("file:f1")).toBe(FILE);
    await s.get("file:f1");
    expect(kv.aufrufe.get).toBe(1);
    expect(b.aufrufe.holen).toBe(0);
  });
  it("les autres clés n'ont pas d'objet", async () => {
    const { s, b } = aufbau("dual");
    await s.set("state:fileindex", "[]");
    expect(b.aufrufe.upload).toBe(0);
  });
  it("une collision du KV remonte, et rien n'est déposé", async () => {
    const { s, b } = aufbau("dual");
    await expect(s.set("file:f1", FILE, "kollision")).rejects.toMatchObject({ kollision: true });
    expect(b.aufrufe.upload).toBe(0);
  });
});

describe("W4 · ③ storage : l'empreinte décide", () => {
  it("l'objet à jour se lit par URL signée, avec la version du KV", async () => {
    const { s, b, kv } = aufbau("storage");
    await s.set("file:f1", FILE);
    const z = await s.get("file:f1");
    expect(z).toEqual({ value: FILE, version: kv.zeilen.get("file:f1").version, da: true });
    expect(kv.aufrufe.get).toBe(0);
    expect(b.aufrufe).toMatchObject({ sign: 1, holen: 1 });
    expect(s.dateienStatus()).toMatchObject({ modus: "storage", ausBucket: 1, ausKv: 0 });
  });
  it("RÉGRESSION Stufe D : upsert sans changement de version + dépôt tombé → l'ancien contenu n'est JAMAIS servi", async () => {
    const { s, b, kv } = aufbau("storage");
    await s.set("file:f1", FILE);
    b.zustand.kaputt = true;
    await s.set("file:f1", FILE2, "upsert");                    // valeur neuve, version inchangée
    expect(b.objekte.get("file:f1")).toBe(FILE);                // le bucket est en retard
    expect(kv.zeilen.get("file:f1").value).toBe(FILE2);
    expect((await s.get("file:f1")).value).toBe(FILE2);         // lu au KV
    expect((await s.getViele(["file:f1"]))["file:f1"].value).toBe(FILE2);
  });
  it("un poste resté en kv écrit sans déposer : le bucket en retard ne se lit pas", async () => {
    const { s, kv } = aufbau("storage");
    await s.set("foto:m1", FOTO);
    kv.zeilen.set("foto:m1", { value: JSON.stringify("data:image/jpeg;base64,NEU"), version: kv.zeilen.get("foto:m1").version });
    expect((await s.get("foto:m1")).value).toBe(JSON.stringify("data:image/jpeg;base64,NEU"));
  });
  it("objet absent, signature refusée ou contenu tronqué : retour au KV ; clé absente du KV : absente", async () => {
    const { s, b, kv } = aufbau("storage", { "file:alt": { value: FILE, version: 3 } });
    expect((await s.get("file:alt")).value).toBe(FILE);         // jamais déposé
    expect(await s.get("file:nichts")).toBe(null);
    await s.set("file:f1", FILE);
    b.objekte.set("file:f1", FILE.slice(0, 10));
    expect((await s.get("file:f1")).value).toBe(FILE);
    b.objekte.set("file:f1", FILE);
    b.zustand.signKaputt = true;
    expect((await s.get("file:f1")).value).toBe(FILE);
    expect(kv.aufrufe.get).toBe(3);
  });
  it("table d'empreintes absente (migration pas posée) : tout au KV, sans erreur", async () => {
    const { s, kv } = aufbau("storage", { "file:f1": { value: FILE, version: 2 } }, { stand: async () => { throw new Error("42P01"); } });
    expect((await s.get("file:f1")).value).toBe(FILE);
    expect((await s.getViele(["file:f1", "state:x"]))["file:f1"].value).toBe(FILE);
    expect(kv.aufrufe.get + kv.aufrufe.getViele).toBeGreaterThan(0);
  });
  it("④ une ligne effacée (Art. 17) : l'objet perd son contenu, la lecture rend la forme du KV", async () => {
    const { s, b, kv } = aufbau("storage");
    await s.set("file:f1", FILE);
    await s.set("file:f1", "null");
    expect(b.objekte.get("file:f1")).toBe("null");
    expect(await s.get("file:f1")).toEqual({ value: "null", version: kv.zeilen.get("file:f1").version, da: true });
  });
});

describe("W4 · ⑤ lot, signature, cache", () => {
  it("getViele : file/foto par le bucket en UNE requête d'empreintes et UNE signature ; le reste par l'adaptateur", async () => {
    const { s, b, kv } = aufbau("storage", { "state:x": { value: "1", version: 1 } });
    for (let i = 0; i < 20; i++) await s.set("file:f" + i, FILE.replace("a.pdf", i + ".pdf"));
    const aus = await s.getViele([...Array.from({ length: 20 }, (_, i) => "file:f" + i), "state:x", "foto:weg"]);
    expect(Object.keys(aus).sort()).toHaveLength(21);
    expect(aus["foto:weg"]).toBeUndefined();
    expect(kv.aufrufe.stand).toBe(1);
    expect(b.aufrufe).toMatchObject({ sign: 1, signKeys: 20, holen: 20 });
    expect(kv.aufrufe.getViele).toBe(1);                         // state:x seulement
  });
  it("une vignette par ligne (get isolés du même instant) : UN lot ; au-delà de 60 clés, une requête d’empreintes par tranche", async () => {
    const { s, b, kv } = aufbau("storage");
    for (let i = 0; i < 12; i++) await s.set("file:z" + i, FILE.replace("a.pdf", i + ".pdf"));
    const r = await Promise.all(Array.from({ length: 12 }, (_, i) => s.get("file:z" + i)));
    expect(r.every((z) => z && z.da)).toBe(true);
    expect(kv.aufrufe.stand).toBe(1);
    expect(b.aufrufe.sign).toBe(1);
    const viele = Array.from({ length: 130 }, (_, i) => "file:v" + i);
    for (const k of viele) await s.set(k, FILE.replace("a.pdf", k + ".pdf"));
    const r2 = await Promise.all(viele.map((k) => s.get(k)));
    expect(r2.every((z) => z && z.da)).toBe(true);
    expect(kv.aufrufe.stand).toBe(1 + 3);
    expect(b.aufrufe.sign).toBe(2);
  });
  it("relire : le contenu sort du cache par empreinte, l'URL n'est re-signée qu'à l'expiration", async () => {
    const { s, b, uhr } = aufbau("storage");
    await s.set("file:f1", FILE);
    await s.set("file:f2", FILE2);
    await s.getViele(["file:f1"]);
    await s.getViele(["file:f1"]);
    expect(b.aufrufe.holen).toBe(1);
    expect(s.dateienStatus().cacheTreffer).toBe(1);
    await s.getViele(["file:f2"]);
    await warte(1);
    expect(b.aufrufe.sign).toBe(2);
    uhr.t += URL_GUELTIG_S * 1000;                               // l'URL a expiré, le contenu non
    await s.set("file:f2", FILE2.replace("b.pdf", "c.pdf"));
    await s.getViele(["file:f2"]);
    expect(b.aufrufe.sign).toBe(3);
  });
});

describe("W4 · ⑥ dépôt tombé : rien n'est perdu, il est rattrapé", () => {
  it("l'écriture réussit (le KV est la source), la clé est notée, et redéposée à l'écriture suivante", async () => {
    const { s, b, ls, warnungen } = aufbau("dual");
    b.zustand.kaputt = true;
    await expect(s.set("file:f1", FILE)).resolves.toBeTruthy();
    expect(warnungen.length).toBe(1);
    expect(JSON.parse(ls.get("josan:dateien:nachholen"))).toEqual(["file:f1"]);
    expect(s.dateienStatus()).toMatchObject({ ablageFehler: 1, nachholen: 1 });
    b.zustand.kaputt = false;
    await s.set("file:f2", FILE2);
    await warte();
    expect(b.objekte.get("file:f1")).toBe(FILE);
    expect(s.dateienStatus()).toMatchObject({ nachholen: 0, nachgeholt: 1 });
    expect(ls.has("josan:dateien:nachholen")).toBe(false);
  });
  it("la liste survit au rechargement (localStorage) et se vide au retour du réseau", async () => {
    const kv = kvDouble({ "file:f1": { value: FILE, version: 5 } });
    const b = bucketDouble();
    const ls = new Map([["josan:dateien:nachholen", JSON.stringify(["file:f1", "state:boese"])]]);
    const hoerer = {};
    dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => "dual", stand: kv.stand, holen: b.holen, warn: () => {},
      localStorage: { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, v), removeItem: (k) => ls.delete(k) },
      onlineQuelle: { addEventListener: (n, f) => { hoerer[n] = f; } } });
    expect(kv.speicher.dateienStatus().nachholen).toBe(1);       // une clé non-fichier ne revient pas
    hoerer.online();
    await warte();
    expect(b.objekte.get("file:f1")).toBe(FILE);
  });
});

describe("W4 · le câblage", () => {
  it("main.jsx câble l'enveloppe juste après supabase.js ; supabase.js lui-même n'est pas touché", () => {
    const main = fs.readFileSync("src/main.jsx", "utf8");
    expect(main.indexOf('import "./lib/dateienAnbindung.js"')).toBeGreaterThan(main.indexOf('from "./supabase.js"'));
    const anb = fs.readFileSync("src/lib/dateienAnbindung.js", "utf8");
    expect(anb).toContain("dateienAnbinden(supabaseSpeicher");
    expect(anb).toContain("supabase.storage.from(DATEIEN_BUCKET)");
    expect(anb).toContain("modus: dateienModus");
    expect(anb).toContain('from("kv_dateien_stand").select("key,version,sha256")');
    expect(fs.readFileSync("src/supabase.js", "utf8")).not.toMatch(/dateien/i);
  });
  it("dateienSpeicher.js est une feuille ; backendFlag rend kv sans configuration", async () => {
    expect(fs.readFileSync("src/lib/dateienSpeicher.js", "utf8")).not.toMatch(/^\s*import\s/m);
    const { dateienModus } = await import("../../data/backendFlag.js");
    expect(dateienModus()).toBe("kv");
  });
  it("la fonction konfig accepte dateien = kv|dual|storage, et rien d'autre", () => {
    const src = fs.readFileSync("supabase/functions/konfig/index.ts", "utf8");
    expect(src).toMatch(/"dateien"\]/);
    expect(src).toContain('domain === "dateien" ? ["kv", "dual", "storage"]');
  });
});

describe("W4 · ⑦ l'übernahme", () => {
  const KV = new Map([
    ["file:f1", FILE], ["foto:m1", FOTO], ["demo:foto:m2", FOTO], ["file:a/b", FILE], ["file:leer", null],
  ]);
  const welt = (kv = KV) => {
    const o = new Map(); const n = { ablegen: 0, kopieren: 0, entfernen: 0 };
    const zeilen = [];
    const journal = { ...journalLesen(""), schreiben: (z) => { zeilen.push(z); Object.assign(journal, journalLesen(zeilen.map((x) => JSON.stringify(x)).join("\n")), { schreiben: journal.schreiben }); } };
    return {
      o, n, journal, zeilen, kv,
      standZeilen: async function* () { for (const [key, v] of kv) yield { key, sha256: v == null ? null : sha256(v), bytes: v ? v.length : 0 }; },
      kvWert: async (k) => (kv.has(k) ? kv.get(k) : null),
      bucket: {
        async lesen(k) { return o.has(k) ? o.get(k) : null; },
        async ablegen(k, t) { n.ablegen += 1; o.set(k, t); },
        async kopieren(von, nach) { n.kopieren += 1; o.set(nach, o.get(von)); },
        async entfernen(names) { n.entfernen += 1; for (const k of names) o.delete(k); },
      },
    };
  };
  const lauf = (w, extra = {}) => uebernahme({ standZeilen: w.standZeilen, kvWert: w.kvWert, bucket: w.bucket, journal: w.journal, ...extra });

  it("trockenlauf : lit, compte, ne dépose rien", async () => {
    const w = welt();
    const b = await lauf(w);
    expect(b).toMatchObject({ gelesen: 5, neu: 3, name_ungueltig: 1, ohne_wert: 1, geplant: 3, abgelegt: 0, fehler: [] });
    expect(w.n.ablegen).toBe(0);
  });
  it("--ja sans --erwartet, ou avec un autre nombre : rien n'est écrit", async () => {
    const w = welt();
    expect((await lauf(w, { ja: true })).abbruch).toMatch(/rien n'est écrit/);
    expect((await lauf(w, { ja: true, erwartet: "2" })).abbruch).toMatch(/≠ geplant 3/);
    expect(w.n.ablegen).toBe(0);
  });
  it("--ja --erwartet 3 : la valeur KV octet pour octet, relue, journalisée ; second passage : rien (journal)", async () => {
    const w = welt();
    const b = await lauf(w, { ja: true, erwartet: "3", lauf: "L1" });
    expect(b).toMatchObject({ abgelegt: 3, fehler: [] });
    expect(w.o.get("file:f1")).toBe(FILE);
    expect(w.zeilen.filter((z) => z.aktion === "abgelegt").map((z) => z.k)).toEqual(["file:f1", "foto:m1", "demo:foto:m2"].map(kurz));
    const b2 = await lauf(w, { ja: true, erwartet: "0" });
    expect(b2).toMatchObject({ journal_ok: 3, neu: 0, veraltet: 0, abgelegt: 0 });
    const b3 = await lauf(w, { pruefen: true });                 // --pruefen relit tout, hash par fichier
    expect(b3).toMatchObject({ schon_da: 3, geplant: 0 });
    expect(w.n.ablegen).toBe(3);
  });
  it("objet en retard : sauvegardé sous sicherung/w4/<lauf>/ puis redéposé ; rollback le remet", async () => {
    const w = welt();
    w.o.set("file:f1", "{\"v\":1,\"wert\":\"alt\"}");             // un objet Stufe D
    const b = await lauf(w, { ja: true, erwartet: "3", lauf: "L2" });
    expect(b).toMatchObject({ veraltet: 1, neu: 2, gesichert: 1, abgelegt: 3 });
    expect(w.o.get(SICHERUNG_PRAEFIX + "L2/file:f1")).toBe("{\"v\":1,\"wert\":\"alt\"}");
    expect(w.o.get("file:f1")).toBe(FILE);
    const r = await rueckweg({ journal: w.journal, lauf: "L2", bucket: w.bucket, ja: true });
    expect(r).toMatchObject({ eintraege: 3, zurueck: 1, entfernt: 2, fehler: [] });
    expect(w.o.get("file:f1")).toBe("{\"v\":1,\"wert\":\"alt\"}");
    expect(w.o.has("foto:m1")).toBe(false);
  });
  it("rollback sans --ja : ne touche rien ; lauf inconnu : abbruch", async () => {
    const w = welt();
    await lauf(w, { ja: true, erwartet: "3", lauf: "L3" });
    expect(await rueckweg({ journal: w.journal, lauf: "L3", bucket: w.bucket })).toMatchObject({ eintraege: 3, entfernt: 0 });
    expect((await rueckweg({ journal: w.journal, lauf: "X", bucket: w.bucket, ja: true })).abbruch).toBeTruthy();
    expect(w.n.entfernen).toBe(0);
  });
  it("la valeur a bougé entre le plan et le dépôt : « bewegt », rien de faux n'est déposé", async () => {
    const w = welt(new Map([["file:f1", FILE]]));
    const kvWert = async () => FILE2;
    const b = await uebernahme({ standZeilen: w.standZeilen, kvWert, bucket: w.bucket, journal: w.journal, ja: true, erwartet: "1" });
    expect(b).toMatchObject({ bewegt: 1, abgelegt: 0 });
    expect(w.o.has("file:f1")).toBe(false);
  });
  it("un dépôt relu faux est une erreur ; reprise après abandon : seuls les manquants repartent", async () => {
    const w = welt();
    const ablegen = w.bucket.ablegen;
    let n = 0;
    w.bucket.ablegen = async (k, t) => { n += 1; if (n === 2) { w.o.set(k, "abgeschnitten"); return; } return ablegen(k, t); };
    const b = await lauf(w, { ja: true, erwartet: "3" });
    expect(b.abgelegt).toBe(2);
    expect(b.fehler).toEqual([{ k: kurz("foto:m1"), sha: sha256(FOTO).slice(0, 12), meldung: "relu ≠ déposé" }]);
    w.bucket.ablegen = ablegen;
    const b2 = await lauf(w, { ja: true, erwartet: "1" });
    expect(b2).toMatchObject({ journal_ok: 2, veraltet: 1, abgelegt: 1, fehler: [] });
  });
  it("drossel : une pause entre deux dépôts", async () => {
    const w = welt();
    const pausen = [];
    await lauf(w, { ja: true, erwartet: "3", pauseMs: 150, schlafen: async (ms) => { pausen.push(ms); } });
    expect(pausen).toEqual([150, 150, 150]);
  });
  it("le script n'écrit jamais app_state : aucune écriture vers /rest/, le KV relu seulement", () => {
    const src = fs.readFileSync("scripts/w2-kv/dateien-uebernahme.mjs", "utf8");
    const rest = src.slice(src.indexOf("export function restFuer"), src.indexOf("function journalDatei"));
    expect(rest).not.toMatch(/method:\s*"(PATCH|PUT)"/);
    for (const m of rest.matchAll(/fetch\(([^,]+),\s*\{\s*method:\s*"(POST|DELETE)"/g)) expect(m[1]).toMatch(/storage\/v1\/object|objekt\(/);
    expect(rest).not.toMatch(/rest\/v1\/app_state[^`]*`,\s*\{\s*method/);
  });
});
