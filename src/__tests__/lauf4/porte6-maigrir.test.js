// ============================================================
//  LAUF 4 · LE BANC DE scripts/v10/lauf4/porte6-maigrir.mjs (M7, 13.10).
//
//  POURQUOI CE BANC. L'Assistant a mesuré qu'aucun banc ne couvrait l'outil
//  qui fait maigrir le registre signé par délégation de la porte 6
//  (PORTE-6-AUSSCHLUSS-LISTE.json). M7 en est le propriétaire naturel : ses
//  gardes du soir tiennent déjà ce registre.
//
//  CE QU'IL NE FAIT PAS : il ne recopie jamais la règle en arithmétique
//  (« une loi écrite en arithmétique dérive ») — il IMPORTE `estMort`,
//  `construireIndex`, `mesurer` et `construireMiseAJour` de l'outil lui-même,
//  et les joue sur un petit Drehbuch doublure, jamais sur le vrai registre ni
//  le vrai Drehbuch (deux dossiers temporaires, détruits à chaque test).
//
//  CE QU'IL PROUVE, dans l'ordre du mandat de la coordination :
//   ① mort = banc.spielbar === false ET ecran.spielbar === false, vivant
//      sinon (y compris un geste jamais mesuré : le compter mort inventerait
//      un défaut — c'est l'outil lui-même qui le dit en tête) ;
//   ② le registre signé est APPEND-ONLY au schéma : `sorties` s'ajoute,
//      `historique` et `unterschrift_proprietaire` traversent intacts, un tour
//      sans rien à sortir ne perd pas la preuve d'un tour d'avant (la faute
//      réelle du 13.10, commise presque, qu'un essai manuel avait trouvée
//      avant qu'elle n'atteigne le registre) ;
//   ③ LE TÉMOIN NÉGATIF nommé par la coordination : un élément couvert par
//      un geste vivant ET par un geste mort sort tout de même — c'est le
//      vivant qui compte, jamais le rapport des deux ni une recompte qui le
//      déclarerait mort parce qu'il l'était hier.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { estMort, construireIndex, mesurer, construireMiseAJour } from "../../../scripts/v10/lauf4/porte6-maigrir.mjs";

// ------------------------------------------------------------
//  Une doublure minimale, VALIDE au schéma du Drehbuch (geste-schema.mjs) :
//  même les champs que ce banc ne regarde pas (quelle, akteur, erwartet…)
//  sont posés, pour que liesDrehbuch ne jette aucune faute de schéma qui
//  fausserait silencieusement la mesure.
// ------------------------------------------------------------
const TAG = "2026-11-26";
let compteur = 0;
const geste = ({ deckt, banc, ecran, id }) => {
  compteur++;
  return {
    id: id || `${TAG}|master|essai-${compteur}`,
    tag: TAG, uhr: `${TAG}T06:00`,
    akteur: { profil: "master", konto: "p-rolle-master" },
    quelle: "v3", text: "geste de banc", erwartet: { ergebnis: "ok" },
    tor: null, lesen: [{ profil: "master", schirm: "cockpit", anker: "a" }],
    deckt,
    ...(banc !== undefined ? { banc } : {}),
    ...(ecran !== undefined ? { ecran } : {}),
  };
};

let dir, drehbuchDir, listePfad;

beforeEach(() => {
  compteur = 0;
  dir = mkdtempSync(join(tmpdir(), "porte6-banc-"));
  drehbuchDir = join(dir, "drehbuch");
  mkdirSync(drehbuchDir, { recursive: true });
  listePfad = join(dir, "PORTE-6-DOUBLURE.json");
});

afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

/** Écrit un seul fichier de jour, avec les gestes donnés. */
const ecrireJour = (gesten) => writeFileSync(join(drehbuchDir, `${TAG}.v3.json`), JSON.stringify({ tag: TAG, quelle: "v3", gesten }), "utf8");

/** Le registre doublure, même schéma que le vrai (titel/regel/.../elemente). */
const ecrireListe = (extra) => writeFileSync(listePfad, JSON.stringify({
  titel: "DOUBLURE pour le banc", regel: "même règle que le registre réel",
  quelle: "liesDrehbuch sur la tête courante ; mort = banc.spielbar ET ecran.spielbar faux",
  unterschrift_proprietaire: { am: "2026-10-12", wortlaut: "le reste tu decides selon ton vorschlag" },
  summe: { gesten: 0, gestenMorts: 0, elemente: (extra.elemente || []).length, sorten: {} },
  elemente: [], sorties: [],
  ...extra,
}), "utf8");

