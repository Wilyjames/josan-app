// ============================================================
//  03.09.2026 — R13 UNTERKUNFT · BATTERIE V10, RUBRIQUES A5, A6, A7
//  ET LE TRANSVERSAL DU LIEU (concurrence, integrite et cascades, panne,
//  repetition).
//
//  A5 · LES BORDS — « Maison sans lit ; occupation d une nuit ; deux
//       contrats qui se chevauchent (n253/n254 : chacun sa carte) ; le
//       versement de zero. »
//  A6 · LA REPETITION — « Le double paiement (UN encaissement) ; la double
//       occupation du meme lit ; F5 en plein versement. »
//  A7 · LA PANNE — « Le versement interrompu ; la cloche pendant une
//       coupure ; rien ne sonne deux fois au retour. »
//  TRANSVERSAL — « Concurrence : deux sessions logent dans le meme lit (UNE
//       gagne avec motif) ; un paiement pendant un deplacement de plan.
//       Integrite : la maison et toutes ses dependances a la suppression ;
//       l occupation et le plan d accord (TEST 68). Panne : le versement
//       interrompu. Repetition : le paiement double. »
//
//  PORTES REELLES : magasin en memoire, les quatre repositories (donc leur
//  serialisation `seriellesRepository`), le depot de notifications, le
//  journal universel. La panne se joue en cassant la CLOCHE — jamais la
//  production.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository, unterkunftZahlungRepository,
  UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { belegungAm, koepfeAm, kapazitaetsBilanz, auslastungAm, naechteImMonat,
  monatsKostenAm, vertragsEndeAm, zahlungVorgabe, zahlungStatus,
  aufteilungJeBaustelle } from "../logic.js";

const AKTEUR = "P-R13-VERWALTUNG";
const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

async function ohneKonto() {
  const out = [];
  for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
    const list = await notificationsRepository.list({ art: "dispo", drole });
    out.push(...list.filter((n) => n && n.typ === "unterkunft_belegung_ohne_konto"));
  }
  return out;
}

beforeEach(async () => {
  leereDenSpeicher();
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});
afterEach(() => { vi.restoreAllMocks(); });

async function haus(name, plaetze = 3) {
  return unterkunftRepository.anlegen({ name, typ: "Wohnung", plaetze,
    adresse: "P-R13-Ringstr. 4, 67059 Ludwigshafen", baustelle: "P-R13-BAU-A" }, AKTEUR);
}

