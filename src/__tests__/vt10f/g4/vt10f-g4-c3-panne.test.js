// ============================================================
//  VT10F · G4 · CHAÎNE C3 — PANNE (§4 du CONTRAT)
//
//  « MA meldet → Fuhrpark Ereignis → Werkstatt → Kfz-Kosten → FG neu →
//    Fuel neu → Statistik (coût compté UNE fois). »
//
//  T02 (FR, Fahrer) est l'homme de cette chaîne (cahier §2).
//
//  NOTE D'ADAPTATION (10.09, étape 1) : voir vt10f-g4-fuhrpark.test.js.
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sGet } from "../../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { fahrgemeinschaftRepository } from "../../../modules/fahrgemeinschaft/repository.js";
import { abgeleiteteKosten, kostenAusEreignissen } from "../../../modules/statistik/sammler.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const AKT_FUHRPARK = { name: "VT10F-G4-C3 Fuhrpark-Manager", drole: "fuhrpark" };
const AKT_EINSATZ = { name: "VT10F-G4-C3 Einsatzleitung", drole: "einsatzleiter" };

const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };

const BAUSTELLE = "VT10F-G4-C3-Baustelle";
const KOSTEN_PANNE = 480; // le chiffre de la réparation, UN SEUL montant réel

let FZ = null;    // le véhicule en panne
let FZ2 = null;   // le véhicule de secours (FG/Fuel « neu »)
let panne = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
  await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.fuehrerscheinSetzen(t02().id, {
    nummer: "VT10F-C3-FS-T02", klasse: "B", gueltigBis: "2027-12-31", geprueftVon: AKT_FUHRPARK.name,
  }));
  FZ = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
    kennzeichen: "VT10F-G4-C3-01", typ: "auto", verbrauch: 7.4, tuevBis: "2027-06-30", status: "verfuegbar",
  }));
  FZ2 = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
    kennzeichen: "VT10F-G4-C3-02", typ: "auto", verbrauch: 7.1, tuevBis: "2027-06-30", status: "verfuegbar",
  }));
  await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
    fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FUHRPARK.name,
  }));
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① MA MELDET → FUHRPARK EREIGNIS → WERKSTATT
// ============================================================
describe("① C3 · MA meldet → Fuhrpark Ereignis → Werkstatt", () => {
  it("panneMelden (T02) ouvre l'événement, geschaetzt fixe le chiffre, an_leitung le remonte", async () => {
    panne = await alsAkteur(t02(), () => fuhrparkRepository.panneMelden({
      fahrzeugId: FZ.id, maId: t02().id, maName: t02().name,
      beschreibung: "VT10F-G4-C3 boîte de vitesses",
    }));
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.panneStatusSetzen(panne.id, {
      panneStatus: "geschaetzt", kosten: KOSTEN_PANNE,
    }));
    const enLeitung = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.panneStatusSetzen(panne.id, {
      panneStatus: "an_leitung",
    }));
    expect(enLeitung.panneStatus).toBe("an_leitung");
    expect(enLeitung.kosten).toBe(KOSTEN_PANNE);
    const verlaufMeld = await verlaufListe("fuhrpark");
    expect(verlaufMeld.some((e) => e.aktion === "panne_gemeldet" && e.ref === panne.id)).toBe(true);
  });
});

// ============================================================
//  ② KFZ-KOSTEN — la facture, posée au ledger, référencée à SON Ereignis.
// ============================================================
describe("② C3 · Kfz-Kosten — la facture référence l'Ereignis qui l'a causée", () => {
  it("kfzKostenSpeichern pose la position de réparation, avec ereignisId", async () => {
    const pos = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.kfzKostenSpeichern({
      art: "reparatur", fahrzeugId: FZ.id, ereignisId: panne.id,
      bezeichnung: "VT10F-G4-C3 boîte de vitesses", betrag: KOSTEN_PANNE, datum: "2026-09-26",
    }));
    const S = await fuhrparkRepository.uebersicht();
    expect(S.kfzKosten.find((k) => k.id === pos.id).ereignisId).toBe(panne.id);
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.panneStatusSetzen(panne.id, { panneStatus: "erledigt" }));
    const apres = await fuhrparkRepository.uebersicht();
    expect(apres.ereignisse.find((e) => e.id === panne.id).panneStatus).toBe("erledigt");
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "kfz_kosten_erfasst" && e.ref === pos.id)).toBe(true);
  });
});

// ============================================================
//  ③ FG NEU / FUEL NEU — le remplacement roule sur son propre dossier.
// ============================================================
describe("③ C3 · FG neu / Fuel neu — la suite roule sur le véhicule de secours", () => {
  it("une nouvelle Fahrgemeinschaft s'ouvre sur FZ2, une nouvelle Anfrage Fuel aussi", async () => {
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ2.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FUHRPARK.name,
    }));
    const f = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.anlegen({
      datum: "2026-09-27", baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4-C3 Betrieb",
      abfahrtZeit: "06:20", fahrzeugId: FZ2.id, fahrerId: t02().id, fahrerName: t02().name, plaetze: 2,
    }, AKT_EINSATZ.name));
    expect(f.fahrzeugId).toBe(FZ2.id);
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 35, schichtId: null, besonderheit: true,
    }));
    const leit = await kraftstoffRepository.leitstand();
    expect(leit.anfragen.find((x) => x.id === a.id).status).toBe("eingereicht");
  });
});

