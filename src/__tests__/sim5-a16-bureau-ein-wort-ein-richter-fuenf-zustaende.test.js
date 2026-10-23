// ============================================================
//  A16 CÔTÉ BUREAU · UN SEUL JUGE, UN SEUL VOCABULAIRE, CINQ ÉTATS
//
//  Le même nombre était demandé par trois écrans, et aucun ne pouvait le lire
//  à l'autorité :
//
//   · la carte du Mitarbeiter (App.jsx, `MaBestZaehler`) le calculait CHEZ
//     ELLE depuis le 22.10 — mon propre geste, et la coordination a raison :
//     une fonction locale à App.jsx n'est importable par personne ;
//   · le board de la Dispo (`UnbestaetigtBoard`, `stand`) réécrivait la règle
//     de `zaehlende` dans un `for` à lui — la TROISIÈME écriture de
//     « cette Schicht compte-t-elle ? » ;
//   · la Personalakte (`bestaetigungenAkte.js:28`) lisait `st: e.st ||
//     "offen"`, l'état BRUT de `state:conf2`, sans jamais passer par
//     `statusFuer` : une Schicht confirmée PUIS DÉPLACÉE s'y lisait encore
//     « bestätigt », dans le document même qu'on vient consulter six mois
//     plus tard quand la Schicht est contestée.
//
//  Et le vocabulaire divergeait avec : `ST_WORT`/`ST_FARBE` de la Personalakte
//  tenaient QUATRE états (pas de `geaendert`) et peignaient `offen` en GRIS,
//  là où `FARBE` (logic.js:248) le peint ROUGE.
//
//  Ce banc tient donc trois choses : le juge unique posé dans `logic.js`, les
//  trois écrans qui le LISENT, et le fait que plus personne ne réécrit la
//  règle ni les mots.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { FARBE, STAND_WORT, zaehlungVon, unbestaetigteVon, standProPerson, bestaetigteVon }
  from "../modules/bestaetigung/logic.js";
import { bestaetigungenVon } from "../modules/verwaltung/bestaetigungenAkte.js";

const lies = (p) => readFileSync(p, "utf8");
const LOGIC = lies("src/modules/bestaetigung/logic.js");
const BOARD = lies("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx");
const TAB = lies("src/modules/verwaltung/components/BestaetigungenTab.jsx");
const AKTE = lies("src/modules/verwaltung/bestaetigungenAkte.js");
const APP = lies("src/legacy/App.jsx");
const I18N = lies("src/i18n.auto.js");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Une semaine jouable : `weekEinsaetze` lit `blocks[].days[]`, et le
 *  `wirk.zaehlt` vient du statut de la journée. On passe donc par la vraie
 *  fonction de la maison plutôt que par un objet inventé. */
//  Le fixture a été MESURÉ contre `weekEinsaetze` avant d'écrire la moindre
//  clause, et il a fallu le reprendre deux fois : une journée n'existe que si
//  `tagGeplant(D)` ou `b.titles[d]` la nomme (woche.js:789), et l'annulation
//  se dit « Storniert » — `statusWirkung` (lohn.js) ne reconnaît pas la
//  graphie « Schicht storniert », et la journée comptait encore. Un banc dont
//  le fixture ne produit rien est vert pour rien.
const semaine = () => ({
  tag: "2026-W43", monday: "2026-10-19",
  blocks: [{
    titles: ["Frankfurt", "Frankfurt", "Frankfurt", "Frankfurt", "Frankfurt", "", ""],
    pers: [
      { perDay: [{ gemeldet: "Hans Müller" }, { gemeldet: "Hans Müller" },
        { gemeldet: "Hans Müller" }, { gemeldet: "Hans Müller" },
        { gemeldet: "hans müller" }, null, null] },
      { perDay: [{ gemeldet: "Ayşe Yıldız" }, { gemeldet: "Ayşe Yıldız" }, null, null, null, null, null] },
    ],
    days: [{ uhrzeit: "06:00-14:00" }, { uhrzeit: "06:00-14:00" }, { uhrzeit: "06:00-14:00" },
      { uhrzeit: "06:00-14:00" }, { uhrzeit: "06:00-14:00", status: "Storniert" }, {}, {}],
  }],
});

