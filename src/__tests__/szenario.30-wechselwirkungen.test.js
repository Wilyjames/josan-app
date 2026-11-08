import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  LES CHAÎNES ENTRE MODULES (06.08) — « test egalement l impact des
//  urlaub, lohnsteur, etc..test tout les autres modules et fonction et
//  l interaction entre elle..test meme la partie mitarbeiter ».
//
//  Chaque test suit UNE chaîne de bout en bout :
//   1 · Lohnsteuerklasse (n°102) : réglée par MA → sort vers DATEV + CSV.
//   2 · Urlaub : Antrag genehmigt → solde décompté → Nachweis → payé.
//   3 · Schulung : suivie en Verwaltung → UP au Nachweis → coût en Statistik.
//   4 · Unterkunft : loyer → coût mensuel en Statistik (Wortlaut 45).
//   5 · La partie Mitarbeiter : sa confirmation OUVRE le calcul (rouge/vert).
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../lib/lohn.js";
import { steuerklasseLabel, STEUERKLASSEN, absenzBezahlt } from "../lib/vertrag.js";
import { berechneLohnMonat, csvMonat, csvDatev } from "../modules/lohn/logic.js";
import { nachweisMonat, kategorienAusDaten } from "../modules/lohn/nachweis.js";
import { urlaubRest, urlaubstage } from "../modules/verwaltung/logic.js";
import { kostenAusSchulungen, kostenAusUnterkunft } from "../modules/statistik/sammler.js";

const NW_MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168", steuerklasse: 3 }],
  loehne: { m1: { std: 15 } },
});
// berechneLohnMonat filtre sur e.date — le générateur la fournit toujours.
const einsatz = (over = {}) => {
  const tag = over.tag ?? 0;
  const d = new Date(NW_MONTAG); d.setUTCDate(d.getUTCDate() + tag);
  return {
    name: "Lili", monday: NW_MONTAG, tag, date: d, funktion: "100 SI", von: "07:00", bis: "15:00",
    net: 450, baustelle: "Speyer Bf", anr: "A-1", wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    id: "e1", ...over,
  };
};

describe("1 · Lohnsteuerklasse — réglée par Mitarbeiter, elle VOYAGE (n°102)", () => {
  it("1.1 · les six classes portent leur sens légal (§38b EStG)", () => {
    for (const k of STEUERKLASSEN) expect(steuerklasseLabel(k), "classe " + k).toMatch(/^\d — .+/);
    expect(steuerklasseLabel(3)).toContain("verheiratet");
    expect(steuerklasseLabel(6)).toContain("zweites");
    expect(steuerklasseLabel(99), "classe inconnue = rien").toBe("");
  });

  it("1.2 · le CSV du mois porte la colonne Steuerklasse avec SA valeur", () => {
    const E = [einsatz()];
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, ist: {}, monat: "2026-08",
      statusMap: new Map([["e1", { st: "bestaetigt" }]]) });
    const csv = csvMonat(res, sd);
    expect(csv.split("\n")[0]).toContain("Steuerklasse");
    expect(csv).toMatch(/"Lili";3;/);
  });

  it("1.3 · CHAQUE ligne DATEV du Mitarbeiter porte sa classe", () => {
    const E = [einsatz(), einsatz({ id: "e2", tag: 6 })]; // + dimanche → ligne Zuschlag
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, ist: {}, monat: "2026-08",
      statusMap: new Map([["e1", { st: "bestaetigt" }], ["e2", { st: "bestaetigt" }]]) });
    const csv = csvDatev(res, sd);
    expect(csv.split("\n")[0]).toContain("Steuerklasse");
    const zeilen = csv.trim().split("\n").slice(1).filter((z) => z.includes("Lili"));
    expect(zeilen.length).toBeGreaterThan(1);
    for (const z of zeilen) expect(z.split(";")[2], z).toBe("3");
  });
});

