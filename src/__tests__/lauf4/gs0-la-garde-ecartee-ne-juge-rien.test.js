// ============================================================
//  LAUF 4 · LOT GATE-SWEEP-0 — UNE GARDE APPELÉE DEPUIS LA LISTE QUI
//  L'ÉCARTE NE JUGE RIEN, ET LE REGISTRE LA COMPTE VERTE.
//
//  D'OÙ VIENT CE BANC. Le balayage des portes rend, pour
//  `dokumentAblage.korrekturAnfordern`, DEUX verts de droit — WRONG ACTOR et
//  LIVE RIGHT REMOVED — et il cite la même ligne de preuve :
//  `src/lib/dokument/ablage.js:955`, `const nein = wache("korrekturAnfordern")`.
//  La colonne BANC du même registre, elle, dit FAIL sur les deux :
//  « accepté sous "statistiker", qui n'a pas le droit » et « droit "dateien"
//  retiré à "lnb", l'écriture passe encore ».
//
//  LES DEUX COLONNES SE CONTREDISENT, ET C'EST LE BANC QUI A RAISON. La cause
//  n'est ni dans le balayage ni dans le joueur : elle est à six lignes de
//  distance dans le produit. `korrekturAnfordern` est déclarée `ohneWache` à
//  `ablage.js:143` ; et `torWache` écarte ce nom À LA PREMIÈRE LIGNE de la
//  garde (`torwache.js:65` : `if (ausnahmen.has(porte)) return null;`). L'appel
//  de la ligne 955 ne peut donc RIEN juger : les deux déclarations s'annulent.
//
//  POURQUOI CE N'EST PAS UN DÉTAIL D'INSTRUMENT. `torwache.js:51-58` dit que la
//  tolérance `ohneWache` est VÉRIFIÉE : « l'appel doit exister dans un autre
//  fichier de code, ou le nom doit être celui d'un geste système — sinon la
//  tolérance tombe et la porte redevient rouge. » Ici elle n'est pas gagnée :
//  AUCUN fichier `.js` ne joue cette porte ; quatre ÉCRANS l'appellent en
//  direct. Et le moteur du balayage pose lui-même la règle qui l'exclut
//  (`gate-sweep.mjs:2791-2795`, `duldung`) : « W0 : un autre fichier de CODE
//  joue cette porte (jamais un écran — un écran ne juge pas un droit à la
//  place d'une porte) ».
//
//  CE BANC NE CHANGE AUCUNE LIGNE DU PRODUIT, ET C'EST VOULU. Retirer un nom de
//  `ohneWache` DÉPLACE UNE FRONTIÈRE DE DROIT : c'est une décision de produit
//  (propriétaire `lib` = D1 au partage du §3), pas un correctif de mesure. Ce
//  banc TIENT le trou ouvert et nommé, avec le remède à sa ligne, pour que
//  personne ne le referme à l'aveugle ni ne le reperde en silence.
//
//  LE REMÈDE N'EST PAS D'UNE LIGNE, ET C'EST POUR ÇA QU'IL SE DÉCIDE. Le nom est
//  écarté DEUX FOIS, dans les deux gardes de ce fichier (clause ⑤) :
//    · `ablage.js:142` — la garde INTERNE, celle que la ligne 955 appelle ;
//    · `ablage.js:2039` — la garde de l'EXPORT (`seriellesRepository`), recopiée
//      « à la lettre » par la clause 301, et tenue en phase avec l'autre par le
//      banc `dokument.ablage-wache-doublon`.
//  Les deux ne couvrent pas le même périmètre, et c'est là qu'est l'arbitrage :
//    · retirer le nom de la garde INTERNE fait juger la ligne 955, donc le seul
//      chemin `art = MANAGER` — celui que le corps voulait déjà garder ;
//    · le retirer de l'EXPORT juge TOUS les appels, `art = KUNDE` et `PAPIER`
//      compris — que le corps laisse DÉLIBÉRÉMENT ouverts (ligne 954 : la garde
//      n'est consultée que pour MANAGER).
//  Le chemin du salarié ne bouge dans aucun des deux cas : `torwache.js:78` se
//  tait déjà devant tout mot qui n'est pas un profil de la matrice (`istProfil`),
//  donc une session `mitarbeiter` garde le droit de demander la correction de son
//  propre Nachweis. CE QUI SE DÉCIDE, et que ce banc ne tranche pas : une demande
//  de correction « client » ou « papier » doit-elle, elle aussi, demander le droit
//  `dateien` ? Propriétaire `lib` = D1 au partage du §3 ; la question est de
//  produit, pas de mesure.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { torWache } from "../../lib/torwache.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { dokumentAblage, DOKUMENTE_KEY, DOKUMENTE_BEREICH } from "../../lib/dokument/ablage.js";
import { LNW_PAPIER_VORLAGE } from "../../lib/lnwVordruck.js";

const ABLAGE = "src/lib/dokument/ablage.js";
const TORWACHE = "src/lib/torwache.js";
const lire = (p) => readFileSync(p, "utf8");

setDemo(true);
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
});

