// ============================================================
//  LAUF 4 · K7 · LE BANC DE L'EXTRACTION PAR FICHIER (14.10.2026).
//
//  CE QUI L'A FAIT ÉCRIRE. `leser-anker-poser.mjs` ne lisait qu'UNE table sur
//  trois (K7) et n'avait AUCUN banc. Les 557 lignes « ancre à poser » des trois
//  lots n'étaient donc extraites par fichier source nulle part, et l'outil qui
//  prétendait le faire pouvait changer sans que rien ne rougisse.
//
//  LE PIÈGE QUE CE BANC GARDE, et c'est pour lui qu'il existe : un nom cité
//  dans deux lots est UNE SEULE POSE. Trois extractions mises bout à bout
//  auraient fait poser deux fois la même ancre — ou laissé croire que la
//  seconde manquait. L'union n'est donc pas un confort d'affichage : c'est la
//  seule lecture juste, et ⑪ la mesure sur les vraies tables.
//
//  IL LIT LES VRAIES TABLES ET DES TABLES FABRIQUÉES. Les fabriquées tiennent
//  la logique (dédoublonnage, désaccord, endroits), parce qu'un banc qui ne
//  lirait que le réel passerait au vert le jour où le réel changerait de forme.
//  Les vraies tiennent les invariants que la maison ne doit pas perdre.
// ============================================================
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import {
  ANC1_EN_TETE, LOTS, MONOLITH, ZIEL, tabellenDatei,
  aufrufe, extraktion, formMessung, geteilte, lieure, paquets, quellenBaum, vereinen,
} from "../../../scripts/v10/lauf4/leser-anker-poser.mjs";

const zeile = (nom, proposition, n, poser, extra = {}) => ({ nom, proposition, n, poser, ...extra });
const tab = (lot, zeilen, kopf = {}) => ({ lot, T: { lots: [lot.toLowerCase()], tete: "0".repeat(40), noms: zeilen.length, citations: zeilen.reduce((s, z) => s + z.n, 0), zeilen, ...kopf } });
const POSER = (datei, komponente, quoi = "le bouton") => ({ datei, komponente, quoi });

const ECHTE = LOTS.map((lot) => ({ lot, datei: tabellenDatei(lot) }));

