// ============================================================
//  G11 — STATISTIK & ENTSCHEIDUNGSCENTER.
//  Août 2026, cinq chantiers : vert, vert-mais-incomplet, orange par
//  Lohn, orange par Unterkunft, rouge sans recette.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte } from "./_radiographie.js";
import {
  ZUORDNUNG_STATUS, zuordnungStatusInfo, KOSTEN_WIRKUNG, WIRKUNG_META,
  KOSTENMODELL_STANDARD, kostenmodell, wirkungFuer, kostenInventar,
  zielBaustelleVon, giltInZeitraum, kostenVorschlag, effektiveZuordnung,
  kostenZuordnungListe, offeneVorschlaege, positionBetragCt,
  verteileKostenPositionen, kostenPositionLabel, pauschalSchluessel,
  sortiereRentabilitaet, median, defizitAnalyse, EIGEN_KATEGORIEN,
  RHYTHMUS, rhythmusLabel, expandRecurring, eigeneKostenFehler, rund2,
} from "../modules/statistik/logic.js";
import {
  kostenId, doppelVerdacht, WIRTSCHAFT_REGELN_STANDARD, baustellenStatus,
  prognoseRechnen, ursachenAnalyse, simulation, datenQualitaet,
  ENTSCHEIDUNG_STATUS, entscheidungFehler, wirkungBewerten, pilotUebersicht,
  ursachenAusVergleich, wirtschaftsAlarme, verwaltungsPauschale,
} from "../modules/statistik/wirtschaft.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);
const MONAT = "2026-08";

// Cinq chantiers, chiffres ronds pour que les écarts se lisent
const ZEILEN = [
  { baustelle: "Fulda Hbf", kunde: "DB Netz", anzahl: 40, erloes: 60000, kosten: 50000,
    gewinn: 10000, marge: 16.7, lohn: 32000, fuel: 3000, unterkunft: 9000, fuhrpark: 4000, material: 2000 },
  { baustelle: "Kassel Gbf", kunde: "DB Netz", anzahl: 30, erloes: 40000, kosten: 34000,
    gewinn: 6000, marge: 15, lohn: 22000, fuel: 2500, unterkunft: 5500, fuhrpark: 3000, material: 1000 },
  { baustelle: "Erfurt Nord", kunde: "DB Netz", anzahl: 25, erloes: 30000, kosten: 27900,
    gewinn: 2100, marge: 7, lohn: 21000, fuel: 2000, unterkunft: 3400, fuhrpark: 1000, material: 500 },
  { baustelle: "Jena West", kunde: "DB Netz", anzahl: 20, erloes: 25000, kosten: 24000,
    gewinn: 1000, marge: 4, lohn: 12000, fuel: 1500, unterkunft: 9000, fuhrpark: 1000, material: 500 },
  { baustelle: "Gera Süd", kunde: "DB Netz", anzahl: 15, erloes: 0, kosten: 18000,
    gewinn: -18000, marge: null, lohn: 12000, fuel: 1500, unterkunft: 3500, fuhrpark: 800, material: 200 },
];

