// ============================================================
//  COCKPIT-TEST · KAPITEL 02 (K1-COCKPIT-01) — « Orientierung: Inhalt und
//  Lesehilfe » (Seite 02/32 der Beschreibung).
//  Ein `describe` je Punkt des Prüfkatalogs
//  (docs/COCKPIT-TEST/ERGEBNIS-k1-k02.md). Ist der Punkt kaputt, ist die
//  Bank rot. Erfundene Welt, keine echten Namen, keine Netzzugriffe.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ansichtenVon } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { MA_REITER } from "../../ma/maSchale.js";
import { kapitelFuer, PROFILE } from "../../lib/tutorial/kapitel/index.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { wochenStatus, wKey, sKey } from "../../modules/bestaetigung/logic.js";
import { statusVon, dsKey } from "../../modules/durchfuehrung/logic.js";
import { dossierStatusVonRec } from "../../modules/ln/dossier.js";
import { geschlosseneMonate, abschlussPruefung } from "../../modules/abschluss/logic.js";
import { nachtragErloesCt } from "../../modules/projekte/nachtrag.js";
import { NACHTRAG_STATUS } from "../../modules/projekte/logic.js";
import { erloesStufen } from "../../modules/statistik/wirtschaft.js";

const ROOT = resolve(__dirname, "../../..");
const hat = (drole, ...views) => { const a = ansichtenVon(drole); return views.filter((v) => !a.includes(v)); };

const BAU = "TEST-COCKPIT Musterstrecke Süd";
const WOCHE = {
  tag: "KW46-2026", monday: "2026-11-09",
  blocks: [{
    titles: [BAU, null, null, null, null, null, null],
    days: [{ uhrzeit: "07:00-15:00", anr: "A-9002", kunde: "TEST-COCKPIT Kunde", tp: "Bf Muster" }, null, null, null, null, null, null],
    pers: [{ perDay: [{ gemeldet: "TEST-COCKPIT Person C", funktion: "SAKRA" }] }],
  }],
};

afterEach(() => { setRechteZeilen([]); });

// ---------- Inhalt: die Kapitel 06–28 haben je einen Ort in der Anwendung ----------
describe("K02.1 — Inhalt 06–08: Mitarbeiter-App, Einsatzplanung, Anwesenheit/Durchführung", () => {
  it("MA-App hat Heute, Plan, Stunden, Chat, Material, Anträge, Profil", () => {
    expect(MA_REITER.map(([, l]) => l)).toEqual(["Heute", "Plan", "Stunden", "Chat", "Material", "Anträge", "Profil"]);
  });
  it("Einsatzleitung: Wochenplan, Wochen-Übersicht, Wochenbilanz, Bestätigungen, Durchführung", () => {
    expect(hat("einsatzleiter", "plan", "quartal", "bilanz", "unbest", "durchfuehrung")).toEqual([]);
  });
});

describe("K02.2 — Inhalt 09–12: Personal, Leistungsnachweise, Kommunikation/Aufgaben/Assistent, Dokumente/Verlauf", () => {
  it("die Geschäftsführung erreicht alle Einstiege", () => {
    expect(hat("chefin", "dokumente", "schulungen", "ln", "msgs", "todos", "assistent", "dokumentation", "verlauf")).toEqual([]);
  });
});

describe("K02.3 — Inhalt 13–17: Kraftstoff, Fahrgemeinschaft, Fuhrpark, Material, Unterkunft", () => {
  it("je Fachprofil der eigene Einstieg", () => {
    expect(hat("kraftstoff", "fuel")).toEqual([]);
    expect(hat("fahrgemeinschaft", "fahrgemeinschaft")).toEqual([]);
    expect(hat("fuhrpark", "fzliste")).toEqual([]);
    expect(hat("material", "material")).toEqual([]);
    expect(hat("unterkunft", "unterkunft")).toEqual([]);
  });
});

describe("K02.4 — Inhalt 18–21: Lohn/Monatsabschluss, Rechnungen/Erlöse, Controlling, Projekte", () => {
  it("Lohn, Kosten & Erlöse, Rentabilität/Wirtschaft und Projekte haben ihre Profile", () => {
    expect(hat("lohn", "lohnmonat")).toEqual([]);
    expect(hat("chefin", "finanzen", "kosten")).toEqual([]);
    expect(hat("statistiker", "rentab", "defizit")).toEqual([]);
    expect(hat("projektmanager", "projekte")).toEqual([]);
  });
});

describe("K02.5 — Inhalt 22–23: Qualitätsmanagement, Geschäftsführung und Teamkoordination", () => {
  it("QM-Übersicht/Abweichungen, Zahlen-Cockpit, Koordination", () => {
    expect(hat("qm", "qmcockpit", "abweichungen")).toEqual([]);
    expect(hat("chefin", "gfcockpit")).toEqual([]);
    expect(hat("teamleiter", "koord")).toEqual([]);
  });
});

