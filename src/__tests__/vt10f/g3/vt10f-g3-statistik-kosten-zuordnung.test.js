// ============================================================
//  VT10F · G3 · STATISTIK ② — KOSTEN-ZUORDNUNG, EIGENE KOSTEN, DEFIZIT-ANALYSE
//
//  Contrat (docs/AUTOPILOT/VT10F/CONTRAT.md) : Kosten-Zuordnung
//  Vorschlag/manuell/ablehnen/pauschal/Reset ; eigene Kosten ;
//  Defizit-Analyse — module 24 Statistik/Wirtschaft, profil Statistiker.
//
//  ON AGIT PAR LES PORTES : `statistikRepository.zuordnungSetzen` /
//  `zuordnungenEntscheiden` / `zuordnungenZuruecksetzen` /
//  `eigeneKostenSpeichern` / `eigeneKostenLoeschen` /
//  `eigeneKostenWiederherstellen`, avec l'acteur ET le rôle du Statistiker.
//  Chaque geste est vérifié à trois niveaux (§1 du contrat) : Expected,
//  Actual, et Verlauf/Audit (`verlaufListe("statistik")`).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { vi } from "vitest";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { defizitAnalyse, POSTEN } from "../../../modules/statistik/logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { weltBauen, alsAkteur, AKTEURE, baustelleName, DATENSATZ } from "../welt/welt.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const PROJEKTMANAGER = { name: "VT10F Projektmanager · Beweis G3", drole: "projektmanager" };

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 9, 5), toFake: ["Date"] });
  await weltBauen();
});
afterAll(() => vi.useRealTimers());

// ============================================================
//  ① UNE POSITION EIGENE KOSTEN, DE BOUT EN BOUT
// ============================================================
describe("les Eigene Kosten du Statistiker — saisir, corriger, jeter, revenir", () => {
  it("Erfassen : entre PAR LA PORTE, porte sa catégorie, et laisse sa trace", async () => {
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "fremdleistung", bezeichnung: "VT10F G3 — Fremdleistung B03",
      betrag: 1500, datum: "2026-10-05", baustelle: baustelleName("B03"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    expect(pos.betrag).toBe(1500);
    expect(pos.kategorie).toBe("fremdleistung");
    expect(pos.eigen).toBe(true);
    expect(pos.erstelltRolle).toBe("statistiker");
    const v = await verlaufListe("statistik");
    const e = (v || []).find((x) => x.aktion === "eigene_kosten_erfasst" && x.ref === pos.id);
    expect(e, "un euro qui entre laisse une ligne de journal").toBeTruthy();
    expect(e.akteur).toBe(AKTEURE.statistiker.name);

    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
      pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "VT10F G3 — fin du test" }));
  });

  it("Löschen : mis de côté (papierkorb), pas jeté — puis Wiederherstellen ramène l'euro EXACT", async () => {
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "VT10F G3 — Material B02",
      betrag: 640, datum: "2026-10-06", baustelle: baustelleName("B02"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    const weg = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
      pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "VT10F G3 — corbeille" }));
    expect(weg.papierkorb).toBe(true);
    let S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten.some((x) => x.id === pos.id), "sortie de la rentabilité").toBe(false);
    expect(S.papierkorb.some((x) => x.id === pos.id), "gardée entière dans la corbeille").toBe(true);

    // Négatif : Löschen sans Grund refusé — le motif reste dans le Verlauf.
    const pos2 = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "VT10F G3 — Material B02 (2)",
      betrag: 100, datum: "2026-10-06", baustelle: baustelleName("B02"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenWiederherstellen(
      { id: pos2.id, akteur: AKTEURE.statistiker.name, drole: "statistiker", grund: "" })))
      .rejects.toThrow(/Grund/i);
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
      pos2.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "VT10F G3 — nettoyage" }));

    const revenu = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenWiederherstellen(
      { id: pos.id, akteur: AKTEURE.statistiker.name, drole: "statistiker", grund: "VT10F G3 — retour" }));
    expect(revenu.betrag).toBe(640);
    expect(revenu.kategorie).toBe("material");
    S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten.some((x) => x.id === pos.id), "revenue dans la rentabilité").toBe(true);
    expect(S.papierkorb.some((x) => x.id === pos.id), "n'est plus dans la corbeille").toBe(false);
  });

  it("garde négative : un Projektmanager ne peut pas saisir de Kosten", async () => {
    await expect(alsAkteur(PROJEKTMANAGER, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "intrus", betrag: 50, datum: "2026-10-06",
      akteur: PROJEKTMANAGER.name, drole: "projektmanager",
    }))).rejects.toThrow(/Schreibrechte|Kosten/i);
  });
});