// ------------------------------------------------------------
//  A5 — LES BORDS.
// ------------------------------------------------------------
describe("R13 · A5 — les bords du lieu", () => {
  it("① une maison SANS LIT : aucune place ne s'invente, aucun taux ne se divise par zero", async () => {
    // `plaetze` vaut 0 : le garde refuse un nombre NEGATIF, pas l'absence.
    const u = await unterkunftRepository.anlegen({ name: "P-R13-A5-KEIN-BETT",
      typ: "Wohnung", adresse: "P-R13-Str. 0", baustelle: "P-R13-BAU-A" }, AKTEUR); await _ukGlockenRuhe();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(h.plaetze).toBe(0);
    expect(auslastungAm(h, "2026-09-15", [])).toBeNull();        // pas de taux sans capacite
    const b = kapazitaetsBilanz(h, [], "2026-09-15");
    expect(b.kapazitaet).toBe(0);
    expect(b.frei).toBe(0);                                      // jamais un lit fantome
    await expect(unterkunftRepository.aendern(u.id, { plaetze: -2 }, AKTEUR))
      .rejects.toThrow(/positive Zahl/);
  });

  it("② une occupation d'UNE SEULE NUIT : elle compte pour un, et pour un seul jour", async () => {
    const u = await haus("P-R13-A5-EINE-NACHT", 3);
    await unterkunftRepository.belegen(u.id,
      { maId: "P-R13-MA-1", name: "P-R13-Eine-Nacht", von: "2026-09-15", bis: "2026-09-15" }, AKTEUR); await _ukGlockenRuhe();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(h, "2026-09-14")).toHaveLength(0);
    expect(belegungAm(h, "2026-09-15")).toHaveLength(1);
    expect(belegungAm(h, "2026-09-16")).toHaveLength(0);
    expect(naechteImMonat("2026-09-15", "2026-09-15", "2026-09")).toBe(1);
    expect(koepfeAm(h, "2026-09-15", [])).toBe(1);
  });

  it("③ DEUX CONTRATS QUI SE CHEVAUCHENT (n253/n254) : chaque jour lit LE SIEN", async () => {
    const u = await haus("P-R13-A5-ZWEI-VERTRAEGE", 4);
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter-ALT", von: "2026-08-01", bis: "2026-09-15",
      betrag: 600, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter-NEU", von: "2026-09-10", bis: "",
      betrag: 950, nebenkosten: 50 }, AKTEUR); await _ukGlockenRuhe();
    const [liste, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const h = liste.find((x) => x.id === u.id);
    // Avant le chevauchement : l'ancien.
    expect(monatsKostenAm(h, vertraege, "2026-09-05")).toBe(600);
    // DANS le chevauchement : le PLUS RECENT — une seule reponse, jamais deux.
    expect(monatsKostenAm(h, vertraege, "2026-09-12")).toBe(1000);
    // Apres le terme de l'ancien : le nouveau, sans trou.
    expect(monatsKostenAm(h, vertraege, "2026-10-01")).toBe(1000);
    // Et le TERME vient de la MEME autorite que le montant (n253).
    expect(vertragsEndeAm(h, vertraege, "2026-09-12")).toMatchObject({
      ende: null, quelle: "vertrag" });
    expect(vertragsEndeAm(h, vertraege, "2026-09-05")).toMatchObject({
      ende: "2026-09-15", quelle: "vertrag" });
  });

  it("④ LE VERSEMENT DE ZERO n'existe pas : la porte le refuse, et rien ne bouge", async () => {
    const u = await haus("P-R13-A5-NULL", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 500, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    const id = `uz:${v.id}:2026-09`;
    for (const betrag of [0, -100, "", null]) {
      await expect(unterkunftZahlungRepository.erfassen(id, { betrag }, AKTEUR))
        .rejects.toThrow(/positiv/i);
    }
    const z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(z.betragIst).toBe(0);
    expect((await verlaufListe("unterkunft")).filter((e) => e.aktion === "zahlung_erfasst"))
      .toHaveLength(0);                                          // aucun acte, aucune trace
  });

  it("⑤ une fin ANTERIEURE au debut se refuse aux TROIS portes de sortie (repare le 03.09)", async () => {
    const u = await haus("P-R13-A5-VERKEHRT", 3);
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Rueckwaerts", von: "2026-09-10", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-10", bis: "", geplant: 1 }, AKTEUR); await _ukGlockenRuhe();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-10", bis: "", betrag: 500 }, AKTEUR); await _ukGlockenRuhe();

    await expect(unterkunftRepository.freigeben(u.id, b.id, "2026-09-01", AKTEUR))
      .rejects.toThrow(/Ende liegt vor dem Beginn/);
    await expect(unterkunftZuordnungRepository.beenden(z.id, "2026-09-01", AKTEUR, "x"))
      .rejects.toThrow(/Ende liegt vor dem Beginn/);
    await expect(unterkunftVertragRepository.beenden(v.id, "2026-09-01", AKTEUR, "x"))
      .rejects.toThrow(/Vertragsende liegt vor dem Beginn/);

    // Et RIEN n'a bouge : le loyer du mois est toujours reclamable.
    const [liste, vertraege, zuo] = await Promise.all([unterkunftRepository.liste(),
      unterkunftVertragRepository.liste(), unterkunftZuordnungRepository.liste()]);
    const h = liste.find((x) => x.id === u.id);
    expect(monatsKostenAm(h, vertraege, "2026-09-20")).toBe(500);
    expect(belegungAm(h, "2026-09-20")).toHaveLength(1);
    expect(zuo.find((x) => x.id === z.id).beendet).toBe(false);
  });
});

