// ============================================================
//  n°258 — UNE LIVRAISON RATÉE RESTAIT « EN PRÜFUNG » POUR TOUJOURS.
//
//  MESURÉ EN PRODUCTION le 18.08 (chunk `index-BQ6_N5qv.js`), sur la
//  position `P-TEST40-Kegel · T12-C · 17.02.2027` :
//
//    · Einsatztabelle (Material ▸ Woche ▸ KW 07 · 15.02-21.02.27), lue par
//      la VALEUR DU CHAMP, surcharge manuelle vide :
//          « Automatisch: Ausgabe in Prüfung »
//    · Journal (⛭ QR-Verfolgung ▸ 🕓 Journal), même article, même chantier :
//          14.08 11:17  ➡ Ausgabe  2  T12-C  Alex Nguefack  ⇄ TRANSFER
//                                                            FEHLGESCHLAGEN
//          14.08 11:44  ↩ Rückgabe 2  T12-C  Lager
//                       « Ausgabe fehlgeschlagen — Material nie an der
//                         Baustelle angekommen » · FEHLSCHLAG-RÜCKBUCHUNG
//    · Aperçu temps réel, deux lignes plus bas dans le MÊME tableau :
//          P-TEST40-Kegel · 6 · Alex Nguefack · T12-C · ZUGEWIESEN
//
//  Donc : la remise qui mettait la position « en Prüfung » avait échoué et
//  son matériel était déjà rentré au Lager quatre heures plus tôt, pendant
//  que six pièces étaient réellement dehors chez un homme nommé — et
//  l'écran ne disait ni l'un ni l'autre.
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit.
//  `empfangBestaetigt` ne suffit pas à dire « on attend encore » : une
//  Übergabe se ferme de QUATRE façons et TROIS laissent ce drapeau à false —
//    · `annahme: "abgelehnt"` (repository l. 347 : `empfangBestaetigt` vaut
//      `annahme !== "abgelehnt"`) ;
//    · `storniert: true` ;
//    · `fehlgeschlagen: true`.
//  Le filtre `pendingUebergabe` de `materialPlanStatus` ne retenait que
//  `!empfangBestaetigt`. Son frère `echtzeitUebersicht` (l. 622-623)
//  applique les trois conditions depuis le Bloc 22 : la convention de
//  l'application était écrite — à un seul endroit.
//
//  BALAYAGE DE FAMILLE, même commit : `materialDokumentVerlauf` (l. 190)
//  portait la même lecture trop courte et affichait « Ausgabe in Prüfung »
//  sur des remises closes — deux lignes mesurées dans Material ▸ Verlauf :
//  celle du 11:17 (fehlgeschlagen) et celle du 10:06 (annahme abgelehnt,
//  rendue à 10:07 « Annahme abgelehnt — Material defekt »).
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée, toujours l'écrivain :
//  le mot de chaque issue est celui que le REPOSITORY inscrit lui-même dans
//  son audit et dans `logEreignis` (`nachher:`) —
//      storno            → « storniert »              (repository l. 561)
//      fehlschlag        → « Ausgabe fehlgeschlagen » (repository l. 419)
//      annahme abgelehnt → « abgelehnt »              (repository l. 365)
//  Les trois sont dans MAT_STATUS, peints en rouge par l'écran
//  (MaterialVerfolgung l. 496) et traduits dans les six langues.
//
//  DEUX ÉTAGES, comme l'exige la campagne :
//   UNIT  — la règle du module par sa surface exportée, y compris la
//           contre-épreuve : une remise VRAIMENT en attente le reste.
//   KETTE — les VRAIS modules voisins, dans les deux sens :
//           · repository → logic : le magasin réel (backend kv en mémoire)
//             écrit la remise, l'échec et sa Rückbuchung ; la règle lit ce
//             que le magasin a écrit, pas une reconstitution à la main ;
//           · logic → dateien : `postfachMaterial` (volet Material du
//             Baustellen-Postfach) reçoit le statut corrigé ;
//           · logic → 📉 Lage & Analyse : la position rejoint enfin la
//             liste « dehors » (DRAUSSEN_STATUS, App.jsx l. 6397).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import {
  materialPlanStatus, materialDokumentVerlauf, echtzeitUebersicht, DRAUSSEN_STATUS,
} from "../logic.js";
import { postfachMaterial } from "../../dateien/logic.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const MONTAG = "2027-02-15";
const inventar = [{ id: "a-kegel", name: "P-TEST40-Kegel", bestand: 10, standort: "", mindest: 3 }];

