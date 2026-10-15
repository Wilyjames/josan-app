// ============================================================
//  LAUF 4 · LOT K7 · L'ARBRE DE RENDU DOIT TRAVERSER LES BARILS (14.10.2026).
//
//  LA FAUTE, trouvée en lisant le tas des 159 noms avec mon propre instrument.
//  `leser-anker.mjs` suit les balises JSX d'un écran vers les composants qu'il
//  rend, dans le fichier et à travers les imports. Mais le monolithe importe
//  par BARIL : `import { SchichtBestaetigung, … } from "../modules/
//  bestaetigung/index.js"` (src/legacy/App.jsx:409). Le baril n'est qu'une
//  liste de ré-exports : il ne DÉFINIT pas le composant et ne rend aucun JSX,
//  donc la chaîne s'arrêtait là. `<SchichtBestaetigung …/>` est pourtant rendu
//  dans l'onglet Plan du Mitarbeiter (src/legacy/App.jsx:20797), avec ses
//  ancres `bestaetigung.zeile`, `.ja` et `.nein`.
//
//  POURQUOI C'EST GRAVE, et c'est la leçon du push 18 retournée contre moi :
//  SOUS-COUVRIR fait déclarer « ancre à poser » un écran qui en porte déjà
//  une. La table des propositions aurait demandé de poser une ancre là où
//  l'app en a trois. Sur-couvrir se refuse à la lecture ; sous-couvrir se
//  signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { leseBaum, portee, schirmWurzeln, pruefeTabelle, resigner, schirmLage, RE_ORT_OHNE_SCHIRM, TABELLE_DATEI } from "../../../scripts/v10/lauf4/leser-anker.mjs";

const B = leseBaum();

describe("LAUF 4 · l'arbre de rendu du lecteur", () => {
  it("① traverse un baril de ré-exports jusqu'au composant rendu", () => {
    const p = portee(B, [["src/legacy/App.jsx", "MA"]]);
    const dateien = new Set(p.map((x) => x.datei));
    expect([...dateien], "l'onglet Plan du Mitarbeiter rend <SchichtBestaetigung/> (App.jsx:20797)")
      .toContain("src/modules/bestaetigung/components/SchichtBestaetigung.jsx");
  });

  it("② le baril lui-même est bien un baril (la preuve de la faute)", () => {
    const baril = B.dateien.get("src/modules/bestaetigung/index.js");
    expect(baril, "src/modules/bestaetigung/index.js doit exister").toBeTruthy();
    expect(baril.defs.some((d) => d.nom === "SchichtBestaetigung"), "le baril NE DÉFINIT PAS le composant").toBe(false);
    expect(B.dateien.get("src/legacy/App.jsx").imports.get("SchichtBestaetigung"))
      .toBe("../modules/bestaetigung/index.js");
  });

  it("③ un composant importé en direct reste atteint (rien n'est cassé)", () => {
    const p = portee(B, [["src/modules/statistik/components/StatistikBereich.jsx", null]]);
    const dateien = new Set(p.map((x) => x.datei));
    expect([...dateien]).toContain("src/modules/statistik/components/Wirtschaft.jsx");
  });

  it("④ « ma:plan » est l'onglet du Mitarbeiter, pas la vue de la Disposition", () => {
    // `ma:plan` était rabattu sur « plan » et `kopfAufloesen` rend alors l'ID DE
    // VUE (le Wochenplan de la Dispo, PlanEdit) avant de regarder les onglets du
    // Mitarbeiter. Le lecteur qui écrit « ma:plan » lit pourtant SON onglet, où
    // vivent `bestaetigung.*`, `ma-anwesenheit-*` et `ma-plan-naechste`.
    for (const [schirm, art, id] of [["ma:plan", "ma-tab", "plan"], ["ma:antr", "ma-tab", "antr"], ["ma:material", "ma-tab", "material"]]) {
      const w = schirmWurzeln(schirm, "mitarbeiter");
      expect(w.art, `« ${schirm} » doit être un onglet du Mitarbeiter`).toBe(art);
      expect(w.id).toBe(id);
      expect(w.wurzeln.map((x) => x.join("#"))).toContain("src/legacy/App.jsx#MA");
    }
  });

  it("⑤ un composant chargé en paresseux mène à SON fichier, pas à sa ligne d'import", () => {
    // `const MaterialMaBereich = faul(() => import("…/MaterialMaBereich.jsx"))`
    // (src/legacy/App.jsx:739) était pris pour une DÉFINITION locale par la
    // regex des composants : la portée devenait la seule ligne de l'import et
    // l'onglet Material du Mitarbeiter paraissait sans ancre, alors qu'il porte
    // `ma-material-scan`. Un import ne se confond pas avec une définition.
    const p = portee(B, [["src/legacy/App.jsx", "MA"]]);
    expect([...new Set(p.map((x) => x.datei))])
      .toContain("src/modules/material/components/MaterialMaBereich.jsx");
  });

  it("⑥ un nom qu'aucun baril ne porte ne crée pas de portée fantôme", () => {
    const p = portee(B, [["src/legacy/App.jsx", "NExistePasDuTout"]]);
    expect(p).toEqual([]);
  });
});

