// ============================================================
//  20.08 · DÉFAUT n°296 — LE REGISTRE PERSONNEL DISAIT « TU AS PRIS »
//  ET NE DISAIT JAMAIS « ON T'A DÉCHARGÉ ».
//
//  MESURÉ EN PRODUCTION le 20.08 à 15:07 (chunk `index-BOzQvyj0.js`), carte
//  Mitarbeiter de `T4-MA-STORNO` ▸ Material, LES DEUX MOITIÉS DU MÊME PANNEAU :
//
//    · le bandeau — « NOCH BEI MIR (0) · ✓ Alles zurückgegeben · 0 Teile
//      bei dir » : JUSTE, c'est le n°295 ;
//    · juste dessous — « MEIN VERLAUF (21) », ligne la plus récente
//      « ➡ P-TEST40-Kegel · mitgenommen · T12-C · 1 · 20.08.2026, 13:09 »,
//      ET AUCUNE LIGNE DE RETOUR EN FACE. La reprise au comptoir de 13:13
//      (`P-n294-20260820-001 Rueckgabe des Kampagne-Belegs`) n'apparaît pas :
//      21 horodatages relevés, aucun à 13:1x après 13:09.
//
//  PORTÉE, MESURÉE AVANT DE CORRIGER (miroir `spiegel:state:material` de
//  l'app elle-même, 80 mouvements, 20.08) : 40 Rückgaben, dont 3 portent un
//  `einheitNr` (couvertes par le n°293) et 23 un lien explicite (couvertes par
//  le n°157) ; sur les 14 restantes, **13 déchargent un porteur qui n'est ni
//  le `wer` ni l'`empfaenger` de l'écriture** — donc muettes chez lui. Deux
//  hommes concernés aujourd'hui : `T4-MA-STORNO` et `Alex Nguefack`. Le
//  sibling `materialDokumentVerlauf` est INDEMNE : il n'a aucun filtre par
//  personne (`verlaufFiltern` filtre période / texte / statut), il rend chaque
//  mouvement à tout le monde.
//
//  CAUSE, famille (iii) — UN DÉCLENCHEUR QUI NE S'ARME JAMAIS, la même racine
//  que le n°295 dans une AUTRE fonction. `entlastung` ne rattrape la Rückgabe
//  d'un autre auteur que par un lien explicite (`stornoVon`/`fehlschlagVon`/
//  `annahmeVon`) ou par `meineEinheit(b)` — et `meineEinheit` s'ouvre sur
//  `if (b.einheitNr == null) return false;`. Or une reprise ORDINAIRE au
//  comptoir n'annule rien (aucun lien) et une pièce sans numéro n'a pas
//  d'`einheitNr` : les deux portes restent fermées. Le n°295 a réparé la
//  lecture du SOLDE ; il n'a pas touché la lecture de l'HISTORIQUE.
//
//  CORRECTION — PAS UNE QUATRIÈME RÈGLE, UNE AUTORITÉ QU'ON INTERROGE. Le
//  rejeu chronologique de `traegerAnteile` (n°265, n°295) sait déjà qui chaque
//  retour a déchargé ; il jetait cette moitié et ne rendait que le solde. Il
//  est extrait (`verteilungRejeu`) et rend désormais les deux moitiés, à ses
//  deux lecteurs : le solde (`meinMaterial`, depuis le n°295) et l'historique
//  (`meinVerlauf`, ici, via `entlastendeRueckgaben`). Le bandeau et les lignes
//  ne peuvent plus se contredire : c'est structurel, plus une coïncidence.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · LA NORME QUE LE MODULE A DÉJÀ ÉCRITE, DEUX FOIS : l'en-tête de
//      `meinVerlauf` (n°157, 15.08) — « 9 lignes « mitgenommen », 30 pièces,
//      zéro décharge — sous un bandeau « ✓ Alles zurückgegeben ». Un registre
//      qui n'inscrit que les dettes n'est pas un historique, c'est une
//      accusation. » ; et le commentaire de `entlastung` — « Ce qui me DÉCHARGE
//      m'appartient aussi, quel que soit l'auteur de l'écriture. » ;
//    · ANFORDERUNGEN-WORTLAUT l. 137 : « il doit pouvoir suivre tt ces materiel
//      en temps reel » — en temps réel vaut dans les DEUX sens ;
//    · la norme d'écran personnel du n°295 : la cloche a écrit « 1 Stück », SA
//      part, pas les 7 de la position. Un registre personnel dit MA part ;
//    · invariant IDENTITY — un même homme garde une même vérité d'un panneau à
//      l'autre, bandeau et lignes comprises ;
//    · invariant SINGLE_SOURCE — `traegerAnteile` reste l'autorité de « qui
//      porte quoi » ; on lui délègue, on n'ouvre pas une deuxième lecture ;
//    · invariant MATERIAL — ce que le registre inscrit comme décharge est
//      exactement ce que le solde retranche.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import {
  meinVerlauf, meinMaterial, entlastendeRueckgaben, traegerAnteile,
  positionsTraeger, offeneRueckgaben,
} from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-kegel";
const ART = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 2, standort: "Lager", kategorie: "absperrung" };
const BAU = "T12-C";
const ALEX = "Alex Nguefack";
const ID_ALEX = "alex-nguefack";
const STORNO = "T4-MA-STORNO";
const ID_STORNO = "74mhuf0";
/** L'opérateur du comptoir : il tient le stylo, il n'a jamais rien porté. */
const LAGER = "ma-4@example.invalid";

