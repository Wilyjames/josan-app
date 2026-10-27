// ============================================================
//  W2 STUFE D — file:* / foto:* aussi dans Supabase Storage (bucket
//  `kv-dateien`), coupé par défaut. Banc de l'enveloppe de l'adaptateur
//  (lib/dateienSpeicher.js) et du script d'übernahme, sur doublures :
//   ① kv (défaut) : l'adaptateur est appelé tel quel, le bucket jamais ;
//   ② dual : KV d'abord (sa version), puis l'objet { v, wert } ; lecture au KV ;
//   ③ storage : lecture dans le bucket quand l'objet porte la version du KV,
//     sinon (en retard, absent, illisible, version inconnue) retour au KV ;
//   ④ une ligne effacée (JSON null) garde sa forme et sa version ;
//   ⑤ getViele : les autres clés ne changent pas de chemin ;
//   ⑥ un dépôt tombé ne fait pas tomber l'écriture (le KV reste la source) ;
//   ⑦ l'übernahme : trockenlauf sans écrire, --ja dépose et relit, second
//     passage = 0, objet en retard redéposé, le KV jamais touché.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { dateienAnbinden, dateiSchluessel, dateienModusAus, objektInhalt, objektLesen, DATEIEN_BUCKET }
  from "../../lib/dateienSpeicher.js";
import { uebernahme, sha256 } from "../../../scripts/w2-kv/dateien-uebernahme.mjs";

// Un adaptateur KV de banc : { key: { value, version } }, version++ à chaque set.
function kvDouble(start = {}) {
  const zeilen = new Map(Object.entries(start));
  const aufrufe = { get: 0, getViele: 0, set: 0 };
  let v = 100;
  const speicher = {
    async get(key) { aufrufe.get += 1; const z = zeilen.get(key); return z ? { value: z.value, version: z.version, da: true } : null; },
    async getViele(keys) {
      aufrufe.getViele += 1;
      const aus = {};
      for (const k of keys) { const z = zeilen.get(k); if (z) aus[k] = { value: z.value, version: z.version, da: true }; }
      return aus;
    },
    async set(key, value) { aufrufe.set += 1; v += 1; zeilen.set(key, { value, version: v }); return { version: v }; },
  };
  const versionen = async (keys) => Object.fromEntries(keys.filter((k) => zeilen.has(k)).map((k) => [k, zeilen.get(k).version]));
  return { speicher, zeilen, aufrufe, versionen };
}
// Le bucket de banc : supabase.storage.from(…) réduit à upload/download.
function bucketDouble({ kaputt = false } = {}) {
  const objekte = new Map();
  const aufrufe = { upload: 0, download: 0 };
  const api = {
    async upload(name, blob, opt) {
      aufrufe.upload += 1;
      if (kaputt) return { error: new Error("503") };
      expect(opt).toMatchObject({ upsert: true, contentType: "application/json" });
      objekte.set(name, await blob.text());
      return { data: { path: name }, error: null };
    },
    async download(name) {
      aufrufe.download += 1;
      return objekte.has(name) ? { data: new Blob([objekte.get(name)]), error: null } : { data: null, error: new Error("Object not found") };
    },
  };
  return { api, objekte, aufrufe };
}
function aufbau(modus, start) {
  const kv = kvDouble(start);
  const b = bucketDouble();
  const m = { wert: modus };
  dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => m.wert, versionen: kv.versionen, warn: () => {} });
  return { kv, b, m, s: kv.speicher };
}
const FILE = JSON.stringify({ name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=", sha256: "x" });
const FOTO = JSON.stringify("data:image/jpeg;base64,/9j/4AAQ");

describe("Stufe D · la clé, le mode, l'objet", () => {
  it("seules file:/foto: (et leur demo:) ont un objet ; un nom hors des caractères de Storage reste au KV", () => {
    for (const k of ["file:f_1", "foto:ma17", "foto:d:anna@probe.test", "demo:file:x-1", "demo:foto:m.2"]) expect(dateiSchluessel(k), k).toBe(true);
    for (const k of ["state:fileindex", "file:", "fotos:1", "backup:1", "file:a/b", "file:ä", "x:file:1", null]) expect(dateiSchluessel(k), String(k)).toBe(false);
  });
  it("le mode : kv par défaut et pour toute valeur inconnue", () => {
    expect(dateienModusAus(null)).toBe("kv");
    expect(dateienModusAus({})).toBe("kv");
    expect(dateienModusAus({ dateien: "tables" })).toBe("kv");
    expect(dateienModusAus({ dateien: "dual" })).toBe("dual");
    expect(dateienModusAus({ dateien: "storage" })).toBe("storage");
  });
  it("l'objet porte la version et la valeur, sans perte", () => {
    const o = objektInhalt(FILE, 7);
    expect(JSON.parse(o)).toEqual({ v: 7, wert: JSON.parse(FILE) });
    expect(objektLesen(o)).toEqual({ v: 7, value: JSON.stringify(JSON.parse(FILE)) });
    expect(objektLesen(objektInhalt("null", 8))).toEqual({ v: 8, value: null });
    expect(objektLesen("pas du json")).toBe(null);
    expect(objektLesen('{"v":1}')).toBe(null);
  });
  it("le bucket du client est celui de la migration", () => {
    const mig = fs.readFileSync("supabase/migrations/20261027030000_dateien_storage_bucket.sql", "utf8");
    expect(mig).toContain(`'${DATEIEN_BUCKET}'`);
  });
});

describe("Stufe D · ① kv : rien ne change", () => {
  it("écriture et lecture passent par l'adaptateur seul, le bucket n'est jamais appelé", async () => {
    const { s, b, kv } = aufbau("kv");
    await s.set("file:f1", FILE);
    expect(await s.get("file:f1")).toEqual({ value: FILE, version: 101, da: true });
    expect(await s.getViele(["file:f1", "foto:m1"])).toEqual({ "file:f1": { value: FILE, version: 101, da: true } });
    expect(b.aufrufe).toEqual({ upload: 0, download: 0 });
    expect(kv.aufrufe).toEqual({ get: 1, getViele: 1, set: 1 });
  });
  it("un mode qui lève vaut kv", async () => {
    const kv = kvDouble(); const b = bucketDouble();
    dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => { throw new Error("x"); }, versionen: kv.versionen });
    await kv.speicher.set("file:f1", FILE);
    expect(b.aufrufe.upload).toBe(0);
  });
  it("anbinden deux fois n'enveloppe pas deux fois", async () => {
    const { s, b, kv } = aufbau("dual");
    dateienAnbinden(s, { bucket: () => b.api, modus: () => "dual", versionen: kv.versionen });
    await s.set("file:f1", FILE);
    expect(b.aufrufe.upload).toBe(1);
  });
});

