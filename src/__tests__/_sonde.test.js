// ============================================================
//  G15 — PROJEKTE & NACHTRÄGE.
//  PR-100 « Sanierung Fulda », client DB Netz, budget 50 000 €.
//  Trois chantiers : Fulda Hbf (A-4711), Kassel Gbf (A-4712),
//  Erfurt Nord — rattaché par le NOM seul. Plus un chantier
//  d'un autre client, et un chantier saisi deux fois.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  NACHTRAG_STATUS, NACHTRAG_TYP, fnCode, preisVon, gehoertZuProjekt,
  baustellenVorschlaegeFuerProjekt, projektIst, mitIstKorrektur, budgetStand,
  nachtragKandidaten, naechsteNachtragNr, baustellenRegister, unbekannteNummern,
} from "../modules/projekte/logic.js";
import {
  NACHTRAG_UEBERGANG, nachtragUebergangFehler, nachtragErloesCt, forecast,
  nachtragUebersicht, nachtragErkennen,
} from "../modules/projekte/nachtrag.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);

const PROJEKT = {
  id: "p1", pnr: "PR-100", name: "Sanierung Fulda", kunde: "DB Netz",
  anrs: ["A-4711", "A-4712"], baustellen: ["Erfurt Nord"],
  zeitraum: { von: "2026-08-01", bis: "2026-08-31" },
  budget: { gesamt: 50000 },
  preise: { 150: 55, 100: 48, 400: 62 },
  sollStunden: { 150: 200, 100: 150, 400: 40 },
};
const KATALOG = { 150: 52, 100: 45, 400: 60, 275: 70 };

const tagObj = (anr, pnr, status = "") =>
  ({ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr, pnr, status });
