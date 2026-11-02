// ============================================================
//  29.08 · DÉFAUT n°428 — APRÈS UN REFUS, LA PAGE PÉRIMÉE RÉÉCRIVAIT LE
//  MAGASIN SANS AUCUNE CONDITION, ET EFFAÇAIT EN SILENCE CE QUE L'AUTRE
//  SESSION AVAIT ENREGISTRÉ.
//
//  D'OÙ VIENT CE BANC. Le konstat K-0091 (28.08) avait joué le pas de deux
//  du n°307 sur les Konditionen et l'avait rendu VERT, 15 assertions sur
//  15 : deux onglets, deux Mitarbeiter, une seule écriture qui tient, un
//  refus ANNONCÉ pour l'autre, aucune perte silencieuse. Ce jugement rejoue
//  ce vert — il tient, il est reconfirmé — puis il pousse le même fait
//  d'UNE MANCHE de plus, celle que la sonde ne joue pas : le toast dit
//  « deine Änderung wurde NICHT gespeichert », et un Lohn-Manager qui lit
//  ça REFAIT SON GESTE dans la seconde. C'est ce second geste qui casse.
//
//  MESURÉ EN PRODUCTION (josan-cockpit.de, 29.08, deux fois, rôles
//  inversés d'une fois sur l'autre — docs/AUTOPILOT/V10/R01-K0091-
//  ZWEITER-VERSUCH.json et -B.json) :
//
//    avant           P-R01-GERING36 = 18 · P-R01-TZ80-OHNE-Z = 17
//    manche 1        l'onglet A écrit 18→19 : TENU (aucun toast)
//                    l'onglet B écrit 17→18 : REFUSÉ, deux toasts justes
//    l'écran de B    son champ revient à 17 ; le champ de l'AUTRE affiche
//                    encore 18 — le blob de B est PÉRIMÉ, et il le reste
//    manche 2        B refait sa saisie (17→19), écran NET (plus un toast)
//                    → AUCUN toast, AUCUN refus : l'écriture passe
//    vérité serveur  P-R01-TZ80-OHNE-Z = 19  ·  P-R01-GERING36 = 18
//
//  Le 19 de A, que le serveur avait ACCEPTÉ et dont l'onglet A affiche
//  toujours la valeur, a disparu. Personne n'a rien su : ni B (aucun
//  toast), ni A (aucune notification, son écran ment jusqu'au prochain
//  balayage). C'est mot pour mot ce que la clause interdit — R01 · IV. LE
//  TRANSVERSAL DU LIEU : « Concurrence : deux sessions sur les Konditionen
//  (le pas de deux du n°307 ne doit pas exister ici : aucune ré-écriture
//  croisée des réglages de paie). »
//
//  LA CAUSE, en une ligne de code. `sSet` attrape la collision et fait
//  `versionen.delete(key)` (storage.js) : la page n'a plus de version à
//  opposer. À l'écriture suivante `kannCas` est donc FAUX (supabase.js) et
//  le code retombe sur l'`upsert` INCONDITIONNEL — c'est-à-dire exactement
//  le comportement d'avant le compare-and-swap, réactivé au pire moment :
//  celui où l'on SAIT que le magasin a bougé sous nos pieds.
//
//  LE SOLL N'EST PAS INVENTÉ ICI. Il est écrit dans le module lui-même,
//  au-dessus de `mitWiederholung`, avant ce banc : « il faut refaire la
//  LECTURE aussi : rejouer la seule écriture réappliquerait l'état périmé,
//  c'est-à-dire le bug qu'on prétend corriger. » La règle existait ; le
//  chemin des Stammdaten y échappait. `spiegelSchreiben` (App.jsx) ne
//  rejoue RIEN — il le dit lui-même, « Ces setters-ci ne se rejouent PAS »
//  — donc rien ne refaisait jamais la lecture, et la seconde écriture
//  partait périmée et sans garde.
//
//  TROIS ÉTAGES.
//   SOURCE — la simulation de ce banc n'est pas une fiction : `supabase.js`
//            porte bien le repli `upsert` inconditionnel quand l'attente de
//            version manque, et `App.jsx` ne rejoue rien après un refus.
//   UNIT   — `storage.js` par sa surface : après un refus, une écriture qui
//            n'a rien relu est REFUSÉE ; une lecture fraîche la rouvre.
//   KETTE  — les vrais voisins : `lohnsaetze.js` (`stammdatenSchreiben`, le
//            VRAI appelant de la paie) au-dessus du VRAI `storage.js`, deux
//            onglets, un seul magasin — le taux de l'autre survit. Et le
//            chemin des repositories (file + reprise + relecture) continue
//            de passer, sinon on aurait échangé une perte contre un blocage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const SUPA = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const MA_A = "P-R01-GERING36";
const MA_B = "P-R01-TZ80-OHNE-Z";
const LOHN_KEY = "state:lohnsaetze";

