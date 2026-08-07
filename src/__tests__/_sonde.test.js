// ============================================================
//  G06 — KRAFTSTOFF : demandes, tickets, OCR, relances, retenues.
//  Mardi 11.08.2026, Fulda Hbf (220 km), 1,80 EUR/L.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte } from "./_radiographie.js";
import {
  verbrauchFuer, betragVorschlag, umwegMehrKm, umwegKmSumme, gesamtKm,
  adresseGenau, schrittFehler, ersteOffeneStufe, umwegGueltig,
  saldoAus, belegDifferenz, ocrBetragAusText, ocrFelderAusText, ocrSummeAusTexten,
  ocrAbweichung, belegFehlt, belegFehltSeitTagen, MAHN_STUFEN, belegverlustErlaubt,
  stornoKandidaten, rueckzahlungsFaelle, RUECKZAHLUNG_GRUND, saldenListe,
  transaktionsPhase, PHASEN, nachPhasen, statusInfo, KRAFTSTOFF_STATUS,
  istGenehmigt, genehmigteJeSchicht, freigabeAbweichung, freigabeAbweichungen,
  kmDerAnfrage, betragDerAnfrage, offeneZuordnungen, istZuordnungFreigegeben,
  zuordnungZiele, berichtAggregat, periodenKey, periodenLabel, fuelPrognose,
} from "../modules/kraftstoff/logic.js";
import {
  plausibilitaet, PLAUSI_WORT, PLAUSI_REGELN_STANDARD, gruppierbar,
  belegverlustPruefung, kraftstoffPrognose, plausiUmfeldAus,
} from "../modules/kraftstoff/plausibilitaet.js";
import { kraftstoffKonflikte } from "../modules/fahrgemeinschaft/logic.js";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../modules/kraftstoff/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const D = "2026-08-11";
const ZIEL = "Bahnhofstr. 1, 36037 Fulda";
const START = "Kaiserstr. 5, 67655 Kaiserslautern";
const PREIS = 1.8;
const FZ = { id: "f1", kennzeichen: "KL-JS 100", typ: "bus", verbrauch: 8.2, kraftstoff: "Diesel" };
const P = (x) => JSON.stringify(x);