// ============================================================
//  ② LA ZUORDNUNG D'UNE POSITION QUI REMONTE — vorschlag / manuell /
//     bestätigt / abgelehnt (→ pauschal) / reset
// ============================================================
describe("la Zuordnung d'un coût — les cinq états, chacun avec son Verlauf", () => {
  let kostenId = null;

  beforeEach(async () => {
    // Une position « à décider » : une Eigene Kosten toute neuve, sans
    // Baustelle — l'écran la présenterait en Vorschlag ouvert.
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "VT10F G3 Sonstiges", bezeichnung: "VT10F G3 — à décider",
      betrag: 300, datum: "2026-10-07", baustelle: null,
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    kostenId = pos.id;
  });

  it("manuell : affectée à UNE Baustelle nommée, tracée vorher/nachher", async () => {
    const res = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId, status: "manuell", baustelle: baustelleName("B01"),
      akteur: AKTEURE.statistiker.name, drole: "statistiker", datum: "2026-10-07",
    }));
    expect(res.status).toBe("manuell");
    expect(res.baustelle).toBe(baustelleName("B01"));
    const v = await verlaufListe("statistik");
    const e = (v || []).find((x) => x.aktion === "kosten_zuordnung" && x.ref === kostenId);
    expect(e.nachher).toMatch(/manuell/);
    expect(e.vorher).toMatch(/vorschlag/);
  });

  it("manuell SANS Baustelle : refusé — la Zuordnung n'a rien d'implicite", async () => {
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId, status: "manuell", baustelle: "",
      akteur: AKTEURE.statistiker.name, drole: "statistiker", datum: "2026-10-07",
    }))).rejects.toThrow(/Baustelle/i);
  });

  it("bestätigt (en masse) puis ablehnt (→ pauschal) — chacun avec son motif là où il est exigé", async () => {
    const ok = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: [kostenId], status: "bestaetigt",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    expect(ok.entschieden.map((x) => x.kostenId)).toContain(kostenId);
    let S = await statistikRepository.uebersicht();
    expect(S.zuordnungen[kostenId].status).toBe("bestaetigt");

    // Refuser SANS motif est refusé — l'argent qui quitte le chantier garde
    // toujours son pourquoi.
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: [kostenId], status: "abgelehnt", grund: "",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }))).rejects.toThrow(/Grund/i);

    const ab = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: [kostenId], status: "abgelehnt", grund: "VT10F G3 — hors chantier",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    expect(ab.entschieden.map((x) => x.kostenId)).toContain(kostenId);
    S = await statistikRepository.uebersicht();
    expect(S.zuordnungen[kostenId].status, "abgelehnt → pauschal").toBe("abgelehnt");
    expect(S.zuordnungen[kostenId].baustelle, "un rejet n'affecte AUCUNE Baustelle").toBeNull();
  });

  it("Reset (zurücksetzen en masse) : retour exact à « vorschlag », motif obligatoire", async () => {
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId, status: "manuell", baustelle: baustelleName("B02"),
      akteur: AKTEURE.statistiker.name, drole: "statistiker", datum: "2026-10-07",
    }));
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: [kostenId], grund: "",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }))).rejects.toThrow(/Grund/i);

    const res = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: [kostenId], grund: "VT10F G3 — reset",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    expect(res.zurueck.map((x) => x.kostenId)).toContain(kostenId);
    const S = await statistikRepository.uebersicht();
    expect(S.zuordnungen[kostenId], "vorschlag = aucune entrée").toBeUndefined();
    const v = await verlaufListe("statistik");
    const masse = (v || []).find((x) => x.aktion === "kosten_zuordnungen_zurueckgesetzt");
    expect(masse, "le geste d'ensemble a sa propre ligne").toBeTruthy();
  });

  it("garde négative : le rôle Projektmanager ne décide d'aucune Zuordnung de Kosten", async () => {
    await expect(alsAkteur(PROJEKTMANAGER, () => statistikRepository.zuordnungSetzen({
      kostenId, status: "manuell", baustelle: baustelleName("B01"),
      akteur: PROJEKTMANAGER.name, drole: "projektmanager", datum: "2026-10-07",
    }))).rejects.toThrow(/Schreibrechte|Kosten/i);
  });
});