describe("Stufe D · ② dual", () => {
  it("KV d'abord, puis l'objet { v: version du KV, wert } ; la lecture reste au KV", async () => {
    const { s, b, kv } = aufbau("dual");
    expect(await s.set("file:f1", FILE)).toEqual({ version: 101 });
    expect(kv.zeilen.get("file:f1")).toEqual({ value: FILE, version: 101 });
    expect(JSON.parse(b.objekte.get("file:f1"))).toEqual({ v: 101, wert: JSON.parse(FILE) });
    await s.get("file:f1");
    expect(b.aufrufe.download).toBe(0);
  });
  it("les autres clés n'ont pas d'objet", async () => {
    const { s, b } = aufbau("dual");
    await s.set("state:fileindex", '["f1"]');
    expect(b.aufrufe.upload).toBe(0);
  });
  it("⑥ un dépôt tombé ne fait pas tomber l'écriture", async () => {
    const kv = kvDouble(); const b = bucketDouble({ kaputt: true }); const warn = vi.fn();
    dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => "dual", versionen: kv.versionen, warn });
    expect(await kv.speicher.set("foto:m1", FOTO)).toEqual({ version: 101 });
    expect(kv.zeilen.get("foto:m1").value).toBe(FOTO);
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it("une collision du KV remonte, et rien n'est déposé", async () => {
    const kv = kvDouble(); const b = bucketDouble();
    kv.speicher.set = async () => { const e = new Error("Kollision"); e.kollision = true; throw e; };
    dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => "dual", versionen: kv.versionen });
    await expect(kv.speicher.set("file:f1", FILE)).rejects.toMatchObject({ kollision: true });
    expect(b.aufrufe.upload).toBe(0);
  });
});

