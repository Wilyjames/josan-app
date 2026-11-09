// 03.11.2026 · Mitteilungen-Zentrale — die Schlange « Anfragen der Mitarbeiter ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import {
  ARTEN, ART_REIHE, sichtbareArten, anfragenWarteschlange, sortiereWarteschlange, filtereWarteschlange,
  warteschlangeZahlen, wartestufe, wartetSeitText, dringlichkeit, initialen, datumDe,
} from "../warteschlange.js";

const JETZT = new Date("2026-11-03T10:00:00Z");
const vor = (std) => new Date(+JETZT - std * 3600e3).toISOString();
const sicht = (p) => ({ drole: p, ansichten: DISPO_ALLOW[p] });

const QUELLEN = {
  posteingang: [
    { konvId: "a_lohn_jan", wer: "Jan Novak", maId: "m1", abteilung: { label: "Lohn" }, letzteTs: vor(3), letzterText: "Wo ist meine Abrechnung?", ungelesen: 2, vomBuero: false },
    { konvId: "a_lohn_eva", wer: "Eva Kral", maId: "m2", abteilung: { label: "Lohn" }, letzteTs: vor(60), vomBuero: true },   // beantwortet
    { konvId: "a_lohn_alt", wer: "Old Man", archiviert: true, letzteTs: vor(80) },
  ],
  mitteilungen: [
    { from: "ma", rd: false, maId: "m3", topic: "allgemein", ts: vor(30), text: "Hallo" },
    { from: "ma", rd: false, maId: "m3", topic: "allgemein", ts: vor(5), text: "Noch da?" },
    { from: "ma", rd: true, maId: "m4", topic: "allgemein", ts: vor(5), text: "gelesen" },
    { from: "dispo", rd: false, maId: "m4", ts: vor(5) },
  ],
  antraege: [
    { id: "u1", typ: "urlaub", name: "Jan Novak", status: "eingereicht", erstellt: vor(72), von: "2026-12-01", bis: "2026-12-05" },
    { id: "k1", typ: "krank", name: "Eva Kral", status: "eingereicht", erstellt: vor(1), von: "2026-11-03" },
    { id: "u2", typ: "urlaub", name: "Erledigt", status: "genehmigt", erstellt: vor(100) },
    { id: "u3", typ: "urlaub", name: "Rueckfrage", status: "rueckfrage", erstellt: vor(100) },
    { id: "u4", typ: "urlaub", name: "Geloescht", status: "eingereicht", deletedAt: vor(1), erstellt: vor(100) },
  ],
  sonstige: [
    { id: "s1", typ: "vorschuss", name: "Piet", mitarbeiterId: "m5", status: "beantragt", betrag: 200, createdAt: vor(30) },
    { id: "s2", typ: "tausch", name: "Kollege", status: "kollege", createdAt: vor(30) },
    { id: "s3", typ: "tausch", name: "Fertig", status: "umgesetzt", createdAt: vor(30) },
  ],
  kraftstoff: [{ id: "ma:f1", baustelle: "A7", datum: vor(26), meta: ["40 €"], anfrage: { name: "Jan Novak", maId: "m1" } }],
  material: [{ id: "m:r1", baustelle: "B2", datum: vor(2), titel: "Bohrhammer", meta: ["1 Stk"], einreichung: { maName: "Eva Kral" } }],
  ln: [{ id: "m:box1", baustelle: "C3", datum: "2026-11-02", titel: "LN 02.11.", kws: ["2026-W45"], box: { sakra: "Sakra Paul" } }],
  unterkunft: [{ id: "x", name: "Tom", baustelle: "D4", status: "offen", von: "2026-11-04", kwLabel: "KW 45" }],
  stellungnahmen: [{ id: "st1", baustelle: "A7", betreff: "Schaden am Fahrzeug", verursacher: ["m1", "m2"],
    antworten: { m1: { text: "Es war nicht ich", beantwortetAm: vor(50) } }, schuldfrage: {} }],
};
const MA = [{ id: "m1", name: "Jan Novak" }, { id: "m2", name: "Eva Kral" }, { id: "m3", name: "Lea Berg" }];
const schlange = (p, extra = {}) => anfragenWarteschlange({ ...sicht(p), quellen: QUELLEN, mitarbeiter: MA, jetzt: JETZT, ...extra });

