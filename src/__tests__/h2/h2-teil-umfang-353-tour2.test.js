// ============================================================
//  H2 · supabase.js:353, tour 2 (relecture adverse « lecture », bloquants ③ ④)
//  ③ Une saisie déposée SANS lecture connue (lecture tombée, 5xx) n'est pas
//    une part : une relecture réussie ne doit pas la requalifier
//    « teil_umfang » (motif sans décision possible, jamais rejoué).
//  ④ Une entrée DÉJÀ retenue (« verweigert », « teil_verweigert ») garde son
//    motif à la relecture : la garde des droits (888) et la porte Material
//    (GEPARKT_GRUENDE) continuent de la voir.
//  Vrai supabase.js + vrai storage.js ; createClient feint. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile, datei } from "./_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("./_lecture-welt.js")).supabaseDoublure());

const K = "state:anwesen";
const VOLL = { eintraege: [{ id: "m1", ma: "konto-1" }, { id: "o1", ma: "andere" }] };
let ls;
beforeEach(() => { vi.resetModules(); dbLeeren(); ({ ls } = weltAufbauen(vi)); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2 · supabase.js:353 tour 2 — teil_umfang ne s'applique qu'à une part CONNUE", () => {
  it("③ lecture tombée, saisie, lecture réussie : l'entrée n'est pas requalifiée « teil_umfang »", async () => {
    DB.rows.set(K, { value: JSON.stringify(VOLL), version: 3, updated_at: uhrAm() });
    const { S } = await laden();
    DB.lesenFaellt.add(K);
    await S.sGet(K, { eintraege: [] }).catch(() => {});
    DB.schreibenFaellt = true;
    await S.sSet(K, { eintraege: [...VOLL.eintraege, { id: "m2", ma: "konto-1" }] }).catch(() => {});
    DB.schreibenFaellt = false;
    expect(Object.keys(datei(ls, "ausstand:schreiben") || {}), "point de départ : en file").toEqual([K]);
    DB.lesenFaellt.delete(K);
    await S.sGet(K, { eintraege: [] });
    const e = (datei(ls, "ausstand:schreiben") || {})[K];
    expect(e && e.grund, "jamais un motif sans décision pour une part qui n'a pas été lue").not.toBe("teil_umfang");
  });

  it.each(["verweigert", "teil_verweigert"])("④ entrée déjà retenue « %s » : une relecture garde son motif", async (grund) => {
    DB.rows.set(K, { value: JSON.stringify(VOLL), version: 3, updated_at: uhrAm() });
    ls.set("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ eintraege: [{ id: "m1", ma: "konto-1" }] }), ts: Date.now(), grund, teil: true } }));
    const { S } = await laden();
    await S.sGet(K, { eintraege: [] });
    const e = (datei(ls, "ausstand:schreiben") || {})[K];
    expect(e && e.grund).toBe(grund);
  });
  it("⑤ une part garée « teil_umfang » redéposée TELLE QUELLE (pagehide) reste garée : les lignes des autres ne sont pas écrasées", async () => {
    const VOLL3 = { eintraege: [{ id: "m1", ma: "konto-1" }, { id: "o1", ma: "andere" }, { id: "o2", ma: "andere" }] };
    DB.rows.set(K, { value: JSON.stringify(VOLL3), version: 7, updated_at: uhrAm() });
    DB.verborgen.add(K); DB.teile.set(K, JSON.stringify({ eintraege: [{ id: "m1", ma: "konto-1" }] }));
    let { S } = await laden();
    const gelesen = await S.sGet(K, { eintraege: [] });
    DB.schreibenFaellt = true;
    try { await S.sSet(K, { eintraege: [...gelesen.eintraege, { id: "m1b", ma: "konto-1" }] }); } catch { /* en file */ }
    DB.schreibenFaellt = false;
    vi.resetModules(); weltAufbauen(vi, ls); DB.verborgen.delete(K);   // rechargement, lecture complète accordée
    ({ S } = await laden());
    await S.ausstandSenden();
    const e = (datei(ls, "ausstand:schreiben") || {})[K];
    expect(e && e.grund, "point de départ : garée").toBe("teil_umfang");
    S.schreibungVormerken(K, JSON.parse(e.json));                     // pagehide : la MÊME part redéposée
    await S.ausstandSenden();
    expect(zeile(K).wert.eintraege.map((x) => x.id), "les lignes o1 et o2 des collègues restent").toEqual(["m1", "o1", "o2"]);
    const nach = (datei(ls, "ausstand:schreiben") || {})[K];
    expect(nach && nach.grund, "toujours garée").toBe("teil_umfang");
  });
});