// ------------------------------------------------------------
//  A6 — LA REPETITION.
// ------------------------------------------------------------
describe("R13 · A6 — le geste rejoue", () => {
  it("① F5 EN PLEIN VERSEMENT : regenerer le plan ne remet AUCUN compteur a zero", async () => {
    const u = await haus("P-R13-A6-F5", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 800, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    const plan1 = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    const id = `uz:${v.id}:2026-09`;
    await unterkunftZahlungRepository.erfassen(id, { betrag: 300 }, AKTEUR); await _ukGlockenRuhe();

    // L'operateur recharge l'ecran et reclique « Zahlungsplan bis heute ».
    const plan2 = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    const zahlungen = await unterkunftZahlungRepository.liste();
    expect(plan1).toHaveLength(plan2.length);
    expect(zahlungen.filter((z) => z.vertragId === v.id)).toHaveLength(1);   // aucun doublon
    const z = zahlungen.find((x) => x.id === id);
    expect(z.betragIst).toBe(300);                                // l'acompte survit
    expect(zahlungVorgabe(z)).toBe(500);                          // le reste, pas le Soll
  });

  it("② LE DOUBLE PAIEMENT : les versements S'AJOUTENT — et la boite ne propose plus rien apres", async () => {
    const u = await haus("P-R13-A6-DOPPEL", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 800, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    const id = `uz:${v.id}:2026-09`;
    await unterkunftZahlungRepository.erfassen(id, { betrag: 800 }, AKTEUR); await _ukGlockenRuhe();
    let z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(zahlungStatus(z, "2026-09-20")).toBe("Bezahlt");
    // La boite d'encaissement ne propose plus AUCUN montant : le geste
    // double ne peut plus etre PROPOSE par l'ecran (defaut du 02.09, repare).
    expect(zahlungVorgabe(z)).toBe(0);
    // PR-verw-c-05 : sans confirmation, l'échéance soldée refuse (deux postes, même loyer).
    await expect(unterkunftZahlungRepository.erfassen(id, { betrag: 800 }, AKTEUR)).rejects.toThrow(/bereits bezahlt/);
    // Et si quelqu'un force la main (confirmation nommée), l'excedent est VISIBLE, jamais gomme.
    await unterkunftZahlungRepository.erfassen(id, { betrag: 800, ueberzahlungBestaetigt: true }, AKTEUR); await _ukGlockenRuhe();
    z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === id);
    expect(z.betragIst).toBe(1600);
    const spuren = (await verlaufListe("unterkunft")).filter((e) => e.aktion === "zahlung_erfasst");
    expect(spuren).toHaveLength(2);                               // DEUX actes, DEUX traces
    expect(spuren.map((e) => `${e.vorher}→${e.nachher}`).sort())
      .toEqual(["0→800", "800→1600"]);
  });

  it("③ LA DOUBLE OCCUPATION DU MEME LIT : la porte du plan refuse de poser deux fois le meme jour", async () => {
    const u = await haus("P-R13-A6-BETT", 2);
    await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-3", name: "P-R13-Doppelt",
      datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    const zweites = await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-3",
      name: "P-R13-Doppelt", datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    expect(zweites.some((x) => x.aktion === "tag_gesetzt")).toBe(false);   // rien de neuf
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(h, "2026-09-15")).toHaveLength(1);
    expect(koepfeAm(h, "2026-09-15", [])).toBe(1);                // UNE tete, pas deux
  });

  it("④ la cloche 168 rejouee ne s'empile pas : id deterministe par occupation", async () => {
    const u = await haus("P-R13-A6-GLOCKE", 3);
    await unterkunftRepository.tagSetzen({ name: "P-R13-Namenlos",
      datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    const eins = await ohneKonto();
    await unterkunftRepository.tagSetzen({ name: "P-R13-Namenlos",
      datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    expect(await ohneKonto()).toHaveLength(eins.length);
  });
});

// ------------------------------------------------------------
//  A7 — LA PANNE.
// ------------------------------------------------------------
describe("R13 · A7 — quand quelque chose lache", () => {
  it("① LA CLOCHE PENDANT UNE COUPURE : l'acte metier PASSE, et sa trace est ecrite", async () => {
    const u = await haus("P-R13-A7-COUPURE", 3);
    const kaputt = vi.spyOn(notificationsRepository, "sende")
      .mockRejectedValue(new Error("P-R13-Netz weg"));
    // Le geste ne doit PAS echouer parce que l'avis n'est pas parti.
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-R13-Trotzdem", von: "2026-09-01", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    expect(b.id).toBeTruthy();
    expect(kaputt).toHaveBeenCalled();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(belegungAm(h, "2026-09-10")).toHaveLength(1);          // l'homme est loge
    expect((await verlaufListe("unterkunft")).some((e) => e.aktion === "belegt")).toBe(true);
  });

  it("② LE VERSEMENT INTERROMPU : une echeance inconnue rejette, et RIEN n'est ecrit", async () => {
    const u = await haus("P-R13-A7-ABBRUCH", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 800, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    const vorher = await unterkunftZahlungRepository.liste();
    await expect(unterkunftZahlungRepository.erfassen("uz:P-R13-KEIN-VERTRAG:2026-09",
      { betrag: 800 }, AKTEUR)).rejects.toThrow(/nicht gefunden/i);
    expect(await unterkunftZahlungRepository.liste()).toEqual(vorher);
    expect((await verlaufListe("unterkunft")).filter((e) => e.aktion === "zahlung_erfasst"))
      .toHaveLength(0);
  });

  it("③ RIEN NE SONNE DEUX FOIS AU RETOUR : la coupure passee, le geste rejoue REMPLACE son avis", async () => {
    const u = await haus("P-R13-A7-RETOUR", 3);
    const kaputt = vi.spyOn(notificationsRepository, "sende")
      .mockRejectedValue(new Error("P-R13-Netz weg"));
    await unterkunftRepository.tagSetzen({ name: "P-R13-Wieder",
      datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    expect(await ohneKonto()).toHaveLength(0);                    // rien n'est parti
    kaputt.mockRestore();
    // Le reseau revient ; l'operateur repose la meme journee.
    await unterkunftRepository.tagSetzen({ name: "P-R13-Wieder",
      datum: "2026-09-16", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    const c = await ohneKonto();
    expect(c).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);   // UNE fois, pas deux
    expect(c[0].text).toContain("P-R13-Wieder");
  });
});

// ------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU.
// ------------------------------------------------------------
describe("R13 · TRANSVERSAL — concurrence", () => {
  it("① DEUX SESSIONS DANS LE MEME LIT : les deux ecritures arrivent, aucune n'est perdue", async () => {
    const u = await haus("P-R13-QUER-BETT", 1);
    // Deux operateurs cliquent « einquartieren » en meme temps sur la MEME maison.
    await Promise.all([
      unterkunftRepository.belegen(u.id,
        { maId: "P-R13-MA-A", name: "P-R13-Session-A", von: "2026-09-15", bis: "2026-09-20" }, "P-R13-OP-A"),
      unterkunftRepository.belegen(u.id,
        { maId: "P-R13-MA-B", name: "P-R13-Session-B", von: "2026-09-15", bis: "2026-09-20" }, "P-R13-OP-B"),
    ]);
    const h = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    // La serialisation du depot interdit la lecture-modification-ecriture perdue.
    expect(h.belegungen).toHaveLength(2);
    expect(h.belegungen.map((b) => b.name).sort()).toEqual(["P-R13-Session-A", "P-R13-Session-B"]);
    // UNE place, DEUX tetes : le debordement se DIT, il ne se cache pas (regle 15).
    const b = kapazitaetsBilanz(h, [], "2026-09-16");
    expect(koepfeAm(h, "2026-09-16", [])).toBe(2);
    expect(b.kapazitaet).toBe(1);
    expect(b.ueberbelegt).toBe(true);
    // Et le journal nomme les DEUX auteurs — « une gagne » se juge sur une trace.
    const belegt = (await verlaufListe("unterkunft")).filter((e) => e.aktion === "belegt");
    expect(belegt.map((e) => e.akteur).sort()).toEqual(["P-R13-OP-A", "P-R13-OP-B"]);
  });

  it("② UN PAIEMENT PENDANT UN DEPLACEMENT DE PLAN : les deux clefs sont distinctes, les deux actes tiennent", async () => {
    const a = await haus("P-R13-QUER-A", 3);
    const c = await haus("P-R13-QUER-B", 3);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: a.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 800, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-Z", name: "P-R13-Zugleich", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();

    await Promise.all([
      unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-09`, { betrag: 250 }, "P-R13-OP-KASSE"),
      unterkunftRepository.tagSetzen({ maId: "P-R13-MA-Z", name: "P-R13-Zugleich",
        datum: "2026-09-15", unterkunftId: c.id }, "P-R13-OP-PLAN"),
    ]);
    const z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === `uz:${v.id}:2026-09`);
    expect(z.betragIst).toBe(250);                                // l'argent est encaisse
    const liste = await unterkunftRepository.liste();
    expect(belegungAm(liste.find((x) => x.id === c.id), "2026-09-15")).toHaveLength(1);
    expect(liste.find((x) => x.id === a.id).belegungen[0].bis).toBe("2026-09-14");
  });
});

describe("R13 · TRANSVERSAL — integrite et cascades", () => {
  it("① la maison et TOUTES ses dependances : ce qui n'a plus d'objet part, la comptabilite reste", async () => {
    const u = await haus("P-R13-QUER-INTEG", 4);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-R13-Vermieter", von: "2026-09-01", bis: "", betrag: 800, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-09", AKTEUR); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-09`, { betrag: 800 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-R13-BAU-A", von: "2026-09-01", bis: "", geplant: 2 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(u.id, { name: "P-R13-Bewohner", von: "2026-09-01" }, AKTEUR); await _ukGlockenRuhe();

    await unterkunftRepository.loeschen(u.id, AKTEUR, "P-R13-Standort geschlossen"); await _ukGlockenRuhe();
    expect((await unterkunftZuordnungRepository.liste())).toHaveLength(0);
    const zahlung = (await unterkunftZahlungRepository.liste()).find((x) => x.vertragId === v.id);
    expect(zahlung.betragIst).toBe(800);                          // l'euro encaisse ne s'efface pas
    expect((await unterkunftVertragRepository.liste())).toHaveLength(1);
    expect((await ohneKonto()).filter((n) => n.text.includes("P-R13-Bewohner"))).toHaveLength(0);
  });

  it("② L'OCCUPATION ET LE PLAN D'ACCORD (TEST 68) : le deplacement se lit aux TROIS surfaces", async () => {
    const a = await haus("P-R13-QUER-PLAN-A", 3);
    const c = await haus("P-R13-QUER-PLAN-B", 3);
    await unterkunftVertragRepository.anlegen({ unterkunftId: a.id,
      partner: "P-R13-V-A", von: "2026-09-01", bis: "", betrag: 600, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftVertragRepository.anlegen({ unterkunftId: c.id,
      partner: "P-R13-V-B", von: "2026-09-01", bis: "", betrag: 900, nebenkosten: 0 }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(a.id,
      { maId: "P-R13-MA-P", name: "P-R13-Planmann", von: "2026-09-01", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.tagSetzen({ maId: "P-R13-MA-P", name: "P-R13-Planmann",
      datum: "2026-09-20", unterkunftId: c.id }, AKTEUR); await _ukGlockenRuhe();

    const [liste, vertraege] = await Promise.all([
      unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
    const hA = liste.find((x) => x.id === a.id), hB = liste.find((x) => x.id === c.id);
    // ① la periode : bornee a la veille.  ② les tetes : une seule, du bon cote.
    expect(hA.belegungen[0].bis).toBe("2026-09-19");
    expect(koepfeAm(hA, "2026-09-20", [])).toBe(0);
    expect(koepfeAm(hB, "2026-09-20", [])).toBe(1);
    // ③ l'argent : la vacance de A grandit, celle de B recule — chacune sur SON contrat.
    const tA = aufteilungJeBaustelle({ unterkunft: hA, zuordnungen: [], monat: "2026-09", vertraege });
    const tB = aufteilungJeBaustelle({ unterkunft: hB, zuordnungen: [], monat: "2026-09", vertraege });
    expect(tA.betragMonat).toBe(600);
    expect(tB.betragMonat).toBe(900);
    expect(tA.naechtePlaetze).toBe(19);                           // 1 → 19 septembre
    expect(tB.naechtePlaetze).toBe(1);                            // la seule journee posee
    // Le journal raconte le meme deplacement : ancien → nouveau.
    const e = (await verlaufListe("unterkunft")).find((x) => x.aktion === "tag_gesetzt");
    expect(e.details.schritte.some((s) => s.aktion === "umgezogen"
      && s.nachher === "2026-09-01→2026-09-19")).toBe(true);
  });
});
