// ============================================================
//  DEUX SILENCES DE REFUS — X05 MISSING REASON, HORS DE LA PAIE ET DEDANS.
//
//  Perimetre : extension ECRITE (CONSIGNES-SIM5.md §0 bis, 8aff7d93a, 23.10 a
//  04 h 38, decision DELEGUEE et non mot de le propriétaire), pour ces deux ecarts
//  seulement : src/lib/lohnsaetze.js et src/lib/storage.js. Verifiee a la
//  source, diff lu. Routes par O1. Pour le TRAIN 4.
//
//  ─── ① STAMM-REFUS-MUET-BEREITS-GEMELDET-01 ────────────────────────────────
//
//  `stammdatenSchreiben` (lohnsaetze.js) pose, quand l ecriture des taux rend
//  `false` :
//
//    const e = new Error("Lohnsätze nicht gespeichert — ...");
//    e.bereitsGemeldet = true;
//
//  sur la foi de son propre commentaire : « `spiegelSchreiben` a deja montre
//  la vraie collision ». ET APP.JSX S Y FIE : `if(!e?.bereitsGemeldet)
//  toast(...)` (App.jsx:2441).
//
//  OR LA PREMISSE EST FAUSSE HORS COLLISION. `spiegelSchreiben`
//  (App.jsx:1928) fait, en toutes lettres :
//
//    if(!istKollision(e)){console.warn("[storage]",key,e);return false;}
//
//  Un refus de DROIT, une contrainte violee, une charge trop grosse : la
//  fonction rend `false` apres un simple `console.warn`, SANS AUCUN TOAST.
//  Seule la branche collision toaste. Donc un refus DEFINITIF de la clef de
//  paie ne montre RIEN : lohnsaetze affirme qu on a parle, et App.jsx se tait
//  sur cette affirmation.
//
//  LA CAUSE PROFONDE : `false` NE PORTE AUCUNE RAISON. `stammdatenSchreiben`
//  ne peut pas savoir POURQUOI l ecriture a echoue, donc il ne peut pas
//  affirmer qu elle a ete montree. Le correctif est de cesser d affirmer ce
//  qu on ne sait pas.
//
//  ⚠ CE QUE CE CORRECTIF COUTE, ET JE LE DIS : sur une VRAIE collision,
//  App.jsx ajoutera desormais sa phrase generique APRES la phrase nommee de
//  `spiegelSchreiben` — deux messages pour un refus. C est un desagrement ;
//  un refus de paie muet est une perte. La cure complete est chez O1, a
//  App.jsx:1928 : que `spiegelSchreiben` rende la RAISON et non un `false`
//  nu. Je nomme la ligne, je n y ecris pas.
//
//  ─── ② ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE ──────────────────────────────
//
//  `istVerweigert` (storage.js:13-16) ne reconnait un refus que par un
//  `status` 4xx NUMERIQUE. Son propre commentaire nomme pourtant le cas
//  « RLS qui refuse l ecriture a ce role (403 / 42501) » — il NOMME 42501 et
//  ne le TESTE pas. Or supabase-js rend une erreur de base SANS `status` :
//  `{ code: "42501", message: "...", details, hint }`. Elle n est donc pas
//  reconnue comme un refus, elle tombe dans le tunnel, la saisie part en file
//  et se rejoue indefiniment — et la personne lit « hors ligne » la ou le
//  serveur a dit NON.
//
//  Et la maison sait deja le reconnaitre : `istRechtRefus`
//  (planung.js:506-511) le fait par `42501` OU « Keine Berechtigung ». DEUX
//  PREDICATS POUR UN MEME REFUS, et c est le plus permissif qui garde la
//  saisie en otage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istVerweigert } from "../storage.js";
import { stammdatenSchreiben } from "../lohnsaetze.js";
import { istRechtRefus } from "../../data/repositories/planung.js";

const LOHN = readFileSync("src/lib/lohnsaetze.js", "utf8");
const APP = readFileSync("src/legacy/App.jsx", "utf8");

