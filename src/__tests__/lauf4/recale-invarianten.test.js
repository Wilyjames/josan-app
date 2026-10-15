// ============================================================
//  LAUF 4 · L'ÉTAPE 3 DU TRAIN, MÉCANISÉE — le banc de l'instrument.
//  Posé par le lot D1 le 14.10.2026, mais il NE LUI APPARTIENT PAS : il garde
//  un outil du train, et il survit au lot. D'où son nom, qui est celui de
//  l'instrument et non d'un défaut.
//
//  POURQUOI CE BANC EXISTE. Corriger un défaut d'app décale les lignes des
//  fichiers corrigés, et quatre bancs d'instrument rougissent alors. Trois des
//  quatre se referment tout seuls : la CHAÎNE du train (étape 4) refabrique
//  `kontrollen.mjs`, la table des liens et l'extraction des ancres. Le
//  quatrième, non — `INVARIANTEN-LAUF-4.json` est tenu À LA MAIN par
//  conception, parce que le moteur des invariants a pour première promesse de
//  N'ÉCRIRE RIEN (`invarianten/index.mjs`, promesse ① mesurée par son banc).
//  L'étape 3 du train disait donc « puis compare à la main
//  `INVARIANTEN-LAUF-4.json` » : une comparaison de mémoire, sur un registre
//  de plus de trente ancres, à chaque train qui porte une correction.
//
//  CE QUE L'INSTRUMENT FAIT, ET CE QU'IL REFUSE DE FAIRE. Dans ce registre,
//  l'ANCRE est la preuve — un bout de texte qui doit se lire à la ligne
//  citée, à trois lignes près — et la LIGNE n'est qu'un pointeur vers elle.
//  Recaler le pointeur sur le texte retrouvé n'est donc pas « remonter un
//  chiffre » : c'est l'inverse, c'est garder la preuve vraie. Le banc du
//  registre le dit lui-même : « un décalage d'une ligne n'est pas un
//  mensonge, vingt-deux en est un ».
//
//  MAIS IL NE DEVINE JAMAIS. Trois issues, et deux sur trois sont des refus
//  nommés :
//   · l'ancre se lit encore dans sa fenêtre        → on n'y touche pas ;
//   · elle se lit AILLEURS, à un seul endroit      → le pointeur la suit, et
//     la nouvelle ligne est RE-VÉRIFIÉE par la règle avant d'être acceptée ;
//   · elle a disparu, ou elle se lit à PLUSIEURS endroits → REFUS, avec son
//     motif et ses candidates. Une ancre qui a disparu veut dire que le code
//     ne promet plus ce qu'il promettait : c'est un vrai constat, et il a un
//     propriétaire — le lot qui a bougé la ligne. Le deviner l'effacerait.
//
//  La règle de fenêtre n'est pas RECOPIÉE d'après le banc du registre : elle
//  est mesurée ici contre les mêmes bords (doctrine S-072 — deux règles pour
//  un seul fait divergent toujours).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { ANKER_TOLERANZ, fensterTraegt, recaler, anwendenImText, metaImText }
  from "../../../scripts/v10/lauf4/recale-invarianten.mjs";

const REGISTER = "docs/AUTOPILOT/VT2609/LAUF-4/INVARIANTEN-LAUF-4.json";

/** Un registre d'essai : une seule ancre, posée où l'on veut. */
const reg = (datei, zeile, anker) => ({
  invarianten: [{ id: "ESSAI", schreiber: [{ datei, zeile, anker }], leser: [] }],
});

/** Un faux lecteur de fichier : des lignes données, sans disque. */
const lire = (lignes) => (p) => (p === "f.js" ? lignes : null);

const DIX = ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "l9", "l10"];

