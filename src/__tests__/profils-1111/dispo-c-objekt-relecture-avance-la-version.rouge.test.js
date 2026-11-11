// ROUGE VOULU : une relecture de l'onglet (temps réel) entre la lecture d'un geste et son écriture avance la version attendue → le compare-and-swap passe avec une valeur périmée et la saisie du collègue disparaît — à verdir par src/lib/storage.js:829 (`vorV=versionen.get(key)` dans sSet : la version doit être celle de la lecture qui a produit la valeur écrite)
// ============================================================
//  PROFILS 1111 · Dispo · axe C (collisions) · groupe « objekt » · OBJEKT-5
//  Vu à l'écran (sonde scripts/profils-1111/dispo-c-objekt-relecture-efface.mjs) :
//  A fait monter un homme (Fahrgemeinschaft) ; pendant que son geste attend une
//  réponse lente (Monatsabschluss), B écrit sur la même clé ; l'écran de A relit
//  la clé (temps réel) ; l'écriture de A part alors avec `version=eq.<version de B>`
//  et une liste lue AVANT B : 200, la ligne de B est effacée, deux toasts « ✓ ».
//  Même forme que src/__tests__/interaktion.kollision-cas.test.js (faux
//  window.storage à version par ligne, un onglet = une instance du module).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

let tabelle; let echtesFenster;
function serveur() {
  return {
    async get(key) { const r = tabelle.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erwartung) {
      const r = tabelle.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
      }
      const v = (r ? r.version : 0) + 1; tabelle.set(key, { value, version: v }); return { version: v };
    },
  };
}
const onglet = async () => { const m = await import("../../lib/storage.js?dispoc=" + Math.random()); m.setDemo(false); return m; };
const KEY = "state:test-dispo-c";
const lesenRoh = () => JSON.parse(tabelle.get(KEY).value).liste;

beforeEach(() => { tabelle = new Map(); echtesFenster = globalThis.window; globalThis.window = { storage: serveur() }; });
afterEach(() => { globalThis.window = echtesFenster; });

describe("Dispo C · objekt — la version attendue est celle de la lecture du geste", () => {
  it("OBJEKT-5 : geste de A (lire … attendre … écrire), B écrit au milieu, l'onglet de A relit : la ligne de B survit", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet(); const b = await onglet();

    // ① le geste de A lit (version 1) puis attend autre chose (une lecture lente, un contrôle)
    const gelesenVonA = await a.sGet(KEY, { liste: [] });
    // ② B, sur un autre poste, ajoute sa ligne : version 2
    const vorB = await b.sGet(KEY, { liste: [] });
    await b.sSet(KEY, { liste: [...vorB.liste, "von-B"] });
    expect(lesenRoh()).toEqual(["basis", "von-B"]);
    // ③ l'écran de A relit la clé (temps réel → refetch) : rien à voir avec le geste en cours
    await a.sGet(KEY, { liste: [] });
    // ④ le geste de A écrit ce qu'il a calculé sur SA lecture (version 1)
    let kollision = false;
    try { await a.sSet(KEY, { liste: [...gelesenVonA.liste, "von-A"] }); }
    catch (e) { kollision = a.istKollision(e); if (!kollision) throw e; }

    // attendu : l'écriture de A est REFUSÉE (collision, puis rejeu par sSeriell sur l'état frais) — jamais B effacé
    expect({ kollision, liste: lesenRoh() }).toEqual({ kollision: true, liste: ["basis", "von-B"] });
  });

  it("OBJEKT-5 bis : par la file du magasin (sSeriell), les deux lignes survivent", async () => {
    tabelle.set(KEY, { value: JSON.stringify({ liste: ["basis"] }), version: 1 });
    const a = await onglet(); const b = await onglet();
    let weiter; const lente = new Promise((r) => { weiter = r; });
    const geste = a.sSeriell(KEY, async () => {
      const alt = await a.sGet(KEY, { liste: [] });
      await lente;                                   // la réponse lente (Monatsabschluss)
      await a.sSet(KEY, { liste: [...alt.liste, "von-A"] });
    });
    await new Promise((r) => setTimeout(r, 20));
    const vorB = await b.sGet(KEY, { liste: [] }); await b.sSet(KEY, { liste: [...vorB.liste, "von-B"] });
    await a.sGet(KEY, { liste: [] });                // relecture de l'écran de A
    weiter(); await geste;
    expect(lesenRoh().slice().sort()).toEqual(["basis", "von-A", "von-B"]);
  });
});
