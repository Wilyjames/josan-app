// ============================================================
//  VT10F · G4 · MODULE 14 — FUHRPARK (Zuordnung, FS/TÜV, Übergabe,
//  Panne, Kfz-Kosten).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 14), §4 (chaîne C3,
//  couverte séparément par vt10f-g4-c3-panne.test.js), §5 (NEGATIVE RIGHTS).
//  Ce banc exerce les PORTES du repository (grep des `export` de
//  src/modules/fuhrpark/repository.js), sous un acteur, dans le monde
//  VT10F (`weltBauen`, comme VT-LNS).
//
//  NOTE D'ADAPTATION (10.09, étape 1) : `src/__tests__/vt10f/welt/welt.js`
//  et `docs/AUTOPILOT/VT10F/WELT-API.md` n'existaient pas encore à la
//  rédaction de ce banc. Les imports suivent le contrat de VT-LNS
//  (`weltBauen`, `alsAkteur`, `DATENSATZ`) et le précédent posé par
//  vt10f-g5-material.test.js (créer ses propres fixtures plutôt que
//  dépendre d'un semis non garanti pour ce module). À corriger si l'API
//  définitive diverge (étape 2 du contrat).
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const AKT_FUHRPARK = { name: "VT10F-G4 Fuhrpark-Manager", drole: "fuhrpark" };
const AKT_FREMD = { name: "VT10F-G4 Statistiker fremd", drole: "statistiker" };

/** T02 (FR) — Fahrer : l'homme des chaînes Fuhrpark/Kraftstoff/
 *  Fahrgemeinschaft/Panne (cahier §2). Recherche tolérante — le champ qui
 *  porte le code test (id/testRolle/rolle/code) n'est pas encore figé. */
const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };

let FZ = null;   // le véhicule VT10F-G4, notre propre fixture
let FZ2 = null;  // second véhicule (remplacement)

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
  FZ = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
    kennzeichen: "VT10F-G4-01", typ: "auto", verbrauch: 7.5,
    tuevBis: "2027-06-30", status: "verfuegbar",
  }));
  FZ2 = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
    kennzeichen: "VT10F-G4-02", typ: "auto", verbrauch: 6.8,
    tuevBis: "2027-06-30", status: "verfuegbar",
  }));
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① ZUORDNUNG — le conducteur désigné, le Verlauf, la Zuordnung ouverte.
// ============================================================
describe("① Fuhrpark · Zuordnung — le véhicule change de main, tracé", () => {
  it("un permis valide au dossier est le PRÉALABLE de la Zuordnung (FS)", async () => {
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.fuehrerscheinSetzen(t02().id, {
      nummer: "VT10F-FS-T02", klasse: "B", gueltigBis: "2027-12-31",
      geprueftVon: AKT_FUHRPARK.name,
    }));
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fuehrerscheine[t02().id].gueltigBis).toBe("2027-12-31");
  });

  it("zuordnen assigne le véhicule à T02, ouvre une Zuordnung et laisse une trace", async () => {
    const r = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name,
      akteur: AKT_FUHRPARK.name,
    }));
    expect(r.mitarbeiterId).toBe(t02().id);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((f) => f.id === FZ.id).mitarbeiterId).toBe(t02().id);
    const offen = S.zuordnungen.find((z) => z.fahrzeugId === FZ.id && !z.bis);
    expect(offen, "une Zuordnung ouverte doit exister pour ce véhicule").toBeTruthy();
    expect(offen.mitarbeiterId).toBe(t02().id);
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "zuordnung_angelegt" && e.ref === FZ.id)).toBe(true);
  });

  it("retirer le véhicule (mitarbeiterId null) ferme la Zuordnung — vraie aval, pas un select muet", async () => {
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, mitarbeiterId: null, mitarbeiterName: null, akteur: AKT_FUHRPARK.name,
    }));
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((f) => f.id === FZ.id).mitarbeiterId).toBeNull();
    expect(S.zuordnungen.some((z) => z.fahrzeugId === FZ.id && !z.bis),
      "aucune Zuordnung active ne doit rester ouverte après retrait").toBe(false);
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "zuordnung_beendet" && e.ref === FZ.id)).toBe(true);
    // remise en place pour la suite du banc
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FUHRPARK.name,
    }));
  });
});

