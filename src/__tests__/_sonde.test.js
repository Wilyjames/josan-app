// ============================================================
//  G18 — LA CLÔTURE DU MOIS, DE BOUT EN BOUT.
//  Août 2026 : 20 Schichten sur 2 chantiers, 5 non confirmées,
//  8 LN manquants, 12 tickets manquants, un logement à 30 %,
//  du matériel jamais rendu, 2 avances ouvertes, 4 200 € de coûts
//  sans chantier, un Nachtrag chez la GF, un projet rouge,
//  une flambée du Lohn, et une correction APRÈS la clôture.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG, SD } from "./_radiographie.js";
import { weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { lohnAnomalien, lohnSimulation } from "../modules/lohn/pruefassistent.js";
import { wKey, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { abschlussPruefung, schnappschuss, abweichungZumSchnappschuss } from "../modules/abschluss/logic.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../modules/abschluss/repository.js";
import { lnKey } from "../modules/ln/logic.js";
import { belegFehlt, belegFehltSeitTagen, MAHN_STUFEN } from "../modules/kraftstoff/logic.js";
import { offeneRueckgaben, verfolgungKennzahlen } from "../modules/material/logic.js";
import { auslastungsScore, kuendigungsEmpfehlung, aufteilungJeBaustelle } from "../modules/unterkunft/logic.js";
import { baustellenStatus, pilotUebersicht, wirtschaftsAlarme, datenQualitaet,
  prognoseRechnen } from "../modules/statistik/wirtschaft.js";
import { nachtragErloesCt, forecast, nachtragUebersicht } from "../modules/projekte/nachtrag.js";
import { anomalienKarten, anomalienGesamt, fehlerZusammenfassung, synchroStatus,
  speicherStatistik, schlimmsteStufe, STUFE } from "../modules/diagnose/logic.js";
import { todoZusammenfassung, istUeberfaellig } from "../modules/koordination/logic.js";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const P = (x) => JSON.stringify(x);
const MONAT = "2026-08";
const HEUTE = new Date("2026-09-01T09:00:00");

// Le mois : 2 chantiers, 4 jours, 5 personnes = 20 Schichten
const woche = (tag, monday, baustelle, anr, leute) => ({
  tag, monday,
  blocks: [{ addr: "x", titles: [baustelle, baustelle, baustelle, baustelle, "", "", ""],
    days: [0, 1, 2, 3].map(() => ({ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr, pnr: "PR-100" }))
      .concat([{}, {}, {}]),
    pers: leute.map((l) => ({ perDay: [0, 1, 2, 3].map(() => ({ funktion: l.fn, gemeldet: l.n })).concat([{}, {}, {}]) })),
    mat: [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1" }] }],
});
const W1 = woche("KW33", MONTAG, "Fulda Hbf", "A-4711",
  [{ n: "Anna", fn: "150 SA" }, { n: "Bertan", fn: "150 SA" }, { n: "Carlos", fn: "100 SI" }]);
const W2 = woche("KW34", "2026-08-17", "Kassel Gbf", "A-4712",
  [{ n: "Anna", fn: "150 SA" }, { n: "Bertan", fn: "100 SI" }]);

const dat = (w) => weekEinsaetze(w).map((e) => ({ ...e, weekTag: w.tag,
  date: new Date(new Date(w.monday + "T08:00:00").getTime() + e.tag * 86400000) }));

describe("G18", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    setBestaetigungsTor(null);

    const E = [...dat(W1), ...dat(W2)];
    say("monat.umfang", `${E.length} Schichten · ${[...new Set(E.map((e) => e.name))].length} Mitarbeiter · ${[...new Set(E.map((e) => e.baustelle))].length} Baustellen`);

    // ---------- 1. LE MOIS PARFAIT ----------
    const alleBest = new Map(E.map((e) => [e.id, { st: "bestaetigt" }]));
    const lnAlle = {};
    for (const e of E) lnAlle[lnKey(e.weekTag, e.block, e.tag)] = { st: "geprueft" };
    const sauber = abschlussPruefung({ einsaetze: E, statusMap: alleBest, lnState: lnAlle, monat: MONAT });
    say("sauber", `bereit ${sauber.bereit} · offen ${sauber.offenGesamt} · Einsätze ${sauber.einsaetze}`);
    const lohnSauber = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: MONAT });
    say("sauber.lohn", `${lohnSauber.summe.count} Schichten · ${lohnSauber.summe.netMin} min · ${Math.round(lohnSauber.summe.brutto * 100) / 100} EUR`);

    // ---------- 2. LE MOIS RÉEL, POINT PAR POINT ----------
    const teilBest = new Map(E.map((e, i) => [e.id, { st: i < 15 ? "bestaetigt" : "offen" }]));
    const lnTeil = {};
    const schluessel = [...new Set(E.map((e) => lnKey(e.weekTag, e.block, e.tag)))];
    schluessel.slice(0, 0).forEach((k) => { lnTeil[k] = { st: "geprueft" }; });
    const echt = abschlussPruefung({ einsaetze: E, statusMap: teilBest, lnState: lnTeil,
      offeneBelege: 12, offeneIstZeiten: 3, offeneVorschlaege: 5, monat: MONAT });
    say("echt", `bereit ${echt.bereit} · offen GESAMT ${echt.offenGesamt}`);
    for (const p of echt.punkte) say("punkt." + p.id, `${p.label}: ${p.offen} offen — « ${p.hinweis} »`);
    say("punkt.lnProSchicht", `${schluessel.length} Schichten (nicht ${E.length} Personen-Zeilen) -> ${echt.punkte.find((p) => p.id === "ln").offen} LN fehlen`);

    // ---------- 3. CE QUE CHAQUE POINT COÛTE ----------
    const lohnEcht = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, statusMap: teilBest, monat: MONAT });
    say("kosten.nichtBestaetigt", `${lohnSauber.summe.count} -> ${lohnEcht.summe.count} Schichten · ${Math.round(lohnSauber.summe.brutto * 100) / 100} -> ${Math.round(lohnEcht.summe.brutto * 100) / 100} EUR`);
    const ohneBeleg = { transaktion: { id: "t", gesendetAm: "2026-08-05T08:00:00Z" }, beleg: null };
    say("kosten.belege", `12 Tankbelege fehlen · der aelteste seit ${belegFehltSeitTagen(ohneBeleg, HEUTE)} Tagen -> ${(MAHN_STUFEN.filter((m) => m.tage <= belegFehltSeitTagen(ohneBeleg, HEUTE)).pop() || {}).prioritaet}`);
    const INV = [{ id: "i1", name: "ATWS-Signalgeber", bestand: 12, mindest: 4, preis: 850 }];
    const BEW = [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 8, baustelle: "Fulda Hbf",
      empfaenger: "Anna", ts: "2026-08-10T05:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true }];
    say("kosten.material", P(verfolgungKennzahlen(INV, BEW, [W1, W2], HEUTE)));
    say("kosten.materialOffen", offeneRueckgaben(INV, BEW, [W1, W2], HEUTE)
      .map((o) => `${o.name} x${o.menge} auf ${o.baustelle} · ueberfaellig ${o.ueberfaellig}`));
    const UK = { id: "u1", name: "Pension Nord", plaetze: 10, kostenMonat: 3000, status: "Aktiv" };
    const ZUO = [{ id: "z1", unterkunftId: "u1", baustelle: "Fulda Hbf", von: "2026-08-01",
      bis: "2026-08-31", geplant: 3, tatsaechlich: 3 }];
    const sc = auslastungsScore(UK, ZUO, new Date("2026-08-15"));
    say("kosten.unterkunft", `${sc.text} · ${sc.stufe}`);
    const auf = aufteilungJeBaustelle({ unterkunft: UK, zuordnungen: ZUO, monat: MONAT });
    say("kosten.leerstand", `${auf.leerstand.betrag} EUR fuer leere Plaetze`);
    say("kosten.kuendigung", (() => {
      const k = kuendigungsEmpfehlung(UK, [{ ...ZUO[0], bis: "2026-08-20" }],
        [{ id: "v", unterkunftId: "u1", von: "2026-01-01", bis: "2026-12-31", betrag: 3000, kuendigungsfristTage: 30 }],
        { datum: new Date("2026-08-21"), monat: MONAT });
      return k ? `${k.text} · dringend ${k.dringend}` : "keine"; })());

    // ---------- 4. LE TABLEAU ÉCONOMIQUE DU MOIS ----------
    const zeilen = [
      { baustelle: "Fulda Hbf", kunde: "DB Netz", anzahl: 12, erloes: 18000, kosten: 15600,
        gewinn: 2400, marge: 13.3, lohn: 9900, fuel: 1800, unterkunft: 2700, fuhrpark: 900, material: 300 },
      { baustelle: "Kassel Gbf", kunde: "DB Netz", anzahl: 8, erloes: 0, kosten: 9200,
        gewinn: -9200, marge: null, lohn: 6600, fuel: 1200, unterkunft: 1000, fuhrpark: 300, material: 100 },
    ];
    const entsch = [{ id: "e1", baustelle: "Fulda Hbf", status: "In Umsetzung", potenzialKosten: 900 }];
    const pilot = pilotUebersicht({ zeilen, entscheidungen: entsch,
      erloesOffenBy: { "kassel gbf": 12000 },
      fehlendBy: { "kassel gbf": [{ text: "keine Rechnung", gewicht: 5 }, { text: "8 LN fehlen", gewicht: 4 }] } });
    say("pilot", pilot.rows.map((r) => `${r.baustelle}: ${r.status.stufe}${r.status.provisorisch ? " provisorisch" : ""} · Marge ${r.marge} % · Qualitaet ${r.qualitaet.prozent} % · Entscheidungen ${r.entscheidungenOffen}`));
    say("pilot.kennzahlen", P(pilot.kennzahlen));
    say("alarme", wirtschaftsAlarme({ rows: pilot.rows, nichtZugeordnet: 4200,
      offeneStundenText: "8 Leistungsnachweise fehlen" }).map((a) => `[${a.prio}] ${a.typ}`));
    say("qualitaet", P(datenQualitaet({ fehlend: [{ text: "8 LN", gewicht: 4 },
      { text: "12 Tankbelege", gewicht: 3 }, { text: "4 200 EUR ohne Baustelle", gewicht: 1 }] })));

    // ---------- 5. LA COMPARAISON ET LA PRÉVISION ----------
    const vormonat = { brutto: 4800, fuel: 2400, unterkunft: 3000, marge: 18 };
    const dieser = { brutto: 6864, fuel: 3000, unterkunft: 3700, marge: 13.3 };
    for (const k of ["brutto", "fuel", "unterkunft"])
      say("vergleich." + k, `${vormonat[k]} -> ${dieser[k]} EUR = ${Math.round((dieser[k] / vormonat[k] - 1) * 1000) / 10} %`);
    say("vergleich.marge", `${vormonat.marge} % -> ${dieser.marge} % = ${Math.round((dieser.marge - vormonat.marge) * 10) / 10} Punkte`);
    say("prognose", P(prognoseRechnen({ erloesIst: 18000, erloesOffen: 12000, kostenIst: 24800,
      restKosten: 1500, tageGelaufen: 20, tageRest: 10 })));
    const nl = [{ id: "n1", status: "eingereicht", betragCt: 264000, createdAt: "2026-08-14" }];
    say("nachtraege", P(nachtragUebersicht(nl, { heute: HEUTE })).slice(0, 240));
    say("nachtrag.zaehltNichtAlsErloes", `${nachtragErloesCt(nl[0]) / 100} EUR — solange die GF nicht ja sagt`);
    say("forecast", P(forecast({ budgetCt: 3000000, istKostenCt: 2480000, restKostenCt: 150000,
      erloesGesichertCt: 1800000, erloesOffenCt: 1200000, nachtraege: nl })).slice(0, 320));

    // ---------- 6. LE DIAGNOSTIC ----------
    const karten = anomalienKarten({ belegeFehlen: 12, dokAblauf: 2, dokAbgelaufen: 1,
      lnOffen: 8, schichtUnbestaetigt: 5, antraegeOffen: 3 });
    say("diagnose.karten", karten.map((k) => `${k.label}: ${k.anzahl} (${k.stufe})`));
    say("diagnose.gesamt", anomalienGesamt(karten));
    say("diagnose.schlimmste", schlimmsteStufe(karten.map((k) => k.stufe)));
    say("diagnose.sauber", anomalienGesamt(anomalienKarten({})));
    say("diagnose.fehler", P(fehlerZusammenfassung([
      { typ: "fehler", kategorie: "netz", ts: "2026-08-30T10:00:00Z" },
      { typ: "warnung", kategorie: "speicher", ts: "2026-08-31T10:00:00Z" }])));
    say("diagnose.synchro", P(synchroStatus({ mode: "lokal", demo: true, backend: "kv" })));
    say("diagnose.speicher", P(speicherStatistik({ "state:a": "x".repeat(1000) })).slice(0, 160));

    // ---------- 7. LES TÂCHES CRITIQUES ET LA PAIE ----------
    const todos = [
      { id: "t1", titel: "Tankbelege einsammeln", status: "offen", prioritaet: "kritisch",
        deadline: "2026-08-25T12:00:00Z", besitzerRolle: "kraftstoff" },
      { id: "t2", titel: "8 LN nachfassen", status: "in_arbeit", prioritaet: "kritisch",
        deadline: "2026-08-28T12:00:00Z", besitzerRolle: "lnb" },
      { id: "t3", titel: "Monat abschliessen", status: "offen", prioritaet: "wichtig",
        deadline: "2026-09-05T12:00:00Z", besitzerRolle: "lohn" },
    ];
    say("todos", P(todoZusammenfassung(todos, HEUTE)));
    say("todos.ueberfaellig", todos.filter((t) => istUeberfaellig(t, HEUTE)).map((t) => t.titel));
    const zeilenLohn = [{ maId: "m1", name: "Anna", stunden: 66, brutto: 1386, zuschlaege: 0,
      schichten: [...Array(8)].map((_, i) => ({ datum: `2026-08-${10 + i}`, baustelle: "Fulda Hbf",
        stunden: 8.25, bestaetigt: i < 6 })) }];
    say("lohn.anomalien", lohnAnomalien(zeilenLohn).map((a) => `${a.name}: ${a.typ} (${a.schwere})`));
    say("lohn.simulation", P(lohnSimulation({ zeilen: zeilenLohn, anomalien: lohnAnomalien(zeilenLohn),
      vormonatBrutto: 4800 })).slice(0, 260));

    // ---------- 8. LA CLÔTURE, PUIS LA CORRECTION ----------
    const pruef = abschlussPruefung({ einsaetze: E, statusMap: teilBest, lnState: lnTeil,
      offeneBelege: 12, offeneIstZeiten: 3, offeneVorschlaege: 5, monat: MONAT });
    const snap = schnappschuss({ monat: MONAT, lohnRes: lohnEcht,
      rentabilitaet: { summe: { erloes: 18000, kosten: 24800, gewinn: -6800 }, zeilen }, pruefung: pruef });
    say("snapshot", `${snap.lohn.mitarbeiter} MA · ${snap.lohn.einsaetze} Einsätze · ${snap.lohn.brutto} EUR · Rentabilität ${P(snap.rentabilitaet)} · OFFEN BEIM SCHLIESSEN ${snap.offenBeimSchliessen}`);
    const essai = async (nom, fn) => {
      try { const v = await fn(); say(nom, typeof v === "string" ? v : P(v).slice(0, 150)); }
      catch (e) { say(nom, "REFUS: " + e.message); }
    };
    await essai("schliessen.erzwungen", async () => (await abschlussRepository.schliessen(
      { monat: MONAT, schnappschuss: snap, akteur: "Lohnbuchhaltung", rolle: "lohn",
        erzwungen: true, notiz: "Kunde drängt auf die Rechnung" })).status);
    const kv = await sGet(ABSCHLUSS_KEY, {});
    say("schliessen.gespeichert", `erzwungen ${kv[MONAT].erzwungen} · Notiz « ${kv[MONAT].notiz} » · offen beim Schliessen ${kv[MONAT].schnappschuss.offenBeimSchliessen}`);
    // quelqu'un corrige APRÈS
    const korrigiert = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: MONAT });
    say("korrektur.nachher", P(abweichungZumSchnappschuss(kv[MONAT].schnappschuss, korrigiert)));
    await essai("wiederOeffnen", async () => (await abschlussRepository.oeffnen(
      { monat: MONAT, grund: "5 Schichten nachtraeglich bestaetigt", akteur: "Lohn", rolle: "lohn" })).status);
    await essai("wiederSchliessen", async () => {
      const r = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lohn", rolle: "lohn",
        schnappschuss: schnappschuss({ monat: MONAT, lohnRes: korrigiert, pruefung: sauber }) });
      return `${r.status} · Grund der Wiedereroeffnung bewahrt: « ${r.wiedergeoeffnetGrund} » · jetzt offen ${r.schnappschuss.offenBeimSchliessen}`; });

    // ---------- 9. L'APP AUTOUR ----------
    const conf2 = {};
    for (const e of dat(W1)) {
      if (!conf2[wKey("KW33", e.name)]) conf2[wKey("KW33", e.name)] = { schichten: {} };
      conf2[wKey("KW33", e.name)].schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" };
    }
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const c2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" } } } };
    const r = await radiographie(wk, { conf2: c2, material: { inventar: INV, bewegungen: BEW },
      unterkuenfte: [UK] });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);
    say("recht.abschluss", rechte("abschluss"));

    console.log("###G18###\n" + L.join("\n") + "\n###END###");
    expect(E.length).toBe(20);
  });
});
