// ============================================================
//  COCKPIT-TEST · KAPITEL 23 — GESCHÄFTSFÜHRUNG UND TEAMKOORDINATION.
//
//  Quelle : `docs/COCKPIT-TEST/beschreibung.txt` (Zweig docs/cockpit-test
//  @ d199b2bca), Seite 23/32. Ein `describe` je Punkt `K23.n` des
//  Prüfkatalogs `docs/COCKPIT-TEST/ERGEBNIS-k3-k23.md`. Ist der Punkt kaputt,
//  ist seine Bank rot. Ein Punkt, den die Beschreibung offen lässt (FRAGE),
//  steht als `it.todo` mit der Frage im Titel : er wird nicht geraten.
//
//  Die Welt ist erfunden und trägt den Präfix « TEST-COCKPIT ». Keine
//  echten Namen, keine echten Baustellen.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { koordinationRepository } from "../repository.js";
import {
  gfKennzahlen, abteilungsKacheln, ABTEILUNG_VIEW, todoFehler, massgeblicheFrist,
  ueberwachung, zielFortschritt, berichtFehler, berichtKennzahlen, BERICHT_LESER,
  darfBerichteLesen,
} from "../logic.js";
import {
  weltFuerKoordination, digestSicht, radarSicht, kachelRegel, ankerFuerRegel,
} from "../sichten.js";
import { uebernahmeAufgabe, NICHT_GEMESSEN } from "../../../lib/entscheidungen.js";
import { darfSchreiben, SCHREIB_BEREICHE, DISPO_PLAN_SCHREIBT } from "../../../lib/roles.js";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";
import * as GfModul from "../components/GfCockpit.jsx";
import { computeWeek, emptyBlock, setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } from "../../../lib/woche.js";

// Die Zahl « Schichten » der Kachel Einsatzleitung, so wie das Cockpit sie
// berechnet. Gibt es die benannte Funktion (Fix), gilt sie ; sonst der
// heutige Aufruf von GfCockpit.jsx:291 (computeWeek ohne Basis).
const einsatzKachelSchichten = (week) => (typeof GfModul.einsatzKachelSchichten === "function"
  ? GfModul.einsatzKachelSchichten(week)
  : computeWeek(week).schichten);

const P = "TEST-COCKPIT";
const JETZT = "2026-10-30T07:00:00.000Z";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// Eine Welt, wie der GF-Cockpit sie misst (useGfZahlen) — erfunden.
const welt = (extra = {}) => weltFuerKoordination({
  jetzt: JETZT,
  bestaetigungOffen: 3,
  belegeFehlen: 8,
  kraftstoffOffen: 0,
  maNichtPlanbar: 0,
  lnFehlt: [`${P} Baustelle A`],
  lnAbgelehnt2x: [],
  problemSchichten: [{ title: `${P} Baustelle B`, sid: "s-k23-b" }],
  ...extra,
});
const AUSSERHALB = { dokAb: 2, matUeberfaellig: 1, baustellenMinus: 1, baustellenOhneErloes: 0 };

const zahlenVon = ({ kacheln, geldFehler = false } = {}) => ({
  kennzahlen: gfKennzahlen({ erloese: 12000, lohn: 8000, kraftstoff: 900, kfzKosten: 0, verwaltungKosten: 1300 }),
  kacheln: kacheln || abteilungsKacheln({ einsatz: { schichten: 5, unbestaetigt: 3 } }),
  stundenJeName: new Map(), fuelModus: {}, geldFehler,
  digest: { unbestaetigt: 3, belegeFehlen: 8, dokAb: 2, maNichtPlanbar: 0,
    baustellenMinus: 1, baustellenOhneErloes: 0, lnOffen: 1, matUeberfaellig: 1 },
});
const rendre = (zahlen, w = welt()) => renderToStaticMarkup(createElement(ZahlenCockpit, {
  zahlen, mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: w,
}));
// Nur der Abschnitt « DASHBOARDS JE ABTEILUNG » — der Teil zwischen seiner
// Überschrift und dem Mitarbeiter-Dashboard.
const kachelZone = (html) => {
  const a = html.indexOf("DASHBOARDS JE ABTEILUNG");
  const b = html.indexOf('data-anker="gf.ma-dashboard"');
  return html.slice(a, b > a ? b : undefined);
};