// ============================================================
//  ② FS/TÜV — sans papier valide, pas de Zuordnung ; TÜV expiré = alerte.
// ============================================================
describe("② Fuhrpark · FS/TÜV — la garde documentaire avant tout geste", () => {
  it("zuordnen REFUSE sur un permis absent — garde §4 (JOSAN-P1-033)", async () => {
    const fantome = "vt10f-g4-sans-permis";
    await expect(alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ2.id, mitarbeiterId: fantome, mitarbeiterName: "VT10F-G4 Sans Permis",
      akteur: AKT_FUHRPARK.name,
    }))).rejects.toThrow();
  });

  it("un véhicule EN WERKSTATT porte un hinweis à la Zuordnung — la garde parle, ne se tait pas", async () => {
    // `fahrzeugWarnung` (fuhrpark/logic.js) juge le STATUT du véhicule, pas
    // sa date de TÜV — c'est `kraftstoffRepository` qui garde le TÜV (bloc
    // suivant). La Zuordnung ELLE-MÊME avertit sur « werkstatt »/« stillgelegt ».
    const fz3 = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G4-03", typ: "auto", verbrauch: 7.0,
      tuevBis: "2027-06-30", status: "werkstatt",
    }));
    const r = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: fz3.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name,
      akteur: AKT_FUHRPARK.name,
    }));
    expect(r.hinweis, "un véhicule en Werkstatt doit se dire, pas se taire").toBeTruthy();
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: fz3.id, mitarbeiterId: null, mitarbeiterName: null, akteur: AKT_FUHRPARK.name,
    }));
  });

  it("un TÜV expiré bloque la porte du Kraftstoff (décision n°11) — pas de carburant pour rouler sans TÜV", async () => {
    const fz4 = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G4-04", typ: "auto", verbrauch: 7.0,
      tuevBis: "2020-01-01", status: "verfuegbar",
    }));
    const motif = await kraftstoffRepository.tuevAbweisen({ fahrzeugId: fz4.id });
    expect(motif, "le TÜV expiré doit refuser, et nommer le manque").toBeTruthy();
    await expect(alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 20, schichtId: null, besonderheit: true, fahrzeugId: fz4.id,
    }))).rejects.toThrow();
  });
});

// ============================================================
//  ③ ÜBERGABE — le protocole signé déplace la responsabilité, tracé.
// ============================================================
describe("③ Fuhrpark · Übergabe — le protocole signé, aller puis retour", () => {
  it("protokollAnlegen (uebernahme) signe la remise, met à jour le conducteur", async () => {
    const S0 = await fuhrparkRepository.uebersicht();
    const km0 = (S0.protokolle || []).filter((p) => p.fahrzeugId === FZ2.id)
      .reduce((m, p) => Math.max(m, +p.km || 0), 0);
    const p = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.protokollAnlegen({
      fahrzeugId: FZ2.id, maId: t02().id, maName: t02().name, art: "uebernahme",
      km: km0 + 100, tank: "voll", zustand: "gut", unterschriftId: "vt10f-g4-sig-1",
      bedingungenOk: true, schaedenUebernahme: true,
    }));
    expect(p.id).toBeTruthy();
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((f) => f.id === FZ2.id).mitarbeiterId).toBe(t02().id);
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "fahrzeug_uebernommen" && e.ref === p.id)).toBe(true);
  });

  it("protokollAnlegen (rueckgabe) rend le véhicule — seul le conducteur courant ou le Fuhrpark signe", async () => {
    const S0 = await fuhrparkRepository.uebersicht();
    const km0 = (S0.protokolle || []).filter((p) => p.fahrzeugId === FZ2.id)
      .reduce((m, p) => Math.max(m, +p.km || 0), 0);
    const p = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.protokollAnlegen({
      fahrzeugId: FZ2.id, maId: t02().id, maName: t02().name, art: "rueckgabe",
      km: km0 + 50, tank: "halb", zustand: "gut", unterschriftId: "vt10f-g4-sig-2",
    }));
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((f) => f.id === FZ2.id).mitarbeiterId,
      "après Rückgabe, plus personne n'est titulaire").toBeNull();
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "fahrzeug_zurueckgegeben" && e.ref === p.id)).toBe(true);
  });

  it("un TIERS ne peut pas signer la Rückgabe d'un véhicule qui n'est pas le sien", async () => {
    // le véhicule FZ reste tenu par T02 (bloc ①) : un tiers tente la Rückgabe
    // en son nom. C'est le scénario EXACT de Q58 — « un tiers scannait le QR
    // (self-service, sans le Fuhrpark-Manager) et la voiture changeait de main
    // au dossier » : l'homme qui scanne n'a pas de profil Dispo, donc la garde
    // de domaine (lib/torwache.js, 17.09) se tait pour lui — et c'est bien la
    // règle de Proprietaire, « seul le conducteur courant ou le rôle Fuhrpark »,
    // qui doit l'arrêter.
    await expect(alsAkteur({ name: "VT10F-G4 Tiers", drole: "mitarbeiter" },
      () => fuhrparkRepository.protokollAnlegen({
        fahrzeugId: FZ.id, maId: "vt10f-g4-tiers", maName: "VT10F-G4 Tiers",
        art: "rueckgabe", km: 999999, tank: "leer", zustand: "unbekannt",
        unterschriftId: "vt10f-g4-sig-x", rolle: "mitarbeiter",
      }))).rejects.toThrow(/Nur der aktuelle Fahrer/);
    // …et un profil Dispo étranger au Fuhrpark n'arrive même pas jusque-là :
    // le domaine le refuse devant le magasin, en nommant le droit qui manque.
    await expect(alsAkteur(AKT_FREMD, () => fuhrparkRepository.protokollAnlegen({
      fahrzeugId: FZ.id, maId: "vt10f-g4-tiers", maName: "VT10F-G4 Tiers",
      art: "rueckgabe", km: 999999, tank: "leer", zustand: "unbekannt",
      unterschriftId: "vt10f-g4-sig-y", rolle: "statistiker",
    }))).rejects.toThrow(/Fuhrpark/);
  });
});

