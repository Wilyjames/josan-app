// ------------------------------------------------------------
//  R12 · FUHRPARK — A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT),
//  A11 (L'ARGENT) ET A12 (LE TEMPS).
//
//  LA QUESTION DE LA RUBRIQUE, telle que le DOSSIER R12 §III l'ecrit :
//  « Un vehicule suivi : assigne, protocole, kilometres, couts, echeance
//  TUV ; chaque date lue par ce qui doit la lire (n329-n331). »
//
//  Le chiffre suivi ici est le KILOMETRAGE, parce que c'est lui que la
//  nuit du 02-03.09 a vu se perdre (D1 : le champ vide devenait 0 sur un
//  document CONTRACTUEL signe) et reculer (D3 : 180 000 puis 18 000).
//  On le fait entrer par la porte reelle du module — protokollAnlegen,
//  celle du telephone — et on le relit partout ou il doit reapparaitre :
//  le dossier, le dernier protocole, la trace.
//
//  A11 : chaque cout a sa ligne (KFZ-Kosten, sinistre) et se totalise par
//  vehicule et par nature — c'est ce que le Statistiker agrege (frontiere
//  R19 ; ici on prouve le COTE FUHRPARK).
//  A12 : les trois echelons du TUV se calculent depuis l'HORLOGE, jamais
//  d'une date figee (banc v10.keine-sonde-friert-ein-datum-ein).
//
//  Aucune date n'est ecrite en dur : tout part de Date.now().
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import {
  letztesProtokoll, kfzKostenNachFahrzeug, kfzKostenNachArt, kfzKostenSumme,
  tuevMeldungStufen, tuevInfo, TUEV_STUFEN, ereignisseKosten,
} from "../logic.js";

const tag = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 2", name: "P-Bank-Bus", typ: "bus",
      status: "verfuegbar", tuevBis: tag(400), mitarbeiterId: null }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    dokumente: [], protokolle: [], fahrzeugAnfragen: [],
    fuehrerscheine: { "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) } },
    einstellungen: {},
  });
});

describe("R12 · A2 — le kilometrage traverse tout le dossier sans se perdre", () => {
  it("① le vehicule est assigne, puis pris : le compteur SAISI est celui qui s'inscrit", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    const prot = await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
      km: 180000, tank: "voll", zustand: "gut", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-1", wer: "Anna" });
    expect(prot.km, "le chiffre entre tel quel").toBe(180000);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(letztesProtokoll(S.protokolle, "F1").km,
      "le dossier relit le MEME chiffre").toBe(180000);
    expect(S.fahrzeuge[0].mitarbeiterId, "la voiture est au nom d'Anna").toBe("MA-EINS");
  });

  it("② le compteur VIDE ne devient plus 0 sur un document signe (D1)", async () => {
    await expect(fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
      km: "", tank: "voll", zustand: "gut", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-1", wer: "Anna" }))
      .rejects.toThrow(/Kilometerstand/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle, "rien ne s'ecrit quand la porte refuse").toEqual([]);
  });

  it("③ le compteur ne RECULE pas entre deux protocoles (D3)", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
      km: 180000, tank: "voll", zustand: "gut", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-1", wer: "Anna" });
    await expect(fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "rueckgabe",
      km: 18000, tank: "1/2", zustand: "gut", unterschriftId: "sig-2", wer: "Anna" }))
      .rejects.toThrow(/zur/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle.length, "le second protocole n'existe pas").toBe(1);
  });

  it("④ le chiffre remonte a la TRACE, pas seulement au dossier", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
      km: 180000, tank: "voll", zustand: "gut", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-1", wer: "Anna" });
    const ligne = (await verlaufListe()).find((e) => e.aktion === "fahrzeug_uebernommen");
    expect(ligne, "n°158 : la remise des cles s'ecrit").toBeTruthy();
    expect(ligne.details.km, "le compteur voyage avec la trace").toBe(180000);
    expect(ligne.details.kennzeichen).toBe("P-R12 2");
  });
});