describe("K23.1 · GF · Zahlen-Cockpit : Erlöse, Kosten, Ergebnis und Fachbereichsübersichten", () => {
  it("Ergebnis = Erlöse − Kosten (Beispiel der Beschreibung S. 20 : 12.000 − 8.000 − 900 − 700 − 600 = 1.800)", () => {
    const k = gfKennzahlen({ erloese: 12000, lohn: 8000, kraftstoff: 900, kfzKosten: 0, verwaltungKosten: 1300 });
    expect(k.kostenGesamt).toBe(10200);
    expect(k.gewinn).toBe(1800);
    expect(k.marge).toBe(15);
  });
  it("eine Kachel je Fachbereich, am Schirm unter « DASHBOARDS JE ABTEILUNG »", () => {
    const k = abteilungsKacheln({});
    expect(k.map((x) => x.rolle)).toEqual(
      ["einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "lnb", "material", "statistiker"]);
    const html = rendre(zahlenVon());
    expect(html).toContain('data-anker="gf.gesamtlage"');
    expect(html).toContain("DASHBOARDS JE ABTEILUNG");
  });
});

describe("K23.2 · GF · Zahlen sind mit offenen Vorgängen verknüpft", () => {
  it("die Kachel-Metrik « nicht bestätigt » zitiert die Vorgänge der Warteschlange (data-entscheidung)", () => {
    const regel = kachelRegel("einsatzleiter", "nicht bestätigt");
    expect(regel).toBeTruthy();
    const ids = ankerFuerRegel("chefin", welt(), regel);
    expect(ids).toBeTruthy();
    const html = rendre(zahlenVon());
    expect(html).toContain(`data-entscheidung="${ids}"`);
  });
});

describe("K23.3 · GF · von der Zusammenfassung zum Ursprung", () => {
  it("jede Kachel führt auf den Bildschirm, auf dem ihr Alarm bearbeitet wird", () => {
    for (const k of abteilungsKacheln({})) {
      if (k.rolle === "lohn") continue; // Lohn trägt keinen Alarm, seine Ansicht ist « lohnauto »
      expect(k.view, k.rolle).toBe(ABTEILUNG_VIEW[k.rolle]);
    }
    const html = rendre(zahlenVon());
    expect(kachelZone(html)).toContain("klickbar");
  });
  it("jeder Vorgang im Digest trägt sein Ziel", () => {
    const d = digestSicht("chefin", welt(), AUSSERHALB);
    expect(d.fakten.length).toBeGreaterThan(0);
    for (const f of d.fakten) expect(f.ziel || f.view, f.regel).toBeTruthy();
  });
});

describe("K23.4 · GF · aus der Auffälligkeit wird eine Handlung (Aufgabe)", () => {
  it("ein Vorgang wird zur Aufgabe mit Verantwortlichem, Bezug und Priorität", () => {
    const f = digestSicht("chefin", welt(), AUSSERHALB).fakten[0];
    const a = uebernahmeAufgabe(f, "chefin");
    expect(a).toBeTruthy();
    expect(a.besitzerRolle).toBeTruthy();
    expect(a.refId).toBe(f.id);
    expect(a.clientRequestId).toBe(f.id);
    expect(todoFehler(a)).toBeNull();
  });
});

describe("K23.5 · GF · Morgenüberblick bündelt die fünf Arten der Beschreibung", () => {
  it("fehlende Bestätigungen, offene Nachweise, problematische Aufträge in der Warteschlange ; auslaufende Unterlagen und verspätete Rückgaben daneben", () => {
    const d = digestSicht("chefin", welt(), AUSSERHALB);
    const texte = d.fakten.map((f) => f.text).join(" | ");
    expect(texte).toMatch(/nicht bestätigt/i);
    expect(texte).toMatch(/LN|Nachweis/);
    expect(texte).toMatch(/Problem/);
    const aus = d.ausserhalb.map((p) => p.schluessel);
    expect(aus).toContain("dokAb");
    expect(aus).toContain("matUeberfaellig");
    const html = rendre(zahlenVon());
    expect(html).toContain("MORGEN-DIGEST");
    expect(html).toContain("Nicht in der Warteschlange");
  });
});

describe("K23.6 · GF · Prioritäten statt Meldungsmenge", () => {
  it("« Heute zuerst » ist nicht die größte Zahl : 8 Tankbelege stehen nicht vor einer Schicht auf Problem", () => {
    const d = digestSicht("chefin", welt(), AUSSERHALB);
    expect(d.zuerst).toBeTruthy();
    expect(d.zuerst.text).not.toMatch(/Tankbeleg/);
    expect(d.zuerst.schwere).toBe("rot");
  });
});

describe("K23.7 · GF/TL · ein wiederkehrender Punkt zeigt ein organisatorisches Problem", () => {
  it.todo("FRAGE an den Koordinator : Ab wann gilt ein Punkt als « wiederkehrend » (wie oft, in welchem Zeitraum), und was soll dann statt einer weiteren Erinnerung entstehen ?");
});

describe("K23.8 · TL/GF · Aufgabe an zuständige Person oder Abteilung", () => {
  it("ohne Empfänger wird keine Aufgabe angelegt", async () => {
    expect(todoFehler({ titel: `${P} Aufgabe` })).toBe("Empfänger (Rolle) wählen");
    await expect(koordinationRepository.todoSpeichern({ titel: `${P} Aufgabe` }))
      .rejects.toThrow(/Empfänger/);
  });
  it("mit Abteilung wird sie angelegt und ist dort zu sehen", async () => {
    const t = await koordinationRepository.todoSpeichern({
      titel: `${P} Bestand prüfen`, besitzerRolle: "material", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: "2026-11-02",
    });
    expect(t.besitzerRolle).toBe("material");
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos.map((x) => x.id)).toContain(t.id);
  });
});

describe("K23.9 · TL/GF · ein Auftrag braucht einen Termin", () => {
  it.todo("FRAGE an den Koordinator : « Ein Auftrag zur Bearbeitung braucht … einen Termin » — Pflichtfeld beim Zuweisen (heute optional, todoFehler logic.js:149), oder genügt der Hinweis « ohne Termin » (AufgabePanel.jsx:70) und der Tutorial-Fehler « Aufgabe ohne Frist » (tutorial/kapitel/chefin.js:70) ?");
  it("heute : eine zugewiesene Aufgabe ohne Termin wird angenommen und als « ohne Termin » geführt", () => {
    expect(todoFehler({ titel: `${P} X`, besitzerRolle: "lohn", quelle: "zugewiesen" })).toBeNull();
  });
});

describe("K23.10 · Abteilung · Antwort und vorgeschlagene Frist halten die Rückkopplung offen", () => {
  it("vorgeschlagene Frist → akzeptiert → sie ist die maßgebliche ; Nachricht bleibt an der Aufgabe", async () => {
    const t = await koordinationRepository.todoSpeichern({
      titel: `${P} Nachweis nachreichen`, besitzerRolle: "lnb", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: "2026-11-06T00:00:00Z",
    });
    const v = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-11-04T00:00:00Z" });
    expect(v.organisationStatus).toBe("vorgeschlagen");
    expect(massgeblicheFrist(v)).toBe("2026-11-06T00:00:00Z");
    const a = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(a.organisationStatus).toBe("akzeptiert");
    expect(massgeblicheFrist(a)).toBe("2026-11-04T00:00:00Z");
    const n = await koordinationRepository.todoNachricht({ id: t.id, von: "lnb", text: `${P} Antwort` });
    const msgs = (n && (n.nachrichten || n.verlauf)) || [];
    expect(JSON.stringify(msgs)).toContain(`${P} Antwort`);
  });
});

describe("K23.11 · TL · Aufgaben und Entscheidungen nachverfolgen", () => {
  it("die Überwachung zählt je Abteilung offen und überfällig nach der maßgeblichen Frist", () => {
    const u = ueberwachung([
      { id: "a", titel: `${P} a`, besitzerRolle: "lohn", quelle: "zugewiesen", zugewiesenVon: "teamleiter", status: "zugewiesen", deadline: "2026-10-01" },
      { id: "b", titel: `${P} b`, besitzerRolle: "lohn", quelle: "zugewiesen", zugewiesenVon: "teamleiter", status: "erledigt", deadline: "2026-10-01" },
      { id: "c", titel: `${P} c`, besitzerRolle: "lohn", quelle: "selbst", status: "offen" },
    ], new Date(JETZT));
    expect(u.map((t) => t.id).sort()).toEqual(["a", "b"]);
    expect(u.find((t) => t.id === "a")).toMatchObject({ offen: true, ueberfaellig: true, organisationOffen: true });
    expect(u.find((t) => t.id === "b")).toMatchObject({ offen: false, ueberfaellig: false });
  });
  it("der Radar des Teamleiters liest dieselbe Warteschlange wie der Digest", () => {
    const r = radarSicht("teamleiter", welt());
    const d = digestSicht("chefin", welt(), AUSSERHALB);
    const rIds = new Set((r.fakten || r.liste || []).map((f) => f.id));
    for (const f of d.fakten.filter((x) => rIds.size && x.regel === "schicht_problem")) expect(rIds.has(f.id)).toBe(true);
  });
});

describe("K23.12 · TL · Entwicklung vereinbarter Ziele prüfen", () => {
  it("eine Rückmeldung ist kein Urteil : « gemeldet » bleibt offen, bis geprüft ist", () => {
    const f = zielFortschritt([
      { status: "erreicht" }, { status: "verfehlt" }, { status: "gemeldet" }, { status: "offen" },
    ]);
    expect(f).toMatchObject({ gesamt: 4, erreicht: 1, verfehlt: 1, gemeldet: 1, offen: 2, quote: 50 });
  });
});

describe("K23.13 · Fachbereich → Leitung · Berichte mit Kennzahlen", () => {
  it("ein Bericht mit Kennzahlen wird gespeichert und von GF, Admin und Teamleiter gelesen", async () => {
    expect(berichtFehler({ titel: `${P} Woche` })).toBe("Abteilung wählen");
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "material", titel: `${P} Wochenbericht`, periode: "woche",
      text: `${P} Rückstand Rückgaben`, kennzahlen: { Rueckstand: 3, Kosten: 120 },
    });
    expect(berichtKennzahlen(b).length).toBeGreaterThan(0);
    expect([...BERICHT_LESER].sort()).toEqual(["chefin", "master", "teamleiter"]);
    expect(darfBerichteLesen("chefin")).toBe(true);
    expect(darfBerichteLesen("teamleiter")).toBe(true);
    expect(darfBerichteLesen("material")).toBe(false);
  });
});

