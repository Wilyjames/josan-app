// ============================================================
//  22.10.2026 · SIM5 · ABW-BESTAETIGUNG-CONF2-UPSERT-NACH-TIMEOUT-01 —
//  UNE LECTURE TOMBÉE NE DOIT PAS FAIRE UNE ÉCRITURE AVEUGLE.
//
//  D'OÙ VIENT CE BANC. Production, 22.10 à 17 h 15 (le propriétaire) : « la
//  Bestätigung par l'Einsatzleiter ne fonctionne pas », pendant que le
//  démarrage traînait sur `app_state` (SQL 544, lectures expirées). Le
//  diagnostic du coordinateur cloud, retenu par la coordination principale
//  comme candidat d'écart grave (17 h 40), est une lecture du code, pas une
//  mesure : ce banc la rend mesurable.
//
//  LE MÉCANISME. `sGet` en échec réseau fait `versionen.delete(key)` et rend
//  la mémoire (storage.js, le `catch` de `sGet`). Le `sSet` suivant de la
//  même clé n'a donc plus d'attente de version, et `supabase.js` retombe sur
//  l'`upsert` INCONDITIONNEL. Le commentaire S85 (storage.js, « CE QUE ÇA NE
//  FAIT PAS ») le dit : une lecture tombée reste une version INCONNUE pour
//  l'écriture en ligne suivante. Or la page CONNAISSAIT une version — celle de
//  sa dernière lecture réussie — et l'opposer ne coûte rien : si personne n'a
//  bougé, l'écriture passe ; si quelqu'un a bougé, c'est une collision, déjà
//  traitée (la file `sSeriell` relit et rejoue, ou la saisie attend un geste).
//
//  POURQUOI `state:conf2`. C'est UN seul blob pour toutes les confirmations
//  de tout le monde (bestaetigung/repository.js : `kv.antwort`,
//  `rueckRepository.validieren`). Un onglet de Mitarbeiter dont la lecture a
//  expiré réécrit le conf2 qu'il avait en mémoire — et efface ce que
//  l'Einsatzleitung a confirmé entre-temps. Signature : « confirmé, puis
//  disparu », la ligne du Verlauf présente, l'entrée de conf2 absente.
//
//  LE SOLL : une écriture sur une clé déjà versionnée par cette page n'est
//  JAMAIS un upsert aveugle — elle oppose la dernière version connue, et une
//  collision la refuse (comme le n°428). Le témoin : sans écriture de
//  l'autre, la lecture tombée ne bloque rien.
//
//  LA LIMITE, ÉCRITE (revue O6) : sur une base SANS colonne `version`
//  (supabase.js, `versionSpalteDa === false`), aucune écriture n'a de
//  condition — ce correctif n'y garantit rien, et ne garde jamais une version
//  `null` pour faire croire le contraire.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const CONF2_KEY = "state:conf2";
const EL = "KW45_Anna Berg";       // la Schicht que l'Einsatzleitung confirme
const MA = "KW45_Piotr Zielinski"; // la réponse du Mitarbeiter, dans l'autre onglet

/** LE MAGASIN, tel que `supabase.js` le sert : avec attente → compare-and-swap,
 *  sans attente → `upsert` inconditionnel. `ausfall` fait tomber les N
 *  prochaines lectures (réseau expiré). */