describe("porte6-maigrir · ① la règle du mort, exactement celle de l'outil", () => {
  it("les deux faux (posés) : mort", () => {
    expect(estMort(geste({ deckt: [], banc: { spielbar: false }, ecran: { spielbar: false } }))).toBe(true);
  });
  it("banc vrai, ecran faux : vivant (pas les deux faux)", () => {
    expect(estMort(geste({ deckt: [], banc: { spielbar: true }, ecran: { spielbar: false } }))).toBe(false);
  });
  it("banc faux, ecran vrai : vivant", () => {
    expect(estMort(geste({ deckt: [], banc: { spielbar: false }, ecran: { spielbar: true } }))).toBe(false);
  });
  it("les deux vrais : vivant", () => {
    expect(estMort(geste({ deckt: [], banc: { spielbar: true }, ecran: { spielbar: true } }))).toBe(false);
  });
  it("jamais mesuré (ni banc ni ecran) : vivant — compter mort inventerait un défaut", () => {
    expect(estMort(geste({ deckt: [] }))).toBe(false);
  });
  it("un seul côté posé et faux, l'autre absent : vivant (il manque la SECONDE preuve)", () => {
    expect(estMort(geste({ deckt: [], banc: { spielbar: false } }))).toBe(false);
    expect(estMort(geste({ deckt: [], ecran: { spielbar: false } }))).toBe(false);
  });
});

describe("porte6-maigrir · construireIndex range vivants et morts par élément couvert", () => {
  it("un même élément, deux gestes : chacun dans son panier", () => {
    const vif = geste({ deckt: ["tor:x"], banc: { spielbar: true }, ecran: { spielbar: false } });
    const mort = geste({ deckt: ["tor:x"], banc: { spielbar: false }, ecran: { spielbar: false } });
    const idx = construireIndex([vif, mort]);
    expect(idx.get("tor:x").vivants).toEqual([vif.id]);
    expect(idx.get("tor:x").morts).toEqual([mort.id]);
  });
});

describe("porte6-maigrir · ② mesurer() sort ce qui a trouvé un geste vivant, et seulement ça", () => {
  it("couvert seulement par des morts : reste", () => {
    ecrireJour([geste({ deckt: ["funktion:a"], banc: { spielbar: false }, ecran: { spielbar: false } })]);
    ecrireListe({ elemente: [{ element: "funktion:a", motif: "m" }] });
    const { restent, sortent } = mesurer({ listePfad, drehbuchDir });
    expect(restent.map((e) => e.element)).toEqual(["funktion:a"]);
    expect(sortent).toEqual([]);
  });

  it("couvert par rien du tout dans le Drehbuch : reste (une absence n'est pas une preuve de vie)", () => {
    ecrireJour([geste({ deckt: ["tor:autre-chose"], banc: { spielbar: true } })]);
    ecrireListe({ elemente: [{ element: "funktion:b", motif: "m" }] });
    const { restent, sortent } = mesurer({ listePfad, drehbuchDir });
    expect(restent.map((e) => e.element)).toEqual(["funktion:b"]);
    expect(sortent).toEqual([]);
  });

  it("couvert par un geste vivant : sort, avec la preuve qui nomme le geste", () => {
    const vif = geste({ deckt: ["funktion:c"], banc: { spielbar: true }, ecran: { spielbar: false } });
    ecrireJour([vif]);
    ecrireListe({ elemente: [{ element: "funktion:c", motif: "m" }] });
    const { restent, sortent } = mesurer({ listePfad, drehbuchDir });
    expect(restent).toEqual([]);
    expect(sortent).toHaveLength(1);
    expect(sortent[0].element).toBe("funktion:c");
    expect(sortent[0].preuve_sortie).toContain(vif.id);
  });

  it("③ TÉMOIN NÉGATIF — couvert par un vivant ET un mort à la fois : sort quand même, " +
    "jamais recompté mort parce qu'un mort le couvre aussi", () => {
    const vif = geste({ deckt: ["tor:d"], banc: { spielbar: true }, ecran: { spielbar: false } });
    const mort1 = geste({ deckt: ["tor:d"], banc: { spielbar: false }, ecran: { spielbar: false } });
    const mort2 = geste({ deckt: ["tor:d"], banc: { spielbar: false }, ecran: { spielbar: false } });
    // L'ordre ne doit rien changer : le mort posé AVANT le vivant comme APRÈS.
    ecrireJour([mort1, vif, mort2]);
    ecrireListe({ elemente: [{ element: "tor:d", motif: "m" }] });
    const { restent, sortent } = mesurer({ listePfad, drehbuchDir });
    expect(restent).toEqual([]);
    expect(sortent).toHaveLength(1);
    expect(sortent[0].element).toBe("tor:d");
    // La preuve nomme un vivant, jamais l'un des deux morts.
    expect(sortent[0].preuve_sortie).toContain(vif.id);
    expect(sortent[0].preuve_sortie).not.toContain(mort1.id);
    expect(sortent[0].preuve_sortie).not.toContain(mort2.id);
  });

  it("rejoué sur le MÊME Drehbuch, un élément déjà sorti ne redevient pas mort au tour suivant", () => {
    // Le journal de bord de ce lot (13.10) : la trace d'une vraie sortie
    // (schirm-p5:telefon-hochformat-474) a été rejouée une seconde fois sur
    // le même Drehbuch, et devait rendre EXACTEMENT le même verdict. Ici en
    // doublure : deux mesures d'affilée, aucune ne doit faire revenir
    // l'élément ni le déclarer mort.
    const vif = geste({ deckt: ["funktion:e"], banc: { spielbar: true }, ecran: { spielbar: false } });
    ecrireJour([vif]);
    ecrireListe({ elemente: [{ element: "funktion:e", motif: "m" }] });
    const premier = mesurer({ listePfad, drehbuchDir });
    const second = mesurer({ listePfad, drehbuchDir }); // la liste SOURCE n'a pas bougé : mesurer() ne l'écrit jamais elle-même
    expect(premier.sortent.map((e) => e.element)).toEqual(["funktion:e"]);
    expect(second.sortent.map((e) => e.element)).toEqual(["funktion:e"]);
    expect(second.restent).toEqual([]);
  });
});