describe("K23.14 · Übersicht ist nicht Schreibrecht in allen Fachbereichen", () => {
  it("Standard-Schreibrecht des Plans : Administrator, Geschäftsführung, Einsatzleitung — nicht der Teamleiter", () => {
    expect([...DISPO_PLAN_SCHREIBT].sort()).toEqual(["chefin", "einsatzleiter", "master"]);
    expect(SCHREIB_BEREICHE.plan.standard).toBe(DISPO_PLAN_SCHREIBT);
    expect(darfSchreiben("plan", "teamleiter", null)).toBe(false);
    expect(darfSchreiben("plan", "chefin", null)).toBe(true);
  });
  it("der Teamleiter schreibt nicht in Material und Fuhrpark, obwohl er die Übersicht sieht", () => {
    for (const b of ["material", "fuhrpark"]) {
      if (!SCHREIB_BEREICHE[b]) continue;
      expect(darfSchreiben(b, "teamleiter", null), b).toBe(false);
    }
  });
});

describe("K23.15 · Führung braucht die Lücken : nicht gelesen ≠ leer", () => {
  it("ungelesene Warteschlange : der Digest sagt es, statt « alles im grünen Bereich »", () => {
    const html = rendre(zahlenVon(), null);
    expect(html).toContain("Die Warteschlange wurde nicht gelesen");
    expect(html).not.toContain("Alles im grünen Bereich");
  });
  it("eine nicht gemessene Quelle steht als « nicht gemessen », nicht als null Vorgänge", () => {
    const w = welt({ bestaetigungOffen: undefined });
    const d = digestSicht("chefin", w, AUSSERHALB);
    expect(d.stumm.some((e) => String(e.text).includes(NICHT_GEMESSEN))).toBe(true);
  });
  it("Geld nicht gemessen : die Gesamtlage sagt « nicht gemessen »", () => {
    const html = rendre(zahlenVon({ geldFehler: true }));
    expect(html).toContain('data-anker="koordination.gf.geld-nicht-gemessen"');
  });
});