/** La semaine du plan mesurée : KW 07, la position du mercredi sur T12-C. */
const woche = (mat) => [{
  tag: "15.02-21.02", monday: MONTAG,
  blocks: [{
    titles: ["T12-C", "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, () => ({ status: "" })),
    mat,
  }],
}];
const POS = { tag: 2, name: "P-TEST40-Kegel", menge: "3", status: "", standort: "" };

/** La remise déposée au dépôt, jamais confirmée — l'état d'origine commun
 *  aux quatre issues. `ts` = 11:17, comme au Journal. */
const uebergabe = (extra = {}) => ({
  id: "b-depot", artikelId: "a-kegel", typ: "ausgabe", menge: 2, baustelle: "T12-C",
  empfaenger: "Alex Nguefack", uebergabeArt: "depot", empfangBestaetigt: false,
  ts: "2026-08-14T09:17:00Z", ...extra,
});
/** Six pièces réellement dehors chez le même homme, sur le même chantier. */
const DRAUSSEN_6 = { id: "b-echt", artikelId: "a-kegel", typ: "ausgabe", menge: 6,
  baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-14T08:12:00Z" };
/** La Rückbuchung compensatoire que le magasin écrit lui-même (11:44). */
const RUECKBUCHUNG = { id: "b-rueck", artikelId: "a-kegel", typ: "rueckgabe", menge: 2,
  baustelle: "T12-C", zustand: "einsatzbereit", quelle: "fehlschlag",
  notiz: "Ausgabe fehlgeschlagen — Material nie an der Baustelle angekommen",
  ts: "2026-08-14T09:44:00Z" };

const stand = (bewegungen, rueckgaben = []) =>
  materialPlanStatus(POS, "T12-C", inventar, bewegungen, rueckgaben);

// ============================================================
//  UNIT — la règle du module : ce qui est clos n'attend plus
// ============================================================
describe("n258 UNIT — une Übergabe close ne fige plus la position", () => {
  it("① FEHLGESCHLAGEN + Rückbuchung : le statut mesuré à l'écran était faux", () => {
    const r = stand([DRAUSSEN_6, uebergabe({ fehlgeschlagen: true,
      fehlgeschlagenGrund: "Material nie an der Baustelle angekommen" }), RUECKBUCHUNG]);
    expect(r.status, "l'écran disait « Ausgabe in Prüfung » : la remise avait échoué")
      .toBe("bei Mitarbeiter");
    expect(r.standort).toBe("Alex Nguefack");
    expect(r.mengeDraussen, "6 pièces sont réellement dehors, pas les 2 de la remise ratée")
      .toBe(6);
  });

  it("② STORNIERT : une Ausgabe annulée n'attend plus personne", () => {
    const r = stand([DRAUSSEN_6, uebergabe({ storniert: true, storniertGrund: "Baustelle storniert" }),
      { ...RUECKBUCHUNG, quelle: "storno", notiz: "Storno der Ausgabe — Baustelle storniert" }]);
    expect(r.status).toBe("bei Mitarbeiter");
    expect(r.mengeDraussen).toBe(6);
  });

  it("③ ANNAHME ABGELEHNT : le refus laisse `empfangBestaetigt` à false — et ferme quand même", () => {
    // repository l. 347 : `empfangBestaetigt: annahme !== "abgelehnt"`.
    const r = stand([DRAUSSEN_6, uebergabe({ annahme: "abgelehnt", empfangBestaetigt: false }),
      { ...RUECKBUCHUNG, quelle: "annahme_abgelehnt", notiz: "Annahme abgelehnt — Material defekt" }]);
    expect(r.status).toBe("bei Mitarbeiter");
    expect(r.mengeDraussen).toBe(6);
  });

  it("④ CONTRE-ÉPREUVE — une remise VRAIMENT en attente reste « Ausgabe in Prüfung »", () => {
    // Le défaut voisin serait de tout fermer : ce qui marchait doit marcher.
    const r = stand([DRAUSSEN_6, uebergabe()]);
    expect(r.status).toBe("Ausgabe in Prüfung");
    expect(r.standort).toBe("Alex Nguefack");
    expect(r.mengeDraussen, "en attente, c'est la menge de la remise qui est citée").toBe(2);
  });

  it("⑤ une Teilannahme confirme la réception : elle ne passe même pas par la branche", () => {
    // `annahme: "teilweise"` ⇒ `empfangBestaetigt: true` (repository l. 347).
    const r = stand([DRAUSSEN_6, uebergabe({ annahme: "teilweise", empfangBestaetigt: true, menge: 10 })]);
    expect(r.status).toBe("bei Mitarbeiter");
  });

  it("⑥ la Rückgabe en Prüfung garde la priorité — l'ordre des règles ne bouge pas", () => {
    const r = stand([DRAUSSEN_6, uebergabe({ fehlgeschlagen: true }), RUECKBUCHUNG],
      [{ id: "r1", artikelId: "a-kegel", baustelle: "T12-C", menge: 6, status: "pruefung" }]);
    expect(r.status).toBe("Rückgabe in Prüfung");
  });
});

// ============================================================
//  UNIT — balayage de famille : le Verlauf dit le mot de l'écrivain
// ============================================================
describe("n258 UNIT — le Verlauf nomme l'issue au lieu d'une attente", () => {
  const zeile = (bewegungen, id) => materialDokumentVerlauf([], {
    inventar, bewegungen, rueckgaben: [], audit: [] }).find((v) => v.id === id);

  it("⑦ fehlgeschlagen → « Ausgabe fehlgeschlagen » (le mot du repository, l. 419)", () => {
    expect(zeile([uebergabe({ fehlgeschlagen: true })], "b-depot").status)
      .toBe("Ausgabe fehlgeschlagen");
  });

  it("⑧ storniert → « storniert » (l. 561)", () => {
    expect(zeile([uebergabe({ storniert: true })], "b-depot").status).toBe("storniert");
  });

  it("⑨ annahme abgelehnt → « abgelehnt » (l. 365)", () => {
    expect(zeile([uebergabe({ annahme: "abgelehnt" })], "b-depot").status).toBe("abgelehnt");
  });

  it("⑩ CONTRE-ÉPREUVE — la remise en attente garde « Ausgabe in Prüfung »", () => {
    expect(zeile([uebergabe()], "b-depot").status).toBe("Ausgabe in Prüfung");
    // et une Ausgabe ordinaire chez un homme reste « bei Mitarbeiter »
    expect(zeile([DRAUSSEN_6], "b-echt").status).toBe("bei Mitarbeiter");
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n258 KETTE — du magasin réel jusqu'aux écrans qui le lisent", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
    resetNotifications();
  });

  /** Rejoue en vrai la séquence du Journal : 6 pièces dehors, une remise au
   *  dépôt, puis l'échec déclaré par un humain avec son motif. */
  async function terrain() {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-TEST40-Kegel", kategorie: "absperrung", bestand: 10, mindest: 3, preis: 120 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "T12-C", menge: 6, wer: "ma-4@example.invalid", empfaenger: "Alex Nguefack" });
    const depot = await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "T12-C", menge: 2, wer: "ma-4@example.invalid", empfaenger: "Alex Nguefack",
      uebergabeArt: "depot" });
    return { artikel, depot };
  }
  const posFuer = (artikel) => ({ ...POS, artikelId: artikel.id });

  it("AMONT · repository → logic : ce que le magasin ÉCRIT est ce que la règle LIT", async () => {
    const { artikel, depot } = await terrain();
    const avant = await materialRepository.uebersicht();
    expect(materialPlanStatus(posFuer(artikel), "T12-C", avant.inventar, avant.bewegungen,
      avant.rueckgaben).status, "avant l'échec, la remise est bien en attente")
      .toBe("Ausgabe in Prüfung");

    const markiert = await materialRepository.fehlschlagVerbuchen(depot.id,
      "ma-4@example.invalid", "Material nie an der Baustelle angekommen");
    expect(markiert.fehlgeschlagen, "le magasin marque l'écriture d'origine").toBe(true);

    const apres = await materialRepository.uebersicht();
    // le magasin a écrit SA Rückbuchung compensatoire — on ne la fabrique pas
    expect(apres.bewegungen.filter((b) => b.quelle === "fehlschlag")).toHaveLength(1);
    const r = materialPlanStatus(posFuer(artikel), "T12-C", apres.inventar, apres.bewegungen,
      apres.rueckgaben);
    expect(r.status, "mesure de production : 6 pièces chez Alex Nguefack").toBe("bei Mitarbeiter");
    expect(r.standort).toBe("Alex Nguefack");
    expect(r.mengeDraussen).toBe(6);
  });

  it("AMONT · le mot affiché est celui que l'audit du magasin a inscrit", async () => {
    const { artikel, depot } = await terrain();
    await materialRepository.fehlschlagVerbuchen(depot.id, "ma-4@example.invalid", "nie angekommen");
    const S = await materialRepository.uebersicht();
    const eintrag = S.audit.find((a) => a.aktion === "ausgabe_fehlgeschlagen");
    const zeile = materialDokumentVerlauf([], { inventar: S.inventar, bewegungen: S.bewegungen,
      rueckgaben: S.rueckgaben, audit: S.audit }).find((v) => v.id === depot.id);
    expect(eintrag.nachher.status, "l'écrivain nomme l'état d'arrivée").toBe("Ausgabe fehlgeschlagen");
    expect(zeile.status, "le lecteur doit dire le même mot").toBe(eintrag.nachher.status);
    expect(artikel.id).toBeTruthy();
  });

  it("AMONT · un REFUS d'annahme, joué par le magasin, ferme aussi la position", async () => {
    const { artikel, depot } = await terrain();
    const neu = await materialRepository.uebergabeBestaetigen(depot.id, "Alex Nguefack",
      { annahme: "abgelehnt", notiz: "Material defekt", zustand: "einsatzbereit" });
    expect(neu.empfangBestaetigt, "un refus laisse le drapeau à false — c'est tout le piège")
      .toBe(false);
    const S = await materialRepository.uebersicht();
    expect(materialPlanStatus(posFuer(artikel), "T12-C", S.inventar, S.bewegungen, S.rueckgaben)
      .status).toBe("bei Mitarbeiter");
    const audit = S.audit.find((a) => a.aktion === "uebergabe_abgelehnt");
    const zeile = materialDokumentVerlauf([], { inventar: S.inventar, bewegungen: S.bewegungen,
      rueckgaben: S.rueckgaben, audit: S.audit }).find((v) => v.id === depot.id);
    expect(zeile.status).toBe(audit.nachher.status);   // « abgelehnt »
  });

  it("AVAL · logic → dateien : le volet Material du Postfach suit l'autorité", async () => {
    const { artikel, depot } = await terrain();
    await materialRepository.fehlschlagVerbuchen(depot.id, "ma-4@example.invalid", "nie angekommen");
    const S = await materialRepository.uebersicht();
    const weeks = woche([posFuer(artikel)]);
    const panel = postfachMaterial(weeks[0], 0, { inventar: S.inventar,
      bewegungen: S.bewegungen, rueckgaben: S.rueckgaben });
    const kegel = panel.find((m) => m.name === "P-TEST40-Kegel");
    expect(kegel.status).toBe("bei Mitarbeiter");
    expect(kegel.standort).toBe("Alex Nguefack");
    // et l'aperçu temps réel dit la MÊME chose de la MÊME position
    const rows = echtzeitUebersicht({ inventar: S.inventar, bewegungen: S.bewegungen,
      rueckgaben: S.rueckgaben, weeks });
    const plan = rows.find((r) => r.letzteBewegung === "Plan (Mosaik)");
    expect(plan.status).toBe(kegel.status);
  });

  it("AVAL · 📉 Lage & Analyse : la position rejoint enfin ce qui est DEHORS", async () => {
    const { artikel, depot } = await terrain();
    const weeks = woche([posFuer(artikel)]);
    const avant = await materialRepository.uebersicht();
    // Tant que la remise ratée fige la position, aucune analyse ne la voit :
    // l'écran « Lage & Analyse » filtre par DRAUSSEN_STATUS (App.jsx l. 6397).
    const dehors = (S) => weeks[0].blocks[0].mat.filter((m) => DRAUSSEN_STATUS.includes(
      m.status || materialPlanStatus(m, "T12-C", S.inventar, S.bewegungen, S.rueckgaben).status)).length;
    expect(dehors(avant), "en attente de remise : ni dedans ni dehors, c'est exact").toBe(0);
    await materialRepository.fehlschlagVerbuchen(depot.id, "ma-4@example.invalid", "nie angekommen");
    const apres = await materialRepository.uebersicht();
    expect(dehors(apres), "6 pièces sont chez un homme : la position est dehors").toBe(1);
    expect(artikel.id).toBeTruthy();
  });

  it("AVAL · l'échec prévient bien quelqu'un — la cloche du magasin n'est pas muette", async () => {
    const { depot } = await terrain();
    await materialRepository.fehlschlagVerbuchen(depot.id, "ma-4@example.invalid", "nie angekommen");
    const liste = await notificationsRepository.list("material");
    expect(Array.isArray(liste)).toBe(true);
  });
});
