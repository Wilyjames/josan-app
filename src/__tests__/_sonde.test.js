// ============================================================
//  G05 — UNTERKUNFT. Août 2026, projet PR-100, quatre maisons.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte } from "./_radiographie.js";
import {
  kostenJeKopf, verschwendung, doppelBelegungen, unterkunftFuerBaustelle,
  zahlungsStand, unterkunftFehler, unterkunftImpakt, kapazitaetsBilanz, unterkunftStatus,
  bedarfJeBaustelle, maHausStatus, vertragAktivAm, sollKostenMonat,
  sollIstLeerstand, kostenProNacht, aufteilungJeBaustelle, zahlungStatus,
  zahlungDifferenz, kuendigungsDeadline, zuordnungFehler, vertragFehler, zahlungFehler,
  auslastungsScore, AUSLASTUNG_WORT, unterkunftZusammenlegung, kuendigungsEmpfehlung,
  naechteImMonat, zeitraumUeberlappt, REGELN_STANDARD,
} from "../modules/unterkunft/logic.js";
import { fgAnalyse } from "../modules/fahrgemeinschaft/logic.js";

const HEUTE = new Date("2026-08-11T12:00:00");
const MONAT = "2026-08";
const A_PN = "Bahnhofstr. 2, 66424 Homburg";
const A_HS = "Talweg 9, 66424 Homburg";
const A_HF = "Hotelstr. 1, 67655 Kaiserslautern";
const B1 = "Homburg Saar, Gleis 3";
const B2 = "Landstuhl, Gleis 2";

const U = [
  { id: "u1", name: "Pension Nord", typ: "Pension", adresse: A_PN, plaetze: 10,
    kostenMonat: 3000, vertragsEnde: "2026-08-31", status: "Aktiv" },
  { id: "u2", name: "Haus Sued", typ: "Haus", adresse: A_HS, plaetze: 8,
    kostenMonat: 1800, status: "Aktiv" },
  { id: "u3", name: "Hotel Fern", typ: "Hotel", adresse: A_HF, plaetze: 12,
    kostenMonat: 2400, status: "Aktiv" },
  { id: "u4", name: "Altbau (legacy)", adresse: "Alte Gasse 4, 66424 Homburg",
    kostenMonat: 900, status: "Aktiv" },        // AUCUNE capacité saisie
];

// 8 chez Pension Nord (5 pour Homburg, 3 pour Landstuhl) · 3 chez Haus Sued
const Z = [
  { id: "z1", unterkunftId: "u1", baustelle: B1, von: "2026-08-01", bis: "2026-08-31",
    geplant: 5, tatsaechlich: 5 },
  { id: "z2", unterkunftId: "u1", baustelle: B2, von: "2026-08-01", bis: "2026-08-31",
    geplant: 3, tatsaechlich: 3 },
  { id: "z3", unterkunftId: "u2", baustelle: B2, von: "2026-08-01", bis: "2026-08-31",
    geplant: 3, tatsaechlich: 3 },
];
const V = [
  { id: "v1", unterkunftId: "u1", von: "2026-05-01", bis: "2026-08-31", betrag: 2800,
    nebenkosten: 200, kuendigungsfristTage: 30, zyklus: "monatlich" },
  { id: "v2", unterkunftId: "u2", von: "2026-06-01", bis: "2026-10-31", betrag: 1800,
    nebenkosten: 0, kuendigungsfristTage: 30, zyklus: "monatlich" },
];
const KM = { [A_PN + "|" + A_HS]: 6, [A_PN + "|" + A_HF]: 40, [A_HS + "|" + A_HF]: 38 };
const dist = (a, b) => (a === b ? 0 : (KM[a + "|" + b] ?? KM[b + "|" + a] ?? null));

const P = (x) => JSON.stringify(x);

