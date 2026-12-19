// ============================================================
//  VT10F · G4 · PROFILS — Fuhrpark, Kraftstoff, Fahrgemeinschaft (§3)
//
//  « Chaque profil doit : recevoir un input d'un autre domaine, faire une
//    action propre, produire un output consommé par un tiers. Lire seul
//    ≠ PASS. »
//
//  Trois profils, trois cycles complets, chacun avec son propre monde
//  (pas de fixtures partagées avec les autres bancs G4, pour rester lisible
//  isolément).
//
//  NOTE D'ADAPTATION (10.09, étape 1) : voir vt10f-g4-fuhrpark.test.js.
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie, describeMitPaie } from "../../_kasten-ohne-paie/kasten.js";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sGet } from "../../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { fahrgemeinschaftRepository } from "../../../modules/fahrgemeinschaft/repository.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  PROFIL FUHRPARK — input : T02 (Fahrer) signale une panne.
//                    action propre : estimation + facture (son domaine).
//                    output : consommé par le Statistiker.
// ============================================================
describe("Profil Fuhrpark — input (T02 signale) → action propre → output (Statistik)", () => {
  it("le cycle complet laisse une position lisible par un tiers (Statistik)", async () => {
    const AKT_FP = { name: "VT10F-G4-PROFIL Fuhrpark-Manager", drole: "fuhrpark" };
    const fz = await alsAkteur(AKT_FP, () => fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G4-PR-01", typ: "auto", tuevBis: "2027-06-30", status: "verfuegbar",
    }));
    // INPUT — d'un autre domaine (le Fahrer T02, pas le Fuhrpark).
    const ev = await alsAkteur(t02(), () => fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, maId: t02().id, maName: t02().name,
      beschreibung: "VT10F-G4-PROFIL essuie-glace HS",
    }));
    // ACTION PROPRE — le Fuhrpark, et lui seul, chiffre et remonte.
    await alsAkteur(AKT_FP, () => fuhrparkRepository.panneStatusSetzen(ev.id, {
      panneStatus: "geschaetzt", kosten: 60,
    }));
    // OUTPUT — un TIERS (le Statistiker) le consomme, sans repasser par le Fuhrpark.
    const fp = await sGet(FUHRPARK_KEY, null);
    const positions = abgeleiteteKosten({ fuhrpark: fp });
    const laSienne = positions.find((p) => p.quelleId === ev.id);
    expect(laSienne, "le Statistiker doit voir la position, dérivée sans écriture du Fuhrpark").toBeTruthy();
    expect(laSienne.betrag).toBe(60);
    expect(laSienne.erstelltRolle).toBe("fuhrpark");
  });
});

// ============================================================
//  PROFIL KRAFTSTOFF — input : T02 (Fahrer) dépose une Anfrage.
//                      action propre : décision d'Annahme (son domaine).
//                      output : consommé par le Lohn (retenue confirmée).
// ============================================================
describeMitPaie("Profil Kraftstoff — input (T02 dépose) → action propre → output (Lohn)", () => {
  itMitPaie("le cycle complet laisse une retenue lisible par un tiers (Lohn)", async () => {
    const AKT_KS = { name: "VT10F-G4-PROFIL Kraftstoff-Manager", drole: "kraftstoff" };
    const AKT_LOHN = { name: "VT10F-G4-PROFIL Lohn", drole: "lohn" };
    // INPUT — d'un autre domaine (T02).
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 40, schichtId: null, besonderheit: true,
    }));
    // ACTION PROPRE — la décision d'argent appartient au Kraftstoff.
    const r = await alsAkteur(AKT_KS, () => kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 40, notiz: "VT10F-G4-PROFIL conforme", bearbeiter: AKT_KS.name,
    }));
    await alsAkteur(t02(), () => kraftstoffRepository.belegEinreichen({
      maId: t02().id, transaktionId: r.transaktionId, dateiId: "vt10f-g4-profil-beleg",
      belegBetrag: 28, ocrBetrag: 28, tankstelle: "VT10F-G4-PROFIL",
    }));
    await alsAkteur(AKT_KS, () => kraftstoffRepository.belegPruefen({
      belegId: r.tankbelegId, betragFinal: 28, ocrUebernommen: false, bearbeiter: AKT_KS.name,
    }));
    const vor = await alsAkteur(AKT_KS, () => kraftstoffRepository.lohnabzugVorschlagen({
      maId: t02().id, maName: t02().name, monat: "2026-09",
      bearbeiter: AKT_KS.name, grund: "VT10F-G4-PROFIL Tankbeleg-Differenz",
    }));
    await alsAkteur(AKT_LOHN, () => kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: AKT_LOHN.name, monat: "2026-09",
    }));
    // OUTPUT — un TIERS (le Lohn) le consomme par SA porte de lecture.
    const je = abzuegeJeMitarbeiter({
      antraege: [], kraftstoff: await kraftstoffRepository.lohnabzuege("2026-09"), monat: "2026-09",
    });
    expect(je.get(t02().name), "le Lohn-Monat de T02 doit porter la retenue confirmée").toBeGreaterThan(0);
  });
});