describe("LAUF 4 · GS-0 · une garde appelée depuis la liste qui l'écarte", () => {
  // ----------------------------------------------------------
  it("① `wache(nom)` rend null pour un nom déclaré `ohneWache`, même devant un profil SANS le droit", () => {
    const wache = torWache(DOKUMENTE_BEREICH, { ohneWache: ["korrekturAnfordern"] });
    setVerlaufAkteur({ name: "Mesure GS-0", drole: "statistiker" });
    // `statistiker` EST un profil de la matrice, et il n'a pas « dateien ».
    // Le témoin est à côté : le MÊME garde, le MÊME acteur, un nom NON écarté.
    expect(wache("versenden")).toMatch(/Keine Berechtigung|Berechtigung/);
    expect(wache("korrekturAnfordern")).toBe(null);
  });

  // ----------------------------------------------------------
  // 05.11.2026 (af7328f98) — RÉPARÉ. Le corps n'appelle plus la garde qui
  // écarte le nom : la demande du MANAGER est jugée par `wacheManager`, une
  // garde « dateien » SANS `ohneWache`. L'écart reste pour les destinataires
  // (feld, kunde, papier), qui n'ont pas le droit d'écrire et doivent pouvoir
  // demander une correction.
  it("② RÉPARÉ : l'écart reste à l'export, mais le corps appelle une garde qui ne l'écarte pas", () => {
    const src = lire(ABLAGE);
    const liste = /ohneWache:\s*\[([\s\S]*?)\]/.exec(src);
    expect(liste).not.toBe(null);
    expect(liste[1]).toContain("korrekturAnfordern");          // écartée à l'export
    expect(src).not.toContain('const nein = wache("korrekturAnfordern")'); // plus la garde qui écarte
    expect(src).toContain('const nein = wacheManager("korrekturAnfordern")');
    expect(src).toContain("const wacheManager = torWache(DOKUMENTE_BEREICH);"); // sans exemption
    // et le court-circuit qui rend le second sans effet
    expect(lire(TORWACHE)).toContain("if (ausnahmen.has(porte)) return null;");
  });

  // ----------------------------------------------------------
  it("③ la tolérance `ohneWache` n'est pas gagnée : aucun `.js` ne joue cette porte, quatre écrans si", () => {
    const vus = execSync(
      "grep -rln 'dokumentAblage.korrekturAnfordern' src/ --include=*.js --include=*.jsx || true",
      { encoding: "utf8" },
    ).trim().split("\n").filter(Boolean).filter((f) => !f.includes("__tests__"));
    const js = vus.filter((f) => f.endsWith(".js"));
    const schirme = vus.filter((f) => f.endsWith(".jsx"));
    // W0 ne s'ouvre que pour un appelant de CODE ; W2 pour un nom de geste système.
    expect(js).toEqual([]);
    expect(schirme.length).toBeGreaterThanOrEqual(3);
    expect(/^(migration|upgrade|abgleich|sync|init)/i.test("korrekturAnfordern")).toBe(false);
  });

  // ----------------------------------------------------------
  //  SI CETTE CLAUSE ROUGIT, LIS-LA AVANT DE LA RÉPARER : elle décrit le trou
  //  TEL QU'IL EST, et son rouge veut probablement dire qu'on l'a BOUCHÉ (le
  //  nom retiré de `ohneWache`). C'est alors la clause qu'il faut retourner —
  //  « le profil sans le droit est REFUSÉ » — et non le produit qu'il faut
  //  rouvrir. Un rouge ici est une bonne nouvelle à confirmer, jamais un échec
  //  à faire taire.
  it("④ JOUÉE, RÉPARÉE : un profil sans le droit « dateien » est REFUSÉ, et rien n'est écrit", async () => {
    await sSet(DOKUMENTE_KEY, [{
      id: "gs0-dok-1", vorlage: LNW_PAPIER_VORLAGE, version: 1,
      titel: "Mesure GS-0", entscheidungen: [],
    }]);
    setVerlaufAkteur({ name: "Mesure GS-0", drole: "statistiker" });
    const r = await dokumentAblage.korrekturAnfordern("gs0-dok-1", {
      von: "Mesure GS-0", grund: "mesure du lot gate-sweep-0",
    });
    // Ce que la garde dit maintenant qu'elle juge (avant le 05.11 : rien, et
    // l'écriture passait).
    const refusDeDroit = !!(r && r.refus && /berechtigung/i.test(JSON.stringify(r.refus)));
    expect(refusDeDroit).toBe(true);
    // La preuve NÉGATIVE : aucune décision n'est arrivée au magasin.
    const nach = MEM[DOKUMENTE_KEY];
    expect(Array.isArray(nach)).toBe(true);
    expect(nach[0].entscheidungen.length).toBe(0);
  });

  // ----------------------------------------------------------
  //  LE PÉRIMÈTRE DU REMÈDE, MESURÉ — parce qu'un « retire le nom de la liste »
  //  qui n'en corrigerait qu'UNE des deux laisserait le trou grand ouvert, et
  //  que les deux listes ne gardent pas le même périmètre d'`art`.
  it("⑤ le nom est écarté DANS LES DEUX gardes du fichier, et le corps ne consulte la sienne que pour `art = MANAGER`", () => {
    const src = lire(ABLAGE);
    const listes = [...src.matchAll(/ohneWache:\s*\[([\s\S]*?)\]/g)].map((m) => m[1]);
    // deux gardes (l'interne et celle de l'export, clause 301), les deux écartent le nom
    expect(listes.length).toBe(2);
    for (const l of listes) expect(l).toContain("korrekturAnfordern");
    // et la garde interne n'est consultée que sur UNE des trois `art`
    const corps = src.slice(src.indexOf("async korrekturAnfordern("));
    const appel = corps.indexOf('wacheManager("korrekturAnfordern")');
    expect(appel).toBeGreaterThan(0);
    const avantAppel = corps.slice(0, appel);
    expect(avantAppel).toContain("KORREKTUR_ANFRAGE_ART.MANAGER");
  });
});
