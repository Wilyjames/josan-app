// ============================================================
//  VT10F · G5 · MODULE 26 — UNTERKUNFT (Vertrag, Belegung, Zahlung,
//  Konflikt, Problem, Leerstand).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 26). Bancs sur les
//  PORTES (grep de src/modules/unterkunft/repository.js), fixtures posées
//  par ce banc lui-même (une maison, un contrat) sous un acteur nommé
//  (`AKTEURE` du monde partagé), dans le monde partagé VT10F.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository,
  unterkunftProblemMelden,
} from "../../../modules/unterkunft/repository.js";
import { sollIstLeerstand } from "../../../modules/unterkunft/logic.js";
import { weltBauen, alsAkteur, AKTEURE, maVon } from "../welt/welt.js";

const t05 = () => maVon("t05");
const t06 = () => maVon("t06");

let HAUS = null;
let VERTRAG = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① UNTERKUNFT + VERTRAG — la maison existe, le loyer est cadré.
// ============================================================
describe("① Unterkunft · Vertrag — un logement et son contrat se posent par la porte", () => {
  it("anlegen crée la maison, avec ses lits nommés", async () => {
    HAUS = await alsAkteur(AKTEURE.unterkunft, () => unterkunftRepository.anlegen({
      name: "VT10F-G5 Haus B01", adresse: "Baustelle B01", plaetze: 4,
      kostenMonat: 800, betten: ["B1", "B2", "B3", "B4"],
    }, AKTEURE.unterkunft.name));
    expect(HAUS.id).toBeTruthy();
    expect(HAUS.betten).toHaveLength(4);
  });

  it("unterkunftVertragRepository.anlegen cadre le loyer — beenden ne le supprime pas (règle 13)", async () => {
    VERTRAG = await alsAkteur(AKTEURE.unterkunft, () => unterkunftVertragRepository.anlegen({
      unterkunftId: HAUS.id, partner: "VT10F-G5 Vermieter", von: "2026-09-01",
      betrag: 800, nebenkosten: 50,
    }, AKTEURE.unterkunft.name));
    expect(VERTRAG.status).toBe("Aktiv");
    const beendet = await alsAkteur(AKTEURE.unterkunft, () => unterkunftVertragRepository.beenden(
      VERTRAG.id, "2026-12-31", AKTEURE.unterkunft.name, "VT10F-G5 fin de test"));
    expect(beendet.status).toBe("Beendet");
    const liste = await unterkunftVertragRepository.liste();
    expect(liste.find((v) => v.id === VERTRAG.id), "un contrat terminé reste lisible, pas supprimé").toBeTruthy();
    // remis actif pour la suite du banc (Zahlung a besoin d'un contrat vivant)
    VERTRAG = await alsAkteur(AKTEURE.unterkunft, () => unterkunftVertragRepository.wiederOeffnen(
      VERTRAG.id, "VT10F-G5 réouverture pour la suite du banc", AKTEURE.unterkunft.name));
    expect(VERTRAG.status).toBe("Aktiv");
  });
});

// ============================================================
//  ② BELEGUNG + KONFLIKT — Regel 15 : alerte, jamais blocage.
// ============================================================
describe("② Unterkunft · Belegung/Konflikt — un lit double alerte, ne bloque pas", () => {
  it("belegen (T05, B3) réussit sans conflit", async () => {
    const r = await alsAkteur(AKTEURE.unterkunft, () => unterkunftRepository.belegen(HAUS.id, {
      maId: t05().id, name: t05().name, von: "2026-09-25", bis: "2026-10-10", bett: "B3",
    }, AKTEURE.unterkunft.name));
    expect(r.bettKonflikte).toHaveLength(0);
  });

  it("un second belegen sur B3, mêmes nuits (T06) : la maison ENREGISTRE et ALERTE (règle 15)", async () => {
    const r = await alsAkteur(AKTEURE.unterkunft, () => unterkunftRepository.belegen(HAUS.id, {
      maId: t06().id, name: t06().name, von: "2026-09-27", bis: "2026-10-05", bett: "B3",
    }, AKTEURE.unterkunft.name));
    expect(r.bettKonflikte.length, "le lit B3 est déjà pris ces nuits-là — conflit détecté").toBeGreaterThan(0);
    const liste = await unterkunftRepository.liste();
    const u = liste.find((x) => x.id === HAUS.id);
    expect(u.belegungen.some((b) => b.maId === t06().id),
      "règle 15 : le séjour est quand même enregistré, pas bloqué").toBeTruthy();
    const verlauf = await verlaufListe("unterkunft");
    expect(verlauf.some((e) => e.aktion === "bett_doppelt_belegt"),
      "l'alerte est tracée au Verlauf, motivée « Warnung, keine Sperre »").toBeTruthy();
  });
});

