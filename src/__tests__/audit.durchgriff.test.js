// ============================================================
//  AUDIT — DURCHGRIFF : ce qu'un profil fait doit apparaître sur les écrans
//  des AUTRES (Wortlaut 24.07 : « l interaction de ce profil avec le reste de
//  l ecran … tu dois tester en profondeur toute l application .. si ca s
//  integre dans tout les workflow possible »).
//
//  Les audits précédents prouvaient qu'une action PRÉVIENT la bonne personne.
//  Celui-ci prouve autre chose, et c'est le vrai sujet de « rien ne se
//  synchronise » : une fois l'action faite, la MÊME information doit se lire
//  partout où elle compte — dossier de chantier, Datencenter, coûts, paie.
//  Un écran qui lit sa propre copie périmée ne lève aucune erreur : il affiche
//  simplement des chiffres faux, ce qui est pire qu'une panne visible.
//
//  Chaque test suit donc UNE donnée à travers PLUSIEURS écrans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";
import { sammleDokumente, wendeOverlayAn, nurMeineKategorien } from "../modules/datencenter/logic.js";
import {
  postfachBaustellen, postfachLn, postfachKraftstoff, postfachMaterial, postfachEreignisse,
} from "../modules/dateien/logic.js";
import { kraftstoffProBaustelle } from "../modules/kraftstoff/logic.js";
import { stellungnahmenFuerBaustelle } from "../modules/notation/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MA = { id: "ma-fabian", name: "Arvid Brachfeld" };
const BAUSTELLE = "Speyer Bf";

