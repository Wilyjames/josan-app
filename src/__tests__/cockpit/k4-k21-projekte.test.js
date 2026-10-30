// ============================================================
//  COCKPIT-TEST K4 · Kapitel 21 — « Projekte, Soll/Ist und Nachträge »
//  (Beschreibung, Projektstand 29.10.2026, Zeilen 995–1032).
//
//  Eine Bank je Punkt des Katalogs docs/COCKPIT-TEST/K4-K21-KATALOG.md.
//  GRÜN = Wache (heute erfüllt). ROT = `it.fails` : die Bank beschreibt die
//  Aussage der Beschreibung und scheitert heute auf Prod (ad11ace5f) ; sie wird
//  grün, sobald der Fix-Zweig im Train ist. Kein Fix auf diesem Zweig.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import {
  gehoertZuProjekt, projektIst, budgetStand, budgetHinweis, nachtragKandidaten,
  unbekannteNummern, baustellenVorschlaegeFuerProjekt, NACHTRAG_STATUS,
} from "../../modules/projekte/logic.js";
import { NACHTRAG_UEBERGANG, nachtragUebergangFehler, nachtragErloesCt, forecast }
  from "../../modules/projekte/nachtrag.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { machbarkeit } from "../../lib/zwilling/machbarkeit.js";
import "../../lib/befehle.metier.js";
import { befehlDefinition } from "../../lib/befehle.js";

const MONTAG = new Date("2026-08-03T00:00:00").toISOString();
/** Eine Woche mit einem Block : drei Tage Schicht, Funktion 100. */
function woche({ monday = MONTAG, anr = "A-1", pnr = "", titel = "Bahnhof Musterstadt", kunde = "Muster AG",
  tage = [0, 1, 2], tag = "KW32" } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr, pnr, status: "" };
  }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d)
    ? { gemeldet: "Max Muster", abgerechnet: "", funktion: "100 SI" }
    : { gemeldet: "", abgerechnet: "", funktion: "" })) }];
  return { tag, monday, blocks: [b] };
}
const PROJEKT = { id: "p1", titel: "Ausbau Musterstadt", kunde: "Muster AG", pnr: "", anrs: ["A-1"],
  zeitraum: { von: "", bis: "" }, budget: { gesamt: 1000 }, sollStunden: { 100: 20 } };