// ============================================================
//  ③ ZAHLUNG — Soll planifié, Ist encaissé, correction motivée.
// ============================================================
describe("③ Unterkunft · Zahlung — Soll/Ist, corrigible mais jamais muette", () => {
  it("planErzeugen pose l'échéance de septembre, erfassen encaisse un acompte", async () => {
    const plan = await alsAkteur(AKTEURE.unterkunft, () => unterkunftZahlungRepository.planErzeugen(
      VERTRAG.id, "2026-09", AKTEURE.unterkunft.name));
    expect(plan.length).toBeGreaterThan(0);
    const z = plan.find((p) => p.monat === "2026-09");
    const encaisse = await alsAkteur(AKTEURE.unterkunft, () => unterkunftZahlungRepository.erfassen(
      z.id, { betrag: 400 }, AKTEURE.unterkunft.name));
    expect(encaisse.betragIst).toBe(400);
  });

  it("korrigieren refuse sans motif — un euro ne change jamais en silence", async () => {
    const alle = await unterkunftZahlungRepository.liste();
    const z = alle.find((p) => p.vertragId === VERTRAG.id && p.monat === "2026-09");
    await expect(alsAkteur(AKTEURE.unterkunft, () => unterkunftZahlungRepository.korrigieren(
      z.id, { betragIst: 450 }, "", AKTEURE.unterkunft.name))).rejects.toThrow(/Pflicht/i);
  });
});

// ============================================================
//  ④ PROBLEM — signalé, tracé, porté aux trois bons profils.
// ============================================================
describe("④ Unterkunft · Problem — un signalement laisse une trace et une cloche", () => {
  it("unterkunftProblemMelden refuse sans texte, trace avec texte", async () => {
    await expect(unterkunftProblemMelden({ unterkunftId: HAUS.id, text: "" }, AKTEURE.unterkunft.name))
      .rejects.toThrow(/Pflicht/i);
    await unterkunftProblemMelden({ unterkunftId: HAUS.id, text: "VT10F-G5 chauffage en panne" }, AKTEURE.unterkunft.name);
    const verlauf = await verlaufListe("unterkunft");
    expect(verlauf.some((e) => e.aktion === "problem_gemeldet" && e.ref === HAUS.id)).toBeTruthy();
  });
});

// ============================================================
//  ⑤ LEERSTAND — Soll · Ist · Genutzt · Leerstand, §13 du concept.
// ============================================================
describe("⑤ Unterkunft · Leerstand — la capacité inutilisée se chiffre", () => {
  it("sollIstLeerstand rend un Leerstand en % ET en € (2 lits sur 4 vides = 50 %)", () => {
    const r = sollIstLeerstand({ soll: 800, ist: 800, kapazitaet: 4, tatsaechlich: 2 });
    expect(r.genutzt, "2/4 occupés").toBe(50);
    expect(r.leerstand, "2/4 vides").toBe(50);
    expect(r.leerstandKosten, "la moitié du loyer paie du vide").toBe(400);
    expect(r.genutztKosten + r.leerstandKosten, "les deux parts referment le Ist").toBe(800);
  });
});

// ============================================================
//  ⑥ NEGATIVE RIGHT — un mauvais acteur est refusé à la frontière.
// ============================================================
describe("⑥ Unterkunft · droit — nachfassBestaetigen refuse hors du domaine unterkunft", () => {
  it("un acteur « statistiker » est refusé, sans écrire", async () => {
    const liste = await unterkunftRepository.liste();
    const u = liste.find((x) => x.id === HAUS.id);
    const belegungId = u.belegungen[0].id;
    await expect(unterkunftRepository.nachfassBestaetigen(HAUS.id, belegungId,
      { akteur: AKTEURE.statistiker.name, rolle: "statistiker" })).rejects.toThrow(/Nur die Unterkunft/i);
  });
});