// ------------------------------------------------------------
//  ① LA RÈGLE DE FENÊTRE — LA MÊME QUE CELLE DU REGISTRE
// ------------------------------------------------------------
describe("① La fenêtre est de ±3 lignes, et ses bords sont mesurés", () => {
  it("la tolérance est nommée, pas écrite en chiffre dans le code", () => {
    expect(ANKER_TOLERANZ).toBe(3);
  });

  it("l'ancre se lit à sa ligne, et jusqu'à trois lignes de part et d'autre", () => {
    // `cible` est à la ligne 5 (1-indexée).
    const L = [...DIX];
    L[4] = "cible";
    for (const z of [2, 3, 4, 5, 6, 7, 8]) {
      expect(fensterTraegt(L, z, "cible"), "zeile " + z).toBe(true);
    }
  });

  it("TÉMOINS CONTRAIRES : au-delà de trois lignes, elle ne s'y lit plus", () => {
    const L = [...DIX];
    L[4] = "cible";
    for (const z of [1, 9, 10]) {
      expect(fensterTraegt(L, z, "cible"), "zeile " + z).toBe(false);
    }
  });

  it("une ancre qui court sur deux lignes se lit quand même : la fenêtre est un TEXTE", () => {
    const L = ["a", "fin de phrase", "qui continue", "b"];
    expect(fensterTraegt(L, 2, "fin de phrase\nqui continue")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② UNE ANCRE INTACTE NE SE TOUCHE PAS
// ------------------------------------------------------------
describe("② Ce qui est juste n'est pas réécrit", () => {
  it("elle est comptée comme intacte, et rien n'est déplacé", () => {
    const L = [...DIX]; L[4] = "cible";
    const r = recaler(reg("f.js", 5, "cible"), lire(L));
    expect(r.geprueft).toBe(1);
    expect(r.intakt).toBe(1);
    expect(r.deplacees).toEqual([]);
    expect(r.refus).toEqual([]);
  });

  it("un décalage DANS la tolérance ne bouge pas non plus : trois lignes ne sont pas un mensonge", () => {
    const L = [...DIX]; L[4] = "cible";
    const r = recaler(reg("f.js", 7, "cible"), lire(L));
    expect(r.intakt).toBe(1);
    expect(r.deplacees).toEqual([]);
  });

  it("un fichier absent est SAUTÉ, pas refusé : le registre couvre plusieurs arbres", () => {
    const r = recaler(reg("absent.js", 5, "cible"), lire(DIX));
    expect(r.geprueft).toBe(0);
    expect(r.refus).toEqual([]);
    expect(r.deplacees).toEqual([]);
  });

  it("une entrée SANS ancre n'est jamais jugée — l'ancre est facultative", () => {
    const r = recaler({ invarianten: [{ id: "ESSAI",
      schreiber: [{ datei: "f.js", zeile: 5 }], leser: [] }] }, lire(DIX));
    expect(r.geprueft).toBe(0);
    expect(r.refus).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ③ UNE ANCRE DÉPLACÉE : LE POINTEUR LA SUIT, ET ON RE-VÉRIFIE
// ------------------------------------------------------------
describe("③ Le pointeur suit la preuve, et la nouvelle ligne est re-vérifiée", () => {
  it("elle est recalée sur sa ligne réelle, l'ancienne et la nouvelle nommées", () => {
    const L = [...DIX]; L[7] = "cible";          // la cible est en 8
    const r = recaler(reg("f.js", 2, "cible"), lire(L));
    expect(r.refus).toEqual([]);
    expect(r.deplacees).toEqual([
      { id: "ESSAI", datei: "f.js", von: 2, nach: 8, anker: "cible" },
    ]);
  });

  it("et la ligne proposée PASSE la règle — sinon elle n'est pas acceptée", () => {
    const L = [...DIX]; L[7] = "cible";
    const r = recaler(reg("f.js", 2, "cible"), lire(L));
    expect(fensterTraegt(L, r.deplacees[0].nach, "cible")).toBe(true);
  });

  it("le registre reçu n'est PAS muté : la fonction est pure, l'écriture est au CLI", () => {
    const L = [...DIX]; L[7] = "cible";
    const avant = reg("f.js", 2, "cible");
    const copie = JSON.parse(JSON.stringify(avant));
    recaler(avant, lire(L));
    expect(avant).toEqual(copie);
  });
});

// ------------------------------------------------------------
//  ④ ET ⑤ — LES DEUX REFUS, NOMMÉS, JAMAIS DEVINÉS
// ------------------------------------------------------------
describe("④ Une ancre disparue est un CONSTAT, pas un chiffre à corriger", () => {
  it("elle est refusée, avec son motif", () => {
    const r = recaler(reg("f.js", 5, "disparue"), lire(DIX));
    expect(r.deplacees).toEqual([]);
    expect(r.refus).toHaveLength(1);
    expect(r.refus[0].id).toBe("ESSAI");
    expect(r.refus[0].anker).toBe("disparue");
    expect(r.refus[0].grund).toBe("introuvable");
    expect(r.refus[0].kandidaten).toEqual([]);
  });
});

describe("⑤ Une ancre à plusieurs endroits est refusée AVEC ses candidates", () => {
  it("le plus proche n'est pas choisi : ce serait deviner", () => {
    // Les deux occurrences sont HORS de la fenêtre du pointeur (lignes 2 et
    // 20, pointeur en 11) : sans ça l'ancre serait simplement intacte, et la
    // clause ne mesurerait pas l'ambiguïté qu'elle prétend mesurer.
    const L = Array.from({ length: 25 }, (_, i) => "l" + (i + 1));
    L[1] = "cible"; L[19] = "cible";
    const r = recaler(reg("f.js", 11, "cible"), lire(L));
    expect(r.intakt).toBe(0);
    expect(r.deplacees).toEqual([]);
    expect(r.refus).toHaveLength(1);
    expect(r.refus[0].grund).toBe("ambigue");
    expect(r.refus[0].kandidaten).toEqual([2, 20]);
  });

  it("TÉMOIN CONTRAIRE : une seule occurrence passe, même loin", () => {
    const L = Array.from({ length: 25 }, (_, i) => "l" + (i + 1));
    L[19] = "cible";
    const r = recaler(reg("f.js", 11, "cible"), lire(L));
    expect(r.refus).toEqual([]);
    expect(r.deplacees[0].nach).toBe(20);
  });
});

// ------------------------------------------------------------
//  ⑥ LES DEUX CÔTÉS DU REGISTRE SONT LUS
// ------------------------------------------------------------
describe("⑥ `schreiber` et `leser` sont jugés tous les deux", () => {
  it("une ancre du côté `leser` est recalée comme celle du côté `schreiber`", () => {
    const L = [...DIX]; L[7] = "cible";
    const r = recaler({ invarianten: [{ id: "ESSAI", schreiber: [],
      leser: [{ datei: "f.js", zeile: 2, anker: "cible" }] }] }, lire(L));
    expect(r.deplacees[0].nach).toBe(8);
  });
});

// ------------------------------------------------------------
//  ⑦ JOUÉ SUR LE VRAI REGISTRE ET LE VRAI ARBRE
// ------------------------------------------------------------
describe("⑦ Sur le registre du dépôt, l'étape du train est mécanique", () => {
  const vrai = () => JSON.parse(readFileSync(REGISTER, "utf8"));
  const surDisque = (p) => (existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);

  it("plus de trente ancres sont jugées — l'instrument ne verdit pas sur rien", () => {
    expect(recaler(vrai(), surDisque).geprueft).toBeGreaterThan(30);
  });

  it("AUCUN REFUS : chaque ancre du registre se retrouve, ou se lit déjà juste", () => {
    const r = recaler(vrai(), surDisque);
    // Un refus n'est pas un échec de l'instrument : c'est une question pour un
    // lot. Mais sur l'arbre d'aujourd'hui il n'y en a aucune, et c'est ce qui
    // rend l'étape 3 du train mécanique au lieu de « à la main ».
    expect(r.refus.map((x) => `${x.id} ${x.datei}:${x.zeile} ${x.grund}`)).toEqual([]);
  });

  it("CE BANC N'EXIGE PAS que le registre soit déjà posé — c'est l'affaire du train", () => {
    // ET C'EST VOULU. Le registre est posé À LA POSE (tranché le 14.10) : une
    // branche de lot qui corrige une source porte donc légitimement des ancres
    // à déplacer, et les lui compter rouges reviendrait à demander à chaque lot
    // de reposer le fichier d'un autre — exactement ce que la décision écarte.
    //
    // La PORTE, elle, est au train : `invarianten-register.test.js`, déjà dans
    // la liste du banc de l'étape 6, et il rougit tant que le registre n'est
    // pas reposé. Ce banc-ci ne mesure donc que l'INSTRUMENT : qu'il juge, et
    // qu'il ne devine pas.
    const r = recaler(vrai(), surDisque);
    expect(r.geprueft).toBe(r.intakt + r.deplacees.length + r.refus.length);
    // Ce qu'il dit de l'arbre d'aujourd'hui, pour mémoire et sans le juger :
    // chaque déplacement proposé passe la règle du registre.
    for (const d of r.deplacees) {
      const L = surDisque(d.datei);
      expect(fensterTraegt(L, d.nach, d.anker), `${d.id} ${d.datei}:${d.nach}`).toBe(true);
      expect(fensterTraegt(L, d.von, d.anker), `${d.id} ${d.datei}:${d.von}`).toBe(false);
    }
  });
});

// ------------------------------------------------------------
//  ⑧ LE POSEUR — DANS LE TEXTE, ET PAS UN OCTET DE PLUS
//
//  Ce registre est tenu À LA MAIN par le lot M7, et formaté à la main. Le
//  relire et le réécrire par `JSON.stringify` le reformaterait en entier : un
//  diff de mille lignes sur le fichier d'un autre lot, où les trois nombres
//  qui changent vraiment seraient introuvables. Le poseur travaille donc dans
//  le texte, par le triplet (`datei`, `zeile`, `anker`).
// ------------------------------------------------------------
describe("⑧ Le poseur ne change que les chiffres qu'il a prouvés", () => {
  const BRUT = [
    "{",
    '  "erzeugtAm": "2026-01-01", "nachgefuehrtAm": "2026-01-01",',
    '  "stand": "aaaaaaaaa (train 1)",',
    '  "invarianten": [',
    "    {",
    '      "id": "A",',
    '      "schreiber": [',
    "        {",
    '          "datei": "f.js",',
    '          "zeile": 140,',
    '          "anker": "la preuve"',
    "        }",
    "      ],",
    '      "leser": []',
    "    }",
    "  ]",
    "}",
  ].join("\n") + "\n";

  const ordre = { id: "A", datei: "f.js", von: 140, nach: 195, anker: "la preuve" };

  it("une seule ligne du fichier change, et c'est le pointeur", () => {
    const { texte, poses } = anwendenImText(BRUT, [ordre]);
    expect(poses).toBe(1);
    const a = BRUT.split("\n"), b = texte.split("\n");
    expect(b).toHaveLength(a.length);
    const bougees = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
    expect(bougees).toHaveLength(1);
    expect(a[bougees[0]]).toContain('"zeile": 140');
    expect(b[bougees[0]]).toContain('"zeile": 195');
    // Le reste du fichier est intact À L'OCTET, mise en forme comprise.
    expect(texte.replace('"zeile": 195', '"zeile": 140')).toBe(BRUT);
  });

  it("le résultat est encore du JSON, et le registre relu n'a plus rien à déplacer", () => {
    const { texte } = anwendenImText(BRUT, [ordre]);
    const relu = JSON.parse(texte);
    const L = Array.from({ length: 200 }, (_, i) => "l" + (i + 1));
    L[194] = "la preuve";                     // la preuve est bien en 195
    expect(recaler(relu, lire(L)).deplacees).toEqual([]);
    expect(recaler(relu, lire(L)).intakt).toBe(1);
  });

  it("UN TRIPLET PARTAGÉ PAR DEUX INVARIANTS est posé aux DEUX endroits", () => {
    // `BESTAETIGUNG-FINGERPRINT` et `BESTAETIGUNG-HAT-SUBJEKT` citent la même
    // ligne avec la même ancre : en oublier une laisserait un rouge.
    const deux = BRUT.replace('      "leser": []',
      '      "leser": [\n        {\n          "datei": "f.js",\n'
      + '          "zeile": 140,\n          "anker": "la preuve"\n        }\n      ]');
    const { poses } = anwendenImText(deux, [ordre, { ...ordre, id: "B" }]);
    expect(poses).toBe(2);
  });

  it("un ordre qui ne retrouve pas son triplet ne pose RIEN — jamais au hasard", () => {
    const { texte, poses } = anwendenImText(BRUT, [{ ...ordre, anker: "autre chose" }]);
    expect(poses).toBe(0);
    expect(texte).toBe(BRUT);
  });

  it("`nachgefuehrtAm` se repose, et `stand` SEULEMENT si on le donne", () => {
    const sansStand = metaImText(BRUT, { datum: "2026-10-14" });
    expect(sansStand).toContain('"nachgefuehrtAm": "2026-10-14"');
    expect(sansStand).toContain('"stand": "aaaaaaaaa (train 1)"');
    // Le script ne connaît ni le numéro du train ni la tête que la poseuse va
    // pousser : inventer ce texte serait pire que le laisser vieux en le disant.
    const avec = metaImText(BRUT, { datum: "2026-10-14", stand: "bbbbbbbbb (train 61)" });
    expect(avec).toContain('"stand": "bbbbbbbbb (train 61)"');
    // Et `erzeugtAm`, qui est la NAISSANCE du registre, ne bouge jamais.
    expect(avec).toContain('"erzeugtAm": "2026-01-01"');
  });
});

// ------------------------------------------------------------
//  ⑦ UNE FAÇADE DE DÉLÉGATION N'EST PAS LA PORTE
//
//  15.10.2026 — APPORTÉ PAR LA COORDINATRICE, DEUX FOIS MESURÉ SUR LE TRAIN.
//  L'instrument a buté deux fois sur « async mitarbeiterEntfernt » présent
//  DEUX FOIS dans un même fichier (verwaltung `:1009` et `:3157`, fuhrpark
//  `:886` et `:1452`) et il a rendu « ambigue » au lieu de choisir — ce qui
//  était la bonne conduite tant qu'il n'avait pas de quoi trancher SANS
//  DEVINER. Elle a mesuré la différence : le premier porte LE CORPS, le
//  second est une FAÇADE d'une ligne (`return kv.<le même nom>(…)`).
//
//  CE QUI REND CE CHOIX MESURABLE ET NON DEVINÉ — et c'est tout le point :
//  une façade de délégation RÉPÈTE SON PROPRE NOM. `async mitarbeiterEntfernt`
//  dont le corps entier est `return kv.mitarbeiterEntfernt(…)` ne promet rien
//  par lui-même : il renvoie à la porte qui promet. Le critère n'est donc PAS
//  « le corps est court » (une implémentation d'une ligne est une vraie
//  implémentation) mais « l'unique instruction du corps rappelle le nom de la
//  fonction elle-même ».
//
//  ET LA CLAUSE ⑤ RESTE VRAIE : on ne choisit toujours pas « le plus
//  proche », et deux candidates qui portent toutes les deux un corps restent
//  un REFUS. On n'écarte que ce qui ne promet rien.
// ------------------------------------------------------------
/** Le fichier d'essai : deux fois la même signature, une avec corps, une en
 *  façade — la forme exacte mesurée dans `verwaltung/repository.js`. */
const DEUX_FOIS = [
  "const kv = {",                                                  // 1
  "  async mitarbeiterEntfernt(maId, akteur) {",                   // 2  ← LE CORPS
  "    const S = await sGet(KEY, null);",                          // 3
  "    await sSet(KEY, { ...S, weg: true });",                     // 4
  "    return { ok: true };",                                      // 5
  "  },",                                                          // 6
  "};",                                                            // 7
  "", "", "", "", "", "", "", "", "", "", "", "",                  // 8-19
  "export const verwaltungRepository = {",                         // 20
  "  async mitarbeiterEntfernt(maId, akteur) {",                   // 21 ← LA FAÇADE
  "    return kv.mitarbeiterEntfernt(maId, akteur);",              // 22
  "  },",                                                          // 23
  "};",                                                            // 24
];

describe("⑦ Une façade de délégation n'est pas la porte", () => {
  it("l'ancre présente deux fois est recalée sur celle qui porte LE CORPS", () => {
    const r = recaler(reg("f.js", 40, "async mitarbeiterEntfernt"), lire(DEUX_FOIS));
    expect(r.refus, "une façade écartée, il ne reste qu'une candidate").toEqual([]);
    expect(r.deplacees).toHaveLength(1);
    expect(r.deplacees[0].nach, "la ligne du corps, pas celle de la façade").toBe(2);
  });

  it("la façade d'UNE SEULE LIGNE est reconnue aussi", () => {
    const L = [...DEUX_FOIS];
    L[20] = "  async mitarbeiterEntfernt(maId, akteur) { return kv.mitarbeiterEntfernt(maId, akteur); },";
    L[21] = ""; L[22] = "";
    const r = recaler(reg("f.js", 40, "async mitarbeiterEntfernt"), lire(L));
    expect(r.refus).toEqual([]);
    expect(r.deplacees[0].nach).toBe(2);
  });

  it("TÉMOIN CONTRAIRE — deux candidates qui portent toutes les deux un corps restent un REFUS", () => {
    const L = [...DEUX_FOIS];
    L[21] = "    const S = await sGet(KEY, null);";   // la seconde porte un corps
    const r = recaler(reg("f.js", 40, "async mitarbeiterEntfernt"), lire(L));
    expect(r.deplacees).toEqual([]);
    expect(r.refus).toHaveLength(1);
    expect(r.refus[0].grund, "deviner reste interdit").toBe("ambigue");
    expect(r.refus[0].kandidaten).toEqual([2, 21]);
  });

  it("TÉMOIN CONTRAIRE — un corps d'UNE SEULE LIGNE qui n'est pas une délégation est un VRAI corps", () => {
    // `return antraegeEntfallenLassen({…})` est une implémentation, pas une
    // façade : le nom rendu n'est pas le sien. Deux comme ça restent ambiguës.
    const L = [...DEUX_FOIS];
    L[2] = "    return antraegeEntfallenLassen({ trifft, grund, akteur });";
    L[3] = "  },"; L[4] = "};"; L[5] = ""; L[6] = "";
    L[21] = "    return andereArbeit({ maId, akteur });";
    const r = recaler(reg("f.js", 40, "async mitarbeiterEntfernt"), lire(L));
    expect(r.refus).toHaveLength(1);
    expect(r.refus[0].grund).toBe("ambigue");
    expect(r.refus[0].kandidaten).toEqual([2, 21]);
  });

  it("TÉMOIN CONTRAIRE — si TOUTES les candidates sont des façades, le refus reste", () => {
    const L = [...DEUX_FOIS];
    L[2] = "    return kv.mitarbeiterEntfernt(maId, akteur);";
    L[3] = "  },"; L[4] = "};"; L[5] = ""; L[6] = "";
    const r = recaler(reg("f.js", 40, "async mitarbeiterEntfernt"), lire(L));
    expect(r.refus).toHaveLength(1);
    expect(r.refus[0].grund, "rien à préférer : on ne tranche pas").toBe("ambigue");
  });

  it("SUR L'ARBRE RÉEL — `verwaltung/repository.js` porte la signature deux fois, et c'est le corps qui gagne", () => {
    const chemin = "src/modules/verwaltung/repository.js";
    const lignes = readFileSync(chemin, "utf8").split("\n");
    const anker = "async mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName = null, grund = \"\")";
    const sites = lignes.map((l, i) => (l.includes(anker) ? i + 1 : 0)).filter(Boolean);
    expect(sites.length, "ANTI-CREUX : la signature est bien présente DEUX fois").toBe(2);
    // Le pointeur est volontairement loin : sans ça l'ancre serait intacte.
    const r = recaler(reg(chemin, 1, anker), (p) => (p === chemin ? lignes : null));
    expect(r.refus, "les deux sites, et un seul porte un corps").toEqual([]);
    expect(r.deplacees[0].nach, "le premier site est celui du corps").toBe(sites[0]);
    // Et le second est bien la façade : son corps entier rappelle son nom.
    expect(lignes[sites[1]].trim()).toMatch(/^return kv\.mitarbeiterEntfernt\(/);
  });
});