describe("2 · Urlaub — la chaîne Antrag → solde → Nachweis → paie", () => {
  const antrag = { id: "a1", typ: "urlaub", status: "genehmigt", name: "Lili", maId: "m1",
    von: "2026-08-12", bis: "2026-08-14" }; // Me→Ve = 3 Werktage

  it("2.1 · Me→Ve genehmigt = 3 jours ouvrés décomptés du solde", () => {
    expect(urlaubstage(antrag.von, antrag.bis)).toBe(3);
    const konto = { anspruch: 24, genommen: 3 };
    expect(urlaubRest(konto, new Date("2026-08-20"))).toBe(21);
  });

  it("2.2 · l'Antrag genehmigt devient les lignes Urlaub du Nachweis — payées (Vollzeit)", () => {
    const kategorien = kategorienAusDaten({ monat: "2026-08", ma: { id: "m1", name: "Lili" },
      antraege: [antrag] });
    expect(kategorien.filter((k) => k.kuerzel === "Urlaub")).toHaveLength(3);
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd, einsaetze: [], kategorien });
    expect(n.zaehler.kategorien.urlaub).toBe(24); // 3 × 8 h
    expect(n.lohnkosten.grundlohn.summe).toBe(24 * 15); // payé au taux nu
  });

  it("2.3 · un Antrag ABGELEHNT ne touche ni le Nachweis ni le solde", () => {
    const kategorien = kategorienAusDaten({ monat: "2026-08", ma: { id: "m1", name: "Lili" },
      antraege: [{ ...antrag, status: "abgelehnt" }] });
    expect(kategorien).toHaveLength(0);
  });
});

describe("3 · Schulung — suivie en Verwaltung, UP au Nachweis, coût en Statistik", () => {
  const schulung = { id: "s1", mitarbeiterId: "m1", thema: "ATWS-Auffrischung",
    von: "2026-08-18", bis: "2026-08-18", datum: "2026-08-18", kosten: 480 };

  it("3.1 · la Schulung donne un jour UP au Nachweis", () => {
    const kategorien = kategorienAusDaten({ monat: "2026-08", ma: { id: "m1", name: "Lili" },
      schulungen: [schulung] });
    expect(kategorien.some((k) => k.kuerzel === "UP" && k.datum === "2026-08-18")).toBe(true);
  });

  it("3.2 · ses 480 € remontent en Statistik, nommés et datés (n°97)", () => {
    const kosten = kostenAusSchulungen({ schulungen: [schulung] },
      { mitarbeiter: sd.mitarbeiter });
    expect(kosten).toHaveLength(1);
    expect(kosten[0].betrag).toBe(480);
    expect(kosten[0].bezeichnung).toContain("ATWS-Auffrischung");
    expect(kosten[0].bezeichnung).toContain("Lili");
    expect(kosten[0].kategorie).toBe("ausbildung");
  });
});

describe("4 · Unterkunft — le loyer remonte mois par mois (Wortlaut 45)", () => {
  it("4.1 · un logement à 900 €/mois depuis juin = 3 positions jusqu'en août", () => {
    const kosten = kostenAusUnterkunft({ unterkuenfte: [{ id: "u1", name: "WG Speyer",
      kostenMonat: 900, vertragsBeginn: "2026-06-01" }] },
      { bisMonat: "2026-08" });
    expect(kosten.length).toBeGreaterThanOrEqual(3);
    for (const k of kosten) expect(k.betrag).toBe(900);
    expect(kosten.map((k) => k.id)).toContain("unterkunft:u1:2026-08");
  });
});

describe("6 · Abwesenheit & Vertragsart — chacun pèse comme il se doit", () => {
  it("6.1 · une ABWESENHEIT genehmigt documente et verrouille SANS payer (n°71 : pas de ligne)", () => {
    const kategorien = kategorienAusDaten({ monat: "2026-08", ma: { id: "m1", name: "Lili" },
      antraege: [{ id: "ab1", typ: "abwesenheit", status: "genehmigt", name: "Lili",
        von: "2026-08-12", bis: "2026-08-13" }] });
    expect(kategorien).toHaveLength(0);
  });

  it("6.2 · contrat OHNE ZUSCHLÄGE : les heures du dimanche se voient, l'argent ne suit pas", () => {
    const sdOz = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80_oz" }],
      loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdOz,
      einsaetze: [einsatz({ tag: 6 })] }); // dimanche 16.08
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden, "les heures restent comptées").toBe(7.5);
  });

  it("6.3 · le Soll AZK suit la Vertragsart — et son volume RÉGLÉ prime sur le catalogue", () => {
    const n168 = nachweisMonat({ monat: "2026-08", name: "Lili", sd, einsaetze: [einsatz()] });
    expect(n168.azk.soll).toBe(168);
    const sdAngepasst = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } }, vertragStunden: { vollzeit_168: 160 } });
    const n160 = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdAngepasst, einsaetze: [einsatz()] });
    expect(n160.azk.soll).toBe(160);
  });
});

