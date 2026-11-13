// ============================================================
//  19.08 · DÉFAUT n°264 — L'APERÇU TEMPS RÉEL NOMMAIT UN PORTEUR,
//  ET COMPTAIT POUR DEUX.
//
//  MESURÉ EN PRODUCTION le 18.08 23:41→23:44 (semis du n°261, article
//  jetable `FINALTEST Funkgerät`, bestand 5) : DEUX Mitarbeiter portaient du
//  matériel sur la MÊME Baustelle `T12-B` —
//
//      23:41 · Ausgabe · 2 · Bertil Bornemann
//      23:42 · Ausgabe · 1 · Chris Tekoh
//
//  et l'`ECHTZEIT-ÜBERSICHT` rendait UNE SEULE ligne :
//
//      📦 FINALTEST Funkgerät | 3 | Chris Tekoh | T12-B | … | zugewiesen
//
//  Le total des deux, au nom du DERNIER servi. Celui qui en portait le plus
//  (2 pièces sur 3) n'était nommé sur aucun écran de suivi ; celui qui était
//  nommé s'en voyait attribuer trois fois sa part. Qui réclame son matériel
//  appelle la mauvaise personne.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. La boucle « draußen »
//  émettait une ligne par BAUSTELLE (`artikelStand.jeBaustelle`) et lui collait
//  l'`empfaenger` de la DERNIÈRE `ausgabe` de ce chantier. La vérité par
//  personne existe pourtant et elle est exacte : `meinMaterial` la calcule
//  déjà — on PREND comme `empfaenger`, on REND comme `wer`. Ce lecteur-ci ne
//  la lisait pas. Même famille et même fonction que le n°263, un écran plus
//  haut.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · les nombres sont ceux LUS À L'ÉCRAN le 18.08 (2 · Bertil, 1 · Chris,
//      3 dehors sur 5) ;
//    · la convention du module, écrite trois fois : le n°263 dédouble la ligne
//      LAGER par état, `lagerInventar` donne à la casse sa colonne, la colonne
//      de cette table s'appelle `Empfänger` — pas « zuletzt bei » ;
//    · l'invariant IDENTITY de la campagne : un même homme garde une même
//      vérité d'un module à l'autre — `meinMaterial` et l'aperçu doivent dire
//      LE MÊME nombre pour LE MÊME homme ;
//    · l'invariant MATERIAL : la somme des lignes d'un article vaut son
//      bestand, à chaque état.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { echtzeitUebersicht, meinMaterial, verfolgungKennzahlen, artikelStand } from "../logic.js";
import { bestandsLage } from "../bestandslage.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-funk";
const ART = { id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 1, standort: "Lager", kategorie: "sonstiges" };
const BAU = "T12-B";
const BERTIL = "Bertil Bornemann";
const CHRIS = "Chris Tekoh";