/** LE MAGASIN, tel que `supabase.js` le sert — pas une invention du banc :
 *  · `erwartung` complète  → UPDATE ... .eq("version", erwartung.v) : la
 *    ligne ne bouge que si la version n'a pas changé, sinon collision ;
 *  · `erwartung` absente   → `upsert` INCONDITIONNEL, le dernier écrit gagne.
 *  C'est ce second chemin, et lui seul, qui fait le défaut n°428. */
function welt() {
  const tisch = new Map();
  const speicher = {
    async get(key) {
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
    speicher, tisch,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    fassung: (key) => (tisch.get(key) || {}).version ?? null,
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

const LOHN = (a, b) => ({ loehne: { [MA_A]: a, [MA_B]: b } });

// ------------------------------------------------------------
//  SOURCE — le banc simule ce que le code fait vraiment.
// ------------------------------------------------------------
describe("n°428 SOURCE — le repli inconditionnel existe, et rien ne rejoue la lecture", () => {
  it("① `supabase.js` : sans attente de version, l'écriture retombe sur un upsert qui n'oppose rien", () => {
    expect(SUPA).toMatch(/const kannCas\s*=\s*versionSpalteDa === true && erwartung && erwartung\.v != null && erwartung\.da/);
    // Le repli, en toutes lettres : aucun `.eq("version", …)` sur ce chemin.
    const repli = SUPA.slice(SUPA.indexOf("const { error, status } = await supabase"));
    expect(repli).toMatch(/\.upsert\(\{ key, value, updated_at: jetzt \}\)/);
    expect(repli.slice(0, 200)).not.toMatch(/\.eq\("version"/);
  });

  it("② `App.jsx` : après une collision, le miroir des Stammdaten ne rejoue rien — il informe", () => {
    // C'est pour cela que la page reste périmée : personne ne refait la lecture.
    expect(APP).toMatch(/Ces setters-ci ne se rejouent\s*\n?\s*\/\/\s*PAS/);
    expect(APP).toMatch(/Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert/);
  });
});

// ------------------------------------------------------------
//  ROUGE-AVANT — le mécanisme nu, mesuré ici et pas raconté : une écriture
//  sans attente de version efface ce que l'autre a enregistré.
// ------------------------------------------------------------
describe("n°428 ROUGE-AVANT — l'écriture sans condition écrase la manche gagnée", () => {
  it("③ le taux enregistré par l'autre session disparaît, et le magasin ne dit rien", async () => {
    const w = welt();
    w.saeen(LOHN_KEY, LOHN(18, 17));
    // A gagne la manche 1, proprement, avec sa version.
    await w.speicher.set(LOHN_KEY, JSON.stringify(LOHN(19, 17)), { da: true, v: 1 });
    expect(w.lies(LOHN_KEY).loehne[MA_A]).toBe(19);
    // B a perdu, a oublié sa version, et refait son geste : plus rien ne l'arrête.
    const r = await w.speicher.set(LOHN_KEY, JSON.stringify(LOHN(18, 19)), undefined);
    expect(r.version).toBe(3);                       // acceptée sans un mot
    expect(w.lies(LOHN_KEY).loehne[MA_B]).toBe(19);  // son geste est passé
    expect(w.lies(LOHN_KEY).loehne[MA_A]).toBe(18);  // ⟵ le 19 de A a disparu
  });
});

// ------------------------------------------------------------
//  UNIT — `storage.js` par sa surface exportée.
// ------------------------------------------------------------
describe("n°428 UNIT — après un refus, une page qui n'a rien relu n'écrit plus", () => {
  let w;
  beforeEach(() => { w = welt(); vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage()); vi.resetModules(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  /** Un ONGLET : sa propre copie du module (donc ses propres versions lues),
   *  le même magasin pour tout le monde — deux onglets, un seul serveur. */
  const onglet = async () => {
    vi.resetModules();
    window.storage = w.speicher;
    const S = await import("../storage.js");
    S.setDemo(false);
    return S;
  };

  it("④ le refus est REFUSÉ comme une collision, et le magasin garde la valeur de l'autre", async () => {
    w.saeen(LOHN_KEY, LOHN(18, 17));
    const A = await onglet(), B = await onglet();
    await A.sGet(LOHN_KEY, null); await B.sGet(LOHN_KEY, null);   // les deux lisent la version 1

    await A.sSet(LOHN_KEY, LOHN(19, 17));                          // A tient
    expect(w.lies(LOHN_KEY).loehne[MA_A]).toBe(19);

    await expect(B.sSet(LOHN_KEY, LOHN(18, 18))).rejects.toSatisfy((e) => B.istKollision(e));

    // LE SECOND GESTE, celui du défaut : B n'a RIEN relu depuis son refus.
    await expect(B.sSet(LOHN_KEY, LOHN(18, 19))).rejects.toSatisfy((e) => B.istKollision(e));
    expect(w.lies(LOHN_KEY).loehne[MA_A], "le taux enregistré par A tient").toBe(19);
    expect(w.lies(LOHN_KEY).loehne[MA_B], "et rien de périmé n'est passé").toBe(17);
    expect(w.fassung(LOHN_KEY), "aucune écriture n'a eu lieu").toBe(2);
  });

  it("⑤ CE N'EST PAS UN CUL-DE-SAC : une lecture fraîche rouvre l'écriture", async () => {
    // Sans cette garantie, on aurait échangé une perte silencieuse contre un
    // écran bloqué — le balayage des 15 s (ou le temps réel) relit, et le
    // geste refait passe alors sur l'état frais, sans rien écraser.
    w.saeen(LOHN_KEY, LOHN(18, 17));
    const A = await onglet(), B = await onglet();
    await A.sGet(LOHN_KEY, null); await B.sGet(LOHN_KEY, null);
    await A.sSet(LOHN_KEY, LOHN(19, 17));
    await expect(B.sSet(LOHN_KEY, LOHN(18, 18))).rejects.toSatisfy((e) => B.istKollision(e));

    const frais = await B.sGet(LOHN_KEY, null);                    // le filet relit
    expect(frais.loehne[MA_A]).toBe(19);                           // B voit enfin le 19 de A
    await B.sSet(LOHN_KEY, { loehne: { ...frais.loehne, [MA_B]: 19 } });
    expect(w.lies(LOHN_KEY).loehne).toEqual({ [MA_A]: 19, [MA_B]: 19 });
  });

  it("⑥ la garde ne vaut QUE pour la clé refusée : les autres écrivent normalement", async () => {
    w.saeen(LOHN_KEY, LOHN(18, 17));
    w.saeen("state:hinweise", { x: 1 });
    const A = await onglet(), B = await onglet();
    await A.sGet(LOHN_KEY, null); await B.sGet(LOHN_KEY, null);
    await B.sGet("state:hinweise", null);
    await A.sSet(LOHN_KEY, LOHN(19, 17));
    await expect(B.sSet(LOHN_KEY, LOHN(18, 18))).rejects.toSatisfy((e) => B.istKollision(e));

    await B.sSet("state:hinweise", { x: 2 });                      // rien à voir avec la collision
    expect(w.lies("state:hinweise")).toEqual({ x: 2 });
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais voisins, dans les deux sens.
// ------------------------------------------------------------
describe("n°428 KETTE — la paie par son VRAI chemin, et la file des repositories", () => {
  let w;
  beforeEach(() => { w = welt(); vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage()); vi.resetModules(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  const onglet = async () => {
    vi.resetModules();
    window.storage = w.speicher;
    const S = await import("../storage.js");
    S.setDemo(false);
    const L = await import("../lohnsaetze.js");
    return { S, L };
  };
  // `spiegelSchreiben` d'App.jsx, dans sa forme utile ici : il attrape la
  // collision, il PRÉVIENT, et il rend `false` (n°119) — c'est cette forme
  // que `stammdatenSchreiben` lit pour ne pas déposer le blob.
  const spiegelSchreiben = (S, toasts) => (key, v) =>
    Promise.resolve(S.sSet(key, v)).then(() => true).catch((e) => {
      if (S.istKollision(e)) toasts.push("kollision");
      return false;
    });

  it("⑦ deux onglets sur les Stundenlöhne : le taux de l'autre survit au geste refait", async () => {
    w.saeen(LOHN_KEY, LOHN(18, 17));
    const A = await onglet(), B = await onglet();
    const tA = [], tB = [];
    await A.L.stammdatenLesen(); await B.L.stammdatenLesen();      // les deux écrans chargent

    // A règle son taux : 18 → 19. Il tient.
    await A.L.stammdatenSchreiben(LOHN(19, 17), { schreiben: spiegelSchreiben(A.S, tA), drole: "lohn" });
    expect(w.lies(LOHN_KEY).loehne[MA_A]).toBe(19);
    expect(tA).toEqual([]);                                        // rien à dire à A

    // B règle le sien depuis son écran périmé : refusé, et DIT.
    await expect(B.L.stammdatenSchreiben(LOHN(18, 18), { schreiben: spiegelSchreiben(B.S, tB), drole: "lohn" }))
      .rejects.toThrow(/Lohnsätze nicht gespeichert/);
    expect(tB).toEqual(["kollision"]);

    // LE GESTE REFAIT, celui de la production : refusé aussi, et le 19 de A tient.
    await expect(B.L.stammdatenSchreiben(LOHN(18, 19), { schreiben: spiegelSchreiben(B.S, tB), drole: "lohn" }))
      .rejects.toThrow(/Lohnsätze nicht gespeichert/);
    expect(tB).toEqual(["kollision", "kollision"]);                 // deux fois dit, jamais tu
    expect(w.lies(LOHN_KEY).loehne, "aucune ré-écriture croisée des réglages de paie")
      .toEqual({ [MA_A]: 19, [MA_B]: 17 });

    // Puis B relit (temps réel ou filet 15 s) et son geste passe, sur l'état frais.
    const frais = await B.L.stammdatenLesen();
    await B.L.stammdatenSchreiben({ loehne: { ...frais.loehne, [MA_B]: 19 } },
      { schreiben: spiegelSchreiben(B.S, tB), drole: "lohn" });
    expect(w.lies(LOHN_KEY).loehne).toEqual({ [MA_A]: 19, [MA_B]: 19 });
  });

  it("⑧ le chemin des repositories garde sa reprise : la mutation relit et passe", async () => {
    // `sSeriell` rejoue la mutation ENTIÈRE (lecture comprise) : la garde du
    // n°428 se lève à la relecture, la reprise aboutit comme avant.
    w.saeen("state:material", { stueck: 10 });
    const A = await onglet(), B = await onglet();
    await B.S.sGet("state:material", null);                        // B a lu la version 1
    await A.S.sGet("state:material", null);
    await A.S.sSet("state:material", { stueck: 11 });               // A passe devant

    const rendu = await B.S.sSeriell("state:material", async () => {
      const etat = await B.S.sGet("state:material", { stueck: 0 }); // la mutation relit
      await B.S.sSet("state:material", { stueck: etat.stueck + 5 });
      return etat.stueck + 5;
    });
    expect(rendu).toBe(16);                                        // 11 + 5, jamais 10 + 5
    expect(w.lies("state:material")).toEqual({ stueck: 16 });
  });
});