describe("Stufe D · ③ storage", () => {
  it("l'objet à jour se lit dans le bucket, avec la version du KV", async () => {
    const { s, b, kv } = aufbau("storage");
    await s.set("file:f1", FILE);
    kv.aufrufe.get = 0;
    expect(await s.get("file:f1")).toEqual({ value: JSON.stringify(JSON.parse(FILE)), version: 101, da: true });
    expect(b.aufrufe.download).toBe(1);
    expect(kv.aufrufe.get).toBe(0);
  });
  it("un objet en retard (écrit avant un passage par kv) ne se lit jamais : retour au KV", async () => {
    const { s, b, kv, m } = aufbau("storage");
    await s.set("file:f1", FILE);
    m.wert = "kv";
    const neu = JSON.stringify({ ...JSON.parse(FILE), name: "b.pdf" });
    await s.set("file:f1", neu);
    m.wert = "storage";
    expect(await s.get("file:f1")).toEqual({ value: neu, version: 102, da: true });
    expect(JSON.parse(b.objekte.get("file:f1")).v).toBe(101);
    expect(kv.aufrufe.get).toBe(1);
  });
  it("objet absent ou illisible : retour au KV ; clé absente du KV : absente", async () => {
    const { s, b, kv } = aufbau("storage", { "file:alt": { value: FILE, version: 5 } });
    expect(await s.get("file:alt")).toEqual({ value: FILE, version: 5, da: true });
    b.objekte.set("file:alt", "kaputt");
    expect(await s.get("file:alt")).toEqual({ value: FILE, version: 5, da: true });
    expect(await s.get("file:nie")).toBe(null);
    expect(kv.aufrufe.get).toBe(2);
  });
  it("version inconnue (ligne sans version) ou lecture des versions tombée : le KV", async () => {
    const kv = kvDouble({ "file:a": { value: FILE, version: null } }); const b = bucketDouble();
    dateienAnbinden(kv.speicher, { bucket: () => b.api, modus: () => "storage",
      versionen: async (keys) => Object.fromEntries(keys.map((k) => [k, null])) });
    expect(await kv.speicher.get("file:a")).toEqual({ value: FILE, version: null, da: true });
    expect(b.aufrufe.download).toBe(0);
    const kv2 = kvDouble({ "file:a": { value: FILE, version: 3 } });
    dateienAnbinden(kv2.speicher, { bucket: () => b.api, modus: () => "storage", versionen: async () => { throw new Error("401"); } });
    expect(await kv2.speicher.get("file:a")).toEqual({ value: FILE, version: 3, da: true });
  });
  it("④ une ligne effacée (Art. 17) : l'objet perd son contenu, la lecture rend la forme du KV", async () => {
    const { s, b } = aufbau("storage");
    await s.set("file:f1", FILE);
    await s.set("file:f1", "null");
    expect(JSON.parse(b.objekte.get("file:f1"))).toEqual({ v: 102, wert: null });
    expect(b.objekte.get("file:f1")).not.toContain("base64");
    expect(await s.get("file:f1")).toEqual({ value: "null", version: 102, da: true });
  });
  it("⑤ getViele : file/foto par le bucket, le reste par l'adaptateur, les absents absents", async () => {
    const { s, kv, b } = aufbau("storage", { "state:x": { value: "1", version: 1 }, "foto:alt": { value: FOTO, version: 2 } });
    await s.set("foto:m1", FOTO);
    kv.aufrufe.getViele = 0;
    const r = await s.getViele(["foto:m1", "foto:alt", "foto:leer", "state:x"]);
    expect(r).toEqual({
      "foto:m1": { value: FOTO, version: 101, da: true },
      "foto:alt": { value: FOTO, version: 2, da: true },
      "state:x": { value: "1", version: 1, da: true },
    });
    expect(kv.aufrufe.getViele).toBe(2);           // le reste, puis foto:alt (sans objet)
    expect(b.aufrufe.download).toBe(2);            // foto:leer n'existe pas au KV : aucun téléchargement
  });
});

