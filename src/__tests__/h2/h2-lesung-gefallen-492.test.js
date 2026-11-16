// ============================================================
//  H2 · storage.js:492 (06.11.2026) — UNE LECTURE TOMBÉE SERT LE MIROIR SANS
//  VERSION, ET L'ÉCRITURE SUIVANTE ÉCRASE LE SERVEUR.
//
//  Page fraîche, la première lecture de la clé tombe (5xx, borne de lecture) :
//  `sGet` rend le miroir de l'appareil (une session d'avant) et oublie la
//  version. Le geste suivant (lire-modifier-écrire) partait SANS attente ;
//  `supabase.js` relisait alors la version COURANTE et posait son CAS dessus
//  (ohneErwartungSchreiben) : le miroir périmé + une modification remplaçait
//  la clé ENTIÈRE, ce qu'un collègue avait écrit depuis disparaissait.
//
//  Attendu (fermé en cas d'échec) : jamais une clé entière écrite sur la foi
//  d'une lecture ratée. Avec la version qui date le miroir, le CAS se pose
//  sur ELLE ; sans elle, rien ne part. Dans les deux cas la saisie reste en
//  file, RETENUE (« kollision »), visible — rien n'est supprimé.
//  Vrai supabase.js + vrai storage.js ; createClient feint. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile, fremdSchreiben, datei } from "./_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("./_lecture-welt.js")).supabaseDoublure());

const K = "state:h2_lesung_gefallen";
let S, ls;
beforeEach(async () => {
  vi.resetModules(); dbLeeren();
  ({ ls } = weltAufbauen(vi));
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const ALT = { eintraege: [{ id: "a", text: "alt" }] };                                     // ce que le miroir de l'appareil porte (v3)
const NEU = { eintraege: [{ id: "a", text: "alt" }, { id: "kollege", text: "vom Büro" }] };   // ce qu'un collègue a écrit depuis (v4)
async function geste() {
  const gelesen = await S.sGet(K, { eintraege: [] });
  let fehler = null;
  try { await S.sSet(K, { eintraege: [...gelesen.eintraege, { id: "ich", text: "neu" }] }); } catch (e) { fehler = e; }
  return { gelesen, fehler };
}

describe("H2 · storage.js:492 — lecture tombée, miroir servi, écriture suivante", () => {
  it("miroir daté v3, serveur passé à v4 par un collègue : l'écriture n'écrase pas, la saisie reste retenue en file", async () => {
    DB.rows.set(K, { value: JSON.stringify(ALT), version: 3, updated_at: uhrAm() });
    ls.set("spiegel:" + K, JSON.stringify(ALT)); ls.set("spiegelstand:" + K, JSON.stringify({ da: true, v: 3 }));
    fremdSchreiben(K, NEU);                                        // v4, pendant que l'appareil dormait
    ({ S } = await laden());
    DB.lesenFaellt.add(K);                                         // la lecture de la VALEUR tombe (5xx, borne) ; la tête (version seule) répond
    const { gelesen, fehler } = await geste();
    expect(gelesen).toEqual(ALT);                                  // le miroir a été servi (c'est le déclencheur)
    DB.lesenFaellt.clear();
    expect(zeile(K).version).toBe(4);
    expect(zeile(K).wert).toEqual(NEU);                            // la ligne du collègue est intacte
    expect(fehler && fehler.kollision).toBe(true);                 // l'appelant le sait
    const file = datei(ls, "ausstand:schreiben") || {};
    expect(file[K] && file[K].grund).toBe("kollision");            // GARÉE, pas jetée
    expect(JSON.parse(file[K].json).eintraege.map((e) => e.id)).toEqual(["a", "ich"]);
  });

  it("miroir sans version (ou repli) : rien ne part au serveur, la saisie est retenue", async () => {
    DB.rows.set(K, { value: JSON.stringify(NEU), version: 4, updated_at: uhrAm() });
    ls.set("spiegel:" + K, JSON.stringify(ALT));                   // miroir d'avant la datation (S50) : aucune version
    ({ S } = await laden());
    DB.lesenFaellt.add(K);
    const { fehler } = await geste();
    DB.lesenFaellt.clear();
    expect(zeile(K).wert).toEqual(NEU);
    expect(zeile(K).version).toBe(4);
    expect(DB.allers.filter((a) => a.op === "update" || a.op === "upsert" || a.op === "insert")).toEqual([]);
    expect(fehler && fehler.kollision).toBe(true);
    const file = datei(ls, "ausstand:schreiben") || {};
    expect(file[K] && file[K].grund).toBe("kollision");
  });

  it("témoin : miroir daté v3 et personne n'a écrit — le CAS sur v3 passe, la file se vide", async () => {
    DB.rows.set(K, { value: JSON.stringify(ALT), version: 3, updated_at: uhrAm() });
    ls.set("spiegel:" + K, JSON.stringify(ALT)); ls.set("spiegelstand:" + K, JSON.stringify({ da: true, v: 3 }));
    ({ S } = await laden());
    DB.lesenFaellt.add(K);
    const { fehler } = await geste();
    DB.lesenFaellt.clear();
    expect(fehler).toBe(null);
    expect(zeile(K).version).toBe(4);
    expect(zeile(K).wert.eintraege.map((e) => e.id)).toEqual(["a", "ich"]);
    expect(datei(ls, "ausstand:schreiben") || {}).toEqual({});
  });

  it("témoin : une relecture réussie lève la garde — le geste suivant part sur la version lue", async () => {
    DB.rows.set(K, { value: JSON.stringify(NEU), version: 4, updated_at: uhrAm() });
    ({ S } = await laden());
    DB.lesenFaellt.add(K);
    await S.sGet(K, { eintraege: [] });
    DB.lesenFaellt.clear();
    const { fehler } = await geste();                              // relit (réussi), puis écrit
    expect(fehler).toBe(null);
    expect(zeile(K).version).toBe(5);
    expect(zeile(K).wert.eintraege.map((e) => e.id)).toEqual(["a", "kollege", "ich"]);
  });
  it("tour 2 · miroir daté SANS version (hôte sans numéro), la lecture tombe : le refus « lecture tombée » de supabase.js ne vide pas la file", async () => {
    DB.rows.set(K, { value: JSON.stringify(NEU), version: 4, updated_at: uhrAm() });
    ls.set("spiegel:" + K, JSON.stringify(ALT)); ls.set("spiegelstand:" + K, JSON.stringify({ da: true, v: null }));
    ({ S } = await laden());
    DB.lesenFaellt.add(K);
    const { fehler } = await geste();
    DB.lesenFaellt.clear();
    expect(zeile(K).wert, "rien n'est écrit par-dessus le collègue").toEqual(NEU);
    const file = datei(ls, "ausstand:schreiben") || {};
    expect(fehler && fehler.kollision, "l'appelant le sait").toBe(true);
    expect(file[K] && file[K].grund, "la saisie n'est pas détruite : retenue en file").toBe("kollision");
    expect(JSON.parse(file[K].json).eintraege.map((e) => e.id)).toEqual(["a", "ich"]);
  });
});