// ============================================================
//  PROFIL FAHRGEMEINSCHAFT — input : Fuhrpark (véhicule indisponible).
//                            action propre : re-router conducteur/véhicule.
//                            output : consommé par Kraftstoff (nouvelle Anfrage).
// ============================================================
describe("Profil Fahrgemeinschaft — input (Fuhrpark) → action propre → output (Kraftstoff)", () => {
  it("le cycle complet laisse une nouvelle Anfrage Fuel lisible par un tiers", async () => {
    const AKT_FP = { name: "VT10F-G4-PROFIL Fuhrpark-Manager", drole: "fuhrpark" };
    const AKT_FG = { name: "VT10F-G4-PROFIL Fahrgemeinschaft-Manager", drole: "fahrgemeinschaft" };
    await alsAkteur(AKT_FP, () => fuhrparkRepository.fuehrerscheinSetzen(t02().id, {
      nummer: "VT10F-G4-PROFIL-FS", klasse: "B", gueltigBis: "2027-12-31", geprueftVon: AKT_FP.name,
    }));
    const fz1 = await alsAkteur(AKT_FP, () => fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G4-PR-02", typ: "auto", tuevBis: "2027-06-30", status: "verfuegbar",
    }));
    const fz2 = await alsAkteur(AKT_FP, () => fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G4-PR-03", typ: "auto", tuevBis: "2027-06-30", status: "verfuegbar",
    }));
    await alsAkteur(AKT_FP, () => fuhrparkRepository.zuordnen({
      fahrzeugId: fz1.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FP.name,
    }));
    const f = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.anlegen({
      datum: "2026-10-02", baustelle: "VT10F-G4-PROFIL-Baustelle", abfahrtOrt: "VT10F-G4-PROFIL Betrieb",
      abfahrtZeit: "06:00", fahrzeugId: fz1.id, fahrerId: t02().id, fahrerName: t02().name, plaetze: 2,
    }, AKT_FG.name));

    // INPUT — d'un autre domaine (le Fuhrpark : le véhicule fz1 tombe en panne).
    const ev = await alsAkteur(t02(), () => fuhrparkRepository.panneMelden({
      fahrzeugId: fz1.id, maId: t02().id, maName: t02().name,
      beschreibung: "VT10F-G4-PROFIL moteur",
    }));
    expect(ev.panneStatus).toBe("gemeldet");

    // ACTION PROPRE — la Fahrgemeinschaft, et elle seule, re-route sur fz2.
    await alsAkteur(AKT_FP, () => fuhrparkRepository.zuordnen({
      fahrzeugId: fz2.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FP.name,
    }));
    const reroute = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.aendern(f.id, {
      fahrzeugId: fz2.id,
    }, AKT_FG.name));
    expect(reroute.fahrzeugId).toBe(fz2.id);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "fahrt_geaendert" && e.ref === f.id)).toBe(true);

    // OUTPUT — un TIERS (le Kraftstoff) ouvre sa propre Anfrage pour fz2.
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 25, schichtId: null, besonderheit: true,
    }));
    const leit = await kraftstoffRepository.leitstand();
    expect(leit.anfragen.find((x) => x.id === a.id).status).toBe("eingereicht");
  });
});