const W = {
  tag: "KW33", monday: MONTAG,
  blocks: [
    // ① par Projekt-Nr ET A-Nummer
    { addr: "a", titles: ["Fulda Hbf", "Fulda Hbf", "", "", "", "", ""],
      days: [tagObj("A-4711", "PR-100"), tagObj("A-4711", "PR-100"), {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
        { perDay: [{ funktion: "100 SI", gemeldet: "Bertan" }, { funktion: "100 SI", gemeldet: "Bertan" }, {}, {}, {}, {}, {}] }],
      mat: [{ name: "ATWS-Signalgeber", menge: 4 }] },
    // ② par A-Nummer SEULE (pas de Projekt-Nr saisie)
    { addr: "b", titles: ["Kassel Gbf", "", "", "", "", "", ""],
      days: [tagObj("A-4712", ""), {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "400 ATWS B", gemeldet: "Carlos" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    // ③ par NOM seul, sans aucun numéro
    { addr: "c", titles: ["Erfurt Nord", "", "", "", "", "", ""],
      days: [tagObj("", ""), {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Dora" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    // ④ un AUTRE client — ne doit jamais entrer
    { addr: "d", titles: ["Hamburg Süd", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", kunde: "Strabag", anr: "A-9999", pnr: "PR-999" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Emre" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    // ⑤ le MÊME chantier ressaisi, une fois avec le numéro, une fois sans
    { addr: "e", titles: ["fulda hbf", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", kunde: "", anr: "", pnr: "" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "275 MO LF", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    // ⑥ hors période du projet (septembre)
    { addr: "f", titles: ["Fulda Hbf", "", "", "", "", "", ""],
      days: [{}, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{}, {}, {}, {}, {}, {}, {}] }], mat: [] },
  ],
};
// ⑦ un Ausfall sur le projet
const WA = JSON.parse(JSON.stringify(W));
WA.blocks[0].days[1].status = "Ausfallschicht unbezahlt";

describe("G15", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. LE RATTACHEMENT ----------
    say("fnCode", ["150 SA", "100 SI", "400 ATWS B", "275 MO LF", ""].map((f) => `"${f}"->${fnCode(f)}`));
    const cas = [
      ["parProjektNr", { pnr: "PR-100", anr: "", baustelle: "X" }],
      ["parANummer", { pnr: "", anr: "A-4712", baustelle: "X" }],
      ["parName", { pnr: "", anr: "", baustelle: "Erfurt Nord" }],
      ["parNameAndereSchreibweise", { pnr: "", anr: "", baustelle: "  ERFURT NORD " }],
      ["andererKunde", { pnr: "PR-999", anr: "A-9999", baustelle: "Hamburg Süd" }],
      ["nurKunde", { pnr: "", anr: "", baustelle: "Unbekannt", kunde: "DB Netz" }],
      ["leer", {}],
    ];
    for (const [nom, e] of cas) say("gehoert." + nom, gehoertZuProjekt(PROJEKT, e));

    // ---------- 2. LE PRIX DE VENTE ----------
    say("preis.ausProjekt", [150, 100, 400].map((c) => `${c}: ${preisVon(PROJEKT, KATALOG, c)} EUR`));
    say("preis.ausKatalog", `275: ${preisVon(PROJEKT, KATALOG, 275)} EUR (nicht im Projekt)`);
    say("preis.unbekannt", `999: ${preisVon(PROJEKT, KATALOG, 999)} EUR — kein erfundener Preis`);
    say("preis.ohneKatalog", `275: ${preisVon(PROJEKT, {}, 275)} EUR`);

    // ---------- 3. LE IST DU PROJET ----------
    const ist = projektIst({ weeks: [W], projekt: PROJEKT, katalogKunde: KATALOG });
    say("ist", `${ist.schichten} Schichten · ${ist.gesamtStunden} h · verbraucht ${ist.verbraucht} EUR`);
    say("ist.jeCode", P(ist.stunden));
    say("ist.material", P(ist.material));
    say("ist.ausserhalb", ist.ausserhalb.length + " Einsätze ausserhalb des Zeitraums");
    say("ist.ausfaelle", ist.ausfaelle.length);
    const istA = projektIst({ weeks: [WA], projekt: PROJEKT, katalogKunde: KATALOG });
    say("istMitAusfall", `${istA.schichten} Schichten · ${istA.gesamtStunden} h · Ausfälle ${istA.ausfaelle.length}`);
    say("istMitAusfall.detail", istA.ausfaelle.map((a) => `${a.baustelle || a.name} ${a.status || ""}`).slice(0, 3));

    // ---------- 4. LA CORRECTION MANUELLE ----------
    say("korrektur.leer", P(mitIstKorrektur(ist, PROJEKT, KATALOG)).slice(0, 160));
    const pKorr = { ...PROJEKT, istKorrektur: { 150: 100 } };
    const k = mitIstKorrektur(ist, pKorr, KATALOG);
    say("korrektur.gesetzt", `${k.gesamtStunden} h · ${k.verbraucht} EUR · korrigiert ${k.korrigiert}`);
    say("korrektur.ohneCodeBleibt", `Original ${ist.gesamtStunden} h davon mit Code ${Object.values(ist.stunden).reduce((s, x) => s + x, 0)} h`);

    // ---------- 5. LE BUDGET ----------
    for (const [nom, verbr] of [["klein", 5000], ["warnung", 41000], ["voll", 50000], ["ueber", 62000]])
      say("budget." + nom, P(budgetStand(PROJEKT, { verbraucht: verbr })));
    say("budget.ohneBudget", P(budgetStand({ ...PROJEKT, budget: {} }, { verbraucht: 5000 })));
    say("budget.echt", P(budgetStand(PROJEKT, ist)));

    // ---------- 6. LES CANDIDATS NACHTRAG ----------
    const istGross = { ...ist, stunden: { 150: 260, 100: 150, 400: 55, 275: 12 },
      gesamtStunden: 477, verbraucht: 26000 };
    const kand = nachtragKandidaten({ projekt: PROJEKT, ist: istGross, katalogKunde: KATALOG });
    say("kandidaten", kand.map((c) => `${c.typLabel}: ${c.betreff} — ${c.menge} ${c.einheit} = ${c.betrag} EUR`));
    say("kandidaten.refs", kand.map((c) => c.ref));
    const schon = kand.slice(0, 1).map((c) => ({ projektId: "p1", ref: c.ref, status: "erfasst" }));
    say("kandidaten.ohneDoppel", nachtragKandidaten({ projekt: PROJEKT, ist: istGross,
      katalogKunde: KATALOG, vorhandene: schon }).length + " (einer ist schon erfasst)");
    say("kandidaten.abgelehntZaehltNicht", nachtragKandidaten({ projekt: PROJEKT, ist: istGross,
      katalogKunde: KATALOG, vorhandene: kand.map((c) => ({ projektId: "p1", ref: c.ref, status: "abgelehnt" })) }).length
      + " (ein abgelehnter Nachtrag blockiert den Kandidaten nicht)");
    say("kandidaten.imSoll", nachtragKandidaten({ projekt: PROJEKT, ist, katalogKunde: KATALOG }).length);
    say("nummer", `${naechsteNachtragNr([], "p1")} · nach 2 -> ${naechsteNachtragNr([{ projektId: "p1" }, { projektId: "p1" }], "p1")} · anderes Projekt zaehlt nicht -> ${naechsteNachtragNr([{ projektId: "p9" }], "p1")}`);
    say("typen", P(NACHTRAG_TYP));
    say("statusListe", NACHTRAG_STATUS);

    // ---------- 7. LE REGISTRE DES CHANTIERS ----------
    const reg = baustellenRegister({ weeks: [W] });
    say("register", reg.map((g) => `${g.kunde || "(ohne Kunde)"}: ${g.eintraege.map((c) => `${c.namen.join("/")} [${(c.anrs || []).join(",") || "—"}|${(c.pnrs || []).join(",") || "—"}] ${c.schichten}x`).join(" · ")}`));
    say("register.fusion", "« Fulda Hbf » mit Nummer und « fulda hbf » ohne Nummer -> "
      + (reg.flatMap((g) => g.eintraege).find((c) => c.namen.some((n) => /fulda/i.test(n))) || {}).schichten + " Schichten in EINER Zeile");
    say("vorschlaege", baustellenVorschlaegeFuerProjekt({ weeks: [W], projekt: PROJEKT })
      .map((c) => `${c.namen.join("/")} [${(c.anrs || []).join(",") || "—"}]`));
    say("unbekannteNummern", P(unbekannteNummern({ weeks: [W], projekte: [PROJEKT] })).slice(0, 220));

    // ---------- 8. LE CHEMIN D'UN NACHTRAG ----------
    say("uebergaenge", Object.entries(NACHTRAG_UEBERGANG).map(([k2, v]) => `${k2}->${P(v)}`));
    const wege = [["erfasst", "pruefung", false], ["erfasst", "eingereicht", false],
      ["pruefung", "eingereicht", false], ["eingereicht", "genehmigt", false],
      ["eingereicht", "genehmigt", true], ["eingereicht", "abgelehnt", false],
      ["eingereicht", "abgelehnt", true], ["abgelehnt", "pruefung", false],
      ["genehmigt", "abgerechnet", false], ["genehmigt", "abgelehnt", true],
      ["abgerechnet", "genehmigt", true], ["abgerechnet", "abgerechnet", true]];
    for (const [von, nach, gf] of wege)
      say(`weg.${von}->${nach}${gf ? "_GF" : ""}`, nachtragUebergangFehler(von, nach, { istGf: gf }) || "erlaubt");
    say("weg.unbekannt", nachtragUebergangFehler("quatsch", "genehmigt", { istGf: true }));

    // ---------- 9. L'ARGENT ----------
    for (const st of NACHTRAG_STATUS)
      say("erloes." + st, `${nachtragErloesCt({ status: st, betragCt: 330000 }) / 100} EUR`);
    const nl = [
      { id: "n1", status: "genehmigt", betragCt: 330000, createdAt: "2026-08-01" },
      { id: "n2", status: "eingereicht", betragCt: 93000, createdAt: "2026-08-18" },
      { id: "n3", status: "pruefung", betragCt: 62000, createdAt: "2026-07-25" },
      { id: "n4", status: "abgelehnt", betragCt: 40000, createdAt: "2026-08-02" },
    ];
    say("uebersicht", P(nachtragUebersicht(nl, { heute: new Date("2026-08-11") })).slice(0, 300));
    const fc = forecast({ budgetCt: 5000000, istKostenCt: 2600000, restKostenCt: 900000,
      erloesGesichertCt: 4000000, erloesOffenCt: 500000, nachtraege: nl });
    say("forecast", P(fc).slice(0, 340));
    say("forecast.ohneNachtrag", P(forecast({ budgetCt: 5000000, istKostenCt: 2600000,
      restKostenCt: 900000, erloesGesichertCt: 4000000, erloesOffenCt: 500000 })).slice(0, 300));
    // le projet devient déficitaire, puis revient au vert
    say("forecast.defizit", P(forecast({ budgetCt: 5000000, istKostenCt: 4600000,
      restKostenCt: 900000, erloesGesichertCt: 4000000, erloesOffenCt: 0 })).slice(0, 260));
    say("forecast.wiederGruen", P(forecast({ budgetCt: 5000000, istKostenCt: 4600000,
      restKostenCt: 200000, erloesGesichertCt: 4000000, erloesOffenCt: 0,
      nachtraege: [{ status: "genehmigt", betragCt: 1200000 }] })).slice(0, 260));

    // ---------- 10. LA DÉTECTION AUTOMATIQUE ----------
    const det = nachtragErkennen({
      plan: { stunden: 390, personen: 4, bisDatum: "2026-08-31", fahrzeuge: 2,
        unterkunftPlaetze: 4, leistungen: ["Sicherung"], material: [] },
      ist: { stunden: 477, personen: 6, bisDatum: "2026-09-14", fahrzeuge: 3,
        unterkunftPlaetze: 6, leistungen: ["Sicherung", "Kabelmontage"],
        material: [{ name: "Spezialkran", sonder: true, kostenCt: 250000 }] },
      saetze: { stundeCt: 5500, personTagCt: 44000, fahrzeugTagCt: 12000, unterkunftNachtCt: 4500 } });
    say("erkennung", `${det.text} · lohnt sich ${det.lohntSich}`);
    say("erkennung.funde", det.funde.map((f) => `${f.wort} (${f.sicherheit}) ${f.menge} = ${f.betragCt != null ? f.betragCt / 100 + " EUR" : "ohne Betrag"}`));
    say("erkennung.ohneBetrag", det.ohneBetrag);

    // ---------- 11. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const key of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + key, r[key]);
    for (const key of Object.keys(r.profil)) say("profil." + key, r.profil[key]);
    say("dispo", r.dispo);

    // ---------- 12. LES DROITS ----------
    say("recht.projekte", rechte("projekte"));
    say("recht.nachtrag", rechte("nachtrag"));
    say("recht.kosten", rechte("kosten"));

    console.log("###G15###\n" + L.join("\n") + "\n###END###");
    expect(PROJEKT.anrs.length).toBe(2);
  });
});