describe("R12 · A11 — chaque cout a sa ligne et se totalise par vehicule", () => {
  it("⑤ trois natures d'argent, trois lignes, une somme juste", async () => {
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "leasing",
      betrag: 210.5, datum: tag(-3), bezeichnung: "P-Leasing" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "reparatur",
      betrag: 340, datum: tag(-2), bezeichnung: "P-Reparatur" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "kfz_steuer",
      betrag: 90, datum: tag(-1), bezeichnung: "P-Steuer" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(kfzKostenSumme(S.kfzKosten)).toBeCloseTo(640.5, 2);
    expect(kfzKostenNachFahrzeug(S.kfzKosten).F1).toBeCloseTo(640.5, 2);
    expect(kfzKostenNachArt(S.kfzKosten).leasing).toBeCloseTo(210.5, 2);
  });

  it("⑥ un montant NEGATIF est refuse, et rien ne s'ecrit", async () => {
    await expect(fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1",
      art: "reparatur", betrag: -5, datum: tag(0) })).rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.kfzKosten).toEqual([]);
  });

  it("⑦ le sinistre porte son cout, et l'argent se relit au Verlauf AVEC son montant", async () => {
    await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: "F1", typ: "unfall",
      datum: tag(-4), beschreibung: "P-Unfall A9", kosten: 1200 });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(ereignisseKosten(S.ereignisse)).toBe(1200);
    const l = (await verlaufListe()).find((e) => e.aktion === "fahrzeug_ereignis_angelegt");
    expect(l, "Q7 : une decision d'argent se trace AVEC son montant").toBeTruthy();
    expect(String(l.details.kosten)).toMatch(/1[.\s ]?200/);
  });

  it("⑧ reviser un cout apres coup ne fait pas disparaitre l'ancien chiffre", async () => {
    const k = await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1",
      art: "reparatur", betrag: 340, datum: tag(-2) });
    await fuhrparkRepository.kfzKostenSpeichern({ id: k.id, fahrzeugId: "F1",
      art: "reparatur", betrag: 990, datum: tag(-2) });
    const l = (await verlaufListe()).filter((e) => e.aktion === "kfz_kosten_geaendert");
    expect(l.length).toBe(1);
    expect(l[0].vorher, "l'ancien montant survit a la revision").toMatch(/340/);
    expect(l[0].nachher).toMatch(/990/);
  });
});

describe("R12 · A12 — le temps se lit a l'horloge, jamais d'une date figee", () => {
  it("⑨ les trois echelons du Wortlaut sont [60, 30, 7] et se declenchent en ordre", () => {
    expect(TUEV_STUFEN).toEqual([60, 30, 7]);
    const stufen = (t) => tuevMeldungStufen({ tuevBis: tag(t) }).map((s) => s.stufe);
    expect(stufen(200), "rien avant deux mois").toEqual([]);
    expect(stufen(50), "premier echelon").toEqual([60]);
    expect(stufen(20), "deuxieme echelon").toEqual([60, 30]);
    expect(stufen(3), "troisieme echelon").toEqual([60, 30, 7]);
  });

  it("⑩ un TUV DEJA expire n'ouvre plus les trois familles : UNE relance, nommee (D7)", () => {
    for (const t of [-1, -30, -730]) {
      const s = tuevMeldungStufen({ tuevBis: tag(t) });
      expect(s.length, `expire de ${t} j : une seule relance`).toBe(1);
      expect(s[0].stufe, "la plus urgente").toBe(7);
      expect(s[0].abgelaufen, "l'expiration se NOMME a la source").toBe(true);
    }
  });

  it("⑪ la meme date est lue par tuevInfo et par l'echelier — pas deux verites", () => {
    expect(tuevInfo(tag(-1)).stufe).toBe("abgelaufen");
    expect(tuevMeldungStufen({ tuevBis: tag(-1) })[0].abgelaufen).toBe(true);
    expect(tuevInfo(tag(400)).stufe).toBe("ok");
    expect(tuevMeldungStufen({ tuevBis: tag(400) })).toEqual([]);
  });

  it("⑫ une date absente, vide ou illisible ne jette pas et ne sonne pas", () => {
    for (const d of [null, "", "kein-datum", undefined])
      expect(tuevMeldungStufen({ tuevBis: d })).toEqual([]);
    expect(tuevMeldungStufen(null)).toEqual([]);
  });
});