describe("porte6-maigrir · mesurer() ne touche à AUCUN fichier", () => {
  it("la liste source et le Drehbuch sont identiques avant et après", () => {
    ecrireJour([geste({ deckt: ["tor:f"], banc: { spielbar: true } })]);
    ecrireListe({ elemente: [{ element: "tor:f", motif: "m" }] });
    const avantListe = readFileSync(listePfad, "utf8");
    const avantJour = readFileSync(join(drehbuchDir, `${TAG}.v3.json`), "utf8");
    mesurer({ listePfad, drehbuchDir });
    expect(readFileSync(listePfad, "utf8")).toBe(avantListe);
    expect(readFileSync(join(drehbuchDir, `${TAG}.v3.json`), "utf8")).toBe(avantJour);
  });
});

describe("porte6-maigrir · ④ construireMiseAJour est APPEND-ONLY au schéma du registre signé", () => {
  const baseListe = () => ({
    titel: "t", regel: "r",
    historique: [{ quand: "2026-10-12", quoi: "écrasement par un autre lot", corrige_par: "M7" }],
    unterschrift_proprietaire: { am: "2026-10-12", wortlaut: "le reste tu decides selon ton vorschlag" },
    quelle: "q",
    summe: { gesten: 100, gestenMorts: 10, elemente: 2, sorten: { "tor": 1, "funktion": 1 } },
    elemente: [{ element: "tor:g", motif: "m" }, { element: "funktion:h", motif: "m" }],
    sorties: [{ quand: "2026-10-13", elements: [{ element: "schirm-p5:ancien", motif: "m", preuve_sortie: "p" }] }],
  });

  it("rien à sortir : sorties, historique et unterschrift_proprietaire traversent À L'IDENTIQUE", () => {
    const liste = baseListe();
    const neu = construireMiseAJour({ liste, restent: liste.elemente, sortent: [], gestenTotal: 100, gestenMorts: 10, jour: "2026-10-14" });
    expect(neu.sorties).toEqual(liste.sorties);            // RIEN effacé, rien ajouté
    expect(neu.historique).toEqual(liste.historique);      // traverse par ...liste
    expect(neu.unterschrift_proprietaire).toEqual(liste.unterschrift_proprietaire);
    expect(neu.elemente).toEqual(liste.elemente);
  });

  it("quelque chose sort : le journal GRANDIT d'une entrée, l'ancienne reste mot pour mot", () => {
    const liste = baseListe();
    const sortent = [{ element: "tor:g", motif: "m", preuve_sortie: "couvert par un geste vivant : v1" }];
    const restent = liste.elemente.filter((e) => e.element !== "tor:g");
    const neu = construireMiseAJour({ liste, restent, sortent, gestenTotal: 101, gestenMorts: 10, jour: "2026-10-14" });
    expect(neu.sorties).toHaveLength(2);
    expect(neu.sorties[0]).toEqual(liste.sorties[0]);       // l'entrée d'hier, intacte
    expect(neu.sorties[1]).toEqual({ quand: "2026-10-14", elements: sortent });
    expect(neu.elemente).toEqual(restent);
    expect(neu.summe.elemente).toBe(restent.length);
    expect(neu.summe.gesten).toBe(101);
    expect(neu.historique).toEqual(liste.historique);       // un ajout d'éléments ne touche pas l'historique
  });

  it("sorten se recalcule depuis ce qui RESTE, jamais recopié depuis l'ancien total", () => {
    const liste = baseListe();
    const restent = [{ element: "funktion:h", motif: "m" }]; // tor:g est sorti
    const neu = construireMiseAJour({ liste, restent, sortent: [{ element: "tor:g", motif: "m", preuve_sortie: "p" }], gestenTotal: 101, gestenMorts: 10, jour: "2026-10-14" });
    expect(neu.summe.sorten).toEqual({ funktion: 1 }); // "tor" a disparu du compte, il n'est plus dans elemente
  });

  it("sans sorties au départ (liste neuve) : le journal se crée, il ne plante pas", () => {
    const liste = { ...baseListe(), sorties: undefined };
    delete liste.sorties;
    const neu = construireMiseAJour({ liste, restent: [], sortent: [{ element: "tor:g", motif: "m", preuve_sortie: "p" }], gestenTotal: 1, gestenMorts: 0, jour: "2026-10-14" });
    expect(neu.sorties).toEqual([{ quand: "2026-10-14", elements: [{ element: "tor:g", motif: "m", preuve_sortie: "p" }] }]);
  });
});

