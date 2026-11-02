// ============================================================
//  03.09.2026 — R13 UNTERKUNFT · BATTERIE V10, RUBRIQUES A2, A11, A13.
//
//  A2 · UN CHIFFRE SUIVI DE BOUT EN BOUT — « Un loyer suivi : le contrat,
//       la carte, le paiement (partiel puis solde, l.225), le KPI,
//       l'export, les statistiques (frontiere R19) ; au centime. »
//  A11 · L'ARGENT — « La maison est un cout qui remonte (45) : habitee
//       n'est pas vide (n327), l'export dit TOUT (n280), le KPI dit la
//       part vide (l.224), JE KOPF a un denominateur (l.231). »
//  A13 · LA TRACE — « Qui a loge qui, qui a paye, qui a corrige (n176 :
//       corriger est un droit) ; la cloche dit QUOI completer et OU
//       (168, paragraphe 39). »
//
//  TOUT PASSE PAR LES PORTES REELLES : magasin en memoire (lib/storage
//  MEM/DEMO), ecriture par les repositories du module, relecture par
//  leurs `liste()`, journal universel lu par `verlaufListe`, et le
//  collecteur de la Statistik (`kostenAusUnterkunft`) pour la frontiere
//  R19 prouvee du cote voisin.
//
//  Le chiffre du banc est CHOISI POUR NE PAS TOMBER ROND : 900,00 +
//  100,25 = 1 000,25 EUR, et le versement partiel vaut 400,10 — un
//  arrondi qui glisse se voit au centime, jamais sur des nombres ronds.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository, unterkunftZahlungRepository } from "../repository.js";
import { sollKostenMonat, zahlungStatus, zahlungVorgabe, zahlungDifferenz,
  zahlungsStand, aufteilungJeBaustelle, unterkunftImpakt, koepfeAm,
  monatsKostenAm, verschwendung } from "../logic.js";
// FRONTIERE R19 — la meme question, posee de l'autre cote.
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const AKTEUR = "P-R13-VERWALTUNG";
const MONAT = "2026-09";
const MIETE = 900, NEBEN = 100.25, SOLL = 1000.25;

const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };
const cent = (x) => Math.round(x * 100);

beforeEach(() => {
  leereDenSpeicher();
  setDemo(true);
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});

/** La maison + son contrat, poses par les VRAIES portes d'ecriture. */
async function hausMitVertrag({ name = "P-R13-A2-HAUS", plaetze = 4,
  baustelle = "P-R13-BAU-A" } = {}) {
  const u = await unterkunftRepository.anlegen({ name, typ: "Wohnung",
    adresse: "P-R13-Str. 2, 67059 Ludwigshafen", baustelle, plaetze }, AKTEUR);
  const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
    partner: "P-R13-Vermieter", von: "2026-09-01", bis: "",
    betrag: MIETE, nebenkosten: NEBEN }, AKTEUR);
  return { u, v };
}