// ============================================================
//  ④ STATISTIK — le coût de LA panne compte UNE fois.
//
//  BEFUND — deux passerelles indépendantes portent le MÊME euro vers le
//  Statistiker, sans se voir l'une l'autre :
//   · `modules/statistik/sammler.js#kostenAusEreignissen(fuhrpark)` dérive
//     une position à partir de `fuhrpark.ereignisse[].kosten` (posé ici au
//     bloc ①, `panneStatusSetzen({kosten})`) — filtrée `kosten > 0`.
//   · `modules/statistik/hooks.js#kostenAusFuhrpark(fp)` (consommée par
//     `useStatistik` : `fuhrparkKosten = kostenAusFuhrpark(fp)`, puis
//     `alleKosten = [...verwaltungKosten, ...fuhrparkKosten, ...eigeneKosten,
//     ...abgeleitet]`, l.124/128/151) dérive une AUTRE position à partir de
//     `fuhrpark.kfzKosten[]` (posé ici au bloc ②, `kfzKostenSpeichern`, avec
//     `ereignisId` qui la relie explicitement à LA MÊME Panne).
//  Ni l'une ni l'autre ne consulte le magasin de l'autre : `kostenAusEreig-
//  nissen` ignore `kfzKosten`, et la déduplication de `kostenAusFuhrpark`
//  (`bereitsGebucht`, hooks.js l.71) ne compare QUE les `versicherungen` à
//  `kfzKosten` — jamais les `ereignisse`. Le CONTRAT lui-même nomme le
//  risque au mot près (§4 : « coût compté UNE fois ») : c'est exactement ce
//  qui casse ici — les 480,00 € de la boîte de vitesses se comptent DEUX
//  fois dans `alleKosten` (une fois via l'Ereignis, une fois via le Ledger).
//
//  Attendu (gardé) : le total imputable à CETTE Panne, tous chemins de
//  lecture confondus, est 480,00 € — UNE fois.
// ============================================================
describe("④ C3 · Statistik — BEFUND VT10F-G4-002, le coût compte deux fois", () => {
  it("le coût de la Panne ne devrait remonter qu'UNE fois au Statistiker", async () => {
    const fp = await sGet(FUHRPARK_KEY, null);

    // Chemin ① — l'Ereignis (kostenAusEreignissen, via abgeleiteteKosten).
    // CORRIGÉ (VT10F-G4-002, 10.09) : le patch_vorschlag du BEFUND fait
    // EXCLURE, côté Ereignis, ce que le Ledger a déjà compté (même
    // `ereignisId`) — ce chemin ne produit donc plus aucune position pour
    // une Panne déjà facturée au ledger Kfz-Kosten.
    const abgeleitet = abgeleiteteKosten({ fuhrpark: fp });
    const viaEreignis = abgeleitet.filter((p) => p.quelle === "fuhrpark_ereignis" && p.quelleId === panne.id);
    expect(viaEreignis, "l'Ereignis ne produit plus de position — le Ledger porte déjà ce coût").toHaveLength(0);

    // Chemin ② — le Ledger (même transformation que
    // `modules/statistik/hooks.js#kostenAusFuhrpark`, l.52-69 : chaque entrée
    // `kfzKosten` devient une position `betrag: Number(k.betrag)`).
    const viaLedger = (fp.kfzKosten || []).filter((k) => k.ereignisId === panne.id);
    expect(viaLedger, "une position dérivée du Ledger, pour LA MÊME Panne").toHaveLength(1);
    expect(viaLedger[0].betrag).toBe(KOSTEN_PANNE);

    // `alleKosten` (hooks.js l.151) concatène les deux chemins — désormais
    // sans doublon : le total imputable à cette Panne vaut 480,00 €.
    const total = viaEreignis.reduce((s, p) => s + p.betrag, 0)
      + viaLedger.reduce((s, k) => s + (Number(k.betrag) || 0), 0);
    expect(total, "le coût compté une fois").toBe(KOSTEN_PANNE);
  });

  // …et la mesure sans fard, pour ne rien cacher au JSONL : la correction
  // VT10F-G4-002 (10.09) — `kostenAusEreignissen` exclut désormais un
  // Ereignis déjà facturé au ledger Kfz-Kosten (même `ereignisId`).
  it("mesure : après correction, la Panne pèse 480,00 € une seule fois dans les deux chemins réunis", async () => {
    const fp = await sGet(FUHRPARK_KEY, null);
    const abgeleitet = abgeleiteteKosten({ fuhrpark: fp });
    const viaEreignis = abgeleitet.filter((p) => p.quelle === "fuhrpark_ereignis" && p.quelleId === panne.id);
    const viaLedger = (fp.kfzKosten || []).filter((k) => k.ereignisId === panne.id);
    const total = viaEreignis.reduce((s, p) => s + p.betrag, 0)
      + viaLedger.reduce((s, k) => s + (Number(k.betrag) || 0), 0);
    expect(total).toBe(KOSTEN_PANNE);
    // Vérification directe de la fonction réelle citée en commentaire : elle
    // n'émet plus de position pour un Ereignis déjà porté par le Ledger.
    expect(kostenAusEreignissen(fp).some((p) => p.quelleId === panne.id)).toBe(false);
  });
});
