// ============================================================
//  KASTEN-01 — DÉPARTAGE DES DEUX CHEMINS, ROUGE D'ABORD.
//
//  Périmètre : étendu par écrit à `src/data/repositories/planung.js`
//  (CONSIGNES-SIM5.md §0 bis, 32711a067, 23.10 à 00 h 46, par délégation de
//  le propriétaire), pour KASTEN-01 seulement, et après que j'aie refusé de le
//  prendre sur une simple relance (f0a35a5da). Vérifié à la source.
//
//  LE SIGNALEMENT : l'écran de `unterkunft` est vide alors que les tables
//  tiennent 31 blocs (evidence S058-CREATION-2026-10-22T12-56-23-590Z.json,
//  relayée — je n'ai pas accès au staging).
//
//  CE QUI EST DÉJÀ ÉTABLI, ET QUE JE NE REFAIS PAS. La note d'O1
//  (9d317842b) a vérifié SUR L'ACTE que `planung.js:876` est bien la ligne
//  (`readWeek` → `tabellenAbgleichen:510` → `tabellenSchreiben:513`, une
//  écriture sur un chemin de LECTURE) et que cette écriture ne peut pas, à
//  elle seule, vider l'écran : `:511` ne part que si le KV diffère, `:519-522`
//  attrape l'échec et rend `ausKv`, et `:430-435` est la correction voulue
//  d'`urgence-1410`. Deux chemins restent. Ce banc les départage.
//
//  ─── (a) LES DEUX SOURCES REFUSÉES — un refus qui se tait ────────────────
//  `tabellenLesen:448` fait sortir un refus de DROIT par la MÊME porte que
//  « cette semaine n'est pas encore dans les tables » (`:450`) : les deux
//  rendent `null`. Si la clé KV est AUSSI refusée au rôle, `readWeek` rend
//  `null` — un écran vide, et planifiable, pendant que les tables tiennent
//  31 blocs. Personne n'est prévenu. C'est X05 MISSING REASON, dans un
//  fichier qui n'est pas celui de la paie : un refus ne se tait jamais.
//
//  ─── (b) L'ÉCRITURE QUI RÉUSSIT — une perte de données ───────────────────
//  Si `tabellenSchreiben` PASSE, `tabellenAbgleichen` rend `neu` : la copie
//  KV est redéposée dans les tables. C'est la règle Wortlaut 532, et elle est
//  JUSTE pour ce qu'elle visait — un KV écrit par un autre chemin (page
//  ouverte avant la bascule, `scripts/dispo/woche-ersetzen.mjs`) ne doit pas
//  se perdre. Mais son raisonnement a un trou : « si les deux divergent,
//  quelqu'un a donc écrit le KV sans passer par la table » est FAUX quand la
//  copie KV est simplement PLUS PAUVRE. La fonction n'a ni version ni heure
//  pour les distinguer — son propre commentaire le dit (« SANS HORLOGE :
//  l'heure du KV est celle du navigateur qui écrit »). Alors une LECTURE
//  détruit des blocs.
//
//  LE MANDAT : ne corriger que ce qui rougit, (b) en priorité, sans retirer
//  `urgence-1410` sans mesure. Le banc mesure donc AUSSI qu'`urgence-1410` et
//  Wortlaut 532 ⑥ tiennent toujours — un correctif qui les casse n'en est pas
//  un.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (typeof a === "function") {
        const r = a(args);
        return r && r.__fehler ? { data: null, error: r.__fehler } : { data: r, error: null };
      }
      return { data: a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY, leseSyncFehler } from "../repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";
import { _abgleichFuerBank } from "../quellenRegister.js";   // R3.4 : le rapprochement à la lecture est COUPÉ en production ; ce banc garde la fonction elle-même sous son interrupteur

const TAG = "19.10-25.10.26";
const MONDAY = new Date(2026, 9, 19).toISOString();