// ============================================================
//  ③ LA DEFIZIT-ANALYSE — un vrai cas à détecter, sur B03
// ============================================================
describe("la Defizit-Analyse détecte B03 et NOMME ce qui a creusé le trou", () => {
  it("B03 est un déficit réel (Erlös posé, gewinn < 0) et l'analyse décompose ses postes", async () => {
    // La position qui pousse B03 dans le rouge — une Fremdleistung isolée,
    // par la porte du Statistiker, comme le cahier VT-LNS §16 le fait.
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "fremdleistung", bezeichnung: "VT10F G3 — Defizit-Test B03",
      betrag: 3000, datum: "2026-10-06", baustelle: baustelleName("B03"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    try {
      const { verwaltungRepository } = await import("../../../modules/verwaltung/repository.js");
      const { abgeleiteteKosten } = await import("../../../modules/statistik/sammler.js");
      const { rentabilitaetJeBaustelle } = await import("../../../modules/statistik/logic.js");
      const { sGet } = await import("../../../lib/storage.js");
      const { buildGeld, normFin } = await import("../../../lib/geld.js");
      const { planungRepository } = await import("../../../data/repositories/planung.js");
      const { kalenderSpielen } = await import("../welt/kalender.js");
      const { stammdatenLesenNorm } = await import("../welt/welt.js");

      await kalenderSpielen(DATENSATZ.periode.bis);
      const idx = await planungRepository.listWeeks();
      const weeks = [];
      for (const tag of idx || []) weeks.push(await planungRepository.readWeek(tag));
      const sd = await stammdatenLesenNorm();
      const fin = normFin(await sGet("state:finanzen", null));
      const geld = buildGeld({ weeks, stammdaten: sd }, fin, { ist: await sGet("state:ist", {}), fuelwk: {} });
      const u = await verwaltungRepository.uebersicht();
      const stat = await statistikRepository.uebersicht();
      const kostenPositionen = [
        ...abgeleiteteKosten({ material: await sGet("state:material", {}), fuelreq: await sGet("state:fuelreq", {}),
          verwaltung: u, fuhrpark: await sGet("state:fuhrpark", {}), unterkunft: await sGet("state:unterkunft", {}),
          mitarbeiter: sd.mitarbeiter,
          // Sans `bisMonat`, `kostenAusUnterkunft` ne rend RIEN (sammler.js).
          bisMonat: "2026-10" }),
        ...(u.kostenPositionen || []), ...(stat.eigeneKosten || []),
      ];
      const rent = rentabilitaetJeBaustelle({ einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: {},
        erloes: geld.erloes, lohnTeile: geld.lohnTeileBy, kostenPositionen, decisions: stat.zuordnungen,
        periode: "jahr", ankerIso: new Date(2026, 9, 15), einstellungen: stat.einstellungen });
      const z = rent.zeilen.find((r) => r.baustelle === baustelleName("B03"));
      expect(z.defizit, "B03 : rentable → déficitaire avec ce coût de plus").toBe(true);

      const a = defizitAnalyse(z, rent.zeilen);
      expect(a.defizit).toBe(true);
      expect(a.posten.map((p) => p.key).sort()).toEqual(POSTEN.map((p) => p.key).sort());
      expect(E2(a.posten.reduce((s, p) => s + p.wert, 0)), "S59 : la somme des postes = le total des Kosten")
        .toBe(E2(z.kosten));
      expect(a.massnahmen.length, "un levier chiffré, le plus lourd d'abord").toBeGreaterThan(0);
      expect(JSON.stringify(a), "le levier NOMME la Fremdleistung").toMatch(/[Ff]remdleistung/);
    } finally {
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
        pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "VT10F G3 — fin du test" }));
    }
  }, 60000);
});