describe("A16 bureau · le juge unique vit dans logic.js", () => {
  it("① les quatre pièces sont exportées, à côté de zaehlende", () => {
    expect(typeof zaehlungVon).toBe("function");
    expect(typeof unbestaetigteVon).toBe("function");
    expect(typeof standProPerson).toBe("function");
    expect(typeof bestaetigteVon).toBe("function");
    expect(STAND_WORT, "les mots des états vivent avec leurs couleurs").toBeTruthy();
  });

  it("② STAND_WORT couvre EXACTEMENT les cinq états de FARBE", () => {
    expect(Object.keys(STAND_WORT).sort()).toEqual(Object.keys(FARBE).sort());
    expect(Object.keys(FARBE)).toHaveLength(5);
    for (const [k, w] of Object.entries(STAND_WORT))
      expect(typeof w, `${k} doit porter un mot`).toBe("string");
  });

  it("③ aucune de ces pièces ne réécrit la règle de zaehlende", () => {
    const apres = LOGIC.slice(LOGIC.indexOf("export const bestaetigteVon"));
    expect(apres, "la règle « cette Schicht compte-t-elle » reste à zaehlende")
      .not.toMatch(/wirk\s*\.\s*zaehlt/);
    expect(apres).not.toMatch(/weekEinsaetze\(/);
    expect(apres, "standProPerson part de zaehlende(week)").toMatch(/zaehlende\(week\)/);
  });
});

describe("A16 bureau · ce que le juge compte", () => {
  const w = semaine();
  const carte = (paires) => new Map(paires);

  it("④ n/m pour un homme : le dû, jamais l'affiché", () => {
    // Hans a cinq journées, dont une STORNIERTE (vendredi) : quatre dues.
    const z0 = zaehlungVon(w, "Hans Müller", carte([]));
    expect(z0.m, "la Schicht stornierte n'est pas due").toBe(4);
    expect(z0.n).toBe(0);
  });

  it("⑤ deux orthographes d'un homme sont un seul homme", () => {
    // « hans müller » du vendredi est storniert ; on le remet au jeudi pour
    // que la casse compte vraiment (n°321, n°345).
    const w2 = semaine();
    w2.blocks[0].pers[0].perDay[3] = { gemeldet: "hans müller" };
    expect(zaehlungVon(w2, "Hans Müller", carte([])).m).toBe(4);
    expect(standProPerson(w2, carte([])).map((p) => p.m).sort()).toEqual([2, 4]);
  });

  it("⑥ un refus motivé est DÛ et n'est pas confirmé", () => {
    const ids = unbestaetigteVon(w, "Hans Müller", carte([])).map((e) => e.id);
    expect(ids).toHaveLength(4);
    const map = carte([[ids[0], { st: "bestaetigt" }], [ids[1], { st: "abgelehnt", grund: "krank" }],
      [ids[2], { st: "geaendert" }], [ids[3], { st: "pendeln" }]]);
    expect(zaehlungVon(w, "Hans Müller", map)).toEqual({ n: 1, m: 4 });
    expect(unbestaetigteVon(w, "Hans Müller", map).map((e) => e.id).sort())
      .toEqual([ids[1], ids[2], ids[3]].sort());
  });

  it("⑦ le stand de la semaine porte le n/m de chacun", () => {
    const tous = standProPerson(w, carte([]));
    expect(tous).toHaveLength(2);
    for (const p of tous) {
      expect(p.name, "le nom tel qu'il s'écrit").toBeTruthy();
      expect(p.schluessel, "et sa clé de nom").toBeTruthy();
      expect(p.n + (p.m - p.n)).toBe(p.m);
      expect(p.stati).toHaveLength(p.m);
    }
  });
});

describe("A16 bureau · les trois écrans LISENT ce juge", () => {
  it("⑧ la carte du Mitarbeiter ne calcule plus son compte", () => {
    expect(APP, "maBestZaehlung doit disparaître au profit de zaehlungVon")
      .not.toMatch(/function maBestZaehlung\(/);
    expect(APP).toMatch(/zaehlungVon\(/);
    expect(APP).toMatch(/unbestaetigteVon\(/);
  });

  it("⑨ le board de la Dispo ne réécrit plus la règle, et montre le n/m", () => {
    expect(BOARD).toMatch(/standProPerson\(/);
    const stand = BOARD.slice(BOARD.indexOf("const stand ="), BOARD.indexOf("const amText"));
    expect(stand, "le `for` sur weekEinsaetze doit avoir disparu de `stand`")
      .not.toMatch(/for \(const e of weekEinsaetze\(week\)\)/);
    expect(stand).not.toMatch(/wirk\s*\.\s*zaehlt/);
    // le compte de chacun, et le filtre qui pointe ce qui traîne.
    expect(BOARD).toMatch(/\{p\.n\}\/\{p\.m\}|\{s\.n\}\/\{s\.m\}/);
    expect(BOARD).toMatch(/tt\("Nur unbestätigte zeigen"\)/);
  });

  it("⑩ la Personalakte juge par l'autorité et non par le magasin brut", () => {
    expect(AKTE, "l'état brut ne décide plus seul").not.toMatch(/st:\s*e\.st \|\| "offen"/);
    expect(AKTE, "le juge du module est appelé").toMatch(/wochenStatus\(|statusFuer\(/);
  });

  it("⑪ une Schicht confirmée PUIS DÉPLACÉE ne se lit plus « bestätigt »", () => {
    // La ligne du dossier porte sa Schicht (`schichtKey`) ; le plan, lui, dit
    // à quelle version elle en est. Sans le plan, on ne PRÉTEND rien.
    const w = semaine();
    const e0 = unbestaetigteVon(w, "Hans Müller", new Map())[0];
    const conf2 = { "2026-W43_hans müller": { ts: "2026-10-20T08:00:00Z", schichten: {
      [`b0:t${e0.tag}:p0`]: { st: "bestaetigt", ts: "2026-10-20T08:00:00Z",
        v: "une-empreinte-qui-nest-plus-la-bonne", snap: { b: "Frankfurt", u: "06:00-14:00" } } } } };
    const avecPlan = bestaetigungenVon(conf2, "Hans Müller", { weeks: [w] });
    expect(avecPlan, "une ligne par vacation répondue").toHaveLength(1);
    expect(avecPlan[0].st, "le plan a bougé depuis la réponse").toBe("geaendert");
    // et sans le plan, la ligne DIT qu'elle n'a pas été vérifiée.
    const sansPlan = bestaetigungenVon(conf2, "Hans Müller");
    expect(sansPlan[0].st).toBe("bestaetigt");
    expect(sansPlan[0].geprueft, "sans le plan, rien n'est vérifié").toBe(false);
    expect(avecPlan[0].geprueft).toBe(true);
  });

  it("⑫ l'onglet du dossier porte les CINQ états et les couleurs de la maison", () => {
    expect(TAB, "plus de table de couleurs locale").not.toMatch(/const ST_FARBE\s*=/);
    expect(TAB, "la couleur vient de l'autorité").toMatch(/farbeFuer\(/);
    expect(TAB, "et les mots aussi").toMatch(/STAND_WORT/);
    expect(TAB, "offen n'est plus gris").not.toMatch(/offen:\s*"grau"/);
    // et il dit quand il n'a pas pu vérifier.
    expect(TAB).toMatch(/geprueft/);
  });
});

describe("A16 bureau · les cinq langues", () => {
  const bloc = (l) => {
    const d = I18N.indexOf(`  "${l}": {`);
    return I18N.slice(d, I18N.indexOf("\n  }", d));
  };
  for (const phrase of Object.values({ g: "neu zu bestätigen", u: "unsicher",
    b: "bestätigt", a: "abgelehnt", o: "offen" })) {
    it(`⑬ « ${phrase} » est traduite dans les cinq langues`, () => {
      for (const l of LANGUES)
        expect(bloc(l), `${l} : clé absente`).toContain(`"${phrase}":`);
    });
  }
  it("⑭ les mots du juge sont ceux que les écrans demandent à tt()", () => {
    for (const w of Object.values(STAND_WORT))
      expect(I18N, `« ${w} » doit être au dictionnaire`).toContain(`"${w}":`);
  });

  it("⑫ AUCUN CROCHET DERRIERE LE RETOUR PRECOCE — ma faute, mesuree par le lot B", () => {
    //  CE QUE LE LOT B A TROUVE (8b659fdcc) : `UnbestaetigtBoard` rend `null`
    //  des que la semaine manque (`if (!week) return null;`), et les DEUX
    //  `useMemo` que J AI POSES avec l A16 bureau (f1caecf83) vivent APRES ce
    //  retour. Le nombre de crochets change donc d un rendu a l autre —
    //  `react-hooks/rules-of-hooks`, deux erreurs. Le seul point de montage
    //  (App.jsx:5766) ne l atteint pas aujourd hui ; un SECOND montage
    //  donnerait un ecran blanc. La faute est latente, pas theorique.
    //
    //  ET LE FICHIER LE SAVAIT : son propre commentaire, au-dessus du retour,
    //  dit « vit au-dessus du `if (!week) return null` — un hook derriere un
    //  retour ». J ai ecrit la regle et je l ai enfreinte vingt lignes plus
    //  bas. La clause la mesure maintenant sur TOUT le fichier, pas sur mes
    //  deux lignes : un crochet pose demain derriere ce retour rougit.
    const lignes = BOARD.split("\n");
    const retour = lignes.findIndex((l) => /if \(!week\) return null;/.test(l));
    expect(retour, "le retour precoce existe toujours").toBeGreaterThan(-1);
    const apres = lignes.slice(retour + 1)
      .map((l, n) => [retour + 2 + n, l])
      .filter(([, l]) => /^\s*(const|let)\s+[^=]+=\s*use[A-Z]/.test(l)
        || /^\s*use(Effect|LayoutEffect)\(/.test(l));
    expect(apres.map(([n]) => n), "crochet(s) derriere le retour precoce").toEqual([]);
  });

  it("⑬ LE CABLAGE DU STAND — monte au-dessus du board, dans la MEME branche week?", () => {
    //  Ma part du A16 du lot B (5c5c524c2) : lui ecrit le panneau, moi je le
    //  cable. Trois faits qu il m a donnes et que J AI REMESURES sur ma base
    //  avant d ecrire, parce qu une premisse se mesure sur la base dont on
    //  parle : (1) App.jsx:5766 monte bien UnbestaetigtBoard sous `week?`,
    //  (2) App.jsx:4372 appelle deja `useUnbestaetigt` — donc `ub.statusMap`
    //  est EN PORTEE, et aucun second appel du hook n est a ajouter (deux
    //  lectures du meme magasin donneraient deux comptes pour un seul fait),
    //  (3) 4372 et 5766 vivent dans la MEME fonction `Dispo` (ouverte en 4004,
    //  la suivante au meme niveau en 6245).
    //
    //  ET L IMPORT PASSE PAR LE MODULE, pas par un chemin profond : le lot B a
    //  ajoute la ligne d export de `bestaetigung/index.js` POUR CA, et c est ce
    //  qui me permet d etendre la liste de App.jsx:409 — dans ce fichier on
    //  REMPLACE, on n INSERE JAMAIS, et une ligne d import neuve serait une
    //  insertion.
    const ligne409 = APP.split("\n")[408];
    expect(ligne409, "l import du module porte le panneau")
      .toContain("BestaetigungsStand");
    expect(APP, "aucun chemin profond vers le composant")
      .not.toContain("components/BestaetigungsStand.jsx");
    const montage = APP.split("\n").filter((l) => l.includes("<BestaetigungsStand"));
    expect(montage.length, "un seul montage").toBe(1);
    expect(montage[0], "le panneau est AU-DESSUS du board, dans la meme branche")
      .toMatch(/week\?<><BestaetigungsStand[^>]*\/><UnbestaetigtBoard/);
    expect(montage[0], "et il recoit le statusMap du `ub` deja en portee")
      .toContain("statusMap={ub.statusMap}");
    //  Un second appel du hook serait la faute : on verifie qu il n y en a
    //  qu UN dans tout le fichier.
    expect((APP.match(/useUnbestaetigt\(/g) || []).length,
      "un seul appel de useUnbestaetigt dans la coque").toBe(1);
  });
});
