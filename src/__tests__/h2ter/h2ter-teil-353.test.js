// ============================================================
//  H2-ter · §13.8 point 4 — BANC ROUGE du plan (repris de c34265b29, retiré
//  par 2c107f52c faute de sortie à l'écran). H2 · supabase.js:353 (06.11.2026) — UNE PART LUE AVANT UN CHANGEMENT DE
//  DROITS EST RÉÉCRITE COMME VALEUR ENTIÈRE APRÈS LUI.
//
//  Un compte à lecture restreinte (EIGEN_SCHLUESSEL : state:anwesen…) lit sa
//  PART (ses lignes seulement), compose une saisie dessus ; elle tombe en
//  file. Un admin lui accorde ensuite la lecture complète ; la page se
//  recharge (`eigenGelesen` ne vit qu'en mémoire). Au rejeu, `teilVorlesen`
//  relit : la lecture complète passe, `get()` oublie la part, `set()` saute
//  `eigenSchreiben` (la fusion côté serveur) et pose un CAS ordinaire avec
//  `erw.v` — eigen_lesen rendait la vraie version de la ligne, le CAS passe :
//  la part devient la valeur ENTIÈRE, les lignes des autres disparaissent.
//  Et `sGet` sert la part en file comme si c'était la clé entière.
//
//  Attendu (fermé en cas d'échec) : la file sait que sa valeur est une PART
//  (notée au dépôt) ; tant que la clé n'est plus lue en part, cette valeur
//  n'est jamais écrite comme valeur entière : l'entrée est GARÉE
//  (« teil_umfang », conservée, visible, jamais rejouée seule) et `sGet` sert
//  le serveur. Toujours lue en part au rejeu : elle repart par la part
//  (témoin). Vrai supabase.js + vrai storage.js ; createClient feint.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile, datei } from "../h2/_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("../h2/_lecture-welt.js")).supabaseDoublure());

const K = "state:anwesen";
const VOLL = { eintraege: [{ id: "m1", ma: "konto-1" }, { id: "o1", ma: "andere" }, { id: "o2", ma: "andere" }] };
const TEIL = { eintraege: [{ id: "m1", ma: "konto-1" }] };
let ls;
beforeEach(() => { vi.resetModules(); dbLeeren(); ({ ls } = weltAufbauen(vi)); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const ids = (w) => w.eintraege.map((e) => e.id);

/** Session 1 : lecture restreinte, la part est lue, la saisie tombe en file (réseau coupé à l'écriture). */
async function sitzungEins() {
  DB.rows.set(K, { value: JSON.stringify(VOLL), version: 7, updated_at: uhrAm() });
  DB.verborgen.add(K); DB.teile.set(K, JSON.stringify(TEIL));
  const { S } = await laden();
  const gelesen = await S.sGet(K, { eintraege: [] });
  expect(ids(gelesen)).toEqual(["m1"]);                              // la part
  DB.schreibenFaellt = true;
  try { await S.sSet(K, { eintraege: [...gelesen.eintraege, { id: "m1b", ma: "konto-1" }] }); } catch { /* en file */ }
  expect(Object.keys(datei(ls, "ausstand:schreiben") || {})).toEqual([K]);
  DB.schreibenFaellt = false;
}
/** Rechargement : l'admin a accordé la lecture complète. */
async function sitzungZwei({ rechte = true } = {}) {
  vi.resetModules(); weltAufbauen(vi, ls);
  if (rechte) DB.verborgen.delete(K);
  DB.allers.length = 0; DB.rpc.length = 0;
  return laden();
}

describe("H2-ter · supabase.js:353 — part lue avant un changement de droits", () => {
  it("rejeu après l'octroi de la lecture complète : la part n'écrase pas la clé entière, l'entrée est garée et visible", async () => {
    await sitzungEins();
    const { S } = await sitzungZwei();
    await S.ausstandSenden();
    expect(zeile(K).version).toBe(7);
    expect(ids(zeile(K).wert)).toEqual(["m1", "o1", "o2"]);           // les lignes des autres sont là
    const e = (datei(ls, "ausstand:schreiben") || {})[K];
    expect(e, "conservée").toBeTruthy();
    expect(ids(JSON.parse(e.json))).toEqual(["m1", "m1b"]);
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K)).toMatchObject({ wartetAufBestaetigung: true });   // visible, avec ses gestes (H2-ter : plus de motif sans sortie)
    await S.ausstandSenden();                                          // jamais rejouée seule
    expect(ids(zeile(K).wert)).toEqual(["m1", "o1", "o2"]);
  });

  it("après l'octroi, sGet ne sert pas la part comme valeur entière, et le geste suivant ne l'écrit pas", async () => {
    await sitzungEins();
    const { S } = await sitzungZwei();
    const gelesen = await S.sGet(K, { eintraege: [] });
    expect(ids(gelesen)).toEqual(["m1", "o1", "o2"]);
    try { await S.sSet(K, { eintraege: [...gelesen.eintraege, { id: "neu" }] }); } catch { /* */ }
    expect(ids(zeile(K).wert)).toEqual(["m1", "o1", "o2", "neu"]);   // écrit sur la valeur entière lue
    const korb = S.papierkorbListen();
    const file = datei(ls, "ausstand:schreiben") || {};
    const aufbewahrt = [...(korb[K] || []).map((x) => x.json), ...(file[K] ? [file[K].json] : [])];
    expect(aufbewahrt.some((j) => ids(JSON.parse(j)).join() === "m1,m1b")).toBe(true);   // la part garée n'est pas perdue
  });

  it("H2-ter · « Prüfen & senden » : fusion à trois voies sur la part lue — les lignes des autres restent, la mienne s'ajoute", async () => {
    await sitzungEins();
    const { S } = await sitzungZwei();
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K), "le geste existe").toBe(true);
    await S.ausstandSenden();
    expect(ids(zeile(K).wert).sort()).toEqual(["m1", "m1b", "o1", "o2"]);
    expect(DB.rpc.filter((x) => x.name === "app_state_eigen_schreiben").length, "pas une écriture de part").toBe(0);
    expect(datei(ls, "ausstand:schreiben") || {}).toEqual({});
  });

  it("H2-ter · la phrase de la ligne retenue", async () => {
    const { haltZeile } = await import("../../lib/kollisionsText.js");
    expect(haltZeile({ key: K, grund: "kollision", wartetAufBestaetigung: true, geparkt: { ursache: "teil_umfang" } }).warum).toBe("Nur ein Teil war sichtbar — bitte prüfen");
  });

  it("témoin : toujours lue en part au rejeu — elle repart par la part (eigen_schreiben), pas d'écriture entière", async () => {
    await sitzungEins();
    const { S } = await sitzungZwei({ rechte: false });
    await S.ausstandSenden();
    expect(DB.rpc.filter((x) => x.name === "app_state_eigen_schreiben").length).toBe(1);
    expect(DB.allers.filter((a) => a.op === "update" || a.op === "upsert" || a.op === "insert")).toEqual([]);
    expect(datei(ls, "ausstand:schreiben") || {}).toEqual({});
  });
});
