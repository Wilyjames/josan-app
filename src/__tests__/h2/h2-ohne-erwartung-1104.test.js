// ============================================================
//  H2 · supabase.js:1104 (06.11.2026) — L'ÉCRITURE SANS VERSION CONNUE RELIT
//  LA SEULE VERSION, PUIS ÉCRASE.
//
//  `ohneErwartungSchreiben` relit la version COURANTE de la ligne et pose son
//  CAS dessus : la comparaison se fait contre une version que l'appelant n'a
//  jamais vue. Deux chemins mènent là alors qu'on SAIT qu'il ne faut pas :
//   (a) la lecture de la clé vient de TOMBER dans cette session (5xx, borne) —
//       la valeur que l'appelant écrit vient d'un miroir ou d'un repli ;
//   (b) l'appelant DONNE la version sur laquelle il a composé (`erwartung`,
//       la version qui date le miroir), mais la colonne version n'est pas
//       encore « connue » de la page (première lecture tombée) : `kannCas` est
//       faux et l'attente est jetée — la version relue la remplace.
//  Attendu (fermé en cas d'échec) : (a) ligne présente → collision, rien
//  d'écrit ; (b) le CAS se pose sur la version DONNÉE (collision si la ligne a
//  bougé, insert refusé si elle existe alors qu'on l'attendait absente).
//  Le chemin d'aujourd'hui (Zusatz ① : clé lue, puis écrite sans version) ne
//  change pas. Vrai supabase.js ; createClient feint. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile } from "./_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("./_lecture-welt.js")).supabaseDoublure());

const K = "state:h2_ohne_erwartung";
const KOLLEGE = { eintraege: [{ id: "a" }, { id: "kollege" }] };
let sp;
beforeEach(async () => {
  vi.resetModules(); dbLeeren(); weltAufbauen(vi);
  const { SB } = await laden(); sp = SB.supabaseSpeicher;
  DB.rows.set(K, { value: JSON.stringify(KOLLEGE), version: 5, updated_at: uhrAm() });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const versuch = async (f) => { try { return { r: await f(), e: null }; } catch (e) { return { r: null, e }; } };
const schreibt = () => DB.allers.filter((a) => a.op === "update" || a.op === "upsert" || a.op === "insert");

describe("H2 · supabase.js:1104 — écriture sans version connue", () => {
  it("(a) lecture de la clé tombée dans cette session, puis écriture sans version : collision, la ligne reste", async () => {
    DB.lesenFaellt.add(K);
    expect((await versuch(() => sp.get(K))).e).not.toBe(null);    // la lecture tombe (sGet servira miroir ou repli)
    const { e } = await versuch(() => sp.set(K, JSON.stringify({ eintraege: [{ id: "ich" }] })));
    expect(e && e.kollision).toBe(true);
    expect(zeile(K).version).toBe(5);
    expect(zeile(K).wert).toEqual(KOLLEGE);
    expect(schreibt()).toEqual([]);
  });

  it("(b) attente donnée (version du miroir, v3) mais colonne pas encore connue : le CAS se pose sur v3 → collision", async () => {
    const { e } = await versuch(() => sp.set(K, JSON.stringify({ eintraege: [{ id: "ich" }] }), { da: true, v: 3 }));
    expect(e && e.kollision).toBe(true);
    expect(zeile(K).version).toBe(5);
    expect(zeile(K).wert).toEqual(KOLLEGE);
  });

  it("(b') attendue ABSENTE (da:false) et colonne pas connue, la ligne existe : collision, pas d'écrasement", async () => {
    const { e } = await versuch(() => sp.set(K, JSON.stringify({ eintraege: [{ id: "ich" }] }), { da: false, v: null }));
    expect(e && e.kollision).toBe(true);
    expect(zeile(K).wert).toEqual(KOLLEGE);
  });

  it("témoin : attente juste (v5) et colonne pas connue — passe, v6", async () => {
    const { e, r } = await versuch(() => sp.set(K, JSON.stringify({ eintraege: [{ id: "ich" }] }), { da: true, v: 5 }));
    expect(e).toBe(null);
    expect(r.version).toBe(6);
  });

  it("témoin (Zusatz ①) : clé lue avec succès puis écrite sans version — passe comme avant ; une relecture réussie lève la garde (a)", async () => {
    DB.lesenFaellt.add(K);
    await versuch(() => sp.get(K));
    DB.lesenFaellt.clear();
    await sp.get(K);
    const { e, r } = await versuch(() => sp.set(K, JSON.stringify({ eintraege: [{ id: "ich" }] })));
    expect(e).toBe(null);
    expect(r.version).toBe(6);
  });

  it("témoin : clé absente — l'insert sans version passe toujours", async () => {
    const N = "state:h2_neu";
    DB.lesenFaellt.add(N);
    await versuch(() => sp.get(N));
    const { e, r } = await versuch(() => sp.set(N, "\"x\""));
    expect(e).toBe(null);
    expect(r.version).toBe(1);
  });
});