/** Les deux remises réellement jouées à l'écran : mêmes quantités, même ordre. */
const AUS_BERTIL = { id: "b-1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: BERTIL, ts: "2026-08-18T21:41:00Z" };
const AUS_CHRIS = { id: "b-2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  empfaenger: CHRIS, ts: "2026-08-18T21:42:00Z" };

const zeilen = (bewegungen, inventar = [ART]) =>
  echtzeitUebersicht({ inventar, bewegungen, weeks: [] }).filter((r) => r.material === ART.name);
const draussen = (rows) => rows.filter((r) => r.status === "zugewiesen" || r.status === "auf Baustelle angekommen");
const beiName = (rows, name) => rows.find((r) => r.empfaenger === name);

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n264 UNIT — l'aperçu nomme CHAQUE porteur, avec SA part", () => {
  it("① deux porteurs sur la même Baustelle → DEUX lignes, pas une", () => {
    const dr = draussen(zeilen([AUS_BERTIL, AUS_CHRIS]));
    expect(dr.length, "l'écran n'en rendait qu'une, au nom du dernier").toBe(2);
    expect(beiName(dr, BERTIL).menge, "il en a pris 2 et il les a encore").toBe(2);
    expect(beiName(dr, CHRIS).menge, "il en a pris 1, pas 3").toBe(1);
  });

  it("② plus AUCUNE ligne ne porte le total des deux sous un seul nom", () => {
    const dr = draussen(zeilen([AUS_BERTIL, AUS_CHRIS]));
    expect(dr.some((r) => r.menge === 3), "c'était exactement le défaut : 3 · Chris Tekoh").toBe(false);
    expect(dr.map((r) => r.baustelle), "les deux restent sur LEUR chantier").toEqual([BAU, BAU]);
  });

  it("③ chaque ligne date de SA propre remise", () => {
    const dr = draussen(zeilen([AUS_BERTIL, AUS_CHRIS]));
    expect(beiName(dr, BERTIL).datum).toBe(AUS_BERTIL.ts);
    expect(beiName(dr, CHRIS).datum).toBe(AUS_CHRIS.ts);
  });

  it("④ INVARIANT MATERIAL : les lignes de l'article somment le bestand", () => {
    const somme = zeilen([AUS_BERTIL, AUS_CHRIS]).reduce((s, r) => s + r.menge, 0);
    expect(somme, "3 dehors + 2 au Lager = 5, rien ne se compte deux fois").toBe(ART.bestand);
  });

  it("⑤ CONTRE-ÉPREUVE — un seul porteur reste UNE seule ligne", () => {
    const dr = draussen(zeilen([AUS_BERTIL]));
    expect(dr.length, "le correctif ne dédouble pas ce qui est simple").toBe(1);
    expect(dr[0].menge).toBe(2);
    expect(dr[0].empfaenger).toBe(BERTIL);
    expect(dr[0].standort, "chez un homme, le Standort est l'homme").toBe(BERTIL);
  });

  it("⑥ ce qu'un porteur a rendu sort de SA ligne, pas de celle du voisin", () => {
    const rueck = { id: "b-3", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: BERTIL, zustand: "einsatzbereit", ts: "2026-08-18T21:45:00Z" };
    const dr = draussen(zeilen([AUS_BERTIL, AUS_CHRIS, rueck]));
    expect(dr.length, "Bertil n'a plus rien : sa ligne disparaît").toBe(1);
    expect(dr[0].empfaenger).toBe(CHRIS);
    expect(dr[0].menge, "et Chris garde SA pièce — il n'hérite pas de celles de Bertil").toBe(1);
  });

  it("⑦ un retour booké par le LAGER (wer ≠ porteur) DÉCHARGE un porteur — n°295", () => {
    // Le magasin reprend 1 pièce lui-même. Il n'y a plus que 2 pièces dehors.
    //
    // ⚠ ATTENDU RÉÉCRIT LE 20.08 PAR LE n°295, ET IL FAUT LE DIRE. Ce cas
    // n'est pas venu d'un écran : il attendait « le plus récemment servi garde
    // la sienne » (Chris 1 + Bertil 1), ce qui n'était pas une règle métier
    // mais la TRACE de la panne — personne n'étant déchargé, le plafond
    // redistribuait des soldes fantômes et l'ORDRE décidait qui existait.
    // La production a tranché le 20.08 sur `P-TEST40-Kegel × T12-C` : l'Ausgabe
    // de 11:09:05 à T4-MA-STORNO et la Rückgabe de 11:13:00 au comptoir portent
    // la MÊME note `P-n294-20260820-001` — la pièce rendue est celle du dernier
    // servi. C'est aussi la règle que le module écrit déjà deux fois (« les
    // PLUS RÉCENTES d'abord », `stornoReichweite` / n°147).
    const rueckLager = { id: "b-4", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
      wer: "Lager-Operator", zustand: "einsatzbereit", ts: "2026-08-18T21:46:00Z" };
    const rows = zeilen([AUS_BERTIL, AUS_CHRIS, rueckLager]);
    const dr = draussen(rows);
    expect(dr.reduce((s, r) => s + r.menge, 0), "2 dehors, pas 3").toBe(2);
    expect(rows.reduce((s, r) => s + r.menge, 0), "et le bestand est toujours là").toBe(ART.bestand);
    expect(beiName(dr, CHRIS), "sa pièce est celle qui vient de rentrer").toBeUndefined();
    expect(beiName(dr, BERTIL).menge, "les deux siennes sont toujours dehors").toBe(2);
  });

  it("⑧ sans nom, la ligne reste « auf Baustelle angekommen » — telle qu'elle était", () => {
    const anonyme = { id: "b-5", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      ts: "2026-08-18T21:40:00Z" };
    const dr = draussen(zeilen([anonyme]));
    expect(dr.length).toBe(1);
    expect(dr[0].empfaenger).toBe("—");
    expect(dr[0].status).toBe("auf Baustelle angekommen");
    expect(dr[0].standort, "personne ne la porte : elle est sur le chantier").toBe(BAU);
  });

  // ------------------------------------------------------------------
  //  MESURÉ EN PRODUCTION le 19.08 02:40 — LE PREMIER CORRECTIF NE TENAIT
  //  PAS L'ÉCRAN. Le banc passait sur des données propres ; la production, elle,
  //  porte l'HISTOIRE : le Journal de `FINALTEST Funkgerät · T12-B` garde quatre
  //  Ausgaben ANNULÉES du 18.08 (23:41 · 2 Bertil, 23:42 · 1 Chris, 23:58 ·
  //  1 Chris, 23:59 · 1 Bertil), dont les STORNO-RÜCKBUCHUNGEN sont bookées par
  //  le LAGER (`wer` = l'opérateur `ma-4@example.invalid`, jamais le porteur).
  //  Le solde du CHANTIER retombait juste, le solde PERSONNEL gardait un
  //  fantôme : Chris pesait 3 au lieu de 1, absorbait tout le disponible, et
  //  l'écran redonnait EXACTEMENT la ligne du défaut — `3 · Chris Tekoh`.
  //  Un banc n'est pas un navigateur ; ces deux cas viennent de l'écran.
  // ------------------------------------------------------------------
  it("⑨ un mouvement STORNIERT n'est chez personne — pas de solde fantôme", () => {
    // Les quatre lignes annulées du 18.08, telles que le Journal les porte,
    // + les deux remises vivantes du 19.08.
    // ⚠ FIXTURE COMPLÉTÉE LE 20.08 (n°295) : la Rückbuchung d'un Storno porte
    // en production `quelle: "storno"` et `stornoVon: <id de la remise>` —
    // `materialRepository.ausgabeStornieren` les écrit dans le MÊME geste
    // (repository.js l. 552-557), et la production le confirme (mesuré le
    // 20.08 : 15 storno, 15 liens, aucun orphelin). Le fixture n'en portait
    // que la `notiz` : il n'était pas fidèle au Journal qu'il prétend rejouer,
    // et c'est ce lien qui permet d'écarter la contre-écriture d'une remise
    // déjà écartée. Les nombres attendus, eux, ne bougent pas d'un pouce.
    const annule = (id, menge, empf, ts) => ({ id, artikelId: A, typ: "ausgabe", menge,
      baustelle: BAU, empfaenger: empf, storniert: true, ts });
    const rueckLager = (id, menge, ts, stornoVon) => ({ id, artikelId: A, typ: "rueckgabe", menge,
      baustelle: BAU, wer: "ma-4@example.invalid", zustand: "einsatzbereit",
      notiz: "Storno der Ausgabe", quelle: "storno", stornoVon, ts });
    const dr = draussen(zeilen([
      annule("s1", 2, BERTIL, "2026-08-18T21:41:00Z"), rueckLager("r1", 2, "2026-08-18T21:44:00Z", "s1"),
      annule("s2", 1, CHRIS, "2026-08-18T21:42:00Z"), rueckLager("r2", 1, "2026-08-18T21:44:30Z", "s2"),
      annule("s3", 1, CHRIS, "2026-08-18T21:58:00Z"), rueckLager("r3", 1, "2026-08-18T21:58:30Z", "s3"),
      annule("s4", 1, BERTIL, "2026-08-18T21:59:00Z"), rueckLager("r4", 1, "2026-08-19T00:00:00Z", "s4"),
      AUS_BERTIL, AUS_CHRIS,
    ]));
    expect(dr.length, "l'histoire annulée ne recolle pas les deux lignes en une").toBe(2);
    expect(beiName(dr, BERTIL).menge, "il porte les 2 d'aujourd'hui, pas celles d'hier").toBe(2);
    expect(beiName(dr, CHRIS).menge, "il en porte 1 — pas les 3 du Journal").toBe(1);
  });

  it("⑩ une Übergabe FEHLGESCHLAGEN ne laisse pas non plus de solde", () => {
    // Même complément qu'en ⑨ : `#ausgabeFehlgeschlagen` écrit `quelle:
    // "fehlschlag"` + `fehlschlagVon` (repository.js l. 413-415).
    const rate = { id: "f1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      empfaenger: CHRIS, uebergabeArt: "depot", fehlgeschlagen: true, ts: "2026-08-18T21:30:00Z" };
    const rueckLager = { id: "f2", artikelId: A, typ: "rueckgabe", menge: 2, baustelle: BAU,
      wer: "ma-4@example.invalid", zustand: "einsatzbereit",
      quelle: "fehlschlag", fehlschlagVon: "f1", ts: "2026-08-18T21:31:00Z" };
    const dr = draussen(zeilen([rate, rueckLager, AUS_BERTIL]));
    expect(dr.length).toBe(1);
    expect(dr[0].empfaenger, "la livraison ratée n'a jamais été chez Chris").toBe(BERTIL);
    expect(dr[0].menge).toBe(2);
  });

  it("⑪ AUDIT G07 — une pièce en route n'est pas EN PLUS chez un porteur", () => {
    // La Depot-Ausgabe pas encore réceptionnée a SA ligne « unterwegs » ; elle
    // ne doit pas revenir une seconde fois dans la répartition par porteur.
    const unterwegs = { id: "b-6", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
      empfaenger: CHRIS, uebergabeArt: "depot", ts: "2026-08-18T21:43:00Z" };
    const rows = zeilen([AUS_BERTIL, unterwegs]);
    expect(rows.filter((r) => r.status === "unterwegs").length).toBe(1);
    expect(rows.filter((r) => r.status === "unterwegs")[0].empfaenger).toBe(CHRIS);
    const dr = draussen(rows);
    expect(dr.length, "seul Bertil est déjà servi").toBe(1);
    expect(dr[0].empfaenger).toBe(BERTIL);
    expect(rows.reduce((s, r) => s + r.menge, 0), "3 dehors dont 1 en route + 2 au Lager").toBe(ART.bestand);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) écrit deux remises → l'aperçu nomme les deux
//    AVAL  : l'aperçu → « Mein Material » (l'autorité par personne), les KPI
//            du suivi et l'état de stock
// ============================================================
describe("n264 KETTE — magasin → aperçu → Mein Material / KPI / état de stock", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** L'état joué à l'écran, par la VRAIE porte du magasin. */
  const zweiTraeger = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 2, wer: "Kampagne", empfaenger: BERTIL, empfaengerGeplant: false,
      abweichungGrund: "P-N264 Kampagnenkontrolle", zustand: "einsatzbereit" });
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, wer: "Kampagne", empfaenger: CHRIS, empfaengerGeplant: false,
      abweichungGrund: "P-N264 Kampagnenkontrolle", zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  it("⑫ AMONT — ce que le magasin a écrit à DEUX noms, l'aperçu le dit à deux noms", async () => {
    const u = await zweiTraeger();
    const stand = artikelStand(u.inventar.find((a) => a.id === A), u.bewegungen);
    expect(stand.draussen, "le magasin compte bien 3 pièces dehors").toBe(3);
    const dr = draussen(echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name));
    expect(dr.length).toBe(2);
    expect(beiName(dr, BERTIL).menge).toBe(2);
    expect(beiName(dr, CHRIS).menge).toBe(1);
  });

  it("⑬ AVAL — IDENTITY : l'aperçu et « Mein Material » disent le MÊME nombre pour le MÊME homme", async () => {
    const u = await zweiTraeger();
    const dr = draussen(echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name));
    for (const [name, soll] of [[BERTIL, 2], [CHRIS, 1]]) {
      const mein = meinMaterial(u.inventar, u.bewegungen, name).find((m) => m.artikelId === A);
      expect(mein.menge, `« Noch bei mir » de ${name}`).toBe(soll);
      expect(beiName(dr, name).menge, `et l'aperçu dit la même chose de ${name}`).toBe(mein.menge);
    }
  });

  it("⑭ AVAL — les KPI du suivi ne bougent pas : une répartition n'est pas une création", async () => {
    const u = await zweiTraeger();
    const kz = verfolgungKennzahlen(u.inventar, u.bewegungen, [], new Date(), u.rueckgaben);
    expect(kz.mengeDraussen, "3 pièces dehors, réparties ou non").toBe(3);
    expect(kz.baustellenMitMaterial, "une seule Baustelle, même à deux porteurs").toBe(1);
    expect(kz.artikelDraussen).toBe(1);
  });

  it("⑮ AVAL — l'état de stock retrouve les 5, et 2 sont libres au Lager", async () => {
    const u = await zweiTraeger();
    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name);
    const lage = bestandsLage(rows);
    expect(lage.gesamt, "MATERIAL : aucune pièce ne se volatilise en route").toBe(5);
    expect(lage.verfuegbar, "5 − 3 dehors").toBe(2);
  });

  it("⑯ CONTRE-ÉPREUVE par la VRAIE porte — Bertil rend ses 2, Chris garde la sienne", async () => {
    await zweiTraeger();
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 2, wer: BERTIL, zustand: "einsatzbereit", notiz: "P-N264 Gegenprobe" });
    const u = await materialRepository.uebersicht();
    const dr = draussen(echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: [] })
      .filter((r) => r.material === ART.name));
    expect(dr.length, "il ne reste qu'un porteur").toBe(1);
    expect(dr[0].empfaenger).toBe(CHRIS);
    expect(dr[0].menge).toBe(1);
    expect(meinMaterial(u.inventar, u.bewegungen, BERTIL).length,
      "et « Noch bei mir » de Bertil est vide — les deux modules d'accord").toBe(0);
  });
});