// ============================================================
//  LA TABLE DES 159, GARDÉE. Elle est écrite à la main, donc elle peut mentir ;
//  ce banc l'empêche de mentir en silence. Il ne juge PAS les propositions —
//  c'est à la coordination de les signer — il juge que chaque nom du tas a bien
//  une décision, qu'aucune décision n'est orpheline, et que chaque preuve se
//  rejoue sur l'arbre du jour.
// ============================================================
describe("LAUF 4 · la table des ancres de lecteur", () => {
  const signe = JSON.parse(readFileSync(TABELLE_DATEI, "utf8"));
  const r = pruefeTabelle(signe.decisions || {});

  it("① couvre le tas exactement, et chaque preuve se rejoue", () => {
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
    // PAS DE COMPTE GELÉ : le tas MAIGRIT à mesure que les résolus sont portés
    // dans le Drehbuch (159 noms au moment de la signature, moins après chaque
    // port). Ce qui doit tenir est que la table couvre encore tout le tas et que
    // chaque décision sortie du tas soit un « resolu » porté, jamais un
    // « ancre à poser » évaporé — `pruefeTabelle` le distingue.
    expect(r.zeilen.length + r.portees.length).toBe(Object.keys(signe.decisions).length);
    expect(r.portees.length, "aucun résolu porté").toBeGreaterThan(0);
  });

  it("② chaque ligne porte UNE proposition et son motif", () => {
    for (const z of r.zeilen) {
      expect(["resolu", "ancre-a-poser"], z.nom).toContain(z.proposition);
      expect(String(z.motif).length, `${z.nom} : motif trop court`).toBeGreaterThan(80);
      if (z.proposition === "resolu") expect(z.preuveVerifiee.length, z.nom).toBeGreaterThan(0);
      else expect(z.poser && z.poser.datei, z.nom).toBeTruthy();
    }
  });

  it("③ une preuve de table gelée qui a GLISSÉ est une dérive, pas une régression", () => {
    // Le push 5 de K7 a posé la distinction dans torort.mjs ; la table la reprend,
    // sinon le premier commit qui déplace dix lignes la rendrait insignable.
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    const d = fausse["chefin-digest"];
    const [datei, zeile] = [d.preuve.slice(0, d.preuve.lastIndexOf(":")), Number(d.preuve.slice(d.preuve.lastIndexOf(":") + 1))];
    d.preuve = `${datei}:${zeile + 7}`;                       // le nom est ailleurs dans le fichier
    const g = pruefeTabelle(fausse);
    expect(g.fehler, "un glissement ne doit pas rougir").toEqual([]);
    expect(g.abweichungen.join(" ")).toContain("chefin-digest");
    expect(g.abweichungen.join(" ")).toContain("dérive");
  });

  it("④ une preuve VRAIMENT perdue rougit", () => {
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    fausse["chefin-digest"].preuve = "src/modules/koordination/logic.js:1";
    const g = pruefeTabelle(fausse);
    expect(g.fehler.join(" ")).toContain("RÉGRESSION");
  });

  it("⑤ un nom du tas sans décision rougit", () => {
    const fausse = JSON.parse(JSON.stringify(signe.decisions));
    delete fausse["statistiker-rentab-analysieren"];
    expect(pruefeTabelle(fausse).fehler.join(" ")).toContain("statistiker-rentab-analysieren");
  });
});