// ============================================================
//  ④ PANNE — signalement, estimation, remontée, résolution.
// ============================================================
describe("④ Fuhrpark · Panne — le cycle du signalement à la résolution", () => {
  it("panneMelden (T02) ouvre l'événement ; panneStatusSetzen le fait avancer", async () => {
    const ev = await alsAkteur(t02(), () => fuhrparkRepository.panneMelden({
      fahrzeugId: FZ.id, maId: t02().id, maName: t02().name,
      beschreibung: "VT10F-G4 bruit moteur au démarrage",
    }));
    expect(ev.panneStatus).toBe("gemeldet");
    const geschaetzt = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.panneStatusSetzen(ev.id, {
      panneStatus: "geschaetzt", kosten: 340,
    }));
    expect(geschaetzt.panneStatus).toBe("geschaetzt");
    expect(geschaetzt.kosten).toBe(340);
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "panne_gemeldet" && e.ref === ev.id)).toBe(true);
    expect(verlauf.some((e) => e.aktion === "panne_status_gesetzt" && e.ref === ev.id)).toBe(true);
  });

  it("panneStatusSetzen refuse « an_leitung » sans estimation préalable des coûts", async () => {
    const ev = await alsAkteur(t02(), () => fuhrparkRepository.panneMelden({
      fahrzeugId: FZ.id, maId: t02().id, maName: t02().name,
      beschreibung: "VT10F-G4 pneu crevé",
    }));
    await expect(alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.panneStatusSetzen(ev.id, {
      panneStatus: "an_leitung",
    }))).rejects.toThrow(/Kosten/);
  });
});

// ============================================================
//  ⑤ KFZ-KOSTEN — le ledger qui remonte à la Statistik/Verwaltung.
// ============================================================
describe("⑤ Fuhrpark · Kfz-Kosten — la position d'argent, posée et tracée", () => {
  it("kfzKostenSpeichern pose une position, relue par uebersicht()", async () => {
    const pos = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.kfzKostenSpeichern({
      art: "versicherung", fahrzeugId: FZ.id, bezeichnung: "VT10F-G4 Kfz-Versicherung",
      betrag: 120.5, datum: "2026-09-25",
    }));
    const S = await fuhrparkRepository.uebersicht();
    expect(S.kfzKosten.some((k) => k.id === pos.id && k.betrag === 120.5)).toBe(true);
    const verlauf = await verlaufListe("fuhrpark");
    expect(verlauf.some((e) => e.aktion === "kfz_kosten_erfasst" && e.ref === pos.id)).toBe(true);
  });

  it("kfzKostenSpeichern refuse un montant négatif — la garde avant l'écriture", async () => {
    await expect(alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.kfzKostenSpeichern({
      art: "reparatur", fahrzeugId: FZ.id, betrag: -50, datum: "2026-09-25",
    }))).rejects.toThrow();
  });
});

// ============================================================
//  NEGATIVE RIGHTS (§5) — le droit retiré refuse À LA PORTE.
// ============================================================
describe("NEGATIVE RIGHTS · Fuhrpark — un mauvais acteur est refusé au repository", () => {
  it("zuordnen refuse un rôle sans droit d'écriture Fuhrpark — même verrou que l'écran", async () => {
    await expect(fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, mitarbeiterId: t02().id, mitarbeiterName: t02().name,
      akteur: AKT_FREMD.name, rolle: "statistiker",
      schreibRechte: { fuhrpark: ["verwaltung"] },
    })).rejects.toThrow(/Kein Schreibrecht/);
  });

  it("le même geste réussit une fois le droit rendu (pas de F5 nécessaire)", async () => {
    const r = await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name,
      akteur: AKT_FUHRPARK.name, rolle: "fuhrpark",
      schreibRechte: { fuhrpark: ["fuhrpark", "verwaltung"] },
    });
    expect(r.mitarbeiterId).toBe(t02().id);
  });
});