const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}, { uhrzeit: "07:00-15:00" }] }] }];
const JETZT = new Date("2026-08-20T15:07:00Z");

/** LES SIX PIÈCES D'ALEX, servies avant tout le reste. */
const ALEX_6 = { id: "a1", artikelId: A, typ: "ausgabe", menge: 6, baustelle: BAU,
  empfaenger: ALEX, empfaengerId: ID_ALEX, ts: "2026-08-20T10:44:37Z" };
/** LE BELEG DE T4-MA-STORNO — servi en DERNIER (13:09 local), repris au
 *  comptoir quatre minutes plus tard. Les deux notes portent la corrélation. */
const BELEG_AUS = { id: "s1", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: STORNO, empfaengerId: ID_STORNO, notiz: "P-n294-20260820-001 Kampagne Beleg",
  ts: "2026-08-20T11:09:05Z" };
/** Ni `stornoVon`, ni `fehlschlagVon`, ni `annahmeVon`, ni `einheitNr` :
 *  l'écriture ne porte AUCUNE des deux preuves que le code exigeait. */
const BELEG_RUECK = { id: "s2", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
  wer: LAGER, zustand: "einsatzbereit", notiz: "P-n294-20260820-001 Rueckgabe des Kampagne-Belegs",
  ts: "2026-08-20T11:13:00Z" };

/** L'ÉTAT EXACT DE LA CARTE DE T4-MA-STORNO LE 20.08 À 15:07. */
const PROD = [ALEX_6, BELEG_AUS, BELEG_RUECK];