describe("K02.6 — Inhalt 24–26: Geräte/Installation, Offline, Datenschutz", () => {
  it("Download-Seite, Service Worker und Datenschutzerklärung liegen der App bei", () => {
    expect(existsSync(resolve(ROOT, "public/download/index.html"))).toBe(true);
    const sw = readFileSync(resolve(ROOT, "public/sw.js"), "utf8");
    expect(sw).toMatch(/addEventListener\(\s*["']fetch["']/);
    expect(readFileSync(resolve(ROOT, "public/datenschutz.html"), "utf8")).toMatch(/Datenschutzerklärung/);
  });
});

describe("K02.7 — Inhalt 27–28: Interne Bewertung/Stellungnahmen, Einführung/Übung/Administration", () => {
  it("Notation & Stellungnahme, Showroom, Stammdaten, Mein Konto", () => {
    expect(hat("chefin", "notation", "showroom", "stamm", "konto")).toEqual([]);
  });
});

// ---------- Lesehilfe ----------
describe("K02.8 — integrierte Lernkapitel", () => {
  it("jedes Tutorial-Profil hat eigene Kapitel", () => {
    expect(PROFILE.length).toBeGreaterThan(5);
    for (const p of PROFILE) expect(kapitelFuer(p).length, p).toBeGreaterThan(0);
    expect(kapitelFuer("chefin").length).toBeGreaterThan(0);
  });
});

describe("K02.9 — keine Bestätigung, dass jede Funktion in jeder Konfiguration freigeschaltet ist", () => {
  it("ohne Rechte-Tabelle gilt der Code-Standard, mit Tabelle entscheidet die Konfiguration", () => {
    expect(ansichtenVon("chefin")).toContain("finanzen");
    setRechteZeilen([{ rolle: "administrator", permission: "ansicht.finanzen" }]);
    expect(ansichtenVon("chefin")).not.toContain("finanzen");
    expect(ansichtenVon("master")).toContain("finanzen");
  });
});

// ---------- Wichtige Unterscheidung ----------
describe("K02.10 — Planung ist nicht Rückmeldung", () => {
  it("eine geplante Schicht ohne Antwort des Mitarbeiters ist „offen“", () => {
    const st = wochenStatus(WOCHE, {}, {});
    const [e] = weekEinsaetze(WOCHE);
    expect(st.get(e.id).st).toBe("offen");
  });
});

describe("K02.11 — Rückmeldung ist nicht Prüfung", () => {
  it("eine bestätigte Schicht ist noch nicht als durchgeführt festgestellt", () => {
    const [e] = weekEinsaetze(WOCHE);
    const conf2 = { [wKey(WOCHE.tag, e.name)]: { schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-11-08T10:00:00Z" } } } };
    expect(wochenStatus(WOCHE, {}, conf2).get(e.id).st).toBe("bestaetigt");
    expect(statusVon({}, WOCHE.tag, e.name, dsKey(e))).toBe("offen");
  });
  it("ein zurückgegebener Nachweis (Rückgabe erhalten) ist nicht geprüft/akzeptiert", () => {
    expect(dossierStatusVonRec({ st: "rueckgabe" })).toBe("rueckgabe_erhalten");
  });
});

describe("K02.12 — Prüfung ist nicht Freigabe/Abschluss", () => {
  it("ein geprüfter Monat ist nicht geschlossen", () => {
    expect(geschlosseneMonate({ "2026-11": { status: "geprueft" }, "2026-09": { status: "geschlossen" } })).toEqual(["2026-09"]);
  });
  it("ein Nachtrag in Prüfung ist noch nicht eingereicht und bringt keinen Erlös", () => {
    expect(NACHTRAG_STATUS.indexOf("pruefung")).toBeLessThan(NACHTRAG_STATUS.indexOf("eingereicht"));
    expect(nachtragErloesCt({ status: "pruefung", betragCt: 100000 })).toBe(0);
  });
});

describe("K02.13 — Versand ist nicht Kundenannahme", () => {
  it("ein hochgeladener/versandter Leistungsnachweis ist „eingereicht“, nicht „akzeptiert“", () => {
    expect(dossierStatusVonRec({ st: "hochgeladen" })).toBe("eingereicht");
    expect(dossierStatusVonRec(null, { planX: true })).toBe("eingereicht");
  });
  it("ein eingereichter Nachtrag zählt erst als Erlös, wenn der Kunde ihn genehmigt", () => {
    expect(nachtragErloesCt({ status: "eingereicht", betragCt: 100000 })).toBe(0);
    expect(nachtragErloesCt({ status: "genehmigt", betragCt: 100000 })).toBeGreaterThan(0);
  });
});

describe("K02.14 — Rechnung ist nicht Zahlung", () => {
  it("fakturiert und eingegangen sind zwei Stufen, die Differenz ist eine Forderung", () => {
    const s = erloesStufen({ rechnungen: [{ nr: "TEST-COCKPIT-RE-2", netto: 1000, eingNetto: 0, offen: 1000 }] });
    expect(s.fakturiert.wert).toBe(1000);
    expect(s.eingegangen.wert).toBe(0);
    expect(s.forderung.wert).toBe(1000);
  });
});

describe("K02.15 — ein grüner Status bestätigt nicht automatisch die anderen Schritte", () => {
  it("alle Stunden bestätigt, aber Nachweis offen: der Monat ist nicht bereit", () => {
    const [e] = weekEinsaetze(WOCHE);
    const einsatz = { ...e, date: "2026-11-09", weekTag: WOCHE.tag, wirk: { zaehlt: true } };
    const statusMap = new Map([[e.id, { st: "bestaetigt" }]]);
    const p = abschlussPruefung({ einsaetze: [einsatz], statusMap, lnState: {}, monat: "2026-11" });
    expect(p.punkte.find((x) => x.id === "bestaetigt").offen).toBe(0);
    expect(p.punkte.find((x) => x.id === "ln").offen).toBe(1);
    expect(p.bereit).toBe(false);
  });
});