describe("① un refus de la clef de paie ne se tait plus", () => {
  it("l erreur ne pretend PLUS avoir ete montree quand on ne le sait pas", async () => {
    // `schreiben` rend `false` sans dire pourquoi — exactement
    // `spiegelSchreiben`. Avant : l erreur portait bereitsGemeldet = true, et
    // App.jsx se taisait. Apres : elle ne le pretend plus.
    let jete = null;
    try {
      await stammdatenSchreiben({ lohnsaetze: { standard: 20 }, mitarbeiter: [] },
        { schreiben: async () => false, drole: "lohn" });
    } catch (e) { jete = e; }
    expect(jete, "l ecriture jette bien").toBeTruthy();
    expect(jete.message, "et nomme ce qui n a pas tenu").toMatch(/Lohnsätze/);
    expect(jete.bereitsGemeldet,
      "elle n affirme plus qu un toast a eu lieu : `false` ne porte aucune raison").toBeFalsy();
  });

  it("et le code dit POURQUOI il ne l affirme plus", () => {
    expect(LOHN, "la promesse non tenue est nommee").toMatch(/BEREITS-GEMELDET|bereits_gemeldet_war_eine_annahme|une supposition/i);
    // la cure complete est chez O1, et la ligne est nommee dans le code.
    expect(LOHN, "la ligne d O1 est nommee").toContain("App.jsx:1928");
  });

  it("la premisse etait bien fausse — et O1 a pose la cure a App.jsx:1928 : hors collision, le miroir toaste aussi", () => {
    // Mesure sur le fichier d O1, en LECTURE seule. PREMISSE REECRITE AVEC SA
    // SOURCE (train 4) : au moment de ce banc, la branche hors collision
    // faisait `console.warn` puis `return false;` sans un mot — c etait le
    // fait qui rendait l affirmation fausse. O1 a depuis pose la « cure
    // complete » nommee plus haut, a la ligne meme :
    //   2b34c7817 — « le miroir dit AUSSI les refus qui ne sont pas des
    //               collisions » : toast par `kollisionsMeldung`, sauf
    //               projection et sauf `e.bereitsGemeldet` ;
    //   8494f64af — la raison remonte : `schreibMarkeVergessen` + relecture
    //               ciblee sur un refus (`istVerweigert`).
    // L ancienne forme muette ne doit pas revenir, et la nouvelle doit tenir.
    expect(APP, "l ancienne branche muette a disparu")
      .not.toContain('if(!istKollision(e)){console.warn("[storage]",key,e);return false;}');
    expect(APP, "hors collision : le refus se DIT, sauf projection et sauf deja-dit")
      .toContain('if(!istKollision(e)){console.warn("[storage]",key,e);if(!istProjektion(key)&&!e?.bereitsGemeldet)toast(kollisionsMeldung(key,');
    expect(APP, "et App.jsx se fie toujours a la marque").toContain("if(!e?.bereitsGemeldet)");
  });
});

describe("② un refus NOMME est un refus, meme sans status", () => {
  const CAS = [
    ["42501 sans status (supabase-js, erreur de base)", { code: "42501", message: "permission denied for table lohnsaetze" }],
    ["la phrase de la maison", { message: "Keine Berechtigung, die Lohnsätze zu schreiben" }],
    ["42501 ET un status 403", { code: "42501", status: 403, message: "forbidden" }],
  ];
  for (const [nom, err] of CAS) {
    it(`reconnait : ${nom}`, () => {
      expect(istVerweigert(err), "istVerweigert").toBe(true);
      expect(istRechtRefus(err), "et son jumeau de planung.js dit la meme chose").toBe(true);
    });
  }

  it("les deux predicats disent desormais la MEME chose sur le refus nomme", () => {
    for (const [, err] of CAS) expect(istVerweigert(err)).toBe(istRechtRefus(err));
  });

  it("et ce qui n est PAS un refus ne le devient pas", () => {
    // Un tunnel reste un tunnel : 408 et 429 veulent dire « reessaie ».
    expect(istVerweigert({ status: 408 }), "408 = reessaie").toBe(false);
    expect(istVerweigert({ status: 429 }), "429 = reessaie").toBe(false);
    // Une session morte reste une session morte, pas un refus de droit.
    expect(istVerweigert({ status: 401 }), "401 = session").toBe(false);
    expect(istVerweigert({ code: "PGRST301", message: "JWT expired" }), "JWT = session").toBe(false);
    // Et rien du tout n est rien du tout.
    expect(istVerweigert(null)).toBe(false);
    expect(istVerweigert({})).toBe(false);
    expect(istVerweigert({ message: "Failed to fetch" }), "le vrai hors ligne").toBe(false);
  });

  it("BLANC-O4-X05-06 : une collision qui porte un 4xx est classee `verweigert` — MESURE, non corrige", () => {
    // ⚠ CETTE CLAUSE NE DEMANDE RIEN, ELLE CONSTATE. `istSitzungTot` rend
    // `false` sur `e.kollision`, et 409 est dans la plage : le predicat dit
    // donc « verweigert » d une collision qui porte un status. Les deux motifs
    // retiennent la file (HALTEGRUENDE), donc rien n est perdu — mais ce n est
    // pas le meme mot.
    //
    // JE NE LE CORRIGE PAS : l extension ecrite de mon perimetre vaut « pour
    // ces deux ecarts seulement », et celui-ci n en est pas un. Le mesurer le
    // garde de se perdre ; le corriger serait elargir mon lot tout seul.
    expect(istVerweigert({ kollision: true, status: 409 }),
      "l etat ACTUEL, fige sans etre approuve").toBe(true);
    // sans status, en revanche, une collision n est pas un refus.
    expect(istVerweigert({ kollision: true }), "sans status : pas un refus").toBe(false);
  });
});