describe("Sicht je Profil — nur was DISPO_ALLOW und die Domäne schon geben", () => {
  it("die GF bearbeitet alle Arten, die sie im Menü hat", () => {
    const a = sichtbareArten(sicht("chefin"));
    for (const x of ["nachricht", "abwesenheit", "antrag", "kraftstoff", "material"]) expect(a).toContain(x);
  });
  it("eine Art erscheint NIE ohne die Ansicht ihres Ziels im Menü", () => {
    for (const p of Object.keys(DISPO_ALLOW)) {
      for (const art of sichtbareArten(sicht(p))) expect(DISPO_ALLOW[p]).toContain(ARTEN[art].ansicht);
    }
  });
  it("ohne Profil und ohne Ansichten : nichts", () => {
    expect(sichtbareArten({ drole: "", ansichten: ["msgs"] })).toEqual([]);
    expect(sichtbareArten({ drole: "chefin", ansichten: [] })).toEqual([]);
    expect(anfragenWarteschlange({ drole: "chefin", ansichten: [], quellen: QUELLEN }).zeilen).toEqual([]);
  });
  it("Kraftstoff nur mit kraftstoff.bearbeiten : wer fuel nur SIEHT, bekommt keine Tankanfrage", () => {
    const nurSehen = Object.keys(DISPO_ALLOW).filter((p) => DISPO_ALLOW[p].includes("fuel") && !["master", "chefin", "kraftstoff"].includes(p));
    for (const p of nurSehen) expect(sichtbareArten(sicht(p))).not.toContain("kraftstoff");
    if (DISPO_ALLOW.kraftstoff.includes("fuel")) expect(sichtbareArten(sicht("kraftstoff"))).toContain("kraftstoff");
  });
  it("Material nur mit dem Schreibrecht « material » (Teamleiter liest nur, 24.10)", () => {
    expect(sichtbareArten(sicht("teamleiter"))).not.toContain("material");
    expect(sichtbareArten({ ...sicht("teamleiter"), schreibRechte: null })).not.toContain("material");
  });
  it("Krankmeldung : die Einsatzleitung entscheidet sie, also sieht sie sie ; den Vorschuss nicht", () => {
    const z = schlange("einsatzleiter").zeilen;
    if (DISPO_ALLOW.einsatzleiter.includes("antr")) {
      expect(z.some((x) => x.id === "antrag:k1")).toBe(true);
      expect(z.some((x) => x.id === "antrag:u1")).toBe(false);   // Urlaub : nicht ihr Entscheid
    }
    expect(z.some((x) => x.id === "sonstig:s1")).toBe(false);
  });
  it("ein Profil ohne msgs bekommt keine Nachrichten-Zeile", () => {
    const z = anfragenWarteschlange({ drole: "chefin", ansichten: ["antr"], quellen: QUELLEN, jetzt: JETZT }).zeilen;
    expect(z.every((x) => x.art !== "nachricht")).toBe(true);
  });
});

