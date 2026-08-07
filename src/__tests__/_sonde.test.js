// ============================================================
//  G09 — LEISTUNGSNACHWEISE, RECHNUNGEN, NACHTRÄGE.
//  KW33, Fulda Hbf (A-4712) et Landstuhl (A-4713), équipe de 3.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG, SD } from "./_radiographie.js";
import {
  lnKey, traegtLn, lnFehltFuerMa, lnFehltGesamt, lnRelevant, LN_STATUS,
  LN_STATUS_META, lnFarbe, LN_QUELLE, quelleVon, mapStatus, istSakra,
  sakrasDesTeams, istLnZustaendig, istLnPflichtig, sakraSchichten, maSchichten,
  lnEintraege, lnBilanz,
} from "../modules/ln/logic.js";
import {
  ABLEHNUNG_GRUENDE, grundLabel, parseAnsprechpartner, lnManagementListe,
  arbeitsliste, pruefliste, mgmtBilanz, lnBaustellenboxen, wochenTage,
  tageImZeitraum, boxenImZeitraum, anrDerBoxen, boxenNachAnr, boxenBilanz,
  sakraQualitaet, VERLAUF_LABEL, verlaufMeta,
} from "../modules/ln/management.js";
import {
  istStorno, istGutschrift, rowAnrs, istSammelZeile, MANUELL_GRUND,
  manuellGrundLabel, baustellenDerWoche, rechnungAbgleich, baustellenImZeitraum,
  anrDerWoche, baustellenNachAnr, ausgangNummern, rechnungZeitraum,
} from "../modules/ln/rechnung.js";
import { lnPruefscore, LN_STUFE_WORT, lnPriorisieren, mehrerloesPotenzial } from "../modules/ln/pruefscore.js";
import {
  NACHTRAG_ARTEN, NACHTRAG_WORT, NACHTRAG_REGELN_STANDARD, nachtragErkennen,
  NACHTRAG_STATUS_WORT, NACHTRAG_UEBERGANG, nachtragUebergangFehler,
  nachtragErloesCt, forecast, nachtragUebersicht,
} from "../modules/projekte/nachtrag.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);
const HEUTE = new Date("2026-08-20T12:00:00");

