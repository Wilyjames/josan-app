import { describe, it, expect } from "vitest";
import { MODULE_LN_GELD, projektierungAlle, betragWeg, zahlWort, ungemessen, ohnePersonen, auZahl, letzterArbeitstag, abschlussMonat } from "../module.js";
import { lohnBefund } from "../regeln.js";
import { modulSicht, hausZeile } from "../../ville-module/sicht.js";
import { leserFuer } from "../quellen.js";
import { demoData } from "../../../../../../lib/demoData.js";

const heute = "2026-12-22", d0 = demoData();
const WELT = {
  wochen: d0.weeks, stamm: d0.stammdaten, lnState: {}, dokumente: [], projekte: { projekte: [{ id: "p1", titel: "Projekt Muster", kunde: "Kunde Eins", zeitraum: { von: "2026-01-01", bis: "2026-12-31" } }], nachtraege: [], kataloge: {} },
  koordination: { todos: [], entscheidungen: [] }, abweichungen: [], ketten: [], projektierung: { dossiers: [], haus: {}, anzahl: 0 }, bestaetigung: { conf: {}, conf2: {} }, ist: {}, istMagazine: { anwesen: {}, ist: {}, durchfuehrung: {} }, abschluss: {},
  kraftstoff: { anfragen: [], transaktionen: [], fahrzeuge: [], regeln: {}, matrix: {}, unterkuenfte: [] }, statistik: { alleKosten: [], zuordnungen: {}, einstellungen: null, echterKraftstoff: new Set() },
  geld: { fin: null, rechnreg: { rows: [] }, fuelwk: {}, erloes: {}, lohnAgregate: {} }, bilanz: [], anschlaege: { anschlaege: { items: [] }, lesungen: {} },
};
const app = () => ({ _q: { dossiers: { ketten: [] }, leitstand: {} } });
const los = async (m, welt, a = app(), rechte = null) => { const d = await m.lesen({ app: a, basis: async (n) => { if (!(n in WELT)) throw new Error("Quelle unbekannt: " + n); return welt[n] ?? null; }, profil: "chefin", rechte: rechte || m.rechte, heute }); return d && m.befund(d); };

describe("die Module LN & Geld", () => {
  it("Ids eindeutig, jede hat Haus, Ansicht und Satz", () => {
    expect(new Set(MODULE_LN_GELD.map((m) => m.id)).size).toBe(MODULE_LN_GELD.length);
    for (const m of MODULE_LN_GELD) { expect(m.haus).toMatch(/^(prof\.|g6$)/); expect(m.tut).toMatch(/\.$/); expect(m.rechte.length).toBe(m.id === "ablaeufe" ? 0 : 1); expect(m.ansicht === null).toBe(!!m.lohn || m.id === "ablaeufe"); expect(m.quellen.length).toBeGreaterThan(0); for (const [, w] of m.quellen) expect(w).toBeTruthy(); }
  });
  it.each(MODULE_LN_GELD.map((m) => [m.id, m]))("%s: liest und urteilt auf einer leeren erfundenen Welt", async (_, m) => {
    const b = await los(m, WELT); expect(b, m.id).toBeTruthy(); expect(typeof b.titel).toBe("string"); expect(Array.isArray(b.zeilen) || b.ruhig).toBe(true);
  });
  it.each(MODULE_LN_GELD.filter((m) => m.id !== "ablaeufe").map((m) => [m.id, m]))("%s: nichts gelesen → gesagt, nie 0", async (_, m) => { await expect(los(m, {})).rejects.toThrow(/nicht gelesen\.$/); });
  it("ohne die Ansicht im Profil wird keine einzige Quelle gelesen", async () => {
    for (const m of MODULE_LN_GELD.filter((x) => x.rechte.length)) for (const rechte of [[], ["cockpit"], undefined]) { let n = 0; await expect(m.lesen({ app: app(), basis: async () => { n++; return null; }, profil: "kraftstoff", rechte, heute })).rejects.toMatchObject({ art: "recht" }); expect(n).toBe(0); }
  });
  it("Abläufe nicht gelesen → null", async () => { expect(await los(MODULE_LN_GELD.find((m) => m.id === "ablaeufe"), WELT, { _q: {} })).toBe(null); });
  it("Lohn nennt weder Betrag noch Person", async () => {
    for (const id of ["lohn", "abschluss"]) { const s = JSON.stringify(await los(MODULE_LN_GELD.find((m) => m.id === id), WELT)); expect(s).not.toMatch(/€|Brutto|Netto/); for (const p of d0.stammdaten.mitarbeiter) expect(s).not.toContain(p.name); }
  });
  it("Kraftstoff: ohne Profil Kraftstoff kein Betrag", () => {
    const b = betragWeg({ titel: "x", zeilen: [{ grund: "30,00 € beantragt, 20,00 € aus dem geplanten Weg", ton: "rot", warum: ["Preis 1 €", "Regel"] }] });
    expect(JSON.stringify(b)).not.toContain("€"); expect(b.zeilen[0].warum).toEqual(["Regel"]);
  });
  it("ohne Recht auf Namen: keine Person im Grund", () => {
    const b = ohnePersonen({ zeilen: [{ grund: "Funktion fehlt bei Alba Testmann", warum: ["Eingeplant: Bruno", "Vor der Ausführung klären"] }] });
    expect(b.zeilen[0]).toMatchObject({ grund: "Funktion fehlt", warum: ["Vor der Ausführung klären"] });
  });
  it("AU nur als Zahl des Servers, sonst nicht gelesen", () => {
    expect(auZahl(app())).toBe(null);
    expect(auZahl({ _q: { leitstand: { messung: { quellen: { au_3t: { faelle: [{ id: "a" }] } } } } } })).toBe(1);
  });
  it("Projektierung: Sicherungsplan ohne Schicht", () => {
    const b = projektierungAlle({ anzahl: 1, dossiers: [{ id: "1", titel: "Musterstadt", bis: "2026-12-31", schichten: [], bedarf: { personal: { rollen: [{ rolle: "sicherungsposten", anzahl: 2 }] } } }] });
    expect(b.titel).toBe("1 Sicherungsplan hat noch keine Schicht im Wochenplan"); expect(b.zeilen[0].tag).toBe("2×");
  });
  it("Abschlussmonat und letzter Arbeitstag", () => {
    expect(abschlussMonat({}, "2027-01-04")).toBe("2026-12"); expect(abschlussMonat({ "2026-11": "geschlossen" }, heute)).toBe("2026-12");
    const t = letzterArbeitstag(d0.weeks, "2999-01-01"); expect(t.datum).toMatch(/^\d{4}-\d\d-\d\d$/); expect(t.week).toBeTruthy();
  });
});