describe("Stufe D · le câblage", () => {
  it("main.jsx câble l'enveloppe juste après supabase.js ; supabase.js lui-même n'est pas touché", () => {
    const main = fs.readFileSync("src/main.jsx", "utf8");
    expect(main.indexOf('import "./lib/dateienAnbindung.js"')).toBeGreaterThan(main.indexOf('from "./supabase.js"'));
    const anb = fs.readFileSync("src/lib/dateienAnbindung.js", "utf8");
    expect(anb).toContain("dateienAnbinden(supabaseSpeicher");
    expect(anb).toContain("supabase.storage.from(DATEIEN_BUCKET)");
    expect(anb).toContain("modus: dateienModus");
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

describe("Stufe D · ⑦ l'übernahme", () => {
  const KV = [
    { key: "file:f1", value: FILE, version: 4 },
    { key: "foto:m1", value: FOTO, version: 9 },
    { key: "demo:foto:m2", value: FOTO, version: 1 },
    { key: "file:a/b", value: FILE, version: 1 },
    { key: "file:kaputt", value: "{nicht json", version: 2 },
  ];
  const zeilen = (liste = KV) => async function* () { for (const z of liste) yield { ...z }; };
  const speicherDouble = () => {
    const o = new Map(); const n = { ablegen: 0 };
    return { o, n, speicher: { async lesen(k) { return o.has(k) ? o.get(k) : null; }, async ablegen(k, t) { n.ablegen += 1; o.set(k, t); } } };
  };

  it("trockenlauf : lit, compte, ne dépose rien", async () => {
    const d = speicherDouble();
    const b = await uebernahme({ zeilen: zeilen(), speicher: d.speicher });
    expect(b).toMatchObject({ gelesen: 5, neu: 3, name_ungueltig: 1, unlesbar: 1, abgelegt: 0, fehler: [] });
    expect(d.n.ablegen).toBe(0);
  });
  it("--ja : dépose l'objet de l'application, relu ; second passage : rien", async () => {
    const d = speicherDouble();
    const b = await uebernahme({ zeilen: zeilen(), speicher: d.speicher, ja: true });
    expect(b).toMatchObject({ neu: 3, abgelegt: 3, fehler: [] });
    expect(d.o.get("file:f1")).toBe(objektInhalt(FILE, 4));
    expect(objektLesen(d.o.get("foto:m1"))).toEqual({ v: 9, value: FOTO });
    const b2 = await uebernahme({ zeilen: zeilen(), speicher: d.speicher, ja: true });
    expect(b2).toMatchObject({ schon_da: 3, neu: 0, veraltet: 0, abgelegt: 0 });
    expect(d.n.ablegen).toBe(3);
  });
  it("une clé réécrite depuis (version autre) est redéposée", async () => {
    const d = speicherDouble();
    await uebernahme({ zeilen: zeilen(), speicher: d.speicher, ja: true });
    const b = await uebernahme({ zeilen: zeilen([{ key: "file:f1", value: FILE, version: 5 }]), speicher: d.speicher, ja: true });
    expect(b).toMatchObject({ veraltet: 1, abgelegt: 1 });
    expect(objektLesen(d.o.get("file:f1")).v).toBe(5);
  });
  it("un dépôt relu faux est une erreur, empreinte courte seulement", async () => {
    const d = speicherDouble();
    d.speicher.ablegen = async (k) => { d.o.set(k, "abgeschnitten"); };
    const b = await uebernahme({ zeilen: zeilen([KV[0]]), speicher: d.speicher, ja: true });
    expect(b.abgelegt).toBe(0);
    expect(b.fehler).toEqual([{ sha: sha256(objektInhalt(FILE, 4)).slice(0, 12), meldung: "relu ≠ déposé" }]);
  });
  it("le script n'écrit jamais app_state : aucune requête d'écriture vers /rest/", () => {
    const src = fs.readFileSync("scripts/w2-kv/dateien-uebernahme.mjs", "utf8");
    const rest = src.slice(src.indexOf("export function restFuer"));
    expect(rest).not.toMatch(/method:\s*"(PATCH|DELETE|PUT)"/);
    expect((rest.match(/method:\s*"POST"/g) || []).length).toBe(1);   // le seul POST : le dépôt Storage
    expect(rest).toMatch(/storage\/v1\/object/);
  });
});