const W = {
  tag: "KW33", monday: MONTAG,
  blocks: [
    { addr: "Bahnhofstr. 1", titles: ["Fulda Hbf", "Fulda Hbf", "Fulda Hbf", "", "", "", ""], rechnr: "",
      days: [
        { uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4712", pnr: "PR-100", ln: "", re: "", ap: "Herr Klein · 0631 12345 · klein@db.de" },
        { uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4712", pnr: "PR-100", ln: "", re: "" },
        { uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4712", pnr: "PR-100", ln: "", re: "", status: "Ausfallschicht bezahlt" },
        {}, {}, {}, {}],
      pers: [
        { perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}] },
        { perDay: [{ funktion: "100 SI", gemeldet: "Bertan" }, { funktion: "100 SI", gemeldet: "Bertan" }, { funktion: "100 SI", gemeldet: "Bertan" }, {}, {}, {}, {}] },
        { perDay: [{ funktion: "400 ATWS B", gemeldet: "Carlos" }, { funktion: "400 ATWS B", gemeldet: "Carlos" }, {}, {}, {}, {}, {}] },
      ], mat: [] },
    { addr: "Talstr. 2", titles: ["Landstuhl Gl. 2", "", "", "", "", "", ""], rechnr: "",
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4713", pnr: "PR-100", ln: "", re: "" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Dora" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    { addr: "Weg 9", titles: ["Storniert Bf", "", "", "", "", "", ""], rechnr: "",
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4714", pnr: "PR-100", status: "Storniert" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Emre" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
  ],
};

describe("G09", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. QUI DOIT DÉPOSER ----------
    say("lnKey", `${lnKey("KW33", 0, 1)} — Schicht, jamais Person`);
    say("status.liste", LN_STATUS);
    say("status.meta", Object.entries(LN_STATUS_META).map(([k, v]) => `${k}: ${v.label || P(v)}`));
    say("quellen", LN_QUELLE);
    say("istSakra", ["150 SA", "175 SA W", "100 SI", "400 ATWS B", "300 SAS"].map((f) => `${f}: ${istSakra(f)}`));
    const teamFulda = [{ name: "Anna", funktion: "150 SA" }, { name: "Bertan", funktion: "100 SI" },
      { name: "Carlos", funktion: "400 ATWS B" }];
    const teamOhneSakra = [{ name: "Bertan", funktion: "100 SI" }, { name: "Carlos", funktion: "400 ATWS B" }];
    const teamZweiSakras = [...teamFulda, { name: "Dora", funktion: "175 SA W" }];
    say("sakrasDesTeams.mitSakra", sakrasDesTeams(teamFulda).map((x) => x.name));
    say("sakrasDesTeams.ohneSakra", sakrasDesTeams(teamOhneSakra).map((x) => x.name));
    say("sakrasDesTeams.zweiSakras", sakrasDesTeams(teamZweiSakras).map((x) => x.name));
    say("zustaendig.mitSakra", teamFulda.map((p) => `${p.name}: ${istLnZustaendig(teamFulda, p.name)}`));
    say("zustaendig.ohneSakra", teamOhneSakra.map((p) => `${p.name}: ${istLnZustaendig(teamOhneSakra, p.name)}`));
    say("zustaendig.zweiSakras", teamZweiSakras.map((p) => `${p.name}: ${istLnZustaendig(teamZweiSakras, p.name)}`));
    const data = { weeks: [W] };
    say("istSakra.Anna", istSakra(data, "Anna"));
    say("istSakra.Bertan", istSakra(data, "Bertan"));
    say("lnPflichtig", ["Anna", "Bertan", "Carlos", "Dora", "Emre"].map((n) => `${n}: ${istLnPflichtig(data, n)}`));
    const sakS = sakraSchichten(data, "Anna");
    say("sakraSchichten.Anna", sakS.map((x) => `${x.baustelle || x.key} ${x.key}`));
    say("sakraSchichten.Emre_storniert", sakraSchichten(data, "Emre").length + " (Storniert ist raus)");
    say("maSchichten.Bertan", maSchichten(data, "Bertan").length);
    const eint = lnEintraege(data, "Anna", {});
    say("lnEintraege.Anna", eint.map((e) => `${e.key}: ${e.status}`));
    say("lnBilanz.Anna", P(lnBilanz(eint)));
    say("traegtLn", `SA ${traegtLn("150 SA")} · SI ${traegtLn("100 SI")}`);

    // ---------- 2. LA LISTE DU LN-MANAGEMENT ----------
    const lnState = {};
    const liste = lnManagementListe(W, lnState, SD);
    say("mgmt.zeilen", liste.length);
    say("mgmt", liste.map((z) => `${z.baustelle} d${z.tag} · ${z.anr} · Sakra ${z.sakra || "—"} · LN ${z.lnStatus} · pflichtig ${z.nachweisPflichtig} · zaehlt ${z.zaehlt}`));
    say("mgmt.ansprechpartner", P(liste[0] && liste[0].ap));
    say("mgmt.bilanz", P(mgmtBilanz(liste)));
    say("mgmt.arbeitsliste", arbeitsliste(liste).length + " zu holen");
    say("mgmt.pruefliste", pruefliste(liste).length + " zu pruefen");
    const lnTeil = { [lnKey("KW33", 0, 0)]: { st: "eingereicht", quelle: "sakra", von: "Anna" },
      [lnKey("KW33", 0, 1)]: { st: "geprueft", quelle: "sakra", von: "Anna" } };
    const liste2 = lnManagementListe(W, lnTeil, SD);
    say("mgmt.nachDeponierung", liste2.map((z) => `${z.baustelle} d${z.tag}: ${z.lnStatus}`));
    say("mgmt.bilanz2", P(mgmtBilanz(liste2)));

    // ---------- 3. LES BOÎTES PAR CHANTIER ----------
    const boxen = lnBaustellenboxen(W, lnState, SD);
    say("boxen", boxen.map((b) => `${b.baustelle} · ${b.anr} · Tage ${(b.tage || []).length} · Status ${b.status || b.lnStatus || "?"}`));
    say("boxen.bilanz", P(boxenBilanz(boxen)));
    say("wochenTage", wochenTage(W).map((t) => `d${t.d}`));
    say("tageImZeitraum", P(tageImZeitraum(W, 0, 1)).slice(0, 120));
    say("boxenImZeitraum", boxenImZeitraum(boxen, 0, 1).map((b) => `${b.baustelle} (${(b.gedeckteTage || []).length} Tage)`));
    say("anrDerBoxen", anrDerBoxen(boxen));
    say("boxenNachAnr", boxenNachAnr(boxen, "A-4712").map((b) => b.baustelle));
    say("boxenNachAnr.unbekannt", boxenNachAnr(boxen, "A-9999").length);

    // ---------- 4. LE SCORE D'UN LN ----------
    const istSchicht = { baustelle: "Fulda Hbf", anr: "A-4712", stunden: 24.75,
      personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"],
      dokumentPflicht: true };
    const lnFaelle = [
      ["korrekt", { id: "L1", zeitraumVon: "2026-08-10", zeitraumBis: "2026-08-10", unterschrift: "Klein",
        dateiId: "d1", baustelle: "Fulda Hbf", anr: "A-4712", stunden: 24.75,
        personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["ohneZeitraum", { id: "L2", unterschrift: "Klein", dateiId: "d1", baustelle: "Fulda Hbf",
        anr: "A-4712", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["ohneUnterschrift", { id: "L3", zeitraumVon: "2026-08-10", dateiId: "d1", baustelle: "Fulda Hbf",
        anr: "A-4712", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["ohneDokument", { id: "L4", zeitraumVon: "2026-08-10", unterschrift: "Klein", baustelle: "Fulda Hbf",
        anr: "A-4712", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["falscheAnr", { id: "L5", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Fulda Hbf", anr: "A-9999", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["andereBaustelle", { id: "L6", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Kassel Hbf", anr: "A-4712", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["teamFehlt", { id: "L7", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Fulda Hbf", anr: "A-4712", stunden: 24.75, personen: ["Anna"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["stundenZuHoch", { id: "L8", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Fulda Hbf", anr: "A-4712", stunden: 40, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["stundenZuNiedrig", { id: "L9", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Fulda Hbf", anr: "A-4712", stunden: 12, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA", "100 SI", "400 ATWS B"] }],
      ["funktionFehlt", { id: "L10", zeitraumVon: "2026-08-10", unterschrift: "Klein", dateiId: "d1",
        baustelle: "Fulda Hbf", anr: "A-4712", stunden: 24.75, personen: ["Anna", "Bertan", "Carlos"], funktionen: ["150 SA"] }],
    ];
    const scores = [];
    for (const [nom, ln] of lnFaelle) {
      const s = lnPruefscore(ln, istSchicht);
      scores.push({ ...s, nom });
      say("score." + nom, `${s.score} % ${s.stufe} (${LN_STUFE_WORT[s.stufe]}) · geprueft ${s.geprueft} :: ${s.unterschiede.map((u) => u.text).join(" | ") || "nichts"}`);
    }
    say("score.ohneVergleich", P(lnPruefscore(lnFaelle[0][1], {})).slice(0, 130));
    say("score.prioritaet", lnPriorisieren(scores).slice(0, 4).map((s) => `${s.nom} (${s.stufe})`));
    say("mehrerloes", P(mehrerloesPotenzial([{ stunden: 30 }], { stunden: 24.75 }, 55)).slice(0, 160));

    // ---------- 5. LES REFUS ----------
    say("ablehnungsGruende", ABLEHNUNG_GRUENDE.map((g) => `${g.id} = ${g.label}`));
    say("grundLabel.unbekannt", `"${grundLabel("xyz")}"`);
    say("verlaufLabel", Object.entries(VERLAUF_LABEL).slice(0, 8).map(([k, v]) => `${k}=${v}`));
    say("mapStatus.leer", mapStatus(null, false));
    say("mapStatus.planX", mapStatus(null, true));
    say("mapStatus.abgelehnt", mapStatus({ st: "abgelehnt", grund: "unterschrift" }, false));
    say("mapStatus.geprueft", mapStatus({ st: "geprueft" }, false));

    // ---------- 6. LA FACTURE ----------
    say("baustellenDerWoche", baustellenDerWoche(W).map((b) => `${b.title} · ${P(b.anrs)} · rechnr ${b.rechnr || "—"}`));
    say("anrDerWoche", anrDerWoche(W));
    const reg = { rows: [
      { nr: "RE-1001", anr: "A-4712", kunde: "DB Netz", eingNetto: 12500, brutto: 14875, status: "offen", datum: "2026-08-20" },
      { nr: "RE-1002", anr: "A-4713", kunde: "DB Netz", eingNetto: 4100, brutto: 4879, status: "bezahlt", datum: "2026-08-21" },
    ] };
    const ab = rechnungAbgleich(W, reg);
    say("abgleich", ab.eintraege.map((e) => `${e.title}: ${e.klasse}${e.vorschlag ? ` -> ${e.vorschlag.nr} ${e.vorschlag.betrag} EUR (${e.vorschlag.konfidenz})` : ""}${e.manuellGrund ? ` (${manuellGrundLabel(e.manuellGrund)})` : ""}`));
    say("abgleich.bilanz", P(ab.bilanz));
    const regDoppelt = { rows: [...reg.rows,
      { nr: "RE-1003", anr: "A-4712", kunde: "DB Netz", eingNetto: 900, status: "offen" }] };
    say("abgleich.zweiKandidaten", rechnungAbgleich(W, regDoppelt).eintraege.map((e) => `${e.title}: ${e.klasse}${e.manuellGrund ? " (" + manuellGrundLabel(e.manuellGrund) + ")" : ""}`));
    const regStorno = { rows: [{ nr: "RE-1001", anr: "A-4712", eingNetto: -12500, storno: true, status: "storniert" }] };
    say("abgleich.storno", rechnungAbgleich(W, regStorno).eintraege.map((e) => `${e.title}: ${e.klasse}${e.manuellGrund ? " (" + e.manuellGrund + ")" : ""}`));
    const regGut = { rows: [{ nr: "GS-9", anr: "A-4712", eingNetto: -500, gutschrift: true }] };
    say("abgleich.gutschrift", rechnungAbgleich(W, regGut).eintraege.map((e) => `${e.title}: ${e.klasse}${e.manuellGrund ? " (" + e.manuellGrund + ")" : ""}`));
    const WzugeteiIt = JSON.parse(JSON.stringify(W)); WzugeteiIt.blocks[0].rechnr = "RE-1001";
    say("abgleich.schonZugeordnet", rechnungAbgleich(WzugeteiIt, reg).eintraege.map((e) => `${e.title}: ${e.klasse} ${e.betrag != null ? e.betrag + " EUR" : ""}`));
    say("abgleich.abgelehnt", rechnungAbgleich(W, reg, { [baustellenDerWoche(W)[0].key]: { abgelehnt: true, abgelehnt_von: "LN-Manager" } })
      .eintraege.map((e) => `${e.title}: ${e.klasse}${e.abgelehntVon ? " von " + e.abgelehntVon : ""}`));
    say("istStorno", `${istStorno({ storno: true })} / ${istStorno({ nr: "RE-1" })}`);
    say("istGutschrift", `${istGutschrift({ eingNetto: -5 })} / ${istGutschrift({ eingNetto: 5 })}`);
    say("rowAnrs", rowAnrs({ anr: "A-4712, A-4713" }));
    say("manuellGruende", Object.entries(MANUELL_GRUND).map(([k, v]) => `${k}=${v}`));
    say("zeitraum", P(rechnungZeitraum(W, "2026-08-10", "2026-08-11")).slice(0, 160));
    say("baustellenImZeitraum", baustellenImZeitraum(W, 0, 1).map((b) => b.title));
    say("ausgangNummern", P(ausgangNummern(reg)).slice(0, 120));

    // ---------- 7. LES NACHTRÄGE ----------
    say("arten", NACHTRAG_ARTEN.map((a) => `${a}=${NACHTRAG_WORT[a]}`));
    say("regeln", P(NACHTRAG_REGELN_STANDARD));
    const plan = { stunden: 100, personen: 3, bisDatum: "2026-08-14", fahrzeuge: 1,
      unterkunftPlaetze: 3, leistungen: ["Sicherung"], material: [] };
    const nfaelle = [
      ["mehrstunden48", { ...plan, stunden: 148 }],
      ["knappUeberToleranz", { ...plan, stunden: 106 }],
      ["innerhalbToleranz", { ...plan, stunden: 103 }],
      ["zweiPersonenMehr", { ...plan, personen: 5 }],
      ["verlaengerung", { ...plan, bisDatum: "2026-08-28" }],
      ["zweiFahrzeugeMehr", { ...plan, fahrzeuge: 3 }],
      ["unterkunftMehr", { ...plan, unterkunftPlaetze: 6 }],
      ["neueLeistung", { ...plan, leistungen: ["Sicherung", "Kabelmontage"] }],
      ["sondermaterial", { ...plan, material: [{ name: "Spezialkran", sonder: true, kostenCt: 250000 }] }],
      ["allesWieGeplant", { ...plan }],
    ];
    for (const [nom, ist] of nfaelle) {
      const f = nachtragErkennen({ plan, ist, saetze: { stundeCt: 5500, personTagCt: 44000, fahrzeugTagCt: 12000, unterkunftNachtCt: 4500 } });
      say("nachtrag." + nom, `${f.text} :: ${(f.funde || []).map((x) => `${x.wort} (${x.sicherheit}) ${x.menge || ""} ${x.betragCt != null ? (x.betragCt / 100) + " EUR" : "ohne Betrag"}`).join(" | ") || "keiner"}${(f.ohneBetrag || []).length ? " · ohne Betrag: " + f.ohneBetrag : ""}`);
    }

    // ---------- 8. LE CHEMIN D'UN NACHTRAG ----------
    say("statusWorte", Object.entries(NACHTRAG_STATUS_WORT).map(([k, v]) => `${k}=${v}`));
    say("uebergaenge", Object.entries(NACHTRAG_UEBERGANG).map(([k, v]) => `${k} -> ${P(v)}`));
    const wege = [["erfasst", "pruefung", false], ["erfasst", "eingereicht", false],
      ["erfasst", "genehmigt", true], ["pruefung", "eingereicht", false],
      ["eingereicht", "genehmigt", false], ["eingereicht", "genehmigt", true],
      ["eingereicht", "abgelehnt", true], ["abgelehnt", "pruefung", false],
      ["genehmigt", "abgerechnet", false], ["abgerechnet", "pruefung", false],
      ["genehmigt", "genehmigt", true]];
    for (const [von, nach, gf] of wege)
      say(`weg.${von}->${nach}${gf ? "_GF" : ""}`, nachtragUebergangFehler(von, nach, { istGf: gf }) || "erlaubt");

    // ---------- 9. L'ARGENT D'UN NACHTRAG ----------
    for (const st of ["erfasst", "pruefung", "eingereicht", "genehmigt", "abgelehnt", "abgerechnet"])
      say("erloes." + st, `${nachtragErloesCt({ status: st, betragCt: 264000 }) / 100} EUR`);
    const nl = [
      { id: "n1", status: "genehmigt", betragCt: 264000, createdAt: "2026-08-01" },
      { id: "n2", status: "eingereicht", betragCt: 88000, createdAt: "2026-08-18" },
      { id: "n3", status: "erfasst", betragCt: 50000, createdAt: "2026-08-01" },
      { id: "n4", status: "abgelehnt", betragCt: 30000, createdAt: "2026-08-05" },
      { id: "n5", status: "abgerechnet", betragCt: 120000, createdAt: "2026-07-20" },
    ];
    const ue = nachtragUebersicht(nl, { heute: HEUTE });
    say("uebersicht", P(ue).slice(0, 320));
    const fc = forecast({ budgetCt: 5000000, istKostenCt: 3200000, restKostenCt: 800000,
      erloesGesichertCt: 4200000, erloesOffenCt: 300000, nachtraege: nl });
    say("forecast", P(fc).slice(0, 340));
    const fcOhne = forecast({ budgetCt: 5000000, istKostenCt: 3200000, restKostenCt: 800000,
      erloesGesichertCt: 4200000, erloesOffenCt: 300000, nachtraege: [] });
    say("forecast.ohneNachtraege", P(fcOhne).slice(0, 340));

    // ---------- 10. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2, rechnreg: reg });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 11. LES DROITS ----------
    say("recht.ln", rechte("ln"));
    say("recht.rechnung", rechte("rechnung"));
    say("recht.projekte", rechte("projekte"));

    console.log("###G09###\n" + L.join("\n") + "\n###END###");
    expect(liste.length).toBeGreaterThan(0);
  });
});