it("kurze Wörter: eine unvollständige Messung bleibt gesagt", () => {
  expect(zahlWort("Hülle reicht nicht · 3 von 3 gemessen")).toBe("Hülle reicht nicht"); expect(zahlWort("Hülle reicht nicht · 2 von 3 gemessen")).toMatch(/2 von 3/);
  expect(zahlWort("passen zum Plan — nicht gemessen: 2 offene ohne Betrag aus dem Plan")).toBe("passen zum Plan — nicht gemessen"); expect(zahlWort("Fahrzeug auffällig — nicht gemessen (keine Strecke von Tank zu Tank)")).toBe("Fahrzeuge nicht gemessen"); expect(zahlWort("Funktionen außerhalb LV (je Projekt) · 28 Schichten geplant")).toBe("Funktionen außerhalb LV");
});

describe("nicht messbar ist nie frei", () => {
  it("Kraftstoff ohne messbare Anfrage und Lohn ohne AU-Zahl: kein grünes Haus, kein „alles frei“", () => {
    for (const b of [ungemessen({ titel: "Abweichung nicht gemessen", zeilen: [] }), lohnBefund({ monat: "2026-11", istOffen: 0, auFehlt: null, unbestaetigt: 0 })]) {
      const s = modulSicht({ id: "x", name: "X" }, { stand: "gelesen", befund: b }); expect(s.ton).toBe("info"); expect(hausZeile([s]).text).toBe("nicht alles geprüft");
    }
    const ok = modulSicht({ id: "y", name: "Y" }, { stand: "gelesen", befund: { titel: "gut", zeilen: [] } }); expect(hausZeile([ok]).text).toBe("alles frei");
  });
});

describe("die Lesungen", () => {
  it("einmal je Minute, neu wenn die Stadt neu gelesen hat, Fehler → null", async () => {
    let n = 0, t = 0; const a = { _q: {} }, leser = { x: async () => ++n, kaputt: async () => { throw new Error("weg"); } };
    const lies = leserFuer(a, { leser, jetzt: () => t });
    expect(await lies("x")).toBe(1); expect(await lies("x")).toBe(1);
    t = 61000; expect(await lies("x")).toBe(2);
    a._q = {}; expect(await lies("x")).toBe(3); expect(await lies("kaputt")).toBe(null);
  });
});
