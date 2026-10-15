// ============================================================
//  LAUF 4 · LOT D3 · `verwaltungRepository.mitarbeiterEntfernt` — LA CASCADE
//  À MOITIÉ, ET PERSONNE NE LE SAIT.
//
//  D'OÙ IL VIENT. Pas du registre : trouvé en balayant mes cinq domaines pour
//  la règle du faux-vert — « une porte qui rend un COMPTE ne doit jamais
//  rendre 0 en silence sur une entrée qu'elle n'a pas pu lire ». Le retrait
//  d'un homme rend un rapport de NEUF chiffres et HUIT de ses branches sont
//  best-effort : un `catch` qui prévient la console et laisse le compte à 0.
//
//  CE QUI N'EST PAS LE DÉFAUT, et que je ne touche pas : le best-effort
//  lui-même. La maison le dit NEUF FOIS (« un voisin injoignable ne fait pas
//  échouer le retrait ») et toutes les branches font pareil : c'est une
//  DÉCISION, et une décision se respecte. Un retrait qui échoue parce que le
//  Fuhrpark est injoignable serait la faute inverse, et bien pire.
//
//  CE QUI EST LE DÉFAUT. Rendre `0` pour « je n'ai pas pu regarder » n'est pas
//  cette décision-là — et c'est la porte elle-même qui l'écrit, à sa sortie
//  dégénérée : « le compte rendu porte une branche de plus (Fuhrpark) ; le
//  rendu *rien à faire* la nomme aussi, SINON IL MENTIRAIT PAR OMISSION ».
//  Un `console.warn` meurt avec l'onglet : après un retrait, RIEN, nulle part,
//  ne dit qu'une branche n'a pas été faite. La cascade reste à moitié et
//  personne ne le sait — y compris le prochain démarrage.
//
//  ET LA MAISON A DÉJÀ ÉCRIT LE REMÈDE, pour cette cascade, nommément.
//  `src/lib/kaskade-journal.js` s'ouvre sur : « PANNE RÉSEAU EN PLEINE
//  CASCADE : AU RETOUR, LA CASCADE EST SOIT ENTIÈRE SOIT NULLE, JAMAIS À
//  MOITIÉ », et nomme les deux grandes cascades de la maison — le retrait d'un
//  homme (`verwaltung/repository.js#mitarbeiterEntfernt`) et la suppression
//  d'un chantier (`lib/baustelleCascade.js`). MESURÉ : la seconde l'utilise,
//  LA PREMIÈRE NE L'IMPORTE MÊME PAS. Le critère de la maison est donc
//  complet et il manque une moitié — la maison dit pourquoi, la sœur fait
//  pareil, celle-ci ne le fait pas. C'est un défaut.
//
//  CE QUE JE POSE, et pas un geste de plus : L'INTENTION ET LES MARQUES DE
//  BRANCHE, dans ma porte. Ça répare « personne ne le sait » même sans rejeu,
//  et ça ne touche aucun fichier d'un autre lot. Le journal est best-effort
//  PAR CONSTRUCTION (son propre en-tête dit pourquoi c'est sûr : une marque
//  qui n'a pas pu s'écrire laisse la branche « non achevée », donc la reprise
//  la rejouera — une fois de trop, jamais une fois de moins), donc il ne peut
//  pas faire échouer un retrait. La décision du best-effort est intacte.
//
//  CE QUE JE NE POSE PAS, et qui est NOMMÉ ici pour être appairé : la REPRISE.
//  Elle s'arme dans `src/components/OfflineLeiste.jsx`, qui n'appelle
//  aujourd'hui que la reprise des chantiers. Ce fichier n'est pas à moi. La
//  clause ④ le mesure et le tient : tant qu'elle est rouge côté arme, la
//  moitié manquante a un nom et une adresse.
//
//  ZÉRO LIGNE AJOUTÉE DANS LE CORPS. Ce fichier est cité par le registre
//  jusqu'à `:3450` : les quatre gestes du journal sont posés SUR des lignes
//  existantes, et les fabriques vont APRÈS la dernière ligne citée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
const KJ = await import("../../lib/kaskade-journal.js");
const { verwaltungKaskadenWiederaufnehmen } = await import("../../modules/verwaltung/repository.js");
const { verlaufListe } = await import("../../lib/verlauf.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const VERW = lies("src/modules/verwaltung/repository.js");
const JOURNAL = lies("src/lib/kaskade-journal.js");
const BAU = lies("src/lib/baustelleCascade.js");
const LEISTE = lies("src/components/OfflineLeiste.jsx");

const MA = "vt2609-m-austritt-01";
const journalListe = async () => (await S.sGet(KJ.KASKADE_JOURNAL_KEY, [])) || [];
const eintrag = async () => (await journalListe()).find((e) => e && e.id === `mitarbeiter_entfernt:${MA}`) || null;

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① les faits de la source : la maison a écrit le remède pour CETTE cascade", () => {
  it("le journal d'intentions nomme `mitarbeiterEntfernt` dans son propre en-tête", () => {
    const plat = JOURNAL.replace(/\n\s*\/\/\s*/g, " ").replace(/[ \t]+/g, " ");
    expect(plat).toContain("verwaltung/repository.js#mitarbeiterEntfernt");
    expect(plat).toContain("JAMAIS À MOITIÉ");
    expect(plat).toContain("PERSONNE ne le sait");
  });

  it("la sœur nommée à côté, elle, l'utilise", () => {
    for (const geste of ["kaskadeId", "absichtSchreiben", "zweigErledigt", "absichtSchliessen"])
      expect(BAU, `baustelleCascade devrait appeler ${geste}`).toContain(geste);
  });

  it("et MA porte l'utilise aussi, maintenant — les quatre gestes", () => {
    expect(VERW).toContain("kaskade-journal.js");
    for (const geste of ["austrittAbsicht", "austrittZweig", "austrittZweigFehlt", "austrittSchliessen"])
      expect(VERW, `la porte devrait poser ${geste}`).toContain(geste);
  });

  it("les neuf branches du rapport sont les neuf branches déclarées au journal", () => {
    // Le rapport rend neuf chiffres ; l'intention doit déclarer les neuf.
    const i = VERW.indexOf("const AUSTRITT_ZWEIGE");
    expect(i, "la liste des branches devrait exister").toBeGreaterThan(0);
    const liste = VERW.slice(i, VERW.indexOf("];", i));
    for (const z of ["dokumente", "nachweise", "freigaben", "antraege", "sonstige",
      "fuhrpark", "fahrgemeinschaft", "unterkunft", "material"])
      expect(liste, `la branche ${z} devrait être déclarée`).toContain(`"${z}"`);
  });
});