/** Une semaine RICHE : `n` blocs renseignés, comme les tables du staging. */
function reicheWoche(n = 31, marque = "In den Tabellen") {
  const blocks = [];
  for (let i = 0; i < n; i++) {
    const b = emptyBlock();
    b.titles[0] = `Baustelle ${i + 1}`;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: `${marque} ${i + 1}` };
    blocks.push(b);
  }
  return { tag: TAG, monday: MONDAY, blocks };
}
/** Une copie KV PAUVRE : la structure, et presque rien dedans. */
function armeWoche(marque = "Nur im KV") {
  const b = emptyBlock();
  b.titles[0] = "Baustelle 1";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: marque };
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}
const GELESEN = { struktur: "s1", bloecke: ["h1"] };
const REFUS_DROIT = { code: "42501", message: "Keine Berechtigung, den Wochenplan zu lesen" };

/** Combien de blocs portent effectivement quelque chose. */
const gefuellt = (w) =>
  !w || !Array.isArray(w.blocks) ? 0
    : w.blocks.filter((b) => (b.titles || []).some((t) => String(t || "").trim())
        || (b.days || []).some((d) => String((d && d.kunde) || "").trim())).length;

let store, err;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = {};
  err = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { err.mockRestore(); delete globalThis.localStorage; });

const schreibenGerufen = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

// R3.4 : ces cas jouent `tabellenAbgleichen` lui-même — interrupteur de banc allumé ;
// le défaut de production (coupé) est tenu par src/data/__tests__/r34-plan-ohne-read-repair.test.js.
beforeEach(() => { _abgleichFuerBank("planung", true); });
afterEach(() => { _abgleichFuerBank("planung", undefined); });

describe("KASTEN-01 · (b) une LECTURE ne doit pas appauvrir les tables — PRIORITÉ", () => {
  it("① 31 blocs dans les tables, 1 dans le KV : la lecture ne les écrase pas", async () => {
    // LE DÉFAUT. `tabellenAbgleichen` voit une divergence, en conclut qu'un
    // autre chemin a écrit le KV, et redépose cette copie d'UN bloc dans les
    // tables qui en tiennent 31. Trente blocs partent, sur une LECTURE.
    store["plan:week:" + TAG] = JSON.stringify(packWeek(armeWoche()));
    faux.antworten.plan_woche_lesen = { woche: packWeek(reicheWoche(31)), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: GELESEN });

    const w = await planungRepository.readWeek(TAG);
    expect(gefuellt(w), "la lecture rend les 31 blocs, pas 1").toBe(31);
    expect(schreibenGerufen(), "et n'écrit RIEN dans les tables").toHaveLength(0);
  });

  it("② et elle le DIT au journal de réconciliation — un refus ne se tait jamais", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(armeWoche()));
    faux.antworten.plan_woche_lesen = { woche: packWeek(reicheWoche(31)), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: GELESEN });
    await planungRepository.readWeek(TAG);
    const journal = leseSyncFehler();
    expect(journal.length, "une ligne au journal").toBeGreaterThan(0);
    expect(String(journal[journal.length - 1].fehler), "qui nomme ce qui a été refusé")
      .toMatch(/aermer|ärmer|appauvri|KV/i);
  });

  it("③ un seul bloc de moins suffit : la règle ne se mesure pas en proportion", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(reicheWoche(30, "Aus dem KV")));
    faux.antworten.plan_woche_lesen = { woche: packWeek(reicheWoche(31)), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: GELESEN });
    const w = await planungRepository.readWeek(TAG);
    expect(gefuellt(w), "31 tenus").toBe(31);
    expect(schreibenGerufen(), "rien écrit").toHaveLength(0);
  });
});