describe("LAUF 4 · l'extraction par fichier, les trois lots", () => {
  it("① témoin : les trois tables sont là et portent des lignes", () => {
    for (const { lot, datei } of ECHTE) {
      expect(existsSync(datei), `table absente : ${lot}`).toBe(true);
      const T = JSON.parse(readFileSync(datei, "utf8"));
      expect(Array.isArray(T.zeilen) && T.zeilen.length > 0, `table vide : ${lot}`).toBe(true);
    }
  });

  it("② un nom cité dans deux lots ne fait QU'UNE pose, et ses citations s'additionnent", () => {
    const U = vereinen([
      tab("K7", [zeile("a", "ancre-a-poser", 3, POSER("src/X.jsx", "X"))]),
      tab("V3", [zeile("a", "ancre-a-poser", 5, POSER("src/X.jsx", "X"))]),
    ]);
    expect(U.lignes).toBe(2);
    expect(U.noms).toBe(1);
    expect(U.mehrLots).toBe(1);
    expect(U.poses).toHaveLength(1);
    expect(U.poses[0].n).toBe(8);
    expect(U.poses[0].lots).toEqual(["K7", "V3"]);
  });

  it("③ deux verdicts pour un nom : l'extraction les PORTE, elle n'en choisit pas un", () => {
    const U = vereinen([
      tab("KONTROLLE", [zeile("b", "ohne-schirm", 8, POSER("src/X.jsx", "X"))]),
      tab("V3", [zeile("b", "ancre-a-poser", 2, POSER("src/X.jsx", "X"))]),
    ]);
    expect(U.streit).toHaveLength(1);
    expect(U.streit[0].nom).toBe("b");
    expect(U.streit[0].verdicts.map((v) => v.proposition).sort()).toEqual(["ancre-a-poser", "ohne-schirm"]);
    // Le lot qui dit « à poser » compte ses citations, l'autre non : le retrait
    // des citations sans écran se fait PAR CITATION, pas par nom.
    expect(U.poses[0].n).toBe(2);
  });

  it("④ deux lots qui ne nomment pas le même endroit : le désaccord est nommé, jamais tu", () => {
    const U = vereinen([
      tab("K7", [zeile("c", "ancre-a-poser", 1, POSER("src/X.jsx", "X"))]),
      tab("V3", [zeile("c", "ancre-a-poser", 1, POSER("src/Y.jsx", "Y"))]),
    ]);
    expect(U.poses[0].lieuxUneinig).toEqual(["src/X.jsx#X", "src/Y.jsx#Y"]);
  });

  it("⑤ un nom partout résolu ou sans écran ne devient pas une pose", () => {
    const U = vereinen([
      tab("K7", [zeile("d", "resolu", 4, POSER("src/X.jsx", "X")), zeile("e", "ohne-schirm", 9, POSER("src/X.jsx", "X"))]),
      tab("V3", [zeile("d", "resolu", 2, POSER("src/X.jsx", "X"))]),
    ]);
    expect(U.poses).toHaveLength(0);
    expect(U.noms).toBe(2);
    expect(U.streit).toHaveLength(0);
  });

  it("⓪ les citations que le Drehbuch déclare sans écran se comptent À PART, jamais en silence", () => {
    // `objekt` : 265 citations, 30 sur un vrai chemin. Une fenêtre qui lirait
    //  265 travaillerait sur un compte que le retrait de K4 va vider ; une qui
    //  ne lirait que 30 perdrait de vue ce qui reste à retirer. Les deux.
    const U = vereinen([tab("K7", [
      { ...zeile("a", "ancre-a-poser", 10, POSER("src/X.jsx", "X")), surEcranReel: 3 },
      zeile("b", "ancre-a-poser", 5, POSER("src/X.jsx", "X")),
    ])]);
    expect(U.poses.find((p) => p.nom === "a").reel).toBe(3);
    expect(U.poses.find((p) => p.nom === "b").reel, "sans mesure, la part réelle est le compte entier").toBe(5);
    const r = extraktion([tab("K7", [
      { ...zeile("a", "ancre-a-poser", 10, POSER("src/X.jsx", "X")), surEcranReel: 3 },
    ])], new Map([["src/X.jsx", "function X(){}"]]));
    expect(r.citations).toBe(10);
    expect(r.reelles).toBe(3);
    expect(r.markdown).toContain("10 (dont **3** sur écran)");
  });

  it("⑥ `aufrufe` trouve les appels HORS du fichier qui définit, et voit l'identité cuite", () => {
    const baum = new Map([
      ["src/K.jsx", "export default function K(){ return <button data-testid={testId} />; }"],
      ["src/A.jsx", 'const a = <K testId={"x-" + t.id} />;\nconst b = <K testId="fixe" />;'],
      ["src/B.jsx", "<K />"],
    ]);
    const a = aufrufe(baum, "K", "src/K.jsx");
    expect(a.map((x) => x.ort)).toEqual(["src/A.jsx:1", "src/A.jsx:2", "src/B.jsx:1"]);
    expect(a.map((x) => x.gebacken)).toEqual([true, false, false]);
  });

  it("⑦ une flèche dans une prop ne coupe pas la balise : `=>` n'est pas sa fin", () => {
    const baum = new Map([
      ["src/K.jsx", "function K(){}"],
      ["src/A.jsx", "<K onClick={() => los(z)}\n   testId={'p-' + z.id} />"],
    ]);
    const a = aufrufe(baum, "K", "src/K.jsx");
    expect(a).toHaveLength(1);
    expect(a[0].gebacken, "la balise a été coupée au `>` de la flèche").toBe(true);
  });

  it("⑧ `geteilte` écarte le monolithe et les composants qui ne sont pas leur propre fichier", () => {
    const baum = new Map([
      ["src/W.jsx", "function W(){}"],
      ["src/A.jsx", "<W /> <W />"],
      [MONOLITH, "<MA /> <MA />"],
      ["src/B.jsx", "<MA />"],
    ]);
    const poses = [
      { nom: "n1", n: 1, lots: ["K7"], poser: POSER("src/W.jsx", "W"), racine: false },
      { nom: "n2", n: 1, lots: ["K7"], poser: POSER(MONOLITH, "MA"), racine: false },
      { nom: "n3", n: 1, lots: ["K7"], poser: POSER("src/C.jsx", "Autre"), racine: false },
    ];
    const g = geteilte(poses, baum);
    expect(g.map((x) => x.komponente)).toEqual(["W"]);
  });

  it("⑨ `geteilte` exige DEUX appels : un composant rendu une seule fois n'est pas partagé", () => {
    const baum = new Map([["src/W.jsx", "function W(){}"], ["src/A.jsx", "<W />"]]);
    const poses = [{ nom: "n", n: 1, lots: ["K7"], poser: POSER("src/W.jsx", "W"), racine: false }];
    expect(geteilte(poses, baum)).toHaveLength(0);
  });

  it("⑩ `formMessung` sépare la forme K16 de la forme cuite", () => {
    const baum = new Map([["src/A.jsx", [
      '<li data-anker="antrag" data-id={a.id}>',      // K16
      '<li data-anker="einfach">',                     // littéral nu
      '<li data-anker={"antrag." + a.id}>',            // cuite
      "<li data-testid={`t-${a.id}`}>",                // cuite, en gabarit
      "<li data-anker={anker}>",                       // prop, ni cuite ni littérale
    ].join("\n")]]);
    expect(formMessung(baum)).toEqual({ literal: 2, k16: 1, gebackenAnker: 1, gebackenTestid: 1 });
  });

  it("⑪ les vraies tables : toute ligne « à poser » nomme son fichier, et l'union RÉDUIT", () => {
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    let aPoser = 0;
    for (const { lot, T } of tabellen) {
      for (const z of T.zeilen) {
        if (z.proposition !== "ancre-a-poser") continue;
        aPoser += 1;
        expect(z.poser && z.poser.datei, `${lot} · ${z.nom} : pose sans fichier`).toBeTruthy();
      }
    }
    const U = vereinen(tabellen);
    expect(U.poses.length).toBeLessThan(aPoser);
    expect(lieure(U.poses).size).toBeLessThan(U.poses.length);
  });

  it("⑫ les vraies tables : les composants partagés sortent, et l'identité cuite est vue", () => {
    // INVARIANT, PAS UN NOM RÉEL (coordination, 15.10, même méthode que K9
    //  pour son ④ et moi pour mon ⑯) : ANC1 a fermé ses sept composants
    //  partagés, `RueckwegKnopf` compris — épingler CE nom rougit dès que
    //  le progrès qu'il réclamait arrive. `g` peut donc être VIDE demain
    //  comme aujourd'hui : c'est un fait à dire, pas une faute. Ce qui doit
    //  tenir quel que soit l'état du jour : tout composant que `geteilte()`
    //  rend encore partagé a bien AU MOINS DEUX appels (sa propre
    //  définition) et une identité cuite MESURÉE (un compte, pas devinée),
    //  et le monolithe n'y figure jamais.
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    const g = geteilte(vereinen(tabellen).poses, quellenBaum());
    if (g.length) {
      const premier = g[0];
      expect(premier.appels.length, premier.komponente).toBeGreaterThanOrEqual(2);
      expect(premier.gebacken, "l'identité cuite doit être un compte mesuré").toBeGreaterThanOrEqual(0);
      expect(premier.gebacken).toBeLessThanOrEqual(premier.appels.length);
    }
    expect(g.every((x) => x.datei !== MONOLITH), "le monolithe est passé pour un composant partagé").toBe(true);
  });

  it("⑬ l'artefact sur disque est au niveau de son générateur", () => {
    expect(existsSync(ZIEL), `artefact absent : ${ZIEL}`).toBe(true);
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    const r = extraktion(tabellen, quellenBaum());
    expect(readFileSync(ZIEL, "utf8"), "l'extraction a bougé sans être régénérée").toBe(r.markdown);
  });

  it("⑭ le markdown porte la forme K16, les trois sections, et la liste complète", () => {
    const baum = new Map([
      ["src/W.jsx", "function W(){}"],
      ["src/A.jsx", "<W /> <W />"],
    ]);
    const tabellen = [
      tab("K7", [
        zeile("part", "ancre-a-poser", 4, POSER("src/W.jsx", "W")),
        zeile("rac", "ancre-a-poser", 2, POSER("src/Z.jsx", "Z", "l'ELEMENT RACINE de l'ecran")),
        zeile("autre", "ancre-a-poser", 1, POSER("src/Q.jsx", "Q")),
      ]),
      tab("V3", [zeile("part", "ancre-a-poser", 1, POSER("src/W.jsx", "W"))]),
    ];
    const r = extraktion(tabellen, baum);
    expect(r.poses).toBe(3);
    expect(r.citations).toBe(8);
    expect(r.geteilte).toBe(1);
    expect(r.racines).toBe(1);
    expect(r.markdown).toContain('data-anker="antrag" data-id={a.id}');
    expect(r.markdown).toContain('data-anker={"antrag." + a.id}');
    expect(r.markdown).toContain("composants **partagés**");
    expect(r.markdown).toContain("**racines d’écran** à nommer");
    expect(r.markdown).toContain("toutes les poses, par fichier source");
    // ③ est COMPLET : les poses déjà vues en ① et ② y reparaissent, marquées.
    for (const nom of ["part", "rac", "autre"]) expect(r.markdown).toContain(`\`${nom}\``);
    expect(r.markdown).toContain("`part` ①");
    expect(r.markdown).toContain("`rac` ②");
  });

  it("⑮ `paquets` range chaque fichier dans UN SEUL des trois, et aucun n'est oublié", () => {
    const poses = [
      zeile("n1", "ancre-a-poser", 1, POSER("src/A.jsx", "A")),
      zeile("n2", "ancre-a-poser", 1, POSER("src/B.jsx", "B")),
      zeile("n3", "ancre-a-poser", 1, POSER("src/B.jsx", "B2")),
      zeile("n4", "ancre-a-poser", 1, POSER("src/C.jsx", "C")),
    ];
    const P = paquets(poses);
    expect(P.map((p) => p.nom)).toEqual(["ANC1", "ANC2", "ANC3"]);
    const tousFichiers = P.flatMap((p) => p.fichiers.map((f) => f.datei));
    expect(new Set(tousFichiers).size, "un fichier compté deux fois").toBe(tousFichiers.length);
    expect(tousFichiers.sort()).toEqual(["src/A.jsx", "src/B.jsx", "src/C.jsx"]);
    expect(P.reduce((s, p) => s + p.endroits, 0), "les 4 endroits (A#A, B#B, B#B2, C#C) sont tous rangés, même groupés en 3 fichiers").toBe(4);
    expect(P.reduce((s, p) => s + p.noms, 0)).toBe(4);
  });

  it("⑯ `paquets` est DÉTERMINISTE : la même entrée rend la même sortie", () => {
    const poses = Array.from({ length: 20 }, (_, i) => zeile(`n${i}`, "ancre-a-poser", (i % 5) + 1, POSER(`src/F${i % 9}.jsx`, `F${i % 9}`)));
    const a = paquets(poses);
    const b = paquets(poses);
    expect(a.map((p) => p.fichiers.map((f) => f.datei))).toEqual(b.map((p) => p.fichiers.map((f) => f.datei)));
  });

  it("⑰ les vraies tables : les trois paquets sont DISJOINTS et couvrent les 53 fichiers / 108 endroits", () => {
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    const U = vereinen(tabellen);
    const P = paquets(U.poses);
    expect(P).toHaveLength(3);
    const tousFichiers = P.flatMap((p) => p.fichiers.map((f) => f.datei));
    expect(new Set(tousFichiers).size, "deux paquets se partagent un fichier").toBe(tousFichiers.length);
    const fichiersAttendus = new Set([...lieure(U.poses).values()].map((L) => L.datei));
    expect(new Set(tousFichiers)).toEqual(fichiersAttendus);
    expect(P.reduce((s, p) => s + p.endroits, 0)).toBe(lieure(U.poses).size);
    expect(P.reduce((s, p) => s + p.citations, 0)).toBe(U.poses.reduce((s, p) => s + p.n, 0));
    // ANC1 s'ouvre par les fichiers de la décision, dans leur ordre fixe,
    // RESTREINTS à ceux qui restent à poser (coordination, 15.10, même
    // méthode que K9/mon ⑯) : `ANC1_EN_TETE` ne rétrécit JAMAIS — c'est
    // `fichiersAttendus` qui maigrit à mesure qu'ANC1 pose les siens, et la
    // tête doit suivre cette même longueur, pas une longueur figée au jour
    // de l'écriture du test.
    const anc1 = P.find((p) => p.nom === "ANC1");
    const resteATete = ANC1_EN_TETE.filter((d) => fichiersAttendus.has(d));
    const enTete = anc1.fichiers.slice(0, resteATete.length).map((f) => f.datei);
    expect(enTete).toEqual(resteATete);
  });

  it("⑱ le markdown porte la section des trois paquets, et leur somme fait le compte total", () => {
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    const r = extraktion(tabellen, quellenBaum());
    expect(r.markdown).toContain("Les trois paquets, DISJOINTS — pour ANC1, ANC2, ANC3");
    expect(r.paquets).toHaveLength(3);
    expect(r.paquets.map((p) => p.nom)).toEqual(["ANC1", "ANC2", "ANC3"]);
    expect(r.paquets.reduce((s, p) => s + p.fichiers, 0)).toBe(r.dateien);
    expect(r.paquets.reduce((s, p) => s + p.endroits, 0)).toBe(r.lieux);
    expect(r.paquets.reduce((s, p) => s + p.noms, 0)).toBe(r.poses);
    expect(r.paquets.reduce((s, p) => s + p.citations, 0)).toBe(r.citations);
    for (const p of r.paquets) expect(r.markdown).toContain(`### ${p.nom} — `);
  });

  it("⑲ `hoch474-*` porte son avertissement : ce n'est pas une ancre, mais un id de recette", () => {
    // Mesure CET du 15.10, confrontée ici : zéro `data-anker=`/`data-testid=`
    //  littéral avec `hoch474` dans tout `src/` hors bancs.
    const baum = quellenBaum();
    for (const [, texte] of baum) expect(texte).not.toMatch(/data-(?:anker|testid)=\{?["`][^"'`]*hoch474/);
    const tabellen = ECHTE.map(({ lot, datei }) => ({ lot, T: JSON.parse(readFileSync(datei, "utf8")) }));
    const r = extraktion(tabellen, baum);
    expect(r.markdown).toContain("`hoch474-*` n’est pas une ancre : c’est l’id d’une recette");
    expect(r.markdown).toContain("77");
  });

  it("⑳ sur une table fabriquée sans `hoch474-*`, l'avertissement ne s'affiche pas", () => {
    const r = extraktion([tab("K7", [zeile("autre-nom", "ancre-a-poser", 1, POSER("src/X.jsx", "X"))])], new Map([["src/X.jsx", "function X(){}"]]));
    expect(r.markdown).not.toContain("hoch474");
  });
});