describe("G06", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));

    // ---------- 1. LE MONTANT PROPOSÉ ----------
    say("verbrauch.ausFahrzeug", verbrauchFuer("bus", FZ, {}));
    say("verbrauch.ohneFahrzeug", `bus ${verbrauchFuer("bus", null, {})} · auto ${verbrauchFuer("auto", null, {})} · konfiguriert ${verbrauchFuer("auto", null, { auto: 6.5 })}`);
    const umwege = [{ adresse: "Hauptstr. 12, 66849 Landstuhl", grund: "Bertan abholen", km: 30 }];
    say("umweg.summe", umwegKmSumme(umwege));
    say("umweg.mehrKm", umwegMehrKm(19, 231, 220));
    say("gesamtKm.hinRueck", gesamtKm({ kmEinfach: 220, hinRueck: true, umwege }));
    say("gesamtKm.nurHin", gesamtKm({ kmEinfach: 220, hinRueck: false, umwege }));
    say("gesamtKm.offline", gesamtKm({ kmEinfach: null, hinRueck: true, umwege }));
    const km = gesamtKm({ kmEinfach: 220, hinRueck: true, umwege });
    const vor = betragVorschlag(km, 8.2, PREIS);
    say("vorschlag", `${km} km x 8,2 L/100 x ${PREIS} EUR/L = ${vor} EUR`);
    say("vorschlag.ohnePreis", betragVorschlag(km, 8.2, 0));
    say("vorschlag.ohneKm", betragVorschlag(null, 8.2, PREIS));

    // ---------- 2. LES CINQ ÉTAPES DE LA DEMANDE ----------
    say("adresse.genau", `mitKomma ${adresseGenau("Bahnhofstr. 5, 67346 Speyer")} · ohneKomma ${adresseGenau("Bahnhofstr. 5 67346 Speyer")} · nurOrt ${adresseGenau("Speyer")} · leer ${adresseGenau("")}`);
    say("schritt1.ohneSchicht", schrittFehler(1, {}));
    say("schritt1.besonderheitOhneGrund", schrittFehler(1, { besonderheit: true }));
    say("schritt1.besonderheitMitGrund", schrittFehler(1, { besonderheit: true, besonderheitGrund: "Werkstattfahrt" }));
    say("schritt2.ungenau", schrittFehler(2, { startAdresse: "Kaiserslautern", zielAdresse: ZIEL }));
    say("schritt2.ok", schrittFehler(2, { startAdresse: START, zielAdresse: ZIEL }));
    say("schritt3.umwegOhneGrund", schrittFehler(3, { umwege: [{ adresse: "Landstuhl" }] }));
    say("schritt3.ok", schrittFehler(3, { umwege }));
    say("schritt4.ohneTyp", schrittFehler(4, {}));
    say("umwegGueltig", `${umwegGueltig(umwege[0])} / ${umwegGueltig({ adresse: "x" })}`);
    say("ersteOffeneStufe.leer", ersteOffeneStufe({}));
    say("ersteOffeneStufe.voll", ersteOffeneStufe({ schichtId: "s1", startAdresse: START,
      zielAdresse: ZIEL, umwege, fahrzeugTyp: "bus" }));

    // ---------- 3. LES STATUTS ET LES PHASES ----------
    say("status.liste", KRAFTSTOFF_STATUS);
    for (const s of ["eingereicht", "angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen", "abgelehnt"])
      say("status." + s, `${P(statusInfo(s))} · genehmigt ${istGenehmigt(s)}`);
    say("phasen", PHASEN);
    say("phase.eingereicht", transaktionsPhase({ status: "eingereicht" }));
    say("phase.ausgezahlt", transaktionsPhase({ status: "ausgezahlt" }));
    say("phase.mitBeleg", transaktionsPhase({ status: "beleg_erhalten" }));

    // ---------- 4. LA PLAUSIBILITÉ, CAS PAR CAS ----------
    const basis = { id: "a1", maId: "m1", name: "Anna", betragVorschlag: vor,
      kmBerechnet: km, fahrzeugTyp: "bus", kraftstoffArt: "Diesel",
      schichtInfo: { baustelle: "Fulda Hbf", datum: D } };
    const cas = [
      ["normal", basis, { belegBetrag: 72.4, belegDatum: D, schichtDatum: D,
        fahrzeugKraftstoff: "Diesel", schichtBestaetigt: true }],
      ["ausgezahlt90_belegt60", { ...basis, betragFreigegeben: 90 },
        { belegBetrag: 60, belegDatum: D, schichtDatum: D }],
      ["95EUR_fuer_12km", { ...basis, betragFreigegeben: 95, kmBerechnet: 12 }, {}],
      ["grossOhneStrecke", { ...basis, betragFreigegeben: 120, kmBerechnet: 0 }, {}],
      ["falscherKraftstoff", basis, { fahrzeugKraftstoff: "Benzin" }],
      ["belegAchtTageFrueher", basis, { belegDatum: "2026-08-03", schichtDatum: D }],
      ["schichtNichtBestaetigt", basis, { schichtBestaetigt: false }],
      ["vierAnfragenEinAuto", basis, { fgFahrzeuge: 1, fgAnfragen: 4 }],
      ["streckeSchonBezahlt", basis, { schonBezahltKm: true }],
      ["belegSchonBenutzt", basis, { belegSchonVerwendet: true }],
      ["kritisch", { ...basis, betragFreigegeben: 95, kmBerechnet: 12 },
        { belegSchonVerwendet: true, fahrzeugKraftstoff: "Benzin" }],
    ];
    for (const [nom, a, u] of cas) {
      const pl = plausibilitaet(a, u);
      say("plausi." + nom, `${pl.stufe} (${PLAUSI_WORT[pl.stufe]}) · hoch ${pl.hoch} mittel ${pl.mittel} :: ${pl.punkte.map((x) => x.grund).join(" | ") || "nichts"}`);
    }
    say("plausi.regeln", P(PLAUSI_REGELN_STANDARD));

    // ---------- 4bis. LE CONTEXTE QUE LE MODULE SAIT LIRE ----------
    const leitstand = [
      { id: "L1", maId: "m1", name: "Anna", schichtId: "KW33_0_1_0", status: "ausgezahlt",
        betragFreigegeben: 69.37, beleg: { dateiId: "d-77", belegBetrag: 72.4 },
        schichtInfo: { baustelle: "Fulda Hbf", datum: D, fgId: "fg1" } },
      { id: "L2", maId: "m1", name: "Anna", schichtId: "KW33_0_1_0", status: "eingereicht",
        betragVorschlag: 69.37, kmBerechnet: 470,
        schichtInfo: { baustelle: "Fulda Hbf", datum: D, fgId: "fg1" } },
      { id: "L3", maId: "m2", name: "Bertan", schichtId: "KW33_0_1_1", status: "eingereicht",
        betragVorschlag: 69.37, kmBerechnet: 470, beleg: { dateiId: "d-77" },
        schichtInfo: { baustelle: "Fulda Hbf", datum: D, fgId: "fg1" } },
      { id: "L4", maId: "m3", name: "Carlos", schichtId: "KW33_0_1_2", status: "abgelehnt",
        betragVorschlag: 69.37, schichtInfo: { baustelle: "Fulda Hbf", datum: D, fgId: "fg1" } },
    ];
    for (const a of leitstand) {
      const u = plausiUmfeldAus(a, leitstand);
      const pl = plausibilitaet(a, { ...u, schichtDatum: D });
      say("umfeld." + a.id + "_" + a.name, `schonBezahlt ${u.schonBezahltKm} · belegRecycelt ${u.belegSchonVerwendet} · fgAnfragen ${u.fgAnfragen} -> ${pl.stufe} :: ${pl.punkte.map((x) => x.grund).join(" | ") || "nichts"}`);
    }
    say("umfeld.alleine", P(plausiUmfeldAus(leitstand[1], [leitstand[1]])));
    say("umfeld.ohneSchichtId", P(plausiUmfeldAus({ id: "x", maId: "m1" }, leitstand)));

    // ---------- 5. LES DEMANDES EN DOUBLE ----------
    const vier = ["m1", "m2", "m3", "m4"].map((id, i) => ({ id: "a" + i, maId: id,
      name: "MA" + i, datum: D, betragVorschlag: 69.37, fgId: "fg1",
      schichtInfo: { baustelle: "Fulda Hbf", datum: D, fgId: "fg1", fahrzeugId: "f1" } }));
    say("gruppierbar.fg", gruppierbar(vier).map((g) => `${g.art} · ${g.anzahl} Anfragen · ${g.summe} EUR — ${g.text}`));
    say("gruppierbar.baustelle", gruppierbar(vier, { nach: "baustelle" }).map((g) => g.text));
    say("gruppierbar.einzeln", gruppierbar([vier[0]]).length);
    const fgOk = { id: "fg1", datum: D, baustelle: "Fulda Hbf", status: "Bestätigt",
      fahrer: { maId: "m1", name: "MA0" }, plaetze: 8,
      mitfahrer: [{ maId: "m2", name: "MA1" }, { maId: "m3", name: "MA2" }, { maId: "m4", name: "MA3" }] };
    say("fgKonflikt", kraftstoffKonflikte([fgOk], vier.map((a) => ({ ...a, baustelle: "Fulda Hbf" }))).map((k) => k.text));

    // ---------- 6. OCR ----------
    const ticket = ["ARAL Tankstelle Fulda", "Diesel 40,22 L", "1,799 EUR/L",
      "Zwischensumme 60,00", "Summe 72,40 EUR", "Danke"].join("\n");
    say("ocr.summe", ocrBetragAusText(ticket));
    say("ocr.felder", P(ocrFelderAusText(ticket)));
    say("ocr.zweiBetraege", ocrBetragAusText("Netto 60,84\nBrutto 72,40"));
    say("ocr.ohneSchluessel", ocrBetragAusText("12,50\n45,90\n7,20"));
    say("ocr.unplausibel", ocrBetragAusText("Kassenbon 9999,99"));
    say("ocr.dreiTickets", ocrSummeAusTexten(["Summe 30,00", "Summe 25,50", "Summe 16,90"]));
    say("ocr.leer", ocrSummeAusTexten([]));
    say("ocr.abweichung", P(ocrAbweichung({ ocrBetrag: 72.4, belegBetrag: 70 })));
    say("ocr.gleich", P(ocrAbweichung({ ocrBetrag: 72.4, belegBetrag: 72.4 })));
    say("ocr.ohneOcr", ocrAbweichung({ belegBetrag: 70 }));

    // ---------- 7. LE BELEG QUI MANQUE ET LES RELANCES ----------
    say("mahnStufen", MAHN_STUFEN.map((m) => `J+${m.tage} ${m.prioritaet}: ${m.titel}`));
    const ohneBeleg = { transaktion: { id: "t1", gesendetAm: "2026-08-01T08:00:00Z" }, beleg: null };
    for (const [tage, jour] of [[3, "2026-08-04"], [7, "2026-08-08"], [14, "2026-08-15"]])
      say("mahn.J" + tage, `${belegFehltSeitTagen(ohneBeleg, new Date(jour + "T08:00:00Z"))} Tage -> `
        + (MAHN_STUFEN.filter((m) => m.tage <= belegFehltSeitTagen(ohneBeleg, new Date(jour + "T08:00:00Z"))).pop() || {}).prioritaet);
    say("beleg.vorhanden", belegFehlt({ transaktion: { id: "t" }, beleg: { status: "ok" } }));
    say("beleg.status_fehlt", belegFehlt({ transaktion: { id: "t" }, beleg: { status: "fehlt" } }));
    say("beleg.ohneTransaktion", belegFehlt({ beleg: null }));
    say("belegDifferenz.plus", belegDifferenz(75, 69.37));
    say("belegDifferenz.minus", belegDifferenz(60, 69.37));

    // ---------- 8. BELEGVERLUST ----------
    say("verlust.erster", P(belegverlustPruefung({ maId: "m1", monat: "2026-08", verlauf: [] })));
    say("verlust.zweiter", P(belegverlustPruefung({ maId: "m1", monat: "2026-08",
      verlauf: [{ maId: "m1", monat: "2026-08" }] })));
    say("verlust.anderesMonat", belegverlustPruefung({ maId: "m1", monat: "2026-09",
      verlauf: [{ maId: "m1", monat: "2026-08" }] }).erlaubt);
    say("verlust.andererMA", belegverlustPruefung({ maId: "m2", monat: "2026-08",
      verlauf: [{ maId: "m1", monat: "2026-08" }] }).erlaubt);
    say("verlust.nichtManager", belegverlustPruefung({ maId: "m1", monat: "2026-08",
      verlauf: [], istTankManager: false }).grund);
    say("verlust.mitLeerzeichen", belegverlustPruefung({ maId: " m1 ", monat: "2026-08",
      verlauf: [{ maId: "m1", monat: "2026-08" }] }).erlaubt);
    say("verlust.altAPI", `${belegverlustErlaubt([], "m1", "2026-08")} / ${belegverlustErlaubt([{ maId: "m1", monat: "2026-08" }], "m1", "2026-08")}`);

    // ---------- 9. FREIGABE : MONTANT DEMANDÉ vs ACCORDÉ ----------
    const anfr = [
      { id: "b1", maId: "m1", name: "Anna", status: "angenommen", betragVorschlag: 69.37,
        betragFreigegeben: 69.37, kmBerechnet: km, schichtId: "KW33_0_1_0", datum: D },
      { id: "b2", maId: "m2", name: "Bertan", status: "angenommen", betragVorschlag: 69.37,
        betragFreigegeben: 40, kmBerechnet: km, schichtId: "KW33_0_1_1", datum: D },
      { id: "b3", maId: "m3", name: "Carlos", status: "angenommen", betragVorschlag: 69.37,
        betragFreigegeben: 120, kmBerechnet: km, schichtId: "KW33_0_1_2", datum: D },
    ];
    for (const a of anfr) say("freigabe." + a.name,
      `Vorschlag ${a.betragVorschlag} -> freigegeben ${a.betragFreigegeben} EUR · ${P(freigabeAbweichung(a))}`);
    say("freigabe.alle", freigabeAbweichungen(anfr).length + " auffaellig");
    say("kmDerAnfrage", `${kmDerAnfrage(anfr[0])} km · ohne kmBerechnet: ${kmDerAnfrage({ kmEinfach: 220, hinRueck: true, umwege })} km`);
    say("betragDerAnfrage", betragDerAnfrage(anfr[0]));
    say("genehmigteJeSchicht", [...genehmigteJeSchicht(anfr).keys()]);
    say("genehmigteJeSchicht.andereWoche", [...genehmigteJeSchicht(anfr, "KW34").keys()]);
    say("genehmigteJeSchicht.abgelehnt", [...genehmigteJeSchicht(anfr.map((a) => ({ ...a, status: "abgelehnt" }))).keys()]);

    // ---------- 10. LE SOLDE ET LA RETENUE SUR SALAIRE ----------
    const bew = [
      { id: "w1", maId: "m1", betrag: -69.37, grund: "vorschuss", createdAt: "2026-08-11T08:00:00Z" },
      { id: "w2", maId: "m1", betrag: 72.4, grund: "beleg", createdAt: "2026-08-12T08:00:00Z" },
      { id: "w3", maId: "m2", betrag: -40, grund: "vorschuss", createdAt: "2026-08-11T08:00:00Z" },
    ];
    say("saldo.Anna", saldoAus(bew.filter((b) => b.maId === "m1")));
    say("saldo.Bertan", saldoAus(bew.filter((b) => b.maId === "m2")));
    say("saldenListe", saldenListe({ anfragen: anfr, bewegungen: bew,
      konten: { m2: { aufrechnungFreigeschaltet: true } } })
      .map((s) => `${s.name} ${s.saldo} EUR · Aufrechnung ${s.aufrechnung}`));
    // le même Lohnabzug deux fois
    const zweimal = [...bew, { id: "w4", maId: "m2", betrag: 40, grund: "lohnabzug", refId: "b2", createdAt: "2026-08-20T08:00:00Z" }];
    say("abzug.einmal", saldoAus(zweimal.filter((b) => b.maId === "m2")));
    const doppelt = [...zweimal, { id: "w5", maId: "m2", betrag: 40, grund: "lohnabzug", refId: "b2", createdAt: "2026-08-21T08:00:00Z" }];
    say("abzug.zweimal", saldoAus(doppelt.filter((b) => b.maId === "m2")));
    const gebucht = new Set(doppelt.filter((b) => b.grund === "lohnabzug").map((b) => b.refId));
    say("abzug.refIdSchutz", `refIds gebucht: ${[...gebucht]} · Buchungen: ${doppelt.filter((b) => b.grund === "lohnabzug").length}`);

    // ---------- 11. ARGENT PARTI, SCHICHT DISPARUE ----------
    const week = { tag: "KW33", monday: "2026-08-10", blocks: [{
      titles: ["Fulda Hbf", "Fulda Hbf", "", "", "", "", ""],
      days: [{}, { uhrzeit: "07:00-16:00", status: "Storniert" }, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{}, { gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
        { perDay: [{}, { gemeldet: "Bertan" }, {}, {}, {}, {}, {}] },
        { perDay: [{}, { gemeldet: "" }, {}, {}, {}, {}, {}] }],
      mat: [] }] };
    const bez = anfr.map((a) => ({ ...a, status: "ausgezahlt" }));
    say("rueckzahlung.storniert", rueckzahlungsFaelle({ anfragen: bez, weeks: [week] })
      .map((r) => `${r.anfrage.name} ${r.betrag} EUR — ${r.grundLabel}`));
    const weekAusfall = JSON.parse(JSON.stringify(week));
    weekAusfall.blocks[0].days[1].status = "Ausfallschicht unbezahlt";
    say("rueckzahlung.ausfall", rueckzahlungsFaelle({ anfragen: bez, weeks: [weekAusfall] })
      .map((r) => `${r.anfrage.name} — ${r.grundLabel}`));
    const weekOk = JSON.parse(JSON.stringify(week));
    weekOk.blocks[0].days[1].status = "";
    say("rueckzahlung.normal", rueckzahlungsFaelle({ anfragen: bez, weeks: [weekOk] })
      .map((r) => `${r.anfrage.name} — ${r.grundLabel}`));
    const weekLeer = JSON.parse(JSON.stringify(weekOk));
    weekLeer.blocks = [];
    say("rueckzahlung.geloescht", rueckzahlungsFaelle({ anfragen: bez, weeks: [weekLeer] })
      .map((r) => `${r.anfrage.name} — ${r.grundLabel}`));
    say("rueckzahlung.nichtDurchgefuehrt", rueckzahlungsFaelle({ anfragen: bez, weeks: [weekOk],
      durchfuehrungNicht: ({ name }) => name === "Anna" }).map((r) => `${r.anfrage.name} — ${r.grundLabel}`));
    say("rueckzahlung.nochNichtBezahlt", rueckzahlungsFaelle({ anfragen: anfr, weeks: [week] }).length);
    say("rueckzahlung.schonGebucht", rueckzahlungsFaelle({ anfragen: bez, weeks: [week],
      rueckzahlungen: [{ anfrageId: "b1", status: "offen" }] }).map((r) => r.anfrage.name));
    say("rueckzahlung.gruende", P(RUECKZAHLUNG_GRUND));
    say("storno.kandidaten", stornoKandidaten({
      anfragen: [{ id: "a1", maId: "m1" }], transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 69.37 }],
      belege: [], bewegungen: [] }, () => false).map((s) => `${s.maId} ${s.betrag} EUR`));

    // ---------- 12. LE RAPPORT ----------
    say("perioden.key", `${periodenKey(D, "tag")} / ${periodenKey(D, "woche")} / ${periodenKey(D, "monat")} / ${periodenKey(D, "jahr")}`);
    say("perioden.label", periodenLabel("2026-08", "monat"));
    const agg = berichtAggregat(bez.map((a) => ({ ...a, createdAt: D + "T08:00:00Z" })), "monat");
    say("bericht", P(agg).slice(0, 260));
    say("zuordnung.freigegeben", `${istZuordnungFreigegeben({ status: "freigegeben" })} / ${istZuordnungFreigegeben({ automatisch: true, status: "vorschlag" })}`);
    say("zuordnung.offene", offeneZuordnungen({ b1: { automatisch: true, status: "vorschlag" },
      b2: { automatisch: true, status: "freigegeben" } }).map((z) => z.belegId));
    say("prognose", P(kraftstoffPrognose(bez, { budget: 2000, tagImMonat: 11, tageImMonat: 31 })).slice(0, 240));

    // ---------- 12bis. LES ÉCRITURES RÉELLES (repository, mémoire seule) ----------
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    const essai = async (nom, fn) => {
      try { const v = await fn(); say("repo." + nom, typeof v === "string" ? v : (v === undefined ? "ok" : P(v)).slice(0, 150)); }
      catch (e) { say("repo." + nom, "REFUS: " + e.message); }
    };
    const neueAnfrage = () => ({ maId: "m1", name: "Anna", schichtId: "KW33_0_1_0",
      startAdresse: START, zielAdresse: ZIEL, kmEinfach: 220, hinRueck: true, umwege,
      kmBerechnet: 470, fahrzeugTyp: "bus", fahrzeugId: "f1", betragVorschlag: 69.37,
      schichtInfo: { baustelle: "Fulda Hbf", datum: D } });
    await essai("anfrage1", async () => (await kraftstoffRepository.einreichen(neueAnfrage())).status);
    await essai("anfrage2_gleicheSchicht", async () => (await kraftstoffRepository.einreichen(neueAnfrage())).status);
    const st1 = await sGet(FUELREQ_KEY, {});
    say("repo.anfragenImKV", (st1.anfragen || []).length);
    const a1 = (st1.anfragen || [])[0];
    await essai("annehmen", async () => (await kraftstoffRepository.annehmen({ anfrageId: a1.id,
      betragFreigegeben: 69.37, notiz: "ok", bearbeiter: "Kraftstoff" })).status);
    await essai("annehmen_zweimal", async () => (await kraftstoffRepository.annehmen({ anfrageId: a1.id,
      betragFreigegeben: 69.37, notiz: "nochmal", bearbeiter: "Kraftstoff" })).status);
    await essai("ablehnen_nachAnnahme", () => kraftstoffRepository.ablehnen({ anfrageId: a1.id,
      grund: "doch nicht", bearbeiter: "Kraftstoff" }));
    const st2 = await sGet(FUELREQ_KEY, {});
    const tx = (st2.transaktionen || [])[0];
    say("repo.transaktion", tx ? `${tx.betrag} EUR · Status ${(st2.anfragen || [])[0].status}` : "keine");
    // le ticket revient PLUS BAS que l'avance : c'est la dette
    await essai("belegEinreichen", async () => (await kraftstoffRepository.belegEinreichen({
      maId: "m1", transaktionId: tx && tx.id, dateiId: "d-77", belegBetrag: 45,
      ocrBetrag: 45, kmStand: 40560 })).status);
    const st2b = await sGet(FUELREQ_KEY, {});
    const bl = (st2b.belege || [])[0];
    say("repo.beleg", bl ? `belegt ${bl.belegBetrag} EUR gegen ${bl.betragGesendet} EUR gesendet · ${bl.status}` : "keiner");
    await essai("belegPruefen", async () => {
      await kraftstoffRepository.belegPruefen({ belegId: bl.id, betragFinal: 45, bearbeiter: "Kraftstoff" });
      const st = await sGet(FUELREQ_KEY, {});
      return `Saldo ${saldoAus((st.bewegungen || []).filter((b) => b.maId === "m1"))} EUR`; });
    await essai("belegPruefen_zweimal", () => kraftstoffRepository.belegPruefen(
      { belegId: bl.id, betragFinal: 30, bearbeiter: "Kraftstoff" }));
    await essai("belegverlust_ohneRecht", () => kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx && tx.id, grund: "verloren" }, "Anna", "mitarbeiter"));
    await essai("belegverlust_1", () => kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx && tx.id, grund: "im Auto verloren" }, "Kraftstoff-Manager", "kraftstoff"));
    await essai("lohnabzug_vorschlagen", async () => (await kraftstoffRepository.lohnabzugVorschlagen(
      { maId: "m1", maName: "Anna", monat: "2026-08", bearbeiter: "Kraftstoff", grund: "Beleg fehlt" })).status);
    await essai("lohnabzug_zweiterVorschlag", () => kraftstoffRepository.lohnabzugVorschlagen(
      { maId: "m1", maName: "Anna", monat: "2026-08", bearbeiter: "Kraftstoff", grund: "nochmal" }));
    const abz = (await kraftstoffRepository.lohnabzuege("2026-08"))[0];
    say("repo.lohnabzug", abz ? `${abz.betrag} EUR · ${abz.status}` : "keiner");
    await essai("lohnabzug_bestaetigen", async () => {
      const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: abz.id, bearbeiter: "Lohn", monat: "2026-08" });
      return `Saldo ${r.saldo} EUR`; });
    await essai("lohnabzug_ZWEIMAL_bestaetigen", () => kraftstoffRepository.lohnabzugBestaetigen(
      { id: abz.id, bearbeiter: "Lohn", monat: "2026-08" }));
    await essai("lohnabzug_danach_ablehnen", () => kraftstoffRepository.lohnabzugAblehnen(
      { id: abz.id, grund: "Irrtum", bearbeiter: "Lohn" }));
    const st3 = await sGet(FUELREQ_KEY, {});
    say("repo.bewegungen", (st3.bewegungen || []).map((b) => `${b.grund} ${b.betrag} EUR`));
    say("repo.saldoEnde", saldoAus((st3.bewegungen || []).filter((b) => b.maId === "m1")));

    // ---------- 13. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2, fahrzeuge: [{ ...FZ, status: "aktiv", tuevBis: "2027-05-31" }] });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 14. LES DROITS ----------
    say("recht.kraftstoff", rechte("kraftstoff"));
    say("recht.lohn", rechte("lohn"));
    say("recht.plan", rechte("plan"));

    console.log("###G06###\n" + L.join("\n") + "\n###END###");
    expect(vor).toBeGreaterThan(0);
    expect(km).toBe(470);
  });
});