const register = (bewegungen, name) => meinVerlauf(bewegungen, [], { maName: name });
/** Ce qu'une ligne du registre montre à l'écran : le signe, le mot, le nombre. */
const zeilen = (bewegungen, name) => register(bewegungen, name)
  .map((b) => [b.typ === "rueckgabe" ? "↩" : b.typ === "pruefung" ? "✓" : "➡", b.menge, b.ts]);

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n296 UNIT — le registre inscrit la décharge, pas seulement la dette", () => {
  it("① L'ÉTAT DE PRODUCTION — la reprise de 13:13 est DANS son registre", () => {
    const z = zeilen(PROD, STORNO);
    expect(z, "« mitgenommen · 1 · 13:09 » sans retour en face, c'était le défaut")
      .toEqual([["↩", 1, "2026-08-20T11:13:00Z"], ["➡", 1, "2026-08-20T11:09:05Z"]]);
  });

  it("② IDENTITY — c'est SON registre, pas celui d'Alex : le dernier servi rend", () => {
    // LIFO, la règle du n°295 : le retour au comptoir décharge le dernier
    // servi. Alex garde ses six ; rien de ce retour ne doit tomber chez lui.
    expect(zeilen(PROD, ALEX), "Alex n'a rien rendu, son registre ne dit rien d'autre")
      .toEqual([["➡", 6, "2026-08-20T10:44:37Z"]]);
    // L'opérateur voit cette écriture-là dans SON registre — mais parce qu'il
    // l'a ÉCRITE (`wer`, la lecture d'origine), jamais parce qu'on l'aurait
    // déchargé : il n'a rien porté, et la nouvelle porte ne lui donne rien.
    expect(entlastendeRueckgaben(PROD, { maName: LAGER }),
      "le stylo ne décharge pas celui qui le tient").toEqual([]);
  });

  it("③ SINGLE_SOURCE — le bandeau et les lignes disent la même chose", () => {
    // Le bandeau (n°295) le dit à zéro ; avant ce défaut, les lignes le
    // laissaient débiteur. Les deux moitiés viennent maintenant du même rejeu.
    expect(meinMaterial([ART], PROD, STORNO), "« NOCH BEI MIR (0) »").toEqual([]);
    expect(register(PROD, STORNO).filter((b) => b.typ === "rueckgabe").length,
      "et le registre le prouve, au lieu de l'accuser").toBe(1);
    const chezAlex = meinMaterial([ART], PROD, ALEX);
    expect(chezAlex.map((m) => m.menge), "Alex, lui, porte encore six").toEqual([6]);
  });

  it("④ DIFFÉRENTIEL — le retour, et lui seul, écrit la ligne · A → B → A′", () => {
    const a = zeilen([ALEX_6, BELEG_AUS], STORNO);
    expect(a, "état A : il a pris, il n'a pas encore rendu")
      .toEqual([["➡", 1, "2026-08-20T11:09:05Z"]]);
    const b = zeilen(PROD, STORNO);
    expect(b.length, "état B : la reprise entre").toBe(2);
    expect(zeilen([ALEX_6, BELEG_AUS], STORNO), "état A′ : réversible, pas une coïncidence")
      .toEqual(a);
  });

  it("⑤ MA PART, PAS LE TOTAL DE LA POSITION — un retour partiel s'inscrit à 1", () => {
    // Le comptoir reprend TROIS pièces d'un coup : une à T4-MA-STORNO (dernier
    // servi, il n'en portait qu'une) et deux à Alex. Chacun lit SON nombre.
    const gros = { id: "s3", artikelId: A, typ: "rueckgabe", menge: 3, baustelle: BAU,
      wer: LAGER, zustand: "einsatzbereit", ts: "2026-08-20T11:13:00Z" };
    const bew = [ALEX_6, BELEG_AUS, gros];
    expect(zeilen(bew, STORNO)[0], "sa part : une pièce")
      .toEqual(["↩", 1, "2026-08-20T11:13:00Z"]);
    expect(zeilen(bew, ALEX)[0], "la part d'Alex : deux")
      .toEqual(["↩", 2, "2026-08-20T11:13:00Z"]);
    expect(meinMaterial([ART], bew, ALEX).map((m) => m.menge),
      "et le solde retranche exactement ce que le registre inscrit").toEqual([4]);
  });

  it("⑥ LES DEUX PORTES HISTORIQUES SONT INTACTES — n°157 et n°293", () => {
    // (a) le storno d'une Ausgabe : lien explicite, quantité D'ORIGINE, et il
    //     ne passe pas par le rejeu (une contre-écriture ne décharge personne).
    const aus = { id: "x1", artikelId: A, typ: "ausgabe", menge: 4, baustelle: BAU,
      empfaenger: STORNO, empfaengerId: ID_STORNO, storniert: true,
      ts: "2026-08-20T09:00:00Z" };
    const contre = { id: "x2", artikelId: A, typ: "rueckgabe", menge: 4, baustelle: BAU,
      wer: LAGER, quelle: "storno", stornoVon: "x1", ts: "2026-08-20T09:05:00Z" };
    expect(zeilen([aus, contre], STORNO).map((z) => [z[0], z[1]]),
      "n°157 : l'annulation reste visible, avec ses quatre pièces")
      .toEqual([["↩", 4], ["➡", 4]]);
    // (b) l'unité NUMÉROTÉE reprise au comptoir : n°293, quantité d'origine.
    const eAus = { id: "e1", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      einheitNr: 3, empfaenger: STORNO, empfaengerId: ID_STORNO, ts: "2026-08-20T12:00:00Z" };
    const eRueck = { id: "e2", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      einheitNr: 3, wer: LAGER, ts: "2026-08-20T12:05:00Z" };
    expect(zeilen([eAus, eRueck], STORNO).map((z) => z[0]),
      "n°293 : l'unité rendue reste inscrite").toEqual(["↩", "➡"]);
  });

  it("⑦ AUCUN FANTÔME — quand plus personne ne porte, un retour de plus ne décharge personne", () => {
    // ⚠ CE QUI N'EST PAS TESTÉ ICI, ET POURQUOI : une DEUXIÈME reprise d'une
    // pièce n'est pas un doublon, c'est une pièce de plus qui rentre — un
    // journal de mouvements ne se rature pas. Elle tombe donc, à juste titre,
    // sur le porteur suivant en LIFO (Alex, 6 → 5), et son registre l'inscrit :
    // c'est le défaut corrigé, pas un effet de bord. Ce qui doit être garanti,
    // c'est la borne : le rejeu ne descend jamais sous zéro (n°295), donc
    // quand tout est rentré, une écriture de plus n'a plus personne à débiter.
    const alexRueck = { id: "s3", artikelId: A, typ: "rueckgabe", menge: 6, baustelle: BAU,
      wer: LAGER, zustand: "einsatzbereit", ts: "2026-08-20T11:20:00Z" };
    const zuviel = { id: "s4", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: LAGER, zustand: "einsatzbereit", ts: "2026-08-20T11:25:00Z" };
    const bew = [...PROD, alexRueck, zuviel];
    for (const wer of [STORNO, ALEX, LAGER]) {
      const teile = entlastendeRueckgaben(bew, { maName: wer });
      expect(teile.some((e) => e.bewegung.id === "s4"),
        `${wer} : l'écriture de trop ne lui retire rien`).toBe(false);
    }
    expect(zeilen(bew, ALEX).filter((z) => z[0] === "↩"),
      "Alex : une seule décharge, ses six pièces")
      .toEqual([["↩", 6, "2026-08-20T11:20:00Z"]]);
    expect(zeilen(bew, STORNO).filter((z) => z[0] === "↩").length,
      "T4-MA-STORNO : la sienne, et elle ne se dédouble pas").toBe(1);
  });

  it("⑧ L'EXTRACTION N'A RIEN CHANGÉ AU SOLDE — n°295 re-mesuré", () => {
    const { anteile, rest } = traegerAnteile(PROD, { artikelId: A, baustelle: BAU, menge: 999 });
    expect(anteile.map((t) => [t.name, t.menge]), "les soldes réels : six chez Alex, seul")
      .toEqual([[ALEX, 6]]);
    expect(rest, "et le reste demandé n'appartient à personne").toBe(993);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) écrit la remise puis la reprise au
//            comptoir → le registre personnel les lit
//    AVAL  : le registre → le solde de la carte MA, la ligne du magasin et
//            la cloche du module notifications
// ============================================================
describe("n296 KETTE — magasin → registre personnel → solde, ligne du magasin, cloche", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** Deux gestes humains séparés : le magasin horodate lui-même, et deux
   *  écritures du même tour rendraient « le dernier servi » indécidable. */
  const pause = () => new Promise((f) => setTimeout(f, 5));

  const alsGespielt = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 6, wer: "Kampagne", empfaenger: ALEX, empfaengerId: ID_ALEX, empfaengerGeplant: true,
      zustand: "einsatzbereit", notiz: "P-n296 Traeger" });
    await pause();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", empfaenger: STORNO, empfaengerId: ID_STORNO,
      empfaengerGeplant: false, abweichungGrund: "P-n296 letzter Bedienter",
      zustand: "einsatzbereit", notiz: "P-n296-20260820-001 Kampagne Beleg" });
    return materialRepository.uebersicht();
  };

  /** La reprise au comptoir : c'est le LAGER qui écrit, pas le porteur. */
  const rueckgabeAmTresen = async () => {
    await pause();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 1, wer: LAGER, zustand: "einsatzbereit",
      notiz: "P-n296-20260820-001 Rueckgabe des Kampagne-Belegs" });
    return materialRepository.uebersicht();
  };

  it("⑨ AMONT — ce que le magasin a repris au comptoir, son registre l'inscrit", async () => {
    const avant = await alsGespielt();
    const za = meinVerlauf(avant.bewegungen, avant.rueckgaben, { maName: STORNO });
    expect(za.map((b) => b.typ), "après la remise : une dette, rien d'autre").toEqual(["ausgabe"]);
    const u = await rueckgabeAmTresen();
    const zb = meinVerlauf(u.bewegungen, u.rueckgaben, { maName: STORNO });
    expect(zb.map((b) => b.typ), "après la reprise : la décharge est en tête")
      .toEqual(["rueckgabe", "ausgabe"]);
    expect(zb[0].menge, "et elle vaut SA pièce").toBe(1);
    expect(zb[0].wer, "écrite par le comptoir, pas par lui").toBe(LAGER);
  });

  it("⑩ AVAL — le solde, la ligne du magasin et le registre citent le même homme", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const o = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU);
    const { traeger } = positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: o.menge });
    expect(o.menge, "six pièces dehors").toBe(6);
    expect(traeger.map((t) => [t.name, t.menge]), "la ligne du magasin ne nomme qu'Alex")
      .toEqual([[ALEX, 6]]);
    expect(meinMaterial(u.inventar, u.bewegungen, STORNO), "son solde : rien").toEqual([]);
    expect(meinVerlauf(u.bewegungen, u.rueckgaben, { maName: STORNO })[0].typ,
      "et son registre le prouve — trois lectures, un seul fait").toBe("rueckgabe");
  });

  it("⑪ AVAL — la cloche relance celui dont le registre ne montre AUCUNE décharge", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const offen = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben);
    const traegerVon = (o) => traegerAnteile(u.bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge })
      .anteile.map((t) => ({ id: t.bewegung && t.bewegung.empfaengerId, name: t.name, menge: t.menge }));
    await notificationsRepository.sendeAlle(rueckgabeFaelligNotifikationen(offen, traegerVon));
    const relance = async (id) => (await notificationsRepository.list({ art: "ma", id }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    const dAlex = await relance(ID_ALEX);
    expect(dAlex.length, "Alex porte encore : son registre n'a pas de ↩, la cloche sonne").toBe(1);
    expect(dAlex[0].text, "et on lui réclame SES six").toContain("· 6 ·");
    expect((await relance(ID_STORNO)).length,
      "T4-MA-STORNO a été déchargé : son registre le dit, la cloche se tait").toBe(0);
    // Le lien des deux sens, cité côte à côte sur les MÊMES données.
    expect(meinVerlauf(u.bewegungen, u.rueckgaben, { maName: ALEX })
      .some((b) => b.typ === "rueckgabe"), "aucune décharge chez Alex").toBe(false);
    expect(meinVerlauf(u.bewegungen, u.rueckgaben, { maName: STORNO })
      .some((b) => b.typ === "rueckgabe"), "une décharge chez l'autre").toBe(true);
  });

  it("⑫ AVAL — MATERIAL fermé par la vraie porte : Alex rend, tout s'éteint", async () => {
    await alsGespielt();
    await rueckgabeAmTresen();
    await pause();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 6, wer: LAGER, zustand: "einsatzbereit", notiz: "P-n296 Alex bringt zurueck" });
    const u = await materialRepository.uebersicht();
    expect(offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU), "plus rien dehors sur T12-C").toBeUndefined();
    for (const [wer, teil] of [[ALEX, 6], [STORNO, 1]]) {
      expect(meinMaterial(u.inventar, u.bewegungen, wer), `${wer} : solde vide`).toEqual([]);
      const r = meinVerlauf(u.bewegungen, u.rueckgaben, { maName: wer });
      expect(r[0].typ, `${wer} : et une décharge en tête de registre`).toBe("rueckgabe");
      expect(r[0].menge, `${wer} : pour exactement ce qu'il portait`).toBe(teil);
    }
  });
});