describe("G11", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. LES SEUILS ----------
    say("regeln", P(WIRTSCHAFT_REGELN_STANDARD));
    const faelle = [
      ["gruen", { marge: 16.7 }],
      ["gruen_grenze", { marge: 12 }],
      ["orange", { marge: 7 }],
      ["orange_grenze", { marge: 5 }],
      ["rot", { marge: 4 }],
      ["rot_negativ", { marge: -25 }],
      ["ohneMarge", { marge: null }],
      ["gruen_aber_prognose_faellt", { marge: 16.7, prognoseMarge: 3 }],
      ["gruen_prognose_unter_ziel", { marge: 16.7, prognoseMarge: 8 }],
      ["rot_prognose_gut", { marge: 4, prognoseMarge: 20 }],
      ["gruen_daten_duenn", { marge: 16.7, datenQualitaet: 55 }],
    ];
    for (const [nom, arg] of faelle) {
      const s = baustellenStatus(arg);
      say("status." + nom, `${s.stufe}${s.provisorisch ? " (provisorisch)" : ""} :: ${s.gruende.join(" | ") || "nichts"}`);
    }

    // ---------- 2. LA PROJECTION ----------
    say("prognose.normal", P(prognoseRechnen({ erloesIst: 30000, erloesOffen: 10000,
      kostenIst: 27000, restKosten: 2000, tageGelaufen: 20, tageRest: 10 })));
    say("prognose.ohneRest", P(prognoseRechnen({ erloesIst: 30000, kostenIst: 27000,
      tageGelaufen: 20, tageRest: 0 })));
    say("prognose.ohneErloes", P(prognoseRechnen({ kostenIst: 5000, tageGelaufen: 5, tageRest: 5 })));

    // ---------- 3. LA QUALITÉ DES DONNÉES ----------
    say("qualitaet.komplett", P(datenQualitaet({ fehlend: [] })));
    say("qualitaet.dreiLuecken", P(datenQualitaet({ fehlend: [
      { text: "3 LN fehlen", gewicht: 3 }, { text: "2 Tankbelege fehlen", gewicht: 2 },
      { text: "Unterkunft nicht zugeordnet" }] })));
    say("qualitaet.alles", P(datenQualitaet({ fehlend: Array.from({ length: 25 }, (_, i) => ({ text: "Luecke " + i })) })));

    // ---------- 4. LES CAUSES ----------
    const zeilenUrsach = [
      { kostenart: "Lohn", soll: 28000, ist: 32000, strukturell: true },
      { kostenart: "Unterkunft", soll: 6000, ist: 9000, hinweis: "zwei Häuser statt einem" },
      { kostenart: "Kraftstoff", soll: 3200, ist: 3000 },
      { kostenart: "Sonderposten", soll: 0, ist: 1200, unsicher: true },
    ];
    say("ursachen", ursachenAnalyse({ zeilen: zeilenUrsach, erloesOffen: 5000,
      erloesGruende: ["2 Rechnungen offen"] }).map((u) => `${u.rang} ${u.art}${u.unsicher ? " (unsicher)" : ""}: ${u.text}`));
    say("ursachen.ausVergleich", ursachenAusVergleich({ posten: [
      { label: "Unterkunft", wert: 9000, median: 5500 },
      { label: "Lohn", wert: 32000, median: 22000 },
      { label: "Neuer Posten", wert: 800, median: 0 }] }).map((u) => `${u.rang} ${u.art}: ${u.text}`));

    // ---------- 5. LE SIMULATEUR ----------
    const sim = simulation({ erloes: 25000, kosten: 24000, massnahmen: [
      { label: "2 Fahrzeuge abziehen", kostenDelta: -1200 },
      { label: "Unterkunft zusammenlegen", kostenDelta: -1800 },
      { label: "Überstunden senken", kostenDelta: -900 }] });
    say("simulation.vorher", P(sim.vorher));
    say("simulation.schritte", sim.schritte.map((s) => `${s.label}: ${s.ergebnis} EUR · ${s.marge} % · ${s.status}`));
    say("simulation.nachher", P(sim.nachher));
    say("simulation.ohneMassnahme", P(simulation({ erloes: 25000, kosten: 24000 }).nachher));
    say("simulation.nachtragErhoehtErloes", P(simulation({ erloes: 25000, kosten: 24000,
      massnahmen: [{ label: "Nachtrag genehmigt", erloesDelta: 2640 }] }).nachher));

    // ---------- 6. LE TABLEAU DE PILOTAGE ----------
    const entsch = [
      { id: "e1", baustelle: "Jena West", problem: "Unterkunft zu teuer",
        massnahme: "zusammenlegen", verantwortlich: "Verwaltung", status: "In Umsetzung", potenzialKosten: 1800 },
      { id: "e2", baustelle: "Erfurt Nord", problem: "Überstunden", massnahme: "Team +1",
        verantwortlich: "EL", status: "Umgesetzt", potenzialKosten: 900, erreicht: 950 },
      { id: "e3", baustelle: "Erfurt Nord", problem: "Kraftstoff", massnahme: "Fahrgemeinschaft",
        verantwortlich: "EL", status: "Abgelehnt", potenzialKosten: 400 },
    ];
    const pilot = pilotUebersicht({ zeilen: ZEILEN, entscheidungen: entsch,
      erloesOffenBy: { "gera süd": 18000, "jena west": 3000 },
      restKostenBy: { "fulda hbf": 2000 },
      zeitraumBy: { "fulda hbf": { gelaufen: 20, rest: 10 } },
      fehlendBy: { "gera süd": [{ text: "keine Rechnung", gewicht: 5 }, { text: "3 LN fehlen", gewicht: 3 }] } });
    say("pilot.reihenfolge", pilot.rows ? pilot.rows.map((r) => `${r.baustelle} (${r.status.stufe})`) : P(pilot).slice(0, 200));
    if (pilot.rows) for (const r of pilot.rows)
      say("pilot." + r.baustelle, `${r.status.stufe}${r.status.provisorisch ? " provisorisch" : ""} · Marge ${r.marge} % · Prognose ${r.prognose ? r.prognose.marge + " %" : "—"} · offene Entscheidungen ${r.entscheidungenOffen} · Potenzial ${r.potenzial || 0} EUR · Qualitaet ${r.qualitaet ? r.qualitaet.prozent + " %" : "—"}`);
    say("pilot.kennzahlen", P(pilot.kennzahlen));

    // ---------- 7. LES ALERTES ----------
    const alarme = wirtschaftsAlarme({ rows: (pilot.rows || []), nichtZugeordnet: 4200,
      offeneStundenText: "48 Stunden ohne Leistungsnachweis" });
    say("alarme", alarme.map((a) => `[${a.prio}] ${a.typ}: ${a.text}`));

    // l alarme qui compte : vert aujourd hui, rouge demain
    const pilotFallend = pilotUebersicht({ zeilen: [{ baustelle: "Weimar Ost", anzahl: 20, erloes: 20000, kosten: 17000, gewinn: 3000, marge: 15 }],
      entscheidungen: [], restKostenBy: { "weimar ost": 6000 }, zeitraumBy: { "weimar ost": { tageGelaufen: 20, tageRest: 10 } } });
    say("pilot.fallend", pilotFallend.rows.map((r) => r.baustelle + ": Marge " + r.marge + " % -> Prognose " + (r.prognose ? r.prognose.marge : "—") + " % · " + r.status.stufe));
    say("alarm.prognoseRot", wirtschaftsAlarme({ rows: pilotFallend.rows }).map((a) => "[" + a.prio + "] " + a.typ + ": " + a.text));

    // ---------- 8. LE SUIVI DES DÉCISIONS ----------
    say("entscheidung.status", ENTSCHEIDUNG_STATUS);
    say("entscheidung.ohneProblem", entscheidungFehler({ massnahme: "x", verantwortlich: "y", baustelle: "z" }));
    say("entscheidung.ohneVerantwortlich", entscheidungFehler({ problem: "a", massnahme: "x", baustelle: "z" }));
    say("entscheidung.ohneBaustelle", entscheidungFehler({ problem: "a", massnahme: "x", verantwortlich: "y" }));
    say("entscheidung.ok", entscheidungFehler(entsch[0]));
    say("wirkung.offen", P(wirkungBewerten({ geplant: 1800 })));
    say("wirkung.uebertroffen", P(wirkungBewerten({ geplant: 900, erreicht: 950 })));
    say("wirkung.knappGenug", P(wirkungBewerten({ geplant: 1000, erreicht: 600 })));
    say("wirkung.zuWenig", P(wirkungBewerten({ geplant: 1000, erreicht: 590 })));
    say("wirkung.ohnePlan_positiv", P(wirkungBewerten({ geplant: 0, erreicht: 300 })));
    say("wirkung.ohnePlan_null", P(wirkungBewerten({ geplant: 0, erreicht: 0 })));

    // ---------- 9. LES COÛTS NON AFFECTÉS ET LES DOUBLONS ----------
    say("kostenId", kostenId({ kostenart: "unterkunft", quellmodul: "unterkunft",
      quellobjektId: "u1", zeitraum: "2026-08", baustelleId: "Fulda Hbf" }));
    say("kostenId.unvollstaendig", kostenId({ kostenart: "unterkunft" }));
    const pos = [
      { id: "p1", kategorie: "unterkunft", quelle: "unterkunft", quelleId: "u1",
        datum: "2026-08-01", baustelle: "Fulda Hbf", betrag: 3000 },
      { id: "p2", kategorie: "unterkunft", quelle: "unterkunft", quelleId: "u1",
        datum: "2026-08-15", baustelle: "Fulda Hbf", betrag: 3000 },
      { id: "p3", kategorie: "material", quelle: "material", quelleId: "i1",
        datum: "2026-08-05", baustelle: "Fulda Hbf", betrag: 850 },
    ];
    say("doppelVerdacht", doppelVerdacht(pos).map((d) => `${d.typ}: ${d.text}`));
    say("doppelVerdacht.einzeln", doppelVerdacht([pos[2]]).length);

    // ---------- 10. LES FRAIS GÉNÉRAUX ----------
    for (const meth of ["keine", "prozent_erloes", "je_schicht", "je_monat"]) {
      const vp = verwaltungsPauschale({ zeilen: ZEILEN, monat: MONAT, monate: 1,
        regeln: { verwaltungMethode: meth, verwaltungWert: meth === "prozent_erloes" ? 5 : meth === "je_schicht" ? 12 : 800 } });
      say("verwaltung." + meth, vp.length ? vp.map((v) => `${v.baustelle} ${v.betrag} EUR`).join(" · ") : "keine Position");
    }
    say("verwaltung.echteVorhanden", verwaltungsPauschale({ zeilen: ZEILEN, monat: MONAT,
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 5 }, hatEchteVerwaltung: true }).length
      + " Positionen — echte Verwaltungskosten schweigen die Pauschale");

    // ---------- 11. LA RÉPARTITION DES COÛTS ----------
    say("wirkungen", KOSTEN_WIRKUNG);
    say("wirkungMeta", Object.entries(WIRKUNG_META).map(([k, v]) => `${k}: ${v.label || P(v)}`));
    say("kostenmodell.standard", P(KOSTENMODELL_STANDARD).slice(0, 260));
    say("zuordnungStatus", ZUORDNUNG_STATUS.map((s) => `${s}: ${P(zuordnungStatusInfo(s))}`));
    const positionen = [
      { id: "k1", kategorie: "fuhrpark", betrag: 1200, datum: "2026-08-10" },
      { id: "k2", kategorie: "ausbildung", betrag: 900, datum: "2026-08-10" },
      { id: "k3", kategorie: "unterkunft", betrag: 3000, datum: "2026-08-10", baustelle: "Fulda Hbf" },
    ];
    const bsMap = new Map(ZEILEN.map((z) => [z.baustelle.toLowerCase(), { baustelle: z.baustelle, anr: "", kunde: z.kunde, lohnCt: z.lohn * 100, kraftstoffCt: z.fuel * 100, materialCt: z.material * 100, sonstigeCt: 0, pauschalCt: 0, erloesCt: z.erloes * 100, anzahl: z.anzahl, tage: z.anzahl, _tage: new Set() }]));
    const verteilt = verteileKostenPositionen({ bs: bsMap, kostenPositionen: positionen, periode: "monat", ankerIso: new Date("2026-08-10") });
    say("verteilung", P({ pauschalTage: verteilt.pauschalTageCt, pauschalUmsatz: verteilt.pauschalUmsatzCt, offen: verteilt.offenCt, nichtUmgelegt: verteilt.nichtUmgelegtCt, items: (verteilt.pauschalItems || []).length }));
    say("positionBetragCt", positionBetragCt(positionen[0]));
    const schl = pauschalSchluessel(ZEILEN.map((z) => ({ ...z, tage: z.anzahl })));
    say("pauschalSchluessel", ZEILEN.map((z) => z.baustelle + " " + Math.round(schl({ ...z, tage: z.anzahl }) * 1000) / 10 + " %"));
    say("kostenPositionLabel", positionen.map((p) => kostenPositionLabel(p)));

    // ---------- 12. LES COÛTS PROPRES ----------
    say("eigenKategorien", EIGEN_KATEGORIEN);
    say("rhythmus", RHYTHMUS.map((r) => `${r}=${rhythmusLabel(r)}`));
    say("expandRecurring.monatlich", expandRecurring([{ id: "e1", betrag: 500, rhythmus: "monatlich", datum: "2026-06-01", guelltigBis: "2026-08-31" }]).length + " Vorkommen");
    say("expandRecurring.jaehrlich", expandRecurring([{ id: "e2", betrag: 12000, rhythmus: "jaehrlich", datum: "2024-01-01", guelltigBis: "2026-12-31" }]).length);
    say("expandRecurring.einmalig", expandRecurring([{ id: "e3", betrag: 300, rhythmus: "einmalig", datum: "2026-08-01" }]).length);
    say("expandRecurring.ohneEnde", expandRecurring([{ id: "e4", betrag: 500, rhythmus: "monatlich", datum: "2026-06-01" }]).length + " (Deckel 60)");
    say("eigeneKostenFehler.ohneBetrag", eigeneKostenFehler({ kategorie: "steuern" }));
    say("eigeneKostenFehler.freiOhneName", eigeneKostenFehler({ kategorie: "frei", betrag: 100 }));
    say("eigeneKostenFehler.ohneKategorie", eigeneKostenFehler({ betrag: 500 }));
    say("eigeneKostenFehler.ok", eigeneKostenFehler({ kategorie: "steuern", betrag: 500, datum: "2026-08-01" }));

    // ---------- 13. LE TRI ET L'ANALYSE DE DÉFICIT ----------
    say("median", `[5500,3400,9000,3500] -> ${median([5500, 3400, 9000, 3500])}`);
    say("sortiere.gewinn", sortiereRentabilitaet(ZEILEN, "gewinn").map((z) => z.baustelle));
    say("sortiere.marge", sortiereRentabilitaet(ZEILEN, "marge").map((z) => z.baustelle));
    const def = defizitAnalyse(ZEILEN[4], ZEILEN);
    say("defizit.Gera", P(def).slice(0, 500));
    const defJena = defizitAnalyse(ZEILEN[3], ZEILEN);
    say("defizit.Jena.posten", (defJena.posten || []).slice(0, 3).map((p) => `${p.label} ${p.wert} EUR (Median ${p.median}, ${p.abweichungProz} %)`));
    say("defizit.Jena.massnahmen", (defJena.massnahmen || []).map((m) => m.text || m.label || P(m)));

    // ---------- 14. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 15. LES DROITS ----------
    say("recht.statistik", rechte("statistik"));
    say("recht.kosten", rechte("kosten"));
    say("recht.projekte", rechte("projekte"));

    console.log("###G11###\n" + L.join("\n") + "\n###END###");
    expect(ZEILEN.length).toBe(5);
  });
});