describe("8 · le panneau n°104 — quand l'absence est-elle payée, par Vertragsart", () => {
  it("8.1 · le STANDARD reste la règle de la maison (n°64) sans le moindre réglage", () => {
    expect(absenzBezahlt(sd, { vertrag: "vollzeit_168" }, "krank")).toBe(true);
    expect(absenzBezahlt(sd, { vertrag: "teilzeit_80" }, "krank")).toBe(false);
    expect(absenzBezahlt(sd, { vertrag: "teilzeit_80" }, "urlaub")).toBe(true);
    expect(absenzBezahlt(sd, { vertrag: "geringfuegig_36" }, "up")).toBe(false);   // QCM B3 (30.10.2026) : Schulung nur bei Vollzeit bezahlt
  });

  it("8.2 · une case réglée dévie : le Krank Teilzeit devient payable — et le Nachweis suit", () => {
    const sdRegel = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }],
      loehne: { m1: { std: 15 } },
      absenzRegeln: { teilzeit_80: { krank: true } } });
    expect(absenzBezahlt(sdRegel, { vertrag: "teilzeit_80" }, "krank")).toBe(true);
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdRegel, einsaetze: [],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.summe, "8 h Krank × 15 € payées").toBe(120);
  });

  it("8.3 · l'inverse aussi : Urlaub Vollzeit non payé — documenté, jamais compté", () => {
    const sdRegel = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } },
      absenzRegeln: { vollzeit_168: { urlaub: false } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdRegel, einsaetze: [],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.zaehler.kategorien.urlaub, "les heures restent au damier").toBe(8);
    expect(n.lohnkosten.grundlohn.summe, "l'argent ne suit pas").toBe(0);
  });

  // 31.10.2026 · B-13 (K1E-17) — UMGESTELLT UND UMBENANNT. Dieser Test hieß
  // « le verrou dur tient : AZK Auf/Ab ne se paient JAMAIS, réglage ou pas ».
  // Das war KEINE Inhaber-Regel : n°282 ist eine Defekt-Nummer (der
  // Rückbau des Regimes « ÜZ ausbezahlt », 20.08), kein Wort des Inhabers.
  // Der Inhaber hat am 31.10.2026 entschieden (K1-ENTSCHEIDE-2026-10-31.md,
  // K1E-17) : « l azk ab/aufbau c est par rapport au grundlohn..c est payer
  // mais laisse tout ces parametre au lohnmanager ». Ob AZK Auf/Ab bezahlt
  // werden, entscheiden also die Einstellungen des Lohn-Managers
  // (`sd.azkAuszahlung` : Abbau bezahlt, Aufbau ausgezahlt, gilt ab) — nie die
  // Absenz-Grille n°104, und vor dem Stichtag nie.
  it("8.4 · AZK Auf/Ab folgen den Einstellungen des Lohn-Managers (B-13), nicht der Absenz-Grille", () => {
    const sdGrille = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } },
      absenzRegeln: { vollzeit_168: { azk_auf: true, azk_ab: true } } });
    // vor dem Stichtag (Standard 01.11.2026) : die Grille bezahlt nichts, kein AZK-Geld
    const aug = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdGrille, einsaetze: [] });
    expect(aug.lohnkosten.gesamt).toBe(0);
    expect(aug.lohnkosten.azkAuszahlung).toBeUndefined();
    // ab dem Stichtag : 8 h Krank (bezahlt) gegen 168 h Soll → 160 h Abbau. B-13 Folge-3
    // (Inhaber 31.10. ~09:05Z) : der Standard ist « AZK-Abbau wird bezahlt » EIN (und Aufbau
    // ausgezahlt EIN), « auch ohne Guthaben » AUS — bezahlt wird nur aus bezahlbarem Guthaben,
    // hier keins → 0 €, im Standard wie mit dem Schalter (vorher : Standard alles AUS) ;
    // ausdrücklich AUS : nichts ; erst « auch ohne Guthaben » bezahlt die 160 h zum Grundlohn 15 €.
    const kat = [{ datum: "2026-11-03", kuerzel: "Krank", stunden: 8 }];
    const nov = (azkAuszahlung) => nachweisMonat({ monat: "2026-11", name: "Lili", sd: { ...sdGrille, ...(azkAuszahlung ? { azkAuszahlung } : {}) }, einsaetze: [], kategorien: kat });
    const std = nov(null);
    expect(std.azk.abbau).toBe(160);
    expect(std.lohnkosten.azkAuszahlung, "Standard (Abbau bezahlt EIN, ohne Guthaben) : kein AZK-Geld").toBeUndefined();
    expect(std.azk.auszahlung, "Folge-3 : der Standard rechnet — 160 h unbezahlt, mit Grund").toMatchObject({ abbauStunden: 0, abbauUnbezahlt: 160, betrag: 0 });
    expect(nov({ abbauBezahlt: false, aufbauAusgezahlt: false }).azk.auszahlung, "ausdrücklich AUS : keine Rechnung").toBeUndefined();
    expect(std.lohnkosten.gesamt, "8 h Krank × 15 €").toBe(120);
    expect(nov({ abbauBezahlt: true }).lohnkosten.gesamt, "ohne Guthaben : nichts").toBe(120);
    const ohne = nov({ abbauBezahlt: true, abbauOhneGuthaben: true });
    expect(ohne.lohnkosten.azkAuszahlung.abbauEuro, "160 h × 15 €").toBe(2400);
    expect(ohne.lohnkosten.gesamt).toBe(2520);
  });
});