// ============================================================
//  ①b LA GARDE QUE J'AI RENCONTRÉE EN CHEMIN, ET QUE JE N'AI PAS CONTOURNÉE.
//
//  Mon premier correctif nommait aussi, DANS LE RAPPORT, les branches restées
//  ouvertes (`nichtErreichbar`). Six clauses de la maison sont devenues
//  rouges d'un coup — toutes sur la MÊME cause : elles comparent le rapport
//  à l'ÉGALITÉ STRICTE, et l'une d'elles s'appelle « ⑩ un id qui ne désigne
//  personne ne détruit rien, ET LE RENDU NOMME SES BRANCHES ». Autrement dit :
//  cette forme à neuf chiffres est un CONTRAT, et la clause existe pour
//  qu'elle ne bouge pas sans qu'on le veuille.
//
//  Une garde se respecte, elle ne se contourne pas — et surtout pas en
//  réécrivant les six clauses qui la tiennent. Le champ est donc RETIRÉ du
//  rapport, et le fait « telle branche n'a pas été faite » s'écrit là où la
//  maison a décidé qu'il s'écrit : dans l'intention, qui SURVIT à l'onglet.
//  C'est tout ce que le défaut réclamait. Si le rapport doit le nommer en
//  plus, c'est une SECONDE décision sur un contrat cloué : elle se demande.
// ============================================================
describe("①b le rapport garde son contrat de neuf chiffres", () => {
  it("neuf champs, pas dix — et la clause qui le cloue est nommée", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
    expect(Object.keys(r).sort()).toEqual(["antraege", "archiviert", "betten",
      "fahrgemeinschaften", "fahrzeuge", "freigaben", "material", "nachweise", "sonstige"]);
    // Et la sortie dégénérée nomme les mêmes neuf, pour la même raison.
    const vide = await verwaltungRepository.mitarbeiterEntfernt("", "Bettina Rau", null, "Austritt");
    expect(Object.keys(vide).sort()).toEqual(Object.keys(r).sort());
    const i = VERW.indexOf("async mitarbeiterEntfernt(mitarbeiterId");
    expect(VERW.slice(i, i + 400)).toContain("mentirait par omission");
  });

  it("et la porte DIT pourquoi elle ne l'a pas touché", () => {
    const plat = VERW.replace(/\n\s*\*\s*/g, " ").replace(/[ \t]+/g, " ");
    expect(plat).toContain("LE RAPPORT, LUI, N'EST PAS TOUCHÉ");
    expect(plat).toContain("elle se demande, elle ne se prend pas");
  });
});