describe("KASTEN-01 · ce que le correctif ne doit PAS casser", () => {
  it("④ Wortlaut 532 ⑥ tient : un KV AUSSI RICHE écrit ailleurs gagne et retourne aux tables", async () => {
    // Le cas que la règle visait vraiment. Même nombre de blocs renseignés,
    // contenu différent : c'est bien un geste d'un autre chemin, et il gagne.
    store["plan:week:" + TAG] = JSON.stringify(packWeek(reicheWoche(31, "Vom Werkzeug, nur im KV")));
    faux.antworten.plan_woche_lesen = { woche: packWeek(reicheWoche(31, "Alt in den Tabellen")), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: GELESEN });
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].days[0].kunde, "le KV gagne").toMatch(/Vom Werkzeug/);
    const s = schreibenGerufen();
    expect(s, "et il est redéposé dans les tables").toHaveLength(1);
    expect(s[0].args.p_gelesen, "avec les empreintes de la lecture").toEqual(GELESEN);
  });

  it("⑤ un KV PLUS RICHE que les tables gagne aussi — la règle n'est pas devenue un verrou", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(reicheWoche(31, "Mehr im KV")));
    faux.antworten.plan_woche_lesen = { woche: packWeek(reicheWoche(12)), gelesen: GELESEN, version: 2 };
    faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, geschrieben: [0],
      woche: args.p_woche, gelesen: GELESEN });
    const w = await planungRepository.readWeek(TAG);
    expect(gefuellt(w), "les 31 du KV").toBe(31);
    expect(schreibenGerufen(), "et ils repartent aux tables").toHaveLength(1);
  });

  it("⑥ urgence-1410 tient : refus de DROIT sur les tables, la lecture rend le KV et ne lève pas", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(armeWoche("Nur im KV")));
    faux.antworten.plan_woche_lesen = () => ({ __fehler: REFUS_DROIT });
    const w = await planungRepository.readWeek(TAG);
    expect(w, "une semaine, pas une exception").toBeTruthy();
    expect(w.blocks[0].days[0].kunde).toBe("Nur im KV");
  });

  it("⑦ et une semaine absente des tables se lit toujours au KV", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(armeWoche("Aus dem KV")));
    faux.antworten.plan_woche_lesen = { woche: null, gelesen: null, version: null };
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks[0].days[0].kunde).toBe("Aus dem KV");
    expect(schreibenGerufen(), "et rien n'est écrit sur une lecture").toHaveLength(0);
  });
});

describe("KASTEN-01 · (a) les deux sources refusées — mesuré, et nommé", () => {
  it("⑧ refus de DROIT sur les tables + aucune copie KV : la lecture rend null EN SILENCE", async () => {
    // CE CHEMIN EST RÉEL, et ce banc le FIGE tel qu'il est plutôt que de le
    // corriger : `tabellenLesen:448` (refus de droit) et `:450` (pas encore
    // dans les tables) sortent par la MÊME porte, donc `readWeek` ne peut pas
    // les distinguer, et l'écran reçoit une semaine vide ET PLANIFIABLE.
    // Le corriger demanderait de faire parler le refus jusqu'à l'écran —
    // c'est-à-dire de toucher ce que l'écran fait d'un null, hors de ce
    // périmètre. Je le mesure, je le nomme BLANC-O4-KASTEN-01, et je ne le
    // maquille pas en vert.
    faux.antworten.plan_woche_lesen = () => ({ __fehler: REFUS_DROIT });
    const w = await planungRepository.readWeek(TAG);
    expect(w, "null — l'écran est vide").toBeNull();
    expect(schreibenGerufen(), "rien n'est écrit, au moins").toHaveLength(0);
  });

  it("⑨ et ce null est INDISTINGUABLE de « pas encore dans les tables »", async () => {
    // La preuve que (a) est un refus MUET et non un simple vide : les deux
    // causes rendent exactement la même chose.
    faux.antworten.plan_woche_lesen = () => ({ __fehler: REFUS_DROIT });
    const refus = await planungRepository.readWeek(TAG);
    faux.aufrufe = [];
    faux.antworten.plan_woche_lesen = { woche: null, gelesen: null, version: null };
    const leer = await planungRepository.readWeek(TAG);
    expect(refus, "un refus de droit").toBeNull();
    expect(leer, "et une semaine jamais créée").toBeNull();
    expect(refus).toEqual(leer);   // la même porte, deux causes opposées
  });
});