describe("K23.16 · Ein leerer Zähler ist keine Entwarnung — auch nicht auf den Abteilungs-Kacheln", () => {
  it("Bestätigungen nicht gemessen : die Kachel Einsatzleitung zeigt nicht « 0 » und ist nicht grün", () => {
    // So ruft useGfZahlen die Kacheln, wenn die Woche fehlt oder noch lädt :
    // `unbestaetigt` ist dann nicht gemessen (der Digest sagt es, K23.15).
    const k = abteilungsKacheln({ einsatz: { schichten: 5, unbestaetigt: undefined } })
      .find((x) => x.rolle === "einsatzleiter");
    const m = k.metriken.find((x) => x.label === "nicht bestätigt");
    expect(m.wert, "nicht gemessen wird als 0 angezeigt").toBe(NICHT_GEMESSEN);
    expect(k.farbe, "nicht gemessen wird als grün angezeigt").not.toBe("gruen");
  });
  it("Geld nicht gemessen : die Kacheln zeigen keinen 0,00-€-Betrag", () => {
    const kacheln = abteilungsKacheln({
      einsatz: { schichten: 5, unbestaetigt: 0 },
      kraftstoff: { betrag: 0 }, fuhrpark: { kfzKosten: 0 }, verwaltung: { kosten: 0 },
      lohn: { summe: 0 }, statistiker: { gewinn: 0 },
    });
    const zone = kachelZone(rendre(zahlenVon({ kacheln, geldFehler: true })));
    expect(zone, "Kachel zeigt 0 € trotz geldFehler").not.toMatch(/0,00\s*€/);
    expect(zone).toContain(NICHT_GEMESSEN);
  });
});