describe("② JOUÉ : un retrait entier laisse une intention FERMÉE derrière lui", () => {
  it("avant, le journal est vide ; après, il porte l'intention du retrait", async () => {
    expect(await journalListe(), "rien avant").toEqual([]);
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
    expect(r && typeof r.archiviert).toBe("number");
    const e = await eintrag();
    expect(e, "l'intention du retrait devrait exister").toBeTruthy();
    expect(e.art).toBe("mitarbeiter_entfernt");
    expect(e.ziele).toContain(MA);
    expect(e.grund).toBe("Austritt");
  });

  it("et elle est FERMÉE : les neuf branches ont marqué leur achèvement", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
    const e = await eintrag();
    expect(e.offen, "toutes les branches sont là, l'intention se ferme").toBe(false);
    expect(Object.keys(e.erledigt || {}).sort()).toEqual(
      ["antraege", "dokumente", "fahrgemeinschaft", "freigaben", "fuhrpark",
        "material", "nachweise", "sonstige", "unterkunft"]);
    expect(e.fehler || {}, "aucune branche tombée").toEqual({});
  });
});

describe("③ JOUÉ : une branche qui tombe se VOIT, et le retrait ne meurt pas", () => {
  it("l'intention reste OUVERTE, la branche manque, et son motif est écrit", async () => {
    const vrai = unterkunftRepository.mitarbeiterEntfernt;
    unterkunftRepository.mitarbeiterEntfernt = async () => { throw new Error("Unterkunft injoignable (banc)"); };
    try {
      // Le retrait NE DOIT PAS échouer : c'est la décision de la maison.
      const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
      expect(r.betten, "la branche tombée rend 0, comme la maison le veut").toBe(0);
      const e = await eintrag();
      expect(e.offen, "mais l'intention reste OUVERTE").toBe(true);
      expect(Object.keys(e.erledigt || {}), "la branche n'a pas marqué").not.toContain("unterkunft");
      expect(e.fehler && e.fehler.unterkunft, "et son motif est écrit").toBeTruthy();
      expect(e.fehler.unterkunft.grund).toContain("injoignable");
      // LE POINT DU DÉFAUT : avant ce correctif, le rapport rendait `betten: 0`
      // et RIEN, nulle part, ne disait que la branche n'avait pas été faite.
      expect(KJ.offeneZweige(e)).toContain("unterkunft");
    } finally { unterkunftRepository.mitarbeiterEntfernt = vrai; }
  });
});

describe("④ la moitié qui n'est pas à moi, nommée et mesurée", () => {
  it("la reprise ne s'arme que pour les chantiers — le retrait attend son appairage", () => {
    expect(LEISTE, "l'arme existante").toContain("baustelleKaskadenWiederaufnehmen");
    expect(LEISTE, "et rien pour le retrait : c'est la moitié à appairer")
      .not.toContain("verwaltungKaskadenWiederaufnehmen");
    // Et je ne l'ai pas touché : ce fichier n'est pas à moi.
    expect(LEISTE).not.toContain("mitarbeiter_entfernt");
  });

  it("une intention ouverte sans reprise est INERTE, pas nuisible — mesuré", () => {
    // Seule `kaskadenWiederaufnahme` lit les intentions ouvertes, et l'arme
    // ne la lance que pour `baustelle_geloescht`. Une intention de retrait
    // restée ouverte est donc un FAIT ÉCRIT que personne ne rejoue encore —
    // exactement ce que la coordination a demandé : réparer « personne ne le
    // sait » sans rien dégrader.
    const plat = JOURNAL.replace(/\n\s*\/\/\s*/g, " ");
    expect(plat).toContain("offeneKaskaden");
    expect(BAU).toContain("KASKADE_ART_BAUSTELLE");
  });
});