function welt() {
  const tisch = new Map();
  const zustand = { ausfall: 0 };
  const speicher = {
    async get(key) {
      if (zustand.ausfall > 0) { zustand.ausfall -= 1; throw new TypeError("Failed to fetch"); }
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;      // le repli inconditionnel
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, zustand,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    fassung: (key) => (tisch.get(key) || {}).version ?? null,
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

const eintrag = (st) => ({ ts: "2026-11-03T08:00:00.000Z", schichten: { "0|1": { st, ts: "2026-11-03T08:00:00.000Z" } } });

describe("SIM5 conf2 — une lecture tombée ne fait pas une écriture aveugle", () => {
  let w;
  beforeEach(() => {
    w = welt();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.resetModules();
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.resetModules(); });

  /** Un APPAREIL : sa propre copie du module ET son propre disque (le miroir
   *  de l'Einsatzleitung n'est pas sur le téléphone du Mitarbeiter), le même
   *  magasin pour tous. Chaque appel pose le disque de son appareil. */
  const onglet = async () => {
    vi.resetModules();
    window.storage = w.speicher;
    const disque = stubLocalStorage();
    vi.stubGlobal("localStorage", disque);
    const S = await import("../storage.js");
    S.setDemo(false);
    return new Proxy(S, { get: (t, k) => (typeof t[k] === "function"
      ? (...a) => { vi.stubGlobal("localStorage", disque); return t[k](...a); } : t[k]) });
  };

  it("① la confirmation de l'Einsatzleitung survit à l'écriture d'un onglet dont la lecture a expiré", async () => {
    w.saeen(CONF2_KEY, {});
    const EINSATZLEITUNG = await onglet(), MITARBEITER = await onglet();
    await EINSATZLEITUNG.sGet(CONF2_KEY, {});
    const vorher = await MITARBEITER.sGet(CONF2_KEY, {});            // version 1, conf2 vide

    // L'Einsatzleitung confirme : version 2, proprement, avec sa version.
    await EINSATZLEITUNG.sSet(CONF2_KEY, { [EL]: eintrag("bestaetigt") });
    expect(w.lies(CONF2_KEY)[EL]).toBeTruthy();
    expect(w.fassung(CONF2_KEY)).toBe(2);

    // L'onglet du Mitarbeiter relit — la lecture EXPIRE (SQL 544) : il garde
    // sa mémoire, périmée, sans le savoir.
    w.zustand.ausfall = 1;
    const veraltet = await MITARBEITER.sGet(CONF2_KEY, {});
    expect(veraltet[EL], "la mémoire de l'onglet est périmée").toBeUndefined();

    // Il répond à sa Schicht sur ce conf2 périmé. Le réseau est revenu.
    const ergebnis = await MITARBEITER.sSet(CONF2_KEY, { ...vorher, [MA]: eintrag("bestaetigt") })
      .then(() => "geschrieben", (e) => (MITARBEITER.istKollision(e) ? "kollision" : "fehler:" + e.message));

    expect(w.lies(CONF2_KEY)[EL], "la confirmation de l'Einsatzleitung n'est pas effacée").toBeTruthy();
    expect(ergebnis, "l'écriture périmée est refusée comme une collision, pas passée en aveugle").toBe("kollision");
  });

  it("② la file de la clé (sSeriell) relit et rejoue : les DEUX confirmations tiennent", async () => {
    w.saeen(CONF2_KEY, {});
    const EINSATZLEITUNG = await onglet(), MITARBEITER = await onglet();
    await EINSATZLEITUNG.sGet(CONF2_KEY, {});
    await MITARBEITER.sGet(CONF2_KEY, {});
    await EINSATZLEITUNG.sSet(CONF2_KEY, { [EL]: eintrag("bestaetigt") });

    // Le chemin des repositories : lecture puis écriture DANS la file de la clé.
    // La première lecture expire ; la reprise sur collision relit pour de bon.
    w.zustand.ausfall = 1;
    await MITARBEITER.sSeriell(CONF2_KEY, async () => {
      const conf2 = await MITARBEITER.sGet(CONF2_KEY, {});
      await MITARBEITER.sSet(CONF2_KEY, { ...conf2, [MA]: eintrag("bestaetigt") });
    });

    const fin = w.lies(CONF2_KEY);
    expect(fin[EL], "la confirmation de l'Einsatzleitung tient").toBeTruthy();
    expect(fin[MA], "celle du Mitarbeiter aussi").toBeTruthy();
  });

  it("④ (revue O6, dc817ab7a) `versionVergessen` reste ce qu'il dit : après lui, l'écriture repart sans attente", async () => {
    w.saeen(CONF2_KEY, {});
    const EINSATZLEITUNG = await onglet(), MITARBEITER = await onglet();
    await EINSATZLEITUNG.sGet(CONF2_KEY, {});
    await MITARBEITER.sGet(CONF2_KEY, {});
    await EINSATZLEITUNG.sSet(CONF2_KEY, { [EL]: eintrag("bestaetigt") });
    w.zustand.ausfall = 1;
    await MITARBEITER.sGet(CONF2_KEY, {});
    MITARBEITER.versionVergessen(CONF2_KEY);          // le geste DIT : repars sans attente
    await MITARBEITER.sSet(CONF2_KEY, { [MA]: eintrag("bestaetigt") });
    expect(w.lies(CONF2_KEY)[MA], "l'oubli explicite laisse passer l'écriture").toBeTruthy();
  });

  it("③ TÉMOIN — personne n'a écrit entre-temps : la lecture tombée ne bloque rien", async () => {
    w.saeen(CONF2_KEY, {});
    const MITARBEITER = await onglet();
    const vorher = await MITARBEITER.sGet(CONF2_KEY, {});
    w.zustand.ausfall = 1;
    await MITARBEITER.sGet(CONF2_KEY, {});
    await MITARBEITER.sSet(CONF2_KEY, { ...vorher, [MA]: eintrag("bestaetigt") });
    expect(w.lies(CONF2_KEY)[MA]).toBeTruthy();
    expect(w.fassung(CONF2_KEY)).toBe(2);
  });
});
