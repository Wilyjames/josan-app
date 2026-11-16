// ============================================================
//  H2 · storage.js:484 (06.11.2026) — `sGet` POSE LA VERSION FRAÎCHE DU
//  SERVEUR MAIS REND LA VALEUR EN FILE : LE GESTE SUIVANT PASSE LE CAS.
//
//  Une saisie attend en file (« netz » : tunnel, rechargement) avec la version
//  sur laquelle elle a été composée (`erw`). Pendant ce temps un collègue
//  écrit. Au retour, la lecture réussit : `versionen` prend la version NEUVE,
//  et `sGet` rend… la valeur en file (S10, la personne revoit sa saisie). Le
//  lire-modifier-écrire suivant part donc avec « file + modification » sur la
//  version neuve : le CAS passe, la clé entière est remplacée, le travail du
//  collègue disparaît sans un mot. La détection de collision de la file est
//  contournée (son `erw` est remplacé par la version fraîche au dépôt).
//
//  Attendu (fermé en cas d'échec) : quand la version lue n'est PAS celle sur
//  laquelle la saisie en file a été composée, la saisie est GARÉE
//  (« kollision », conservée, visible) et le geste suivant ne peut pas
//  l'écrire par-dessus — il est gardé avec elle. Même règle par `sGetViele`.
//  Personne n'a écrit entre-temps : rien ne change (témoin).
//  Vrai supabase.js + vrai storage.js ; createClient feint. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile, fremdSchreiben, datei } from "./_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("./_lecture-welt.js")).supabaseDoublure());

const K = "state:h2_wartend";
const BASIS = { eintraege: [{ id: "a" }] };
const WARTET = { eintraege: [{ id: "a" }, { id: "ich" }] };              // composé sur v3, en file
const KOLLEGE = { eintraege: [{ id: "a" }, { id: "kollege" }] };         // v4, écrit pendant l'attente
let S, ls;
beforeEach(async () => {
  vi.resetModules(); dbLeeren();
  ({ ls } = weltAufbauen(vi));
  DB.rows.set(K, { value: JSON.stringify(BASIS), version: 3, updated_at: uhrAm() });
  ls.set("spiegel:" + K, JSON.stringify(WARTET)); ls.set("spiegelstand:" + K, JSON.stringify({ da: true, v: 3 }));
  ls.set("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(WARTET), ts: Date.now() - 60000, grund: "netz", konto: "konto-1", erw: { da: true, v: 3 } } }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function geste(lesen) {
  const gelesen = await lesen();
  let fehler = null;
  try { await S.sSet(K, { eintraege: [...gelesen.eintraege, { id: "ich2" }] }); } catch (e) { fehler = e; }
  return { gelesen, fehler };
}
const ids = (w) => w.eintraege.map((e) => e.id);

describe("H2 · storage.js:484 — valeur en file servie, version fraîche posée", () => {
  for (const [name, lesen] of [["sGet", () => S.sGet(K, { eintraege: [] })], ["sGetViele", async () => (await S.sGetViele([K], { eintraege: [] }))[K]]]) {
    it(`${name} : un collègue a écrit pendant l'attente — rien n'écrase sa ligne, la saisie reste garée en file`, async () => {
      fremdSchreiben(K, KOLLEGE);                                   // v4
      ({ S } = await laden());
      const { gelesen, fehler } = await geste(lesen);
      expect(ids(gelesen)).toEqual(["a", "ich"]);                   // la saisie en file est revue (S10)
      expect(zeile(K).version).toBe(4);
      expect(zeile(K).wert).toEqual(KOLLEGE);                       // la ligne du collègue est intacte
      expect(fehler && fehler.kollision).toBe(true);
      const e = (datei(ls, "ausstand:schreiben") || {})[K];
      expect(e && e.grund).toBe("kollision");                       // GARÉE, conservée
      expect(ids(JSON.parse(e.json))).toEqual(["a", "ich", "ich2"]); // les deux saisies y sont
    });

    it(`${name} témoin : personne n'a écrit — la saisie part sur v3, la file se vide`, async () => {
      ({ S } = await laden());
      const { fehler } = await geste(lesen);
      expect(fehler).toBe(null);
      expect(zeile(K).version).toBe(4);
      expect(ids(zeile(K).wert)).toEqual(["a", "ich", "ich2"]);
      expect(datei(ls, "ausstand:schreiben") || {}).toEqual({});
    });
  }
});