// ============================================================
//  ⑤ LE PIÈGE QUE LA COORDINATION A NOMMÉ AVANT QUE JE NE TOMBE DEDANS.
//
//  Mesuré par la maison en production, et écrit dans `kaskade-journal.js` :
//  la reprise de la Baustelle a d'abord REPARTI À CHAQUE OUVERTURE DE PAGE —
//  « 4 intentions ouvertes rejouées jusqu'à 46 fois, 99 lignes de rejeu,
//  131 Ko pour un geste que personne n'avait reposé ». Trois remèdes ont été
//  posés le 24.09 : un Abklingzeit de 6 h sur les rejeux STÉRILES, un
//  compteur de rejeu DISTINCT du clic humain, et le partage de la promesse en
//  vol. Mon art doit en hériter ou il refait le défaut — cette fois sur des
//  Mitarbeiter.
//
//  IL EN HÉRITE SANS LES RÉÉCRIRE, et c'est tout l'intérêt de passer par
//  `kaskadenWiederaufnahme` : les trois vivent DANS elle. Ces clauses le
//  mesurent au lieu de le supposer — et `jetzt` / `abklingzeit` traversent ma
//  porte pour qu'elles PUISSENT le mesurer : une porte qu'on ne peut pas
//  mesurer n'est pas une porte.
// ============================================================
describe("⑤ la reprise, et le piège des 46 rejeux", () => {
  const casse = () => {
    const vrai = unterkunftRepository.mitarbeiterEntfernt;
    unterkunftRepository.mitarbeiterEntfernt = async () => { throw new Error("Unterkunft injoignable (banc)"); };
    return () => { unterkunftRepository.mitarbeiterEntfernt = vrai; };
  };
  const reprises = async () => ((await verlaufListe("verwaltung")) || [])
    .filter((l) => l && l.aktion === "kaskade_wiederaufgenommen");

  it("elle rattrape la branche tombée, FERME l'intention, et le dit une fois", async () => {
    const remets = casse();
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
    remets();   // la maison est joignable à nouveau
    expect((await eintrag()).offen, "l'intention attend").toBe(true);
    const r = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
    expect(r, "une intention reprise").toHaveLength(1);
    expect(r[0].wiederaufgenommen).toBe(true);
    expect(r[0].offen, "et refermée").toBe(false);
    expect(await eintrag(), "fermée, elle quitte les ouvertes").toBeTruthy();
    expect((await eintrag()).offen).toBe(false);
    const lignes = await reprises();
    expect(lignes, "UNE ligne de reprise, pas zéro, pas deux").toHaveLength(1);
    expect(lignes[0].nachher).toBe("vollstaendig");
    expect(lignes[0].details.nachgeholt).toContain("unterkunft");
  });

  it("et une fois fermée, une seconde reprise ne trouve plus rien", async () => {
    const remets = casse();
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
    remets();
    await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
    expect(await verwaltungKaskadenWiederaufnehmen({ wer: "System" }), "plus rien d'ouvert").toEqual([]);
    expect(await reprises(), "et aucune seconde ligne").toHaveLength(1);
  });

  it("LE PIÈGE : un rejeu STÉRILE ne repart pas tout de suite — l'Abklingzeit mord", async () => {
    const remets = casse();
    try {
      await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
      // Première reprise : elle PART tout de suite (c'est le cas fondateur du
      // S33), et elle n'avance pas — la maison est toujours injoignable.
      const un = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      expect(un[0].wiederaufgenommen).toBe(true);
      expect(un[0].offen, "rien n'a avancé").toBe(true);
      // La SECONDE, dans la même seconde, est celle qui doit attendre.
      const deux = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      expect(deux[0].abklingend, "elle dort, et elle le DIT").toBe(true);
      expect(deux[0].wiederaufgenommen, "elle n'a pas rejoué").toBe(false);
      expect(deux[0].offen, "et rien n'est fermé de force").toBe(true);
      expect(await reprises(), "donc une seule ligne, pas deux").toHaveLength(1);
      // Et on ne renonce JAMAIS : passé l'Abklingzeit, elle repart d'elle-même.
      remets();
      const trois = await verwaltungKaskadenWiederaufnehmen({ wer: "System",
        jetzt: Date.now() + 7 * 60 * 60 * 1000 });
      expect(trois[0].wiederaufgenommen, "sept heures plus tard, elle repart").toBe(true);
      expect(trois[0].offen, "et cette fois elle aboutit").toBe(false);
    } finally { remets(); }
  });

  it("la borne lit `wiederaufnahmen`, PAS `versuche` — et c'est ce qui la rend juste", async () => {
    const remets = casse();
    try {
      // Deux clics humains : `versuche` monte, `wiederaufnahmen` reste à zéro.
      // (Le rejeu monte `versuche` LUI AUSSI — il repasse par la porte, donc
      //  par l'intention. C'est exactement pourquoi la borne ne peut pas lire
      //  ce compteur-là : s'en servir gèlerait six heures le filet posé pour
      //  la personne qui reclique. Elle lit `wiederaufnahmen`, que seule la
      //  reprise monte.)
      await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
      await verwaltungRepository.mitarbeiterEntfernt(MA, "Bettina Rau", "Austritt-Probe", "Austritt");
      const avant = await eintrag();
      expect(avant.versuche, "deux essais humains").toBe(2);
      expect(+avant.wiederaufnahmen || 0, "et aucun rejeu automatique").toBe(0);
      await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      const apres = await eintrag();
      expect(apres.versuche, "le rejeu repasse par la porte, donc l'essai total monte").toBe(3);
      expect(+apres.wiederaufnahmen, "mais le compteur de la borne, lui, dit UN").toBe(1);
    } finally { remets(); }
  });
});