describe("die Quellen, normalisiert", () => {
  const z = schlange("master").zeilen;
  const id = (k) => z.find((x) => x.id === k);
  it("jede Zeile trägt dieselbe Form", () => {
    for (const x of z) {
      for (const k of ["id", "art", "maName", "titel", "prioritaet", "stufe", "aktionen", "ziel", "kw", "baustelle"]) expect(x).toHaveProperty(k);
      expect(ART_REIHE).toContain(x.art);
      expect(x.aktionen.length).toBeGreaterThan(0);
    }
  });
  it("Posteingang : nur unbeantwortete, nicht archivierte Fäden ; antworten und archivieren direkt hier", () => {
    expect(id("nachricht:a_lohn_jan")).toBeTruthy();
    expect(id("nachricht:a_lohn_jan").aktionen.map((a) => a.id)).toEqual(["antworten", "archivieren"]);
    expect(id("nachricht:a_lohn_eva")).toBeUndefined();
    expect(id("nachricht:a_lohn_alt")).toBeUndefined();
  });
  it("Mitteilungen : je Mitarbeiter eine Zeile, ab der ÄLTESTEN ungelesenen", () => {
    const m = id("mitteilung:m3");
    expect(m.maName).toBe("Lea Berg");
    expect(m.ungelesen).toBe(2);
    expect(m.seit).toBe(vor(30));
    expect(id("mitteilung:m4")).toBeUndefined();
  });
  it("Mitteilungen außerhalb der Themen des Profils zählen nicht", () => {
    const t = anfragenWarteschlange({ ...sicht("master"), quellen: QUELLEN, mitarbeiter: MA, topics: ["lohn"], jetzt: JETZT }).zeilen;
    expect(t.some((x) => x.id === "mitteilung:m3")).toBe(false);
  });
  it("Anträge : entschiedene, gelöschte und Rückfragen warten nicht auf das Büro", () => {
    expect(id("antrag:u1").art).toBe("abwesenheit");
    expect(id("antrag:u2")).toBeUndefined();
    expect(id("antrag:u3")).toBeUndefined();
    expect(id("antrag:u4")).toBeUndefined();
    expect(id("sonstig:s1").art).toBe("antrag");
    expect(id("sonstig:s2")).toBeUndefined();
    expect(id("sonstig:s3")).toBeUndefined();
  });
  it("Kraftstoff, Material, LN : Name, Baustelle, KW, und « Öffnen » zum bestehenden Schirm", () => {
    expect(id("kraftstoff:ma:f1")).toMatchObject({ maName: "Jan Novak", baustelle: "A7", ziel: { view: "fuel" } });
    expect(id("material:m:r1")).toMatchObject({ maName: "Eva Kral", ziel: { view: "material" } });
    expect(id("ln:m:box1")).toMatchObject({ maName: "Sakra Paul", kw: "KW 45", ziel: { view: "ln" } });
  });
  it("Stellungnahme : wartet, sobald der Mitarbeiter geantwortet hat und die Schuldfrage offen ist", () => {
    expect(id("stellungnahme:st1:m1")).toMatchObject({ maName: "Jan Novak", ziel: { view: "notation" } });
    expect(id("stellungnahme:st1:m2")).toBeUndefined();
  });
  it("keine Aktion schreibt am Schirm vorbei : außer der Nachricht führt jede Zeile in ihre Ansicht", () => {
    for (const x of z.filter((x) => x.art !== "nachricht")) expect(x.aktionen.every((a) => a.id === "oeffnen" && a.ziel === ARTEN[x.art].ansicht)).toBe(true);
  });
});

describe("Dringlichkeit und Reihenfolge", () => {
  it("Wartestufen : frisch < 24 h ≤ wartet < 48 h ≤ lange", () => {
    expect(wartestufe(vor(2), JETZT)).toBe("frisch");
    expect(wartestufe(vor(30), JETZT)).toBe("wartet");
    expect(wartestufe(vor(49), JETZT)).toBe("lange");
    expect(wartestufe(null, JETZT)).toBe("offen");
  });
  it("Texte : Minuten, Stunden, Tage", () => {
    expect(wartetSeitText(vor(0.01), JETZT)).toBe("gerade eben");
    expect(wartetSeitText(vor(0.5), JETZT)).toBe("seit 30 Min.");
    expect(wartetSeitText(vor(5), JETZT)).toBe("seit 5 Std.");
    expect(wartetSeitText(vor(30), JETZT)).toBe("seit 1 Tag");
    expect(wartetSeitText(vor(60), JETZT)).toBe("seit 2 Tagen");
    expect(wartetSeitText("kaputt", JETZT)).toBe("");
  });
  it("Krank ist immer dringend ; ein naher Termin hebt ; lange Wartezeit hebt", () => {
    expect(dringlichkeit({ seit: vor(1), krank: true }, JETZT)).toBe(3);
    expect(dringlichkeit({ seit: vor(1), faellig: "2026-11-04" }, JETZT)).toBe(3);
    expect(dringlichkeit({ seit: vor(1), faellig: "2026-11-08" }, JETZT)).toBe(2);
    expect(dringlichkeit({ seit: vor(1), faellig: "2026-12-20" }, JETZT)).toBe(1);
    expect(dringlichkeit({ seit: vor(72) }, JETZT)).toBe(3);
  });
  it("Dringendes zuerst, bei Gleichstand das Älteste vorn", () => {
    const z = sortiereWarteschlange([
      { id: "a", prioritaet: 1, seit: vor(1), maName: "A" },
      { id: "b", prioritaet: 3, seit: vor(2), maName: "B" },
      { id: "c", prioritaet: 3, seit: vor(50), maName: "C" },
      { id: "d", prioritaet: 2, seit: null, faellig: "2026-11-05", maName: "D" },
    ]);
    expect(z.map((x) => x.id)).toEqual(["c", "b", "d", "a"]);
  });
  it("die echte Schlange beginnt mit dem Dringendsten", () => {
    const z = schlange("master").zeilen;
    expect(z[0].prioritaet).toBe(3);
    for (let i = 1; i < z.length; i++) expect(z[i - 1].prioritaet).toBeGreaterThanOrEqual(z[i].prioritaet);
  });
});