// ============================================================
//  PLAN_TAG (13.10) — LE PLAFOND DU VRAI REGISTRE, pas un compte d'essai.
//
//  « 226 vers 222 par retrait de VIE » (Adjointe 2) : la liste signée ne
//  grandit JAMAIS par ce tour-ci — seul `--ecrire` existe, et il ne fait
//  que retirer (`restent` est un sous-ensemble de `liste.elemente`, jamais
//  un sur-ensemble ; vérifié ci-dessus, describe « APPEND-ONLY »). Un
//  élément NEUF n'entre que par la main d'un humain qui édite le fichier —
//  et C'EST l'événement qui doit se voir.
//
//  Le plafond ci-dessous N'EST PAS un chiffre qu'on cache : c'est la
//  dernière mesure légitime, posée dans le MÊME commit que le dernier
//  `--ecrire` (M7, train 10, 222). Il DESCEND dans le même geste que
//  chaque retrait futur — aucun effort de plus que ce que le tour fait déjà.
//  Il ne doit JAMAIS avoir besoin de monter : si `summe.elemente` dépasse
//  cette ligne, c'est qu'un ajout a eu lieu SANS passer par ce banc — exactement
//  le cas qu'une nouvelle signature de le propriétaire devrait accompagner. Ce banc
//  ne juge pas si une telle signature existe (il n'a pas de lecteur de
//  signature datée dans ce schéma) ; il NOMME le fait et laisse la
//  coordination juger, au lieu de laisser le dépassement passer en silence.
// ============================================================
describe("porte6-maigrir · le VRAI registre signé ne remonte jamais sans qu'on le voie", () => {
  const PFAD_REEL = join(globalThis.process.cwd(), "docs", "AUTOPILOT", "VT2609", "LAUF-4", "PORTE-6-AUSSCHLUSS-LISTE.json");

  it("summe.elemente suit elemente.length, et reste sous le plafond du dernier --ecrire légitime", () => {
    const liste = JSON.parse(readFileSync(PFAD_REEL, "utf8"));
    expect(liste.elemente.length, "le compte écrit suit le tableau réel").toBe(liste.summe.elemente);
    // 13.10, train 13 (M7) : 207 (222 au train 10). À RECALER VERS LE BAS
    // dans le même commit qu'un prochain --ecrire qui retire encore ;
    // jamais vers le haut sans en parler d'abord à la coordination.
    expect(liste.summe.elemente, "la liste a grandi sans passer par porte6-maigrir --ecrire").toBeLessThanOrEqual(207);
  });
});