// ============================================================
//  LES QUATRE AUTRES LOTS N'ÉCRIVENT PAS L'ÉCRAN COMME LES MIENS (14.10.2026).
//
//  Mesure avant d'étendre la table : sur woche3+stoerung, 113 écrans sur 113
//  se résolvent. Sur v3, 29 noms d'écran portant 1 322 citations — 36 % du lot —
//  ne se résolvent PAS, et ce n'est pas la faute du lot : il écrit l'onglet du
//  Mitarbeiter sous sa forme longue (`ma-tab:plan`), là où les miens écrivaient
//  `ma:plan`. `deckung` l'écrit encore autrement (`ma/antr`), et c'est la forme
//  que le refus de `kopfAufloesen` recommande lui-même. Trois graphies pour une
//  chose : les lire toutes, ou déclarer « sans écran » un tiers du plus gros lot.
//
//  DEUX AUTRES FORMES, et la seconde n'est pas une faute du tout :
//    · une GLOSE entre parenthèses derrière un id valide (`lohnauto (lecture)`,
//      `antr (KOMMUNIKATION › Anträge)`) — l'écran est devant, la glose explique ;
//    · une DÉCLARATION EN PROSE qu'il n'y a pas d'écran (« aucun écran : la porte
//      n'a pas d'appelant dans l'app »), 249 citations du lot kontrolle. Celle-là
//      est une RÉPONSE, pas un refus : la forcer à résoudre serait inventer un
//      écran là où le lot a pris la peine de dire qu'il n'y en a pas.
// ============================================================
describe("LAUF 4 · les noms d'écran des quatre autres lots", () => {
  it("⑦ les trois graphies de l'onglet du Mitarbeiter mènent au même onglet", () => {
    for (const [schirm, id] of [["ma:plan", "plan"], ["ma-tab:plan", "plan"], ["ma/antr", "antr"],
      ["ma-stunden", "stunden"], ["ma-tab:antr › Check-in", "antr"], ["ma-tab:heute (Fahrgemeinschaft)", "heute"]]) {
      const w = schirmWurzeln(schirm, "mitarbeiter");
      expect(w.art, `« ${schirm} »`).toBe("ma-tab");
      expect(w.id, `« ${schirm} »`).toBe(id);
    }
  });

  it("⑧ une glose entre parenthèses ne cache pas l'écran qui la précède", () => {
    for (const [schirm, art, id] of [["lohnauto (lecture)", "sicht", "lohnauto"],
      ["antr (KOMMUNIKATION › Anträge)", "sicht", "antr"],
      ["statzuord (Kosten-Zuordnung)", "sicht", "statzuord"],
      ["loehne (Stundenlöhne)", "sicht", "loehne"]]) {
      const w = schirmWurzeln(schirm, "einsatzleiter");
      expect([w.art, w.id], `« ${schirm} »`).toEqual([art, id]);
    }
  });

  it("⑨ « aucun écran » est une réponse du lot, pas un refus de l'instrument", () => {
    for (const schirm of ["aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)",
      "Aucun écran, jamais appelée par l'interface ; le bouton « Wiederholen » rappelle onSchrittAusfuehren",
      "aucun bouton : effet automatique à l'ouverture du Wochenplan (Einsatzleitung)"]) {
      const w = schirmWurzeln(schirm, "master");
      expect(w.art, `« ${schirm.slice(0, 40)}… »`).toBe("kein-schirm");
      expect(w.grund, "le motif du lot est conservé").toBeTruthy();
    }
  });

  it("⑩ un écran nommé AVANT une glose qui dit « sans bouton » reste cet écran", () => {
    // « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » :
    // le lot NOMME l'écran et explique que la porte n'a pas de bouton. Le
    // lecteur lit bien sur Datencenter. L'ordre compte : glose d'abord, prose ensuite.
    const w = schirmWurzeln("Datencenter (porte de retour sans bouton : aucun écran ne l'appelle)", "master");
    expect(w.art).not.toBe("kein-schirm");
    expect(String(w.art).startsWith("REFUS")).toBe(false);
  });

  it("⑪ aucune régression sur les 113 écrans de woche3+stoerung", () => {
    for (const [schirm, art] of [["ma:plan", "ma-tab"], ["rentab", "sicht"], ["unterkunft › unterkunft-haeuser", "sicht"]]) {
      expect(schirmWurzeln(schirm, "mitarbeiter").art, schirm).toBe(art);
    }
  });
});