describe("Filter, Suche, Zahlen, leere Zustände", () => {
  const z = schlange("master").zeilen;
  it("Filter nach Art und Suche nach Mitarbeiter (ohne Akzente, ohne Groß/klein)", () => {
    expect(filtereWarteschlange(z, { art: "kraftstoff" }).every((x) => x.art === "kraftstoff")).toBe(true);
    expect(filtereWarteschlange(z, { suche: "novák" }).every((x) => x.maName === "Jan Novak")).toBe(true);
    expect(filtereWarteschlange(z, { suche: "niemand-xyz" })).toEqual([]);
    expect(filtereWarteschlange(z, {}).length).toBe(z.length);
  });
  it("Zahlen : gesamt, je Art, Nachrichten ungelesen, Anfragen, das Vorderste", () => {
    const n = warteschlangeZahlen(z);
    expect(n.gesamt).toBe(z.length);
    expect(n.ungeleseneNachrichten).toBe(4);   // 2 im Posteingang + 2 Mitteilungen
    expect(n.anfragen).toBe(z.filter((x) => x.art !== "nachricht").length);
    expect(n.vorn).toBe(z[0]);
  });
  it("leere Quellen : eine leere Schlange, keine erfundene Zeile", () => {
    const leer = Object.fromEntries(Object.keys(QUELLEN).map((k) => [k, []]));
    const r = anfragenWarteschlange({ ...sicht("master"), quellen: leer, jetzt: JETZT });
    expect(r.zeilen).toEqual([]);
    expect(r.ungelesen).toEqual([]);
    expect(warteschlangeZahlen(r.zeilen)).toMatchObject({ gesamt: 0, dringend: 0, vorn: null });
  });
  it("nicht gelesene Quellen werden genannt, nie als « nichts offen » gezeigt (n°450)", () => {
    const r = anfragenWarteschlange({ ...sicht("master"), quellen: {}, jetzt: JETZT });
    expect(r.zeilen).toEqual([]);
    expect(r.ungelesen).toEqual(expect.arrayContaining(["posteingang", "antraege", "kraftstoff"]));
  });
  it("Datum deutsch, auch im Text ; der Zeitraum steht nicht doppelt", () => {
    expect(datumDe("Krank 2026-11-03")).toBe("Krank 03.11.2026");
    const u = schlange("master").zeilen.find((x) => x.id === "antrag:u1");
    expect(u.detail).toBe("01.12.2026 – 05.12.2026");
  });
  it("Initialen", () => {
    expect(initialen("Jan Novak")).toBe("JN");
    expect(initialen("jan van der berg")).toBe("JB");
    expect(initialen("novak")).toBe("NO");
    expect(initialen("")).toBe("?");
  });
});

describe("Montage : App.jsx bleibt zeilengleich, die drei Bausteine bleiben unverändert", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8");
  it("der Rahmen umschließt die drei Bausteine, die Zentrale steht als erstes Kind", () => {
    // Ordre de Wilfrid 08.11 23:52Z (« Mitteilungen löschen partout… Team le remplace ») : le cadre ne vit plus sous view==="msgs" mais
    // dans Team › Postfach (portail dans .km-postfach-inhalt) ; les mêmes blocs, dans le même ordre, sans condition de vue entre eux.
    expect(app).toMatch(/\{view==="showroom"&&postfachZiel&&createPortal\(<div className="mz-mod"[^>]*>\{week&&<WeekPicker [^\n]*?\/>\}<MitteilungenZentrale [^]*?\{<DispoChatFaeden [^]*?\{<DispoPosteingang [^]*?\{<MsgsView [^\n]*\/>\}<\/div>,postfachZiel\)\}/);
    expect(app).not.toMatch(/view==="msgs"&&</);   // aucun bloc ne reste suspendu à l'ancienne vue
    expect((app.match(/\n/g) || []).length).toBe(22520);   // wie wc -l
  });
  it("die Feuille blendet im Bereich « Anfragen » nur aus (Geschwister), nichts wird abgebaut", async () => {
    const { MITTEILUNGEN_CSS } = await import("../../../styles/mitteilungen.js");
    expect(MITTEILUNGEN_CSS).toContain('.mz-mod>.mz-zentrale[data-mz-bereich="anfragen"]~*{display:none}');
    expect(MITTEILUNGEN_CSS).not.toMatch(/position:\s*(fixed|sticky)|z-index|!important|#[0-9a-fA-F]{3,8}\b|rgba?\(|gradient/);
  });
});