describe("G05", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));

    // ---------- 1. CAPACITÉ & OCCUPATION ----------
    for (const u of U) {
      const b = kapazitaetsBilanz(u, Z, HEUTE);
      const s = auslastungsScore(u, Z, HEUTE);
      say("kap." + u.name, `${b.tatsaechlich}/${b.kapazitaet} · frei ${b.frei} · ${s.stufe} (${AUSLASTUNG_WORT[s.stufe]}) · ${s.text} · Status ${unterkunftStatus(u, Z, HEUTE)}`);
    }
    const u6 = { id: "u6", name: "Klein", adresse: A_HS, plaetze: 6, kostenMonat: 1200, status: "Aktiv" };
    const z6 = [{ id: "zz", unterkunftId: "u6", baustelle: B1, von: "2026-08-01",
      bis: "2026-08-31", geplant: 8, tatsaechlich: 8 }];
    const b6 = kapazitaetsBilanz(u6, z6, HEUTE);
    say("kap.zuKlein", `${b6.tatsaechlich}/${b6.kapazitaet} · ueberplant ${b6.ueberplant} · ueberbelegt ${b6.ueberbelegt} · frei ${b6.frei} · ${auslastungsScore(u6, z6, HEUTE).stufe}`);
    say("kap.legacyOhnePlaetze", P(auslastungsScore(U[3], Z, HEUTE)).slice(0, 130));

    const zWeniger = Z.map((z) => (z.id === "z1" ? { ...z, geplant: 2, tatsaechlich: 2 } : z));
    const sW = auslastungsScore(U[0], zWeniger, HEUTE);
    say("kap.nachAbzug", `${sW.text} · ${sW.stufe}`);
    const zMehr = Z.map((z) => (z.id === "z1" ? { ...z, geplant: 8, tatsaechlich: 8 } : z));
    const sMehr = auslastungsScore(U[0], zMehr, HEUTE);
    say("kap.nachZugang", `${sMehr.text} · ${sMehr.stufe} · ueberbelegt ${sMehr.ueberbelegt}`);

    // ---------- 2. LES QUATRE VALEURS ----------
    say("soll.PensionNord", `${sollKostenMonat(U[0], V, MONAT)} EUR (Vertrag 2800+200)`);
    say("soll.ohneVertrag", `${sollKostenMonat(U[2], V, MONAT)} EUR (legacy kostenMonat)`);
    const sl = sollIstLeerstand({ soll: 3000, ist: null, kapazitaet: 10, tatsaechlich: 8 });
    say("leerstand.8von10", `genutzt ${sl.genutzt} % = ${sl.genutztKosten} EUR · Leerstand ${sl.leerstand} % = ${sl.leerstandKosten} EUR`);
    const sl3 = sollIstLeerstand({ soll: 3000, ist: null, kapazitaet: 10, tatsaechlich: 3 });
    say("leerstand.3von10", `genutzt ${sl3.genutzt} % = ${sl3.genutztKosten} EUR · Leerstand ${sl3.leerstand} % = ${sl3.leerstandKosten} EUR`);
    say("leerstand.ohneKapazitaet", P(sollIstLeerstand({ soll: 900, kapazitaet: 0, tatsaechlich: 2 })));
    say("kostenProNacht", `${kostenProNacht(3000, 8 * 31)} EUR/Nacht/Kopf`);
    say("kostenJeKopf", kostenJeKopf(U[0], "2026-08-11"));
    say("naechte.ganzerMonat", naechteImMonat("2026-08-01", "2026-08-31", MONAT));
    say("naechte.halberMonat", naechteImMonat("2026-08-01", "2026-08-15", MONAT));
    say("naechte.ausserhalb", naechteImMonat("2026-09-01", "2026-09-30", MONAT));

    // ---------- 3. UNE MAISON, DEUX BAUSTELLEN ----------
    const auf = aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: Z, monat: MONAT, vertraege: V });
    say("aufteilung.personen", `Monat ${auf.betragMonat} EUR -> ` + auf.teile.map((t) => `${t.baustelle} ${Math.round(t.anteil * 100)} % = ${t.betrag} EUR`).join(" · ") + ` · Leerstand ${Math.round(auf.leerstand.anteil * 100)} % = ${auf.leerstand.betrag} EUR`);
    const aufN = aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: Z, monat: MONAT, vertraege: V, methode: "naechte" });
    say("aufteilung.naechte", aufN.teile.map((t) => `${t.baustelle} ${t.betrag} EUR`).join(" · "));
    const aufM = aufteilungJeBaustelle({ unterkunft: U[0], monat: MONAT, vertraege: V, methode: "manuell",
      zuordnungen: Z.map((z) => ({ ...z, anteilProzent: z.baustelle === B1 ? 70 : 30 })) });
    say("aufteilung.manuell", aufM.teile.map((t) => `${t.baustelle} ${t.betrag} EUR`).join(" · "));
    say("aufteilung.leer", P(aufteilungJeBaustelle({ unterkunft: U[2], zuordnungen: Z, monat: MONAT, vertraege: V })));
    say("aufteilung.summe", auf.teile.reduce((s, t) => s + t.betrag, 0) + auf.leerstand.betrag);

    // ---------- 4. BESOIN PAR BAUSTELLE ----------
    const leute = [
      { name: "Anna", maId: "m1", start: "Kaiserstr. 5, 67655 Kaiserslautern" },
      { name: "Bertan", maId: "m2", start: "Fernstr. 2, 10115 Berlin" },
      { name: "Carlos", maId: "m3", start: A_PN },
      { name: "Dora", maId: "m4", start: "" },
    ];
    const bed = bedarfJeBaustelle({ baustelle: B1, von: "2026-08-01", bis: "2026-08-31",
      eintraege: leute, baustellenAdr: A_PN, zuordnungen: Z, unterkuenfte: U });
    say("bedarf", `geplant ${bed.geplant} · Bedarf ${bed.mitBedarf.map((x) => x.name)} · pruefen ${bed.pruefen.map((x) => x.name)} · kein ${bed.ohneBedarf.map((x) => x.name)} · gedeckt ${bed.gedeckt} · frei ${bed.freieKapazitaet} · fehlt ${bed.fehlt}`);
    const bedK = bedarfJeBaustelle({ baustelle: "Neu", von: "2026-08-01", bis: "2026-08-31",
      eintraege: [...leute, { name: "E", start: "Fernstr. 9, 10115 Berlin" },
        { name: "F", start: "Fernstr. 8, 10115 Berlin" }],
      baustellenAdr: A_PN, zuordnungen: [], unterkuenfte: [u6] });
    say("bedarf.zuWenig", `Bedarf ${bedK.mitBedarf.length} · gedeckt ${bedK.gedeckt} · frei ${bedK.freieKapazitaet} · fehlt ${bedK.fehlt}`);
    for (const p of leute) say("hausStatus." + p.name,
      maHausStatus({ maStart: p.start, baustellenAdr: A_PN, unterkuenfte: [], maIdOderName: p.maId, datum: "2026-08-11" }).stufe);
    say("regel.bedarfAb", `${REGELN_STANDARD.bedarfAbStufe} · warn ${REGELN_STANDARD.warnAuslastung} · Vertrag ${REGELN_STANDARD.vertragWarnTage} Tage`);

    // ---------- 5. LE CONTRAT ----------
    say("vertrag.aktiv", P(vertragAktivAm(V, "u1", HEUTE) || null).slice(0, 100));
    say("vertrag.nachEnde", vertragAktivAm(V, "u1", new Date("2026-09-15")) ? "noch aktiv" : "keiner");
    say("kuendigung.deadline", kuendigungsDeadline(V[1]) + " (Ende 2026-10-31 minus 30 Tage)");
    const zKurz = [{ id: "zk", unterkunftId: "u2", baustelle: B2, von: "2026-08-01",
      bis: "2026-08-15", geplant: 3, tatsaechlich: 3 }];
    const ke = kuendigungsEmpfehlung(U[1], zKurz, V, { datum: HEUTE, monat: MONAT });
    say("kuendigung.empfehlung", ke ? `${ke.text} | dringend ${ke.dringend} · verpasst ${ke.verpasst} · unnoetig ${ke.unnoetigKosten} EUR` : "keine");
    const vSpaet = [{ ...V[1], bis: "2026-08-20", kuendigungsfristTage: 30 }];
    const keS = kuendigungsEmpfehlung(U[1], zKurz, vSpaet, { datum: HEUTE, monat: MONAT });
    say("kuendigung.verpasst", keS ? `${keS.deadline} · verpasst ${keS.verpasst}` : "keine");
    say("kuendigung.offenerBedarf", kuendigungsEmpfehlung(U[1], [{ id: "zo", unterkunftId: "u2", baustelle: B2, von: "2026-08-01", bis: "" }], V, { datum: HEUTE }) ? "empfohlen" : "keine — Bedarf noch offen");
    say("kuendigung.vertragZuKurz", kuendigungsEmpfehlung(U[0], Z, V, { datum: HEUTE, monat: MONAT }) ? "empfohlen" : "keine — Vertrag endet vor dem Bedarf");
    say("impakt", P(unterkunftImpakt(U, "2026-08-11", Z)));
    const zPlus = Z.map((z) => (z.id === "z1" ? { ...z, bis: "2026-09-14" } : z));
    say("verlaengert.september", aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: zPlus, monat: "2026-09", vertraege: V }).teile.map((t) => `${t.baustelle} ${t.betrag} EUR`));
    const zMinus = Z.map((z) => (z.id === "z1" ? { ...z, bis: "2026-08-17" } : z));
    say("verkuerzt.august", aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: zMinus, monat: MONAT, vertraege: V, methode: "naechte" }).teile.map((t) => `${t.baustelle} ${t.betrag} EUR`));

    // ---------- 6. LES PAIEMENTS ----------
    const zahl = [
      { id: "p1", unterkunftId: "u1", monat: "2026-08", betragSoll: 3000, betragIst: 3000, faelligAm: "2026-08-05" },
      { id: "p2", unterkunftId: "u1", monat: "2026-07", betragSoll: 3000, betragIst: 1500, faelligAm: "2026-07-05" },
      { id: "p3", unterkunftId: "u2", monat: "2026-08", betragSoll: 1800, betragIst: 0, faelligAm: "2026-08-05" },
      { id: "p4", unterkunftId: "u2", monat: "2026-09", betragSoll: 1800, betragIst: 0, faelligAm: "2026-09-05" },
      { id: "p5", unterkunftId: "u3", monat: "2026-08", betragSoll: 2400, betragIst: 0, faelligAm: "2026-08-11", status: "In Klärung" },
    ];
    for (const z of zahl) say("zahlung." + z.id,
      `${z.monat} ${z.betragSoll} / ${z.betragIst} EUR -> ${zahlungStatus(z, HEUTE)} · Differenz ${zahlungDifferenz(z)} EUR`);
    say("zahlungsStand", P(zahlungsStand({ ...U[0], zahlungen: zahl.filter((z) => z.unterkunftId === "u1") }, MONAT)).slice(0, 180));

    // ---------- 7. REGROUPEMENT ----------
    const zg = unterkunftZusammenlegung(U, Z, { datum: HEUTE, dist, maxKm: 25, vertraege: V, monat: MONAT });
    say("zusammenlegung", zg.map((x) => x.text));
    say("zusammenlegung.zuWeit", unterkunftZusammenlegung(U, Z, { datum: HEUTE, dist, maxKm: 3, vertraege: V, monat: MONAT }).length);
    const uA = { id: "a", name: "Haus A", adresse: A_PN, plaetze: 10, kostenMonat: 2000, status: "Aktiv" };
    const uB = { id: "b", name: "Haus B", adresse: A_HS, plaetze: 8, kostenMonat: 1500, status: "Aktiv" };
    const zAB = [{ id: "za", unterkunftId: "a", baustelle: B1, von: "2026-08-01", bis: "2026-08-31", geplant: 3, tatsaechlich: 3 },
      { id: "zb", unterkunftId: "b", baustelle: B1, von: "2026-08-01", bis: "2026-08-31", geplant: 4, tatsaechlich: 4 }];
    say("zusammenlegung.AB", unterkunftZusammenlegung([uA, uB], zAB, { datum: HEUTE, dist, maxKm: 25 }).map((x) => x.text));

    // ---------- 8. MOINS CHÈRE MAIS LOIN / PROCHE MAIS CHÈRE ----------
    for (const u of U.slice(0, 3)) {
      const b = kapazitaetsBilanz(u, Z, HEUTE);
      say("wahl." + u.name, `${u.kostenMonat} EUR/Monat · ${u.plaetze} Plaetze = ${Math.round(u.kostenMonat / u.plaetze)} EUR/Platz · ${dist(A_PN, u.adresse)} km · frei ${b.frei}`);
    }

    // ---------- 9. FG DEPUIS L'UNTERKUNFT ----------
    const fg = fgAnalyse({ datum: "2026-08-11", baustelle: B1, baustellenAdr: B1,
      eintraege: [{ maId: "m5", name: "Emre", von: "07:00", bis: "16:00", baustelle: B1 },
        { maId: "m6", name: "Fatima", von: "07:00", bis: "16:00", baustelle: B1 }],
      mitarbeiter: [{ id: "m5", name: "Emre", start: "" }, { id: "m6", name: "Fatima", start: "" }],
      unterkuenfte: [{ ...U[0], belegungen: [{ maId: "m5", von: "2026-08-01", bis: "2026-08-31" },
        { maId: "m6", von: "2026-08-01", bis: "2026-08-31" }] }],
      fuehrerscheine: { m6: { nummer: "F-6", gueltigBis: "2032-01-31", privatAuto: true, privatAutoSitze: 5 } },
      zuordnungen: [], fahrzeuge: [], dist: (a, b) => (a === b ? 0 : a && b ? 3 : null) });
    say("fg.vonUnterkunft", fg.vorschlaege.map((v) => `${v.fahrer.name} (${v.fahrer.startQuelle}) treff ${v.treffpunkt} · ${v.mitfahrer.map((m) => m.name)}`));

    // ---------- 10. VIDE ENTRE DEUX PHASES ----------
    const zLuecke = [{ id: "l1", unterkunftId: "u1", baustelle: B1, von: "2026-08-01", bis: "2026-08-10", geplant: 8, tatsaechlich: 8 },
      { id: "l2", unterkunftId: "u1", baustelle: B1, von: "2026-08-21", bis: "2026-08-31", geplant: 8, tatsaechlich: 8 }];
    const sL = auslastungsScore(U[0], zLuecke, new Date("2026-08-15T12:00:00"));
    say("luecke.am15", `${sL.text} · ${sL.stufe}`);
    say("luecke.kosten", P(aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: zLuecke, monat: MONAT, vertraege: V }).leerstand));
    say("verschwendung", verschwendung(U, { datum: HEUTE, baustellenAktiv: [B1, B2], zuordnungen: Z }).map((x) => x.text).slice(0, 8));

    // ---------- 10bis. LES QUATRE SUSPECTS ----------
    // D1 : l'indicateur du cockpit voit-il les Zuordnungen ?
    const im = unterkunftImpakt(U, "2026-08-11", Z);
    say("D1.impakt", `koepfe ${im.koepfe} · gesamtMiete ${im.gesamtMiete} EUR · leerKosten ${im.leerKosten} EUR · jeKopf ${im.jeKopf} EUR`);
    say("D1.wahrheit", `kapazitaetsBilanz sagt: Pension ${kapazitaetsBilanz(U[0], Z, HEUTE).tatsaechlich} · Sued ${kapazitaetsBilanz(U[1], Z, HEUTE).tatsaechlich} · Fern ${kapazitaetsBilanz(U[2], Z, HEUTE).tatsaechlich}`);
    // D2 : la chasse au gaspillage, sur les MÊMES maisons pleines
    say("D2.verschwendung", verschwendung(U, { datum: HEUTE, baustellenAktiv: [B1, B2], zuordnungen: Z }).map((x) => x.text));
    // D3 : paiements dans la clé sœur, u.zahlungen vide
    const uNeu = { ...U[0], zahlungen: [], vertragsBeginn: "2026-07-01" };
    say("D3.rueckstand", P(zahlungsStand(uNeu, MONAT, zahl)));
    say("D3.legacyBleibt", P(zahlungsStand({ ...U[0], vertragsBeginn: "2026-07-01",
      zahlungen: [{ monat: "2026-07", betrag: 3000 }, { monat: "2026-08", betrag: 1000 }] }, MONAT)));
    say("D3.wahrheit", `bezahlt laut neuem Modell: ${zahl.filter((z) => z.unterkunftId === "u1").map((z) => z.monat + " " + z.betragIst + " EUR")}`);
    // D4 : deux phases, trou de 10 nuits
    const aufL = aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: zLuecke, monat: MONAT, vertraege: V });
    say("D4.zweiPhasen", `Kopfe ${8 + 8} auf 10 Plaetzen -> genutzt ${Math.round((1 - aufL.leerstand.anteil) * 100)} % · Leerstand ${aufL.leerstand.betrag} EUR · Teile ${aufL.teile.map((t) => t.betrag)}`);
    say("D4.wahrheit", `belegt 21 von 31 Naechten (1-10 und 21-31) = ${Math.round(8 * 21 / (10 * 31) * 100)} % der Kapazitaet`);
    const aufVoll = aufteilungJeBaustelle({ unterkunft: U[0], zuordnungen: Z, monat: MONAT, vertraege: V });
    say("D4.normalfall", `8/10 ganzer Monat -> genutzt ${Math.round((1 - aufVoll.leerstand.anteil) * 100)} % · Leerstand ${aufVoll.leerstand.betrag} EUR`);
    const aufEinTag = aufteilungJeBaustelle({ unterkunft: U[0], monat: MONAT, vertraege: V,
      zuordnungen: [{ id: "e1", unterkunftId: "u1", baustelle: B1, von: "2026-08-05", bis: "2026-08-05", geplant: 8, tatsaechlich: 8 }] });
    say("D4.eineNacht", `8 Koepfe, 1 Nacht -> genutzt ${Math.round((1 - aufEinTag.leerstand.anteil) * 100)} % · Leerstand ${aufEinTag.leerstand.betrag} EUR`);

    // ---------- 11. GARDES DE SAISIE ----------
    say("fehler.ohneName", unterkunftFehler({ adresse: "x", plaetze: 3 }));
    say("fehler.zuordnungOhneBaustelle", zuordnungFehler({ unterkunftId: "u1", von: "2026-08-01" }));
    say("fehler.datumVerkehrt", zuordnungFehler({ baustelle: B1, unterkunftId: "u1", von: "2026-08-31", bis: "2026-08-01", geplant: 2 }));
    say("fehler.vertrag", vertragFehler({ unterkunftId: "u1" }));
    say("fehler.zahlung", zahlungFehler({ unterkunftId: "u1" }));
    say("fehler.ok", unterkunftFehler(U[0]));
    say("ueberlappt", `${zeitraumUeberlappt("2026-08-01", "2026-08-15", "2026-08-10", "2026-08-20")} / ${zeitraumUeberlappt("2026-08-01", "2026-08-05", "2026-08-10", "2026-08-20")}`);

    // ---------- 12. DOUBLE LOGEMENT / MAUVAIS PROJET ----------
    const uDoppel = [{ ...U[0], belegungen: [{ maId: "m1", von: "2026-08-01", bis: "2026-08-31" }] },
      { ...U[1], belegungen: [{ maId: "m1", von: "2026-08-05", bis: "2026-08-20" }] }];
    say("doppelBelegung", doppelBelegungen(uDoppel, HEUTE).map((d) => P(d)).slice(0, 3));
    say("fuerBaustelle", P(unterkunftFuerBaustelle(uDoppel, B1, "2026-08-11") || null).slice(0, 90));

    // ---------- 13. L'APP AUTOUR ----------
    const week = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(week, { conf2, unterkuenfte: U });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 14. LES DROITS ----------
    say("recht.unterkunft", rechte("unterkunft"));
    say("recht.statistik", rechte("statistik"));
    say("recht.kosten", rechte("kosten"));

    console.log("###G05###\n" + L.join("\n") + "\n###END###");
    expect(auf.teile.length).toBe(2);
  });
});