describe("9 · l'absence atteint AUSSI le carburant (remboursement, Wortlaut 23.07/8)", () => {
  // Lili est tombée malade APRÈS avoir reçu l'argent du carburant. Chaque
  // débouché concret de l'absence déclenche le cas de remboursement :
  // remplacée sur le plan → « nicht erschienen » ; Schicht annulée →
  // « storniert » ; non exécutée → « nicht durchgeführt ».
  const TAG = "10.08-16.08";
  const woche = (patch) => ({ tag: TAG, monday: NW_MONTAG, blocks: [{
    titles: ["Speyer Bf", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status: patch.status || "" },
      ...Array(6).fill({ uhrzeit: "", kunde: "", anr: "", status: "" })],
    pers: [{ perDay: [{ gemeldet: patch.wer, funktion: "100 SI" },
      ...Array(6).fill({ gemeldet: "", funktion: "" })] }],
  }] });
  const anfrage = { id: "kf-1", name: "Lili", schichtId: `${TAG}_0_0_0`,
    status: "ausgezahlt", betragFreigegeben: 50 };

  it("9.1 · remplacée sur le plan (car malade) → remboursement « nicht erschienen »", async () => {
    const { rueckzahlungsFaelle } = await import("../modules/kraftstoff/logic.js");
    const faelle = rueckzahlungsFaelle({ anfragen: [anfrage],
      weeks: [woche({ wer: "Ersatzmann" })], rueckzahlungen: [] });
    expect(faelle).toHaveLength(1);
    expect(faelle[0].grund).toBe("nicht_erschienen");
    expect(faelle[0].betrag).toBe(50);
  });

  it("9.2 · la Schicht annulée à cause des absences → remboursement « storniert »", async () => {
    const { rueckzahlungsFaelle } = await import("../modules/kraftstoff/logic.js");
    const faelle = rueckzahlungsFaelle({ anfragen: [anfrage],
      weeks: [woche({ wer: "Lili", status: "Storniert" })], rueckzahlungen: [] });
    expect(faelle[0].grund).toBe("storniert");
  });

  it("9.3 · mais s'il y est ALLÉ, rien à rembourser — l'argent était dû", async () => {
    const { rueckzahlungsFaelle } = await import("../modules/kraftstoff/logic.js");
    const faelle = rueckzahlungsFaelle({ anfragen: [anfrage],
      weeks: [woche({ wer: "Lili" })], rueckzahlungen: [] });
    expect(faelle).toHaveLength(0);
  });
});