// ------------------------------------------------------------
//  A2 — LE MEME EURO, DE LA SIGNATURE DU CONTRAT A LA STATISTIK.
// ------------------------------------------------------------
describe("R13 · A2 — un loyer suivi de bout en bout, au centime", () => {
  it("① le contrat fait le Soll du mois — Miete + Nebenkosten, pas un centime de moins", async () => {
    const { u, v } = await hausMitVertrag();
    const [unterkuenfte, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const haus = unterkuenfte.find((x) => x.id === u.id);
    expect(v.betrag + v.nebenkosten).toBe(SOLL);
    expect(sollKostenMonat(haus, vertraege, MONAT)).toBe(SOLL);
    expect(monatsKostenAm(haus, vertraege, `${MONAT}-15`)).toBe(SOLL);
  });

  it("② le plan d'echeances porte le MEME chiffre que le contrat", async () => {
    const { v } = await hausMitVertrag();
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    const zahlungen = await unterkunftZahlungRepository.liste();
    const sept = zahlungen.find((z) => z.monat === MONAT);
    expect(sept).toBeTruthy();
    expect(sept.betragSoll).toBe(SOLL);
    expect(sept.betragIst).toBe(0);
    expect(sept.id).toBe(`uz:${v.id}:${MONAT}`);   // regle 19 : id deterministe
  });

  it("③ VERSEMENT PARTIEL puis SOLDE : la boite propose le RESTE, jamais le SOLL (l.225)", async () => {
    const { v } = await hausMitVertrag();
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    const id = `uz:${v.id}:${MONAT}`;

    // Avant tout versement : le reste EST le Soll.
    let z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(zahlungVorgabe(z)).toBe(SOLL);

    // Acompte de 400,10 EUR.
    await unterkunftZahlungRepository.erfassen(id, { betrag: 400.10 }, AKTEUR);
    z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(z.betragIst).toBe(400.10);
    expect(zahlungStatus(z, `${MONAT}-20`)).toBe("Teilbezahlt");
    expect(zahlungVorgabe(z)).toBe(600.15);        // 1000,25 − 400,10, au centime
    expect(cent(zahlungDifferenz(z))).toBe(cent(SOLL) - cent(400.10));

    // Le solde, propose par l'ecran lui-meme.
    await unterkunftZahlungRepository.erfassen(id, { betrag: zahlungVorgabe(z) }, AKTEUR);
    z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(cent(z.betragIst)).toBe(cent(SOLL));    // 100 025 centimes, exact
    expect(zahlungStatus(z, `${MONAT}-20`)).toBe("Bezahlt");
    expect(zahlungVorgabe(z)).toBe(0);             // plus rien a payer
  });

  it("④ un mois SOLDE mis « In Klaerung » ne repropose plus le loyer entier (defaut du 02.09, repare)", async () => {
    const { v } = await hausMitVertrag();
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    const id = `uz:${v.id}:${MONAT}`;
    await unterkunftZahlungRepository.erfassen(id, { betrag: SOLL }, AKTEUR);
    await unterkunftZahlungRepository.klaerung(id, true, AKTEUR, "P-R13-Nebenkostenstreit");
    const z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    // La DECISION prime sur les montants — le statut le dit…
    expect(zahlungStatus(z, `${MONAT}-20`)).toBe("In Klärung");
    // …et la valeur proposee reste 0 : le geste ne peut plus doubler l'encaissement.
    expect(zahlungVorgabe(z)).toBe(0);
  });

  it("⑤ le compteur d'impayes dit le MEME reste, par la meme arithmetique", async () => {
    const { u, v } = await hausMitVertrag();
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:${MONAT}`, { betrag: 400.10 }, AKTEUR);
    const [unterkuenfte, vertraege, zahlungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZahlungRepository.liste()]);
    const haus = unterkuenfte.find((x) => x.id === u.id);
    const stand = zahlungsStand(haus, MONAT, zahlungen, vertraege);
    const zeile = stand.zeilen.find((z) => z.monat === MONAT);
    expect(zeile).toMatchObject({ soll: SOLL, ist: 400.10, status: "teilweise" });
    expect(stand.summeOffen).toBe(600.15);
  });

  it("⑥ FRONTIERE R19 — le meme euro arrive a la Statistik, reparti et boucle au centime", async () => {
    const { u, v } = await hausMitVertrag();
    // Toute la maison logee tout le mois : la part utilisee vaut 100 %.
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: `${MONAT}-01`, bis: `${MONAT}-30`,
      geplant: 4, tatsaechlich: 4 }, AKTEUR);
    const [unterkuenfte, vertraege, zuordnungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZuordnungRepository.liste()]);
    const haus = unterkuenfte.find((x) => x.id === u.id);

    const teilung = aufteilungJeBaustelle({ unterkunft: haus, zuordnungen,
      monat: MONAT, vertraege });
    expect(teilung.betragMonat).toBe(SOLL);
    expect(cent(teilung.teile.reduce((s, t) => s + t.betrag, 0))
      + cent(teilung.leerstand.betrag)).toBe(cent(SOLL));

    // Le voisin R19 lit la MEME source et rend le MEME total.
    const posten = kostenAusUnterkunft({ unterkuenfte }, { bisMonat: MONAT,
      unterkunftZuordnungen: zuordnungen, unterkunftVertraege: vertraege });
    const meine = posten.filter((p) => p.quelleId === haus.id && p.datum === `${MONAT}-01`);
    expect(meine.length).toBeGreaterThan(0);
    expect(meine.reduce((s, p) => s + cent(p.betrag), 0)).toBe(cent(SOLL));
    expect(meine.every((p) => p.kategorie === "unterkunft" && p.quelle === "unterkunft")).toBe(true);
    // Chaque euro nomme son chantier ou se declare Leerstand — jamais un orphelin muet.
    for (const p of meine) expect(p.baustelle || p.leerstand === true).toBeTruthy();
    expect(v.id).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  A11 — L'ARGENT DES MAISONS.
// ------------------------------------------------------------
describe("R13 · A11 — la maison est un cout qui remonte (Wortlaut 45)", () => {
  it("① n327 — une maison HABITEE par le seul modele legacy n'est PAS declaree vide en argent", async () => {
    const { u } = await hausMitVertrag({ name: "P-R13-A11-LEGACY", plaetze: 4 });
    // Une occupation a l'ancienne (Belegung), AUCUNE Zuordnung.
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-1", name: "P-R13-Mann", von: `${MONAT}-01`, bis: `${MONAT}-30` }, AKTEUR);
    const [unterkuenfte, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const haus = unterkuenfte.find((x) => x.id === u.id);
    const teilung = aufteilungJeBaustelle({ unterkunft: haus, zuordnungen: [],
      monat: MONAT, vertraege });
    // La vacance n'est PAS totale : une tete dort ici, l'argent le sait.
    expect(teilung.leerstand.anteil).toBeLessThan(1);
    expect(teilung.leerstand.betrag).toBeLessThan(SOLL);
    expect(teilung.naechtePlaetze).toBeGreaterThan(0);
    // …et la meme maison compte bien une tete pour l'autre autorite.
    expect(koepfeAm(haus, `${MONAT}-15`, [])).toBe(1);
  });

  it("② l.224 — le KPI rend la PART vide, pas la totalite du loyer", async () => {
    const { u } = await hausMitVertrag({ name: "P-R13-A11-HALB", plaetze: 4 });
    // Deux places sur quatre, tout le mois : la moitie exactement.
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: `${MONAT}-01`, bis: `${MONAT}-30`,
      geplant: 2, tatsaechlich: 2 }, AKTEUR);
    const [unterkuenfte, vertraege, zuordnungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZuordnungRepository.liste()]);
    const haus = unterkuenfte.find((x) => x.id === u.id);
    const t = aufteilungJeBaustelle({ unterkunft: haus, zuordnungen, monat: MONAT, vertraege });
    expect(t.leerstand.anteil).toBeCloseTo(0.5, 2);
    expect(t.leerstand.betrag).toBeGreaterThan(0);
    expect(t.leerstand.betrag).toBeLessThan(SOLL);          // JAMAIS le loyer entier
    expect(cent(t.teile.reduce((s, x) => s + x.betrag, 0)) + cent(t.leerstand.betrag))
      .toBe(cent(SOLL));
  });

  it("③ l.231 — sans tete, aucun ratio « je Kopf » n'est prononce : le KPI rend null", async () => {
    const { u } = await hausMitVertrag({ name: "P-R13-A11-LEER", plaetze: 4 });
    const [unterkuenfte, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const impakt = unterkunftImpakt(unterkuenfte, `${MONAT}-15`, [], vertraege);
    expect(impakt.koepfe).toBe(0);
    expect(impakt.jeKopf).toBeNull();                       // pas de ratio sans denominateur
    expect(impakt.gesamtMiete).toBe(SOLL);
    expect(impakt.leerKosten).toBe(SOLL);                   // le loyer est chiffre, et dit vide
    // Le REPERAGE dit la phrase juste, et ne prononce jamais « je Kopf » ici.
    const w = verschwendung(unterkuenfte, { datum: `${MONAT}-15`, vertraege });
    const meine = JSON.stringify(w).toLowerCase();
    expect(meine).toContain("niemanden");
    expect(u.id).toBeTruthy();
  });

  it("④ n280 — l'export dit TOUT : la part imputee ET la part que personne ne prend", async () => {
    const { u } = await hausMitVertrag({ name: "P-R13-A11-EXPORT", plaetze: 4 });
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: `${MONAT}-01`, bis: `${MONAT}-30`,
      geplant: 2, tatsaechlich: 2 }, AKTEUR);
    const [unterkuenfte, vertraege, zuordnungen] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
      unterkunftZuordnungRepository.liste()]);
    const posten = kostenAusUnterkunft({ unterkuenfte }, { bisMonat: MONAT,
      unterkunftZuordnungen: zuordnungen, unterkunftVertraege: vertraege });
    const meine = posten.filter((p) => p.quelleId === u.id && p.datum === `${MONAT}-01`);
    // Deux lignes : la part du chantier, et le Leerstand VISIBLE (jamais reparti en douce).
    expect(meine.some((p) => p.baustelle === "P-R13-BAU-A")).toBe(true);
    const leer = meine.find((p) => p.leerstand === true);
    expect(leer).toBeTruthy();
    expect(leer.wirkung).toBe("nicht_umlegen");
    expect(leer.baustelle).toBeNull();
    // Rien ne s'evapore : la somme des lignes exportees vaut le loyer du mois.
    expect(meine.reduce((s, p) => s + cent(p.betrag), 0)).toBe(cent(SOLL));
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE (garde n158 : aucune ecriture sans Verlauf).
// ------------------------------------------------------------
describe("R13 · A13 — qui a loge qui, qui a paye, qui a corrige", () => {
  it("① les six gestes d'argent et de logement laissent chacun SA ligne, avec auteur et role", async () => {
    const { u, v } = await hausMitVertrag({ name: "P-R13-A13-HAUS" });
    const b = await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-9", name: "P-R13-Logierter", von: `${MONAT}-01`, bis: "" }, AKTEUR);
    // n176 : CORRIGER EST UN DROIT — la maison et la periode se corrigent.
    await unterkunftRepository.aendern(u.id, { plaetze: 6 }, AKTEUR);
    await unterkunftRepository.belegungAendern(u.id, b.id, { von: `${MONAT}-02` }, AKTEUR);
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:${MONAT}`, { betrag: 400.10 }, AKTEUR);

    const log = await verlaufListe("unterkunft");
    const par = (aktion) => log.find((e) => e.aktion === aktion);
    for (const aktion of ["angelegt", "vertrag_angelegt", "belegt", "geaendert",
      "belegung_geaendert", "zahlung_geplant", "zahlung_erfasst"]) {
      const e = par(aktion);
      expect(e, `aucune trace « ${aktion} »`).toBeTruthy();
      expect(e.akteur).toBe(AKTEUR);
      expect(e.rolle).toBe("Verwaltung");
      expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it("② la trace du logement NOMME l'homme et sa periode ; celle du paiement, le mois et l'euro", async () => {
    const { u, v } = await hausMitVertrag({ name: "P-R13-A13-NAMEN" });
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-7", name: "P-R13-Wer", von: `${MONAT}-03`, bis: `${MONAT}-20` }, AKTEUR);
    await unterkunftZahlungRepository.planErzeugen(v.id, MONAT, AKTEUR);
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:${MONAT}`, { betrag: 400.10 }, AKTEUR);
    const log = await verlaufListe("unterkunft");
    const belegt = log.find((e) => e.aktion === "belegt");
    expect(belegt.details.wer).toBe("P-R13-Wer");
    expect(belegt.details.von).toBe(`${MONAT}-03`);
    expect(belegt.details.bis).toBe(`${MONAT}-20`);
    const zahlung = log.find((e) => e.aktion === "zahlung_erfasst");
    expect(zahlung.details.monat).toBe(MONAT);
    expect(zahlung.details.betrag).toBe(400.10);
    // ancien -> nouveau, comme le cahier §1 l'exige.
    expect(zahlung.vorher).toBe("0");
    expect(zahlung.nachher).toBe("400.1");
  });

  it("③ une correction MOTIVEE garde son motif : la fin d'un contrat et la fin d'une Zuordnung", async () => {
    const { u, v } = await hausMitVertrag({ name: "P-R13-A13-GRUND" });
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: `${MONAT}-01`, bis: "", geplant: 2 }, AKTEUR);
    await unterkunftZuordnungRepository.beenden(z.id, `${MONAT}-15`, AKTEUR, "P-R13-Baustelle verkuerzt");
    await unterkunftVertragRepository.beenden(v.id, `${MONAT}-30`, AKTEUR, "P-R13-Kuendigung");
    const log = await verlaufListe("unterkunft");
    expect(log.find((e) => e.aktion === "zuordnung_beendet").grund).toBe("P-R13-Baustelle verkuerzt");
    expect(log.find((e) => e.aktion === "vertrag_beendet").grund).toBe("P-R13-Kuendigung");
  });
});