// ============================================================
//  LE RETRAIT PAR CITATION, ET LA SORTIE D'UN « SANS ÉCRAN » (14.10.2026, soir).
//
//  CE QUI L'A FAIT ÉCRIRE. K4 a retiré du Drehbuch les citations « sans écran »
//  PAR CITATION, comme la mesure le demandait. Deux choses ont alors rougi chez
//  moi, et une seule des deux était une faute de sa part : aucune.
//
//  ① UN « SANS ÉCRAN » ENTIÈREMENT CONSOMMÉ ÉTAIT PRIS POUR UN « À POSER
//  ÉVAPORÉ ». La boucle des portées ne connaissait que deux cas — « resolu »
//  (c'est le port, tout va bien) et tout le reste (le geste a bougé, il faut le
//  dire). Or pour un « sans écran », quitter le tas EST SA RÉUSSITE : les
//  citations ont été retirées, c'est ce qui était proposé. Le cas manquait.
//  Mais il ne suffit pas de le laisser sortir en silence : *ce qui a quitté le
//  TAS n'a pas quitté la TABLE*, et un retrait que personne n'enregistre ne se
//  distingue plus d'un geste qui a bougé. La décision porte donc une marque
//  `retire: { par, tete }`, et son absence rougit en disant quoi écrire.
//
//  ② MON INSTRUMENT LISAIT LE MAUVAIS CHAMP. Le Drehbuch écrit « aucun bouton
//  ne supprime » tantôt dans `lesen[].schirm` (derrière une glose), tantôt dans
//  `lesen[].ort`. Je ne lisais que le premier. Résultat : 14 citations d'`objekt`
//  que le Drehbuch déclare lui-même sans bouton étaient comptées « sur écran
//  réel », et le retrait de K4 les a donc gardées — sur ma mesure, pas sur la
//  sienne. La preuve se fait maintenant PAR CITATION sur les deux champs.
// ============================================================
describe("LAUF 4 · le retrait par citation, et la sortie d'un « sans écran »", () => {
  const KONTROLLE = ["kontrolle"];
  const signe = JSON.parse(readFileSync(join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json"), "utf8"));
  const seul = (nom, d) => pruefeTabelle({ [nom]: d }, KONTROLLE, true);

  // ⑫ ET ⑬ SONT DES INVARIANTS, PAS UN CAS RÉEL (A2, 15.10, sur l'exemple de
  //  K9 pour son ④). `objekt` les portait depuis le 14.10, mais son compte
  //  « sans / réel » se resserre à CHAQUE retrait de K4 — 235/30 hier, 7/30 à
  //  la fusion de `l4c-k4` `e492fe492`, et bientôt 0/30. UN BANC DONT LE
  //  CHIFFRE DÉPEND DE LA PRÉSENCE D'UNE BRANCHE DANS LE TRAIN N'EST PAS UN
  //  BANC, C'EST UN PIÈGE (règle de la maison, 15.10). `schirmLage` ne lit
  //  QUE son argument — jamais le Drehbuch réel, jamais une décision signée —
  //  donc l'essai peut vérifier l'INVARIANT sur des écrans FABRIQUÉS, et
  //  rester vert quoi que fasse un autre lot, pour toujours.
  it("⑫ une citation dont le `ort` dit qu'il n'y a pas d'écran est comptée SANS, même sous un `schirm` propre", () => {
    const x = { ecrans: [{ schirm: "Un Écran Propre", n: 10, ohneOrt: 4, fichiers: ["src/Quelconque.jsx"] }] };
    const lage = schirmLage(x);
    expect(lage.sans, "les 4 « sans, par le ort » doivent compter, pas disparaître dans le réel").toBe(4);
    expect(lage.reel).toBe(6);
    const parOrt = lage.preuves.filter((p) => /ort/.test(p.par));
    expect(parOrt, "aucune citation reconnue par son `ort` : l'instrument relit le seul `schirm`").toHaveLength(1);
    expect(parOrt[0]).toMatchObject({ schirm: "Un Écran Propre", n: 4 });
  });

  it("⑬ rien ne se perd entre « sans écran » et « sur écran réel »", () => {
    const x = { ecrans: [
      { schirm: "Écran sans racine", n: 5, fichiers: [] },
      { schirm: "Écran (aucun bouton ne l’appelle)", n: 3, fichiers: ["src/X.jsx"] },
      { schirm: "Écran mixte", n: 8, ohneOrt: 2, fichiers: ["src/Y.jsx"] },
    ] };
    const lage = schirmLage(x);
    expect(lage.sans + lage.reel).toBe(5 + 3 + 8);
    expect(lage.reel, "les citations sur écran réel ont disparu").toBeGreaterThan(0);
  });

  it("⑬bis sur la vraie table `kontrolle` : `sansEcran + surEcranReel` égale toujours `n`, pour CHAQUE nom du tas", () => {
    // La forme que ⑬ garde, mesurée sur le réel au lieu d'un nom choisi : elle
    //  tient quels que soient les noms encore au tas, donc elle ne dépend
    //  jamais d'un retrait de K4 pour rester vraie.
    const signe = JSON.parse(readFileSync(join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json"), "utf8"));
    const r = pruefeTabelle(signe.decisions, KONTROLLE, true);
    expect(r.zeilen.length).toBeGreaterThan(0);
    for (const z of r.zeilen) expect(z.sansEcran + z.surEcranReel, z.nom).toBe(z.n);
  });

  it("⑭ un « sans écran » qui quitte le tas SANS marque de retrait rougit, et dit quoi écrire", () => {
    const r = seul("nom-qui-n-est-plus-cite-nulle-part", { proposition: "ohne-schirm", motif: "x".repeat(90) });
    expect(r.fehler.join(" ")).toContain("nom-qui-n-est-plus-cite-nulle-part");
    expect(r.fehler.join(" ")).toContain("retire");
    expect(r.portees).not.toContain("nom-qui-n-est-plus-cite-nulle-part");
  });

  it("⑮ la même, AVEC sa marque, est une PORTÉE et ne rougit pas", () => {
    const r = seul("nom-qui-n-est-plus-cite-nulle-part", {
      proposition: "ohne-schirm", motif: "x".repeat(90),
      retire: { par: "K4", tete: "7ae787d45" },
    });
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
    expect(r.portees).toContain("nom-qui-n-est-plus-cite-nulle-part");
  });

  it("⑮bis un « ancre à poser » qui quitte le tas SANS marque rougit, même si l'app ne le pose pas", () => {
    // MÊME FORME QUE ⑭, POUR L'AUTRE PROPOSITION : avant ce banc, un « ancre
    //  à poser » non résolu qui quitte le tas n'avait qu'une seule lecture
    //  (« le geste a bougé sans le dire »). `objekt` (coordination cloud,
    //  15.10) a montré l'angle mort : un nom de GÉNÉRATEUR, jamais une vraie
    //  ancre, peut quitter le tas POUR TOUJOURS parce qu'il a été redaté sous
    //  son vrai nom — un succès, pas une dérive. Sans marque, les deux se
    //  lisent pareil ; c'est pour ça qu'elle doit rester obligatoire.
    const r = seul("nom-de-generateur-jamais-une-vraie-ancre", { proposition: "ancre-a-poser", motif: "x".repeat(90), poser: { datei: "src/X.jsx", komponente: "X", quoi: "test" } });
    expect(r.fehler.join(" ")).toContain("nom-de-generateur-jamais-une-vraie-ancre");
    expect(r.fehler.join(" ")).toContain("quitté le tas sans être résolu");
    expect(r.portees).not.toContain("nom-de-generateur-jamais-une-vraie-ancre");
  });

  it("⑮ter la même, AVEC sa marque de redatage, est une PORTÉE et ne rougit pas — même sans résolution", () => {
    const r = seul("nom-de-generateur-jamais-une-vraie-ancre", {
      proposition: "ancre-a-poser", motif: "x".repeat(90),
      poser: { datei: "src/X.jsx", komponente: "X", quoi: "test" },
      retire: { par: "K4", tete: "9cca1aa5c" },
    });
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
    expect(r.portees).toContain("nom-de-generateur-jamais-une-vraie-ancre");
    // La marque gagne même si le nom, par coïncidence, se résoudrait : ce
    //  n'est pas « l'app l'a posé », c'est « ce nom ne se pose plus », et
    //  `aPoserResolu` ne doit donc jamais le recevoir par cette voie.
    expect(r.aPoserResolu).toEqual([]);
  });

  it("⑯ une marque de retrait posée trop tôt est une dérive nommée, jamais une faute", () => {
    // PAS `objekt`, PAS `verwaltung-radare-dokumente` (son remplaçant du
    //  15.10) : les deux ont depuis été posés par un lot ANC (le second par
    //  ANC3, `data-anker="verwaltung-radare-dokumente"` sur
    //  VerwaltungBereich.jsx). RÈGLE DE LA MAISON : un témoin qui vit sur un
    //  nom réel du Drehbuch est l'otage de la prochaine pose. `jg-root` ne
    //  l'est pas : c'est le CONTENEUR RACINE DE L'APPLICATION (`#jg-root`),
    //  cité une fois par le lot `v3` sur l'écran `anmeldung` — un trou
    //  d'inventaire que la coordination a déjà pris (ANKER-LECTEUR-V3.json),
    //  jamais une ancre de fonctionnalité qu'un lot ANC poserait. Aucune pose
    //  ne peut jamais la fermer : c'est un témoin stable pour de bon.
    const r = pruefeTabelle({ "jg-root": { proposition: "ohne-schirm", motif: "x".repeat(90), retire: { par: "K4", tete: "7ae787d45" } } }, ["v3"], true);
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
    expect(r.abweichungen.join(" ")).toContain("jg-root");
    expect(r.abweichungen.join(" ")).toContain("encore cité");
  });

  it("⑰ « sans bouton » dans un `ort` NE VEUT PAS DIRE « sans écran »", () => {
    // INVARIANT, PAS UN NOM RÉEL (`urlaubverw` a depuis été posé par ANC3,
    //  même famille que ⑯ : « son voisin ⑳ se bâtit déjà sur une rangée
    //  fabriquée, fais pareil » — ANC3, 15.10). Fabriqué sur les deux pièces
    //  mêmes qui portaient le témoin réel : `RE_ORT_OHNE_SCHIRM` (le motif
    //  ÉTROIT qui a remplacé le libellé large) et `schirmLage` (sa
    //  consommation). LA CORRECTION A FAILLI EN CASSER UNE AUTRE : le premier
    //  motif, repris tel quel du libellé d'écran, déclarait « sans écran »
    //  des `ort` qui disent le contraire — « à l'ouverture de l'écran, sans
    //  bouton », c'est un écran qui s'ouvre. Un garde qui crie toujours
    //  n'avertit plus ; un garde qui range du mauvais côté est pire.
    expect(RE_ORT_OHNE_SCHIRM.test("à l'ouverture de l'écran, sans bouton"), "« sans bouton » seul ne doit pas matcher").toBe(false);
    const x = { ecrans: [{ schirm: "Un Écran Propre", n: 3, ohneOrt: 0, fichiers: ["src/X.jsx"] }] };
    const lage = schirmLage(x);
    expect(lage.sans, "« sans bouton » a été pris pour « sans écran »").toBe(0);
    expect(lage.reel).toBe(3);
  });

  it("⑱ la vraie table de kontrolle : aucune faute, et les « sans écran » sont prouvés", () => {
    const r = pruefeTabelle(signe.decisions, KONTROLLE, signe.encours === true);
    expect(r.fehler, r.fehler.join(" | ")).toEqual([]);
  });
});

// ============================================================
//  LA RE-SIGNATURE (15.10.2026, commande de la chaîne demandée par la
//  coordination sur la mesure d'ANC1).
//
//  LE ROUGE QUI NE S'EFFAÇAIT JAMAIS TOUT SEUL : une décision « ancre à
//  poser » dont le nom quitte le tas parce que l'app la pose désormais
//  produit un `fehler` (« …la passer à « resolu »… ») mais RIEN ne réécrit
//  la décision — `--tabelle` régénère la table DÉRIVÉE, jamais les décisions
//  SIGNÉES. À chaque fonte d'un lot ANC, ce rouge grossit, jamais ne guérit.
//  `--resigner` le ferme : il lit la MÊME liste que le texte du `fehler`
//  (`aPoserResolu`, structurée), réécrit chaque décision en `resolu`, et ne
//  touche jamais une décision qu'il n'a pas mesurée lui-même.
// ============================================================
describe("LAUF 4 · la re-signature : une décision portée que l'app résout d'elle-même", () => {
  const seul = (nom, d) => pruefeTabelle({ [nom]: d }, ["kontrolle"], true);

  it("⑲ une décision « ancre à poser » que l'app pose désormais entre dans `aPoserResolu`, structurée", () => {
    // « akte.schirm » est un attribut littéral déjà posé (code-anker-register
    //  ⑫) : forcer « ancre à poser » dessus reproduit EXACTEMENT le cas que
    //  la re-signature doit fermer, sans dépendre d'une pose d'ANC à venir.
    const r = seul("akte.schirm", { proposition: "ancre-a-poser", motif: "x".repeat(90), poser: { datei: "src/X.jsx", komponente: "X", quoi: "test" } });
    expect(r.fehler.join(" ")).toContain("akte.schirm");
    expect(r.fehler.join(" ")).toContain("L'APP POSE DÉSORMAIS");
    expect(r.aPoserResolu).toHaveLength(1);
    expect(r.aPoserResolu[0]).toMatchObject({ nom: "akte.schirm", anker: ["akte.schirm"] });
    expect(r.aPoserResolu[0].quelle).toBeTruthy();
  });

  it("⑳ `resigner` réécrit UNE décision « ancre à poser » en « resolu », garde le motif daté", () => {
    const decisions = { foo: { proposition: "ancre-a-poser", motif: "motif original", poser: { datei: "src/X.jsx", komponente: "X" }, vocabulaire: "nom-du-code" } };
    const touches = resigner(decisions, [{ nom: "foo", anker: ["foo"], quelle: "src/X.jsx:12" }]);
    expect(touches).toEqual(["foo"]);
    expect(decisions.foo.proposition).toBe("resolu");
    expect(decisions.foo.anker).toEqual(["foo"]);
    expect(decisions.foo.vocabulaire).toBe("nom-du-code");
    expect(decisions.foo.motif).toContain("motif original");
    expect(decisions.foo.motif).toContain("RE-SIGNÉ AUTOMATIQUEMENT");
    expect(decisions.foo.motif).toContain("src/X.jsx:12");
    expect(decisions.foo.poser).toBeUndefined();
  });

  it("㉑ `resigner` ne touche jamais une autre proposition, et ignore un nom sans décision", () => {
    const decisions = { bar: { proposition: "resolu", anker: ["bar"] }, baz: { proposition: "ohne-schirm" } };
    const touches = resigner(decisions, [
      { nom: "bar", anker: ["bar"], quelle: "x" },
      { nom: "baz", anker: ["baz"], quelle: "x" },
      { nom: "absent", anker: [], quelle: "x" },
    ]);
    expect(touches).toEqual([]);
    expect(decisions.bar.proposition).toBe("resolu");
    expect(decisions.baz.proposition).toBe("ohne-schirm");
  });

  it("㉒ `resigner` est IDEMPOTENT : rejouée sur son propre résultat, la même liste ne touche plus rien", () => {
    const decisions = { foo: { proposition: "ancre-a-poser", motif: "m", poser: { datei: "x", komponente: "X" } } };
    const un = resigner(decisions, [{ nom: "foo", anker: ["foo"], quelle: "x:1" }]);
    expect(un).toEqual(["foo"]);
    const deux = resigner(decisions, [{ nom: "foo", anker: ["foo"], quelle: "x:1" }]);
    expect(deux, "foo n'est plus « ancre-a-poser », un second passage ne doit rien réécrire").toEqual([]);
  });
});