/** Une semaine réelle : une Baustelle, deux jours actifs, un Mitarbeiter. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, Speyer";
  for (const d of [0, 1]) {
    b.titles[d] = BAUSTELLE;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: [0, 1].includes(d) ? "150 SA" : "", gemeldet: [0, 1].includes(d) ? MA.name : "",
    abgerechnet: "", auto: [0, 1].includes(d) ? "X" : "",
  })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({}); // repartir d'un constat vierge
});

// ============================================================
//  1) LN-Management → Wochenplan → Baustellen-Postfach → Datencenter
// ============================================================
describe("1) un LN accepté doit se voir sur TOUS les écrans concernés", () => {
  it("le LN déposé apparaît dans le dossier du chantier ET dans le Datencenter", async () => {
    const week = macheWoche();
    const key = `${TAG}|0|0`;
    await lnRepository.einreichen({ key, fileId: "f-ln", fname: "LN_Speyer.jpg", wer: MA.name, quelle: "ma" });
    const lnState = await lnRepository.list();

    // (a) dossier du chantier — écran Baustellen-Postfach
    const dossier = postfachLn(week, 0, lnState);
    const montag = dossier.tage.find((t) => t.d === 0);
    expect(montag.lnDatei, "der LN muss im Baustellen-Dossier auftauchen").toBe("f-ln");

    // (b) Datencenter — la pièce est classée automatiquement
    const dok = sammleDokumente({ weeks: [week], lnState });
    const eintrag = dok.find((d) => d.dateiId === "f-ln");
    expect(eintrag, "der LN muss im Datencenter stehen").toBeTruthy();
    expect(eintrag.kategorie).toBe("ln");
    expect(eintrag.bezug).toBe(BAUSTELLE);
  });

  it("le LN accepté par le LN-Manager remonte comme « bearbeitet » au Datencenter", async () => {
    const week = macheWoche();
    const key = `${TAG}|0|0`;
    await lnRepository.einreichen({ key, fileId: "f-ln", fname: "LN.jpg", wer: MA.name, quelle: "ma" });
    let lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key, rec: lnState[key], akteur: "LN-Management", baustelle: BAUSTELLE, wer: MA.name,
    });
    lnState = await lnRepository.list();

    const dok = wendeOverlayAn(sammleDokumente({ weeks: [week], lnState }), {});
    const eintrag = dok.find((d) => d.id === "ln:" + key);
    expect(eintrag.bearbStatus,
      "ein geprüfter LN darf im Posteingang nicht als « neu » liegen bleiben").toBe("bearbeitet");
  });

  it("le LN accepté compte comme fait dans le dossier (plus « ohne LN »)", async () => {
    const week = macheWoche();
    const key = `${TAG}|0|0`;
    await lnRepository.einreichen({ key, fileId: "f", fname: "LN.jpg", wer: MA.name, quelle: "ma" });
    let lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key, rec: lnState[key], akteur: "LN-Management", baustelle: BAUSTELLE, wer: MA.name,
    });
    lnState = await lnRepository.list();

    const vorher = postfachLn(week, 0, {});
    const nachher = postfachLn(week, 0, lnState);
    expect(vorher.ohneLn).toBe(2);
    expect(nachher.ohneLn, "der akzeptierte Tag zählt nicht mehr als offen").toBe(1);
  });
});

// ============================================================
//  2) Kraftstoff → dossier du chantier → coûts du chantier
// ============================================================
describe("2) un Tankbeleg rattaché doit alimenter les COÛTS du chantier", () => {
  async function belegAufBaustelle() {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: BAUSTELLE, km: 120, betragGeschaetzt: 40,
      schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    const tx = (ma.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    const r = await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 37.5,
      baustellen: [{ schichtId: `${TAG}_0_0_0`, baustelle: BAUSTELLE }],
    });
    return r.beleg;
  }

  it("le Beleg apparaît dans le dossier du chantier avec son montant", async () => {
    const week = macheWoche();
    await belegAufBaustelle();
    const fuelreq = MEM["state:fuelreq"];
    const tbZ = await lnManagementRepository.tankbelegZuordnungList();
    const kasten = postfachBaustellen([week])[0];

    const k = postfachKraftstoff(fuelreq, kasten, tbZ, 7.5);
    expect(k.belege, "der zugeordnete Tankbeleg muss im Dossier liegen").toHaveLength(1);
    expect(k.belege[0].belegBetrag).toBe(37.5);
    expect(k.betrag, "die Kraftstoffkosten der Baustelle müssen ihn enthalten").toBeGreaterThan(0);
  });

  it("le même Beleg alimente le calcul des coûts par chantier (Statistik)", async () => {
    await belegAufBaustelle();
    const fuelreq = MEM["state:fuelreq"];
    const tbZ = await lnManagementRepository.tankbelegZuordnungList();

    const konso = kraftstoffProBaustelle(fuelreq, {
      namen: [BAUSTELLE], anrs: ["A-4711"], weekTag: TAG, bi: 0,
      tankbelegZuordnung: tbZ, verbrauch: 7.5,
    });
    expect(konso.betrag, "ohne diese Zahl ist die Rentabilität der Baustelle falsch").toBeGreaterThan(0);
  });

  it("détacher le Beleg le retire AUSSI du dossier — pas de coût fantôme", async () => {
    const week = macheWoche();
    const beleg = await belegAufBaustelle();
    await lnManagementRepository.tankbelegAufheben({ belegId: beleg.id, akteur: "Kraftstoff", baustelle: BAUSTELLE, grund: "Banc: Zuordnung aufgehoben" });

    const fuelreq = MEM["state:fuelreq"];
    const tbZ = await lnManagementRepository.tankbelegZuordnungList();
    const kasten = postfachBaustellen([week])[0];
    const k = postfachKraftstoff(fuelreq, kasten, tbZ, 7.5);
    expect(k.belege).toHaveLength(0);
  });
});

// ============================================================
//  3) Rechnung → dossier du chantier → Datencenter
// ============================================================
describe("3) une Rechnung affectée doit se lire dans le dossier et au Datencenter", () => {
  it("la Zuordnung Rechnung remonte au Datencenter, catégorie « rechnung »", async () => {
    const week = macheWoche();
    await rechnungRepository.bestaetigen({
      key: `${TAG}|0`, nr: "RE-2026-118", betrag: 4820.5,
      akteur: "LN-Management", baustelle: BAUSTELLE,
    });
    const rz = await rechnungRepository.list();
    const dok = sammleDokumente({ weeks: [week], rechnungZuordnung: rz });
    const re = dok.find((d) => d.kategorie === "rechnung");
    expect(re, "die Rechnung muss im Datencenter auffindbar sein").toBeTruthy();
    expect(re.name).toContain("RE-2026-118");
    expect(re.bezug).toBe(BAUSTELLE);
    expect(re.wer, "Wortlaut: jede Zuordnung nennt ihren Urheber").toBe("LN-Management");
  });
});

// ============================================================
//  4) Material → dossier du chantier
// ============================================================
describe("4) le matériel planifié et sorti doit se voir sur le chantier", () => {
  it("le matériel planifié par l'Einsatzleiter apparaît dans le dossier", () => {
    const week = macheWoche();
    week.blocks[0].mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", status: "auf Baustelle", standort: "Speyer" }];
    const mat = postfachMaterial(week, 0);
    expect(mat).toHaveLength(1);
    expect(mat[0].name).toBe("ATWS-Signalgeber");
  });

  it("une sortie de matériel se retrouve dans l'inventaire ET chez le Mitarbeiter", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Handlampe", bestand: 5, kategorie: "Licht" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: BAUSTELLE, menge: 2,
      wer: "Materialwirtschaft", empfaenger: MA.name, empfaengerId: MA.id,
    });
    const u = await materialRepository.uebersicht();
    const bew = u.bewegungen.filter((b) => b.artikelId === art.id);
    expect(bew, "die Ausgabe muss im Journal stehen").toHaveLength(1);
    expect(bew[0].empfaenger).toBe(MA.name);
  });
});

// ============================================================
//  5) Fuhrpark & Verwaltung → Datencenter
// ============================================================
describe("5) les pièces Fuhrpark et Mitarbeiter atterrissent au Datencenter", () => {
  it("un document de véhicule est classé « fahrzeug » avec son immatriculation", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.2" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: f.id, titel: "Fahrzeugschein", dateiId: "f-fz", dateiName: "schein.pdf", wer: "Fuhrpark",
    });
    const fp = await fuhrparkRepository.uebersicht();
    const dok = sammleDokumente({ fuhrpark: fp });
    const eintrag = dok.find((d) => d.kategorie === "fahrzeug");
    expect(eintrag, "das Fahrzeugdokument muss im Datencenter stehen").toBeTruthy();
    expect(eintrag.bezug).toContain("GG-JS 42");
  });

  it("le Datencenter d'un profil ne montre QUE son domaine (routage repris de l'Eingang)", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: MA.name, quelle: "ma" });
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 43", typ: "auto" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: f.id, titel: "TÜV", dateiId: "f-tuev", dateiName: "tuev.pdf", wer: "Fuhrpark",
    });
    const quellen = await datencenterRepository.quellen();
    const alle = sammleDokumente({ weeks: [week], ...quellen });

    const fuhrparkSicht = nurMeineKategorien(alle, "fuhrpark");
    expect(fuhrparkSicht.some((d) => d.kategorie === "fahrzeug")).toBe(true);
    expect(fuhrparkSicht.some((d) => d.kategorie === "ln"),
      "der Fuhrpark hat mit Leistungsnachweisen nichts zu tun").toBe(false);

    const lnSicht = nurMeineKategorien(alle, "lnb");
    expect(lnSicht.some((d) => d.kategorie === "ln")).toBe(true);
    expect(lnSicht.some((d) => d.kategorie === "fahrzeug")).toBe(false);

    // La GF voit tout — c'est son droit de regard.
    expect(nurMeineKategorien(alle, "chefin").length).toBe(alle.length);
  });
});

// ============================================================
//  6) Notation → dossier du chantier (Ereignisse)
// ============================================================
describe("6) une Stellungnahme se lit dans le dossier du chantier concerné", () => {
  it("elle apparaît dans les Ereignisse de SA Baustelle, pas des autres", async () => {
    const week = macheWoche();
    await notationRepository.stellungnahmeSpeichern({
      baustelle: BAUSTELLE, betreff: "Verspätung 45 Min",
      text: "Bitte um Stellungnahme.", verursacher: [MA.id], erstelltVon: "Teamleiter",
    });
    const u = await notationRepository.uebersicht();
    const meine = stellungnahmenFuerBaustelle(u.stellungnahmen, BAUSTELLE);
    expect(meine, "der Vorfall gehört ins Dossier dieser Baustelle").toHaveLength(1);

    const fremde = stellungnahmenFuerBaustelle(u.stellungnahmen, "Karlsruhe Gbf");
    expect(fremde, "und in KEIN anderes").toHaveLength(0);

    const ereignisse = postfachEreignisse(week, 0, meine);
    expect(ereignisse.length).toBeGreaterThan(0);
  });
});

// ============================================================
//  7) Durchführung → heures, paie, statistiques (la chaîne argent)
// ============================================================
describe("7) le constat « nicht durchgeführt » traverse jusqu'aux heures et à la paie", () => {
  it("la Schicht sort du comptage des heures — donc du salaire et des coûts", async () => {
    const week = macheWoche();
    const vorher = weekEinsaetze(week).filter((e) => e.wirk.zaehlt);
    expect(vorher, "Ausgangslage: zwei zählende Schichten").toHaveLength(2);

    await durchfuehrungRepository.setzen({
      tag: TAG, name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
    });

    const nachher = weekEinsaetze(week);
    const montag = nachher.find((e) => e.tag === 0);
    expect(montag.wirk.zaehlt, "eine nicht geleistete Schicht zählt nicht").toBe(false);
    expect(montag.wirk.lohn, "…und wird nicht vergütet").toBe(false);
    expect(montag.wirk.fuel, "…und trägt keinen Kraftstoff").toBe(false);
    expect(nachher.filter((e) => e.wirk.zaehlt), "die andere Schicht bleibt unberührt").toHaveLength(1);
  });

  it("annuler le constat REMET la Schicht dans le calcul", async () => {
    const week = macheWoche();
    const args = {
      tag: TAG, name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      akteur: "Einsatzplanung", grundId: "nicht_erschienen",
    };
    await durchfuehrungRepository.setzen({ ...args, status: "nicht_durchgefuehrt" });
    expect(weekEinsaetze(week).filter((e) => e.wirk.zaehlt)).toHaveLength(1);

    await durchfuehrungRepository.setzen({ ...args, status: "offen" });
    expect(weekEinsaetze(week).filter((e) => e.wirk.zaehlt),
      "ein zurückgenommener Irrtum darf keinen Lohn kosten").toHaveLength(2);
  });
});