describe("10 · n°107 — les numéros de facturation du Baustellenkastens", () => {
  const woche107 = { tag: "10.08-16.08.26", monday: NW_MONTAG, blocks: [{
    addr: "Bahnhofplatz 1", rechnr: "", titles: ["FWD Speyer", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-77", ln: "", lo: "", re: "",
      status: "", kritisch: "", tp: "", ap: "", pnr: "P-2026-0815", shareId: "SH-4711", sap: "SAP-0042" },
      ...Array(6).fill({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" })],
    pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" },
      ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
    mat: [],
  }] };

  it("10.1 · pack/unpack : les trois numéros font l'aller-retour — et le VIEUX format lit des champs vides", async () => {
    const { packWeek, unpackWeek } = await import("../lib/woche.js");
    const rund = unpackWeek(packWeek(woche107));
    expect(rund.blocks[0].days[0].pnr).toBe("P-2026-0815");
    expect(rund.blocks[0].days[0].shareId).toBe("SH-4711");
    expect(rund.blocks[0].days[0].sap).toBe("SAP-0042");
    // rétro-compat : une semaine emballée AVANT n°107 (10 entrées par jour)
    const alt = packWeek(woche107);
    alt.blocks[0].d = alt.blocks[0].d.map((a) => a.slice(0, 10));
    const altRund = unpackWeek(alt);
    expect(altRund.blocks[0].days[0].pnr).toBe("");
    expect(altRund.blocks[0].days[0].uhrzeit).toBe("07:00-15:00");
  });

  it("10.2 · chaque Einsatz porte ses numéros (weekEinsaetze)", async () => {
    const { weekEinsaetze } = await import("../lib/woche.js");
    const e = weekEinsaetze(woche107)[0];
    expect(e.pnr).toBe("P-2026-0815");
    expect(e.shareId).toBe("SH-4711");
    expect(e.sap).toBe("SAP-0042");
  });

  it("10.3 · le Baustellen-Postfach les agrège — la Rechnung s'écrit sans chercher", async () => {
    const { postfachBaustellen } = await import("../modules/dateien/logic.js");
    const k = postfachBaustellen([woche107])[0];
    expect(k.pnrs).toEqual(["P-2026-0815"]);
    expect(k.shareIds).toEqual(["SH-4711"]);
    expect(k.saps).toEqual(["SAP-0042"]);
    expect(k.anrs).toEqual(["A-77"]);
  });
});

describe("5 · la partie Mitarbeiter — SA confirmation ouvre le calcul (rouge/vert)", () => {
  it("5.1 · non confirmé (rouge) : zéro compté ; confirmé (vert) : tout compte", () => {
    const E = [einsatz()];
    const rot = berechneLohnMonat({ einsaetze: E, sd, konfig: { nurBestaetigt: true }, ist: {},
      monat: "2026-08", statusMap: new Map() });
    const gruen = berechneLohnMonat({ einsaetze: E, sd, konfig: { nurBestaetigt: true }, ist: {},
      monat: "2026-08", statusMap: new Map([["e1", { st: "bestaetigt" }]]) });
    expect(rot.summe.brutto, "rouge : rien ne se calcule à son nom").toBe(0);
    expect(gruen.summe.brutto).toBeGreaterThan(0);
  });

  it("5.2 · la confirmation PAR PROCURATION (WhatsApp saisi par l'Einsatzplanner) vaut pareil", () => {
    const E = [einsatz()];
    const wa = berechneLohnMonat({ einsaetze: E, sd, konfig: { nurBestaetigt: true }, ist: {},
      monat: "2026-08", statusMap: new Map([["e1", { st: "bestaetigt", quelle: "wa" }]]) });
    expect(wa.summe.brutto).toBeGreaterThan(0);
  });
});