const KATALOG = { 100: 50 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K21 · Projektakte und Zuordnung", () => {
  it("K21.1 · ein Projekt fasst mehrere Baustellen zu einer Maßnahme zusammen", () => {
    const p = { ...PROJEKT, anrs: ["A-1", "A-2"] };
    const ist = projektIst({ weeks: [woche({ anr: "A-1" }), woche({ anr: "A-2", titel: "Stellwerk Beispielstadt", tag: "KW33",
      monday: new Date("2026-08-10T00:00:00").toISOString() })], projekt: p, katalogKunde: KATALOG });
    expect(ist.schichten).toBe(6);
    // Die Monatssicht fasst beide Baustellen unter EINER Maßnahme zusammen.
    expect(ist.perioden.monat).toHaveLength(1);
    expect(ist.perioden.monat[0].baustellen).toHaveLength(2);
  });

  it("K21.2 · anlegen mit Kunde, Nummer, Budget und Grundangaben", async () => {
    const p = await projekteRepository.anlegen({ titel: "Ausbau Musterstadt", kunde: "Muster AG", pnr: "PR-1",
      anrs: ["A-1"], von: "2026-08-01", bis: "2026-08-31", budget: "12000" }, "Anna Muster");
    expect(p).toMatchObject({ kunde: "Muster AG", pnr: "PR-1", anrs: ["A-1"], budget: { gesamt: 12000 },
      zeitraum: { von: "2026-08-01", bis: "2026-08-31" } });
    await expect(projekteRepository.anlegen({ kunde: "Muster AG" }, "Anna Muster")).rejects.toThrow(/Titel oder Projekt-Nr/);
  });

  it("K21.3 · Verbindung über Projektnummer ODER Auftragsbezug (A-Nummer)", () => {
    expect(gehoertZuProjekt({ pnr: "PR-1" }, { pnr: "pr-1" })).toBe(true);
    expect(gehoertZuProjekt({ anrs: ["A-7"] }, { anr: "A-7" })).toBe(true);
    expect(gehoertZuProjekt({ pnr: "PR-1", anrs: ["A-7"] }, { pnr: "PR-2", anr: "A-8", kunde: "Muster AG" }),
      "nie über den Kunden allein").toBe(false);
  });

  it("K21.4 · erkannte Nummern im Plan werden zur Übernahme angeboten", () => {
    const funde = unbekannteNummern({ weeks: [woche({ anr: "A-99", pnr: "PR-99" })], projekte: [PROJEKT] });
    expect(funde).toEqual([expect.objectContaining({ pnr: "PR-99", anr: "A-99", kunde: "Muster AG" })]);
    expect(unbekannteNummern({ weeks: [woche({ anr: "A-1" })], projekte: [PROJEKT] }), "bekannte A-Nr").toEqual([]);
    const vor = baustellenVorschlaegeFuerProjekt({ weeks: [woche({ anr: "A-5", titel: "Neue Baustelle" })], projekt: PROJEKT });
    expect(vor.length).toBe(1);
  });

  it("K21.5 · ein Vorschlag erzeugt noch kein Projekt", async () => {
    unbekannteNummern({ weeks: [woche({ anr: "A-99", pnr: "PR-99" })], projekte: [] });
    baustellenVorschlaegeFuerProjekt({ weeks: [woche({ anr: "A-5" })], projekt: PROJEKT });
    expect(await projekteRepository.liste()).toEqual([]);
    const schirm = fs.readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    // Angelegt wird nur auf Klick (onClick → anlegen(v)), nie in einem Effekt.
    expect(schirm).toMatch(/onClick=\{\(\) => anlegen\(v\)\}/);
    for (const m of schirm.matchAll(/useEffect\(/g))
      expect(schirm.slice(m.index, m.index + 600)).not.toMatch(/anlegen\(/);
  });
});

describe("K21 · Budget und Soll/Ist", () => {
  const ist = () => projektIst({ weeks: [woche()], projekt: PROJEKT, katalogKunde: KATALOG });

  it("K21.6 · der Rahmen (Budget + genehmigte Nachträge) steht dem Ist gegenüber", () => {
    const i = ist();   // 3 Schichten à 8 h × 50 € = 1200 €
    const s = budgetStand(PROJEKT, i, [{ status: "genehmigt", betrag: 500 }, { status: "eingereicht", betrag: 900 }]);
    expect(s).toMatchObject({ basis: 1000, nachtrag: 500, gesamt: 1500 });
    expect(s.verbraucht).toBe(i.verbraucht);
    expect(s.rest).toBeCloseTo(1500 - i.verbraucht, 2);
  });

  it("K21.7 · Wochen-, Monats- und Jahressicht", () => {
    const i = ist();
    expect(Object.keys(i.perioden).sort()).toEqual(["jahr", "kw", "monat"]);
    expect(i.perioden.kw).toHaveLength(1);
    expect(i.perioden.monat[0].key).toBe("2026-08");
    expect(i.perioden.jahr[0].key).toBe("2026");
  });

  it("K21.8 · Abweichungen früh erkennen : Hinweis ab 80 %, Überschreitung ab 100 %", () => {
    const i = ist();
    expect(budgetHinweis({ projekt: { ...PROJEKT, budget: { gesamt: 1400 } }, ist: i })).toMatchObject({ stufe: "warnung" });
    expect(budgetHinweis({ projekt: { ...PROJEKT, budget: { gesamt: 1000 } }, ist: i })).toMatchObject({ stufe: "ueber" });
    expect(budgetHinweis({ projekt: { ...PROJEKT, budget: { gesamt: 10000 } }, ist: i })).toBeNull();
  });

  // ROT auf Prod (Audit 25 #2 / G23) — Fix in fix/luecken-statistik.
  it.fails("K21.9 · das Ist kommt aus der tatsächlichen Entwicklung : eine künftige Schicht ist kein Ist", () => {
    const zukunft = woche({ monday: new Date("2027-06-07T00:00:00").toISOString(), tag: "KW23" });
    const i = projektIst({ weeks: [zukunft], projekt: PROJEKT, katalogKunde: KATALOG });
    expect(i.verbraucht, "eine Schicht im Juni 2027 zählt heute als verbraucht").toBe(0);
  });

  it("K21.10 · ohne genaues Soll keine Scheinabweichung (« — », nicht 0)", () => {
    const ohneBudget = budgetStand({ ...PROJEKT, budget: { gesamt: 0 } }, ist());
    expect(ohneBudget.quote).toBeNull();
    expect(ohneBudget.stufe).toBe("offen");
    const ohnePreis = budgetStand(PROJEKT, projektIst({ weeks: [woche()], projekt: PROJEKT, katalogKunde: {} }));
    expect(ohnePreis.stufe, "Stunden ohne Preis sind nicht messbar, nicht 0 %").toBe("ohne_preis");
    const schirm = fs.readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(schirm).toContain("const abwH = hatSoll ? pIst.gesamtStunden - sollH : null;");
  });
});

describe("K21 · Machbarkeit", () => {
  it("K21.11 · Machbarkeit führt Bedarf und Voraussetzungen zusammen ; fehlt eine Quelle, sagt sie es", () => {
    const r = machbarkeit({ auftrag: { titel: "Probe", baustelle: "Bahnhof Musterstadt", von: "2026-08-03", bis: "2026-08-04",
      uhrzeit: "07:00-15:00", funktionen: [{ code: "100", anzahl: 1 }] }, weeks: null, sd: null });
    expect(r.schreibt, "eine Simulation schreibt nichts").toBe(false);
    expect(r.zeilen, "ohne Plan und Personal kein « machbar »").toBeNull();
    expect(r.stand.fehlendeQuellen).toEqual(expect.arrayContaining(["weeks", "stammdaten"]));
    expect(r.stand.regeln).toEqual(expect.arrayContaining(["qualifikationFuer", "maPlanbar", "materialVerlauf", "unterkunftKosten", "preisVon"]));
  });

  it("K21.12 · ein Nachtrag-Kandidat braucht eine fachliche Bewertung : er wird nicht von selbst erfasst", async () => {
    const i = projektIst({ weeks: [woche({ tage: [0, 1, 2, 3, 4] })], projekt: { ...PROJEKT, sollStunden: { 100: 8 } }, katalogKunde: KATALOG });
    const k = nachtragKandidaten({ projekt: { ...PROJEKT, sollStunden: { 100: 8 } }, ist: i, katalogKunde: KATALOG });
    expect(k.length).toBeGreaterThan(0);
    expect(await projekteRepository.nachtraege(), "erkannt heißt nicht erfasst").toEqual([]);
  });
});

describe("K21 · Nachträge vom Anlass bis zur Abrechnung", () => {
  // ROT auf Prod (Audit 25 #7) — M, ca. 4 h : kein Anhang, kein LN-/Einsatzbezug am Nachtrag.
  it.fails("K21.13 · ein Nachtrag trägt betroffene Einsätze und Nachweise (Oberfläche)", () => {
    const schirm = fs.readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(schirm, "das Erfassen bietet keine Nachweise (dateien) an").toMatch(/nachtragErfassen\([^)]*dateien/);
  });

  it("K21.14 · der Kreislauf erfasst → (Prüfung) → eingereicht → genehmigt/abgelehnt → abgerechnet", () => {
    for (const [von, nach] of [["erfasst", "pruefung"], ["pruefung", "eingereicht"], ["eingereicht", "genehmigt"],
      ["eingereicht", "abgelehnt"], ["genehmigt", "abgerechnet"]])
      expect(nachtragUebergangFehler(von, nach, { istGf: true }), `${von}→${nach}`).toBeNull();
    expect(nachtragUebergangFehler("erfasst", "abgerechnet", { istGf: true })).toBeTruthy();
    expect(NACHTRAG_UEBERGANG.abgerechnet).toEqual([]);
  });

  it("K21.15 · der PM bereitet vor ; eine interne Erfassung ist keine Kundenzustimmung (kein Erlös)", () => {
    for (const s of ["erfasst", "pruefung", "eingereicht", "abgelehnt"])
      expect(nachtragErloesCt({ status: s, betrag: 500 }), s).toBe(0);
    expect(nachtragErloesCt({ status: "genehmigt", betrag: 500 })).toBe(50000);
    const f = forecast({ nachtraege: [{ status: "eingereicht", betrag: 500 }] });
    expect(f.erloesSicherCt).toBe(0);
    expect(f.erloesMoeglichCt).toBe(50000);
    const pruefe = (drole) => befehlDefinition("nachtragEinreichen").rechte({ drole, status: "genehmigt" },
      { fehler: (recht, r) => (recht === "nachtrag_entscheiden" && r === "projektmanager" ? "kein Recht" : null) });
    expect(pruefe("projektmanager"), "der Befehl verlangt nachtrag_entscheiden").toBeTruthy();
  });

  // ROT auf Prod (Audit 25 #6 / G25, Entscheid Inhaber) — M, ca. 4 h.
  it.fails("K21.16 · die GF-Grenze gilt auch am Server : state:nachtraege prüft nachtrag.entscheiden", () => {
    const dir = new URL("../../../supabase/migrations/", import.meta.url);
    const gebunden = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).some((f) => {
      const s = fs.readFileSync(new URL(f, dir), "utf8");
      return /state:nachtraege/.test(s) && /nachtrag\.entscheiden/.test(s) && /genehmigt/.test(s)
        && !/^20260912220000/.test(f);
    });
    expect(gebunden, "nur die Tür 'projekte' bewacht den Schlüssel ; « genehmigt » schreibt jede PM-Sitzung").toBe(true);
  });

  it("K21.17 · nach der Genehmigung : Abrechnung als eigener Schritt, Meldung an die Abrechnung", () => {
    expect(NACHTRAG_UEBERGANG.genehmigt).toEqual(["abgerechnet"]);
    const repo = fs.readFileSync(new URL("../../modules/projekte/repository.js", import.meta.url), "utf8");
    expect(repo).toMatch(/typ: "nachtrag_abrechenbar"/);
  });

  // ROT auf Prod (Audit 25 #3 / G24) — Fix in fix/luecken-aufgaben @ a45bd0b3c.
  it.fails("K21.18 · ein falsch erfasster Nachtrag lässt sich korrigieren oder stornieren (mit Verlauf)", async () => {
    expect(NACHTRAG_STATUS).toContain("storniert");
    expect(typeof projekteRepository.nachtragAendern).toBe("function");
  });
});