// ------------------------------------------------------------
//  K23.17 — am Schirm gefunden (Staging 30.10, p-rolle-chefin, 390 + 1280) :
//  « 🧭 Einsatzleitung · 0 Schichten · ⚠ nicht bestätigt: 36 ». Dieselbe
//  Familie wie n°190 (src/__tests__/n190-…) : die Kachel zählt nur, was
//  `wirk.zaehlt` (bestätigt), « nicht bestätigt » zählt das Geplante.
// ------------------------------------------------------------
describe("K23.17 · GF · die Kachel Einsatzleitung zählt die geplanten Schichten der Woche", () => {
  const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  const woche = () => {
    const b = emptyBlock();
    b.titles[3] = `${P} Baustelle C`; b.titles[4] = `${P} Baustelle C`;
    b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", status: "" };
    b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", status: "" };
    b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
    b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: `${P}-MA-1`, abgerechnet: "", auto: "" };
    b.pers[1].perDay[4] = { funktion: "100 SI", gemeldet: `${P}-MA-2`, abgerechnet: "", auto: "" };
    return { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
  };
  const mitTor = (fn) => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
    try { return fn(); } finally { setBestaetigungsTor(null); }
  };
  it("zwei geplante, unbestätigte Schichten : die Kachel zeigt « 2 Schichten », nicht « 0 »", () => {
    const k = mitTor(() => einsatzKachelSchichten(woche()));
    expect(k, "die Kachel zählt nur Bestätigtes (woche.js:933, GfCockpit.jsx:291)").toBe(2);
  });
});
