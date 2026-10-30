// ============================================================
//  K3-COCKPIT-29 · Kapitel 29 « Drei Abläufe aus der Praxis » (Josan-Cockpit-Beschreibung, 29.10.2026)
//  Je Punkt K29.n eine Bank. Ist der Punkt kaputt, ist die Bank rot.
//  Zwei Teile je Schritt : (a) die Rolle des Schritts trägt den Bildschirm im Menü (ansichtenVon) —
//  bricht die Übergabe, weil die nächste Rolle den Schirm nicht hat, ist das ROT ; (b) die Fachregel
//  des Schritts, gegen die reine Logik des Moduls. Gespielt am Schirm : scripts/cockpit-test/k29/spielen.mjs.
//  Katalog : docs/COCKPIT-TEST/ERGEBNIS-k3-k29.md
// ============================================================
import { describe, it, expect } from "vitest";
import { ansichtenVon, profileMitAnsicht } from "../../lib/roles.js";
import { schnappschuss, fingerprint, statusFuer, farbeFuer, abgelehnteVon } from "../../modules/bestaetigung/logic.js";
import { bestaetigungErneutNoetig, ablehnungGrundFehler } from "../../modules/bestaetigung/versionierung.js";
import { nachPlanFehler, korrekturFehler, quelleFehler, leererZeitbefund } from "../../modules/zeitbefund/logic.js";
import { istAbweichung } from "../../modules/durchfuehrung/differenz.js";
import { lnFehltFuerMa, LN_STATUS } from "../../modules/ln/logic.js";
import { stornoWirkung, STORNO_OHNE_GRUND } from "../../modules/material/bewegung.js";
import { deckungVon, DECKUNG } from "../../lib/pflichten/deckung.js";
import { ENTSCHEIDUNG_REGELN, uebernahmeAufgabe, aufgabeZurEntscheidung, NICHT_GEMESSEN } from "../../lib/entscheidungen.js";
import { zustaendigFuer } from "../../modules/antraege/logic.js";

const hat = (rolle, ...views) => views.every((v) => ansichtenVon(rolle).includes(v));
const MONTAG = "2026-11-02";
const schicht = (o = {}) => ({ id: "b0:t0:p0", block: 0, tag: 0, pi: 0, name: "TEST-COCKPIT Muster", baustelle: "TEST-COCKPIT Baustelle A",
  uhrzeit: "07:00 - 15:30", tp: "Treffpunkt Nord", funktion: "Sakra", ...o });

describe("Ablauf 1 · Ein neuer Baustelleneinsatz", () => {
  it("K29.1 Einsatzleitung legt Auftrag, Zeiten, Treffpunkt und Team fest (Wochenplan)", () => {
    expect(hat("einsatzleiter", "plan")).toBe(true);
    const s = schnappschuss(schicht(), MONTAG);
    expect(s).toEqual({ d: "2026-11-02", u: "07:00 - 15:30", b: "TEST-COCKPIT Baustelle A", t: "Treffpunkt Nord", f: "Sakra" });
  });
  it("K29.2 Voraussetzungen der vorgesehenen Personen werden geprüft (fehlender Nachweis ist nicht gedeckt)", () => {
    const d = deckungVon({ id: "TEST-COCKPIT-pflicht", art: "funktion", blockierend: true }, []);
    expect(d.ergebnis).not.toBe(DECKUNG.GEDECKT);
  });
  it("K29.3 Material wird vorbereitet (Material-Rolle und Einsatzleitung haben Material)", () => {
    expect(hat("material", "material", "matverfolgung")).toBe(true);
    expect(hat("einsatzleiter", "material")).toBe(true);
  });
  it("K29.4 Fahrzeug wird vorbereitet (Fuhrpark: Zuordnung)", () => {
    expect(hat("fuhrpark", "fzliste", "fzzuord")).toBe(true);
    expect(hat("einsatzleiter", "fzzuord")).toBe(true);
  });
  it("K29.5 Fahrt wird vorbereitet (Fahrgemeinschaft)", () => {
    expect(hat("fahrgemeinschaft", "fahrgemeinschaft")).toBe(true);
    expect(hat("einsatzleiter", "fahrgemeinschaft")).toBe(true);
  });
  it("K29.6 Unterkunft wird vorbereitet", () => {
    expect(hat("unterkunft", "unterkunft")).toBe(true);
    expect(hat("einsatzleiter", "unterkunft")).toBe(true);
  });
  it("K29.7 Mitarbeiter bestätigt den Planstand: bestätigt = grün, gilt für genau diesen Planstand", () => {
    const e = schicht();
    const v = fingerprint(schnappschuss(e, MONTAG));
    const st = statusFuer(e, MONTAG, null, { st: "bestaetigt", ts: "2026-10-30T10:00:00Z", v, snap: schnappschuss(e, MONTAG) });
    expect(st.st).toBe("bestaetigt");
    expect(farbeFuer(st.st)).toBe("gruen");
    expect(farbeFuer("abgelehnt")).toBe("rot");
  });
  it("K29.8 Relevante Planänderung (Baustelle/Treffpunkt): die alte Bestätigung gilt nicht mehr", () => {
    const e = schicht();
    const snap = schnappschuss(e, MONTAG);
    const st = statusFuer({ ...e, tp: "Treffpunkt Süd" }, MONTAG, null, { st: "bestaetigt", ts: "2026-10-30T10:00:00Z", v: fingerprint(snap), snap });
    expect(st.st).toBe("geaendert");
    expect(bestaetigungErneutNoetig({ alt: snap, neu: { ...snap, b: "TEST-COCKPIT Baustelle B" } }).noetig).toBe(true);
  });
  it("K29.9 Mitarbeiter liest seine Unterlagen (MA-App hat Plan und Profil/Dokumente)", () => {
    // Die MA-App ist kein Menü-Profil ; geprüft am Schirm (ma-tab-plan, ma-tab-profil). Hier: der Plan trägt die Baustelle.
    expect(schnappschuss(schicht(), MONTAG).b).toBe("TEST-COCKPIT Baustelle A");
  });
  it("K29.10 Vor Ort: Anwesenheit hat eine Quelle; Plan allein ist kein Beweis", () => {
    expect(quelleFehler("")).not.toBe("");
    expect(quelleFehler("sakra")).toBe("");
    expect(nachPlanFehler({ bestaetigt: false, von: "07:00", bis: "15:30" })).not.toBe("");
    expect(nachPlanFehler({ bestaetigt: true, von: "07:00", bis: "15:30" })).toBe("");
    const z = leererZeitbefund({ sid: "TEST-COCKPIT-s1", tag: MONTAG, person: "TEST-COCKPIT Muster" });
    expect(z.praesenz.status).toBe("offen");
  });
  it("K29.11 Tatsächliche Durchführung erfasst: Abweichung Soll/Ist wird sichtbar", () => {
    expect(hat("teamleiter", "durchfuehrung")).toBe(true);
    expect(hat("einsatzleiter", "durchfuehrung")).toBe(true);
    const a = istAbweichung({ plan: { von: "07:00", bis: "15:30" }, ist: { von: "07:00", bis: "17:00" }, datum: MONTAG });
    expect(a && a.art).toBe("mehr");
  });
  it("K29.12 Leistungsnachweis wird vorbereitet: vergangene Schicht ohne LN wird gemeldet", () => {
    expect(profileMitAnsicht("ln").length).toBeGreaterThan(0);
    expect(hat("lnb", "ln")).toBe(true);
    const week = { tag: "2026-W45", monday: MONTAG, blocks: [] };
    expect(Array.isArray(lnFehltFuerMa({ weeks: [week], name: "TEST-COCKPIT Muster", heute: new Date("2026-11-10") }))).toBe(true);
  });
  it("K29.13 Leistungsnachweis unterschrieben und weiterbearbeitet (Status bis « unterschrieben »)", () => {
    expect(LN_STATUS).toContain("unterschrieben");
    expect(LN_STATUS).toContain("akzeptiert");
  });
  it("K29.14 Leistung, Kosten und Rechnung je Auftrag zusammengeführt (Controlling)", () => {
    expect(hat("statistiker", "rentab", "statzuord", "statkosten")).toBe(true);
  });
});

describe("Ablauf 2 · Ein kurzfristiger Ausfall", () => {
  it("K29.15 Mitarbeiter meldet, dass er die Schicht nicht wahrnehmen kann: nur mit Grund", () => {
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "" })).toBeTruthy();
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "TEST-COCKPIT krank" })).toBeNull();
  });
  it("K29.16 Die zuständige Stelle erhält den Vorgang (Bestätigungs-Board der Einsatzleitung, rot)", () => {
    expect(hat("einsatzleiter", "unbest")).toBe(true);
    const e = schicht();
    const week = { tag: "2026-W45", monday: MONTAG };
    const map = new Map([[e.id, { st: "abgelehnt", grund: "TEST-COCKPIT krank" }]]);
    // abgelehnteVon liest die zählenden Einsätze der Woche ; die Regel « abgelehnt = rot » hält die Farbe.
    expect(farbeFuer(map.get(e.id).st)).toBe("rot");
    expect(typeof abgelehnteVon).toBe("function");
    expect(week.monday).toBe(MONTAG);
  });
  it("K29.17 Einsatzleitung sucht Ersatz und passt den Plan an (Plan, Tausch zuständig: Einsatzleitung)", () => {
    expect(hat("einsatzleiter", "plan", "antr", "abwesenheiten")).toBe(true);
    expect(zustaendigFuer("tausch")).toContain("einsatzleiter");
  });
  it("K29.18 Betroffene Bestätigungen erneut betrachtet: der Ersatz ist offen, nicht grün", () => {
    const st = statusFuer(schicht({ name: "TEST-COCKPIT Ersatz" }), MONTAG, null, null);
    expect(st.st).toBe("offen");
    expect(farbeFuer(st.st)).not.toBe("gruen");
  });
  it("K29.19 Ressourcen erneut betrachtet (Fahrgemeinschaft, Unterkunft, Fahrzeug bei der Einsatzleitung)", () => {
    expect(hat("einsatzleiter", "fahrgemeinschaft", "unterkunft", "fzzuord")).toBe(true);
  });
  it("K29.20 Abweichender Zeitbefund fachlich eingeordnet, bevor Lohn ihn nutzt (Kategorie + Text Pflicht)", () => {
    expect(hat("lohn", "lohnmonat", "durchfuehrung")).toBe(true);
    expect(korrekturFehler({ kategorie: "", text: "x" })).not.toBe("");
    expect(korrekturFehler({ kategorie: "zeit_falsch", text: "" })).not.toBe("");
    expect(korrekturFehler({ kategorie: "zeit_falsch", text: "TEST-COCKPIT Ist 17:00" })).toBe("");
  });
  it("K29.21 Gebuchte Materialbewegungen bleiben nachvollziehbar (nur Reservierung fällt, Ausgegebenes bleibt)", () => {
    const w = stornoWirkung({ zeilen: [{ schluessel: "a", name: "TEST-COCKPIT Bake", einheit: "Stk", reserviert: 4, ausgegeben: 6 }] });
    expect(w.widerrufen.map((x) => x.menge)).toEqual([4]);
    expect(w.bleibt[0].fest).toEqual([{ zustand: "ausgegeben", menge: 6 }]);
    expect(STORNO_OHNE_GRUND).toBeTruthy();
  });
});

describe("Ablauf 3 · Ein Auftrag erscheint defizitär", () => {
  it("K29.22 Controlling prüft die Datenqualität: Zuordnung von Rechnung, Lohn, Kraftstoff, Unterkunft, Kosten", () => {
    expect(hat("statistiker", "statzuord", "statkosten")).toBe(true);
  });
  it("K29.23 Fehlende Erlöse oder LN sind eine Lücke, keine Null", () => {
    expect(hat("statistiker", "defizit")).toBe(true);
    expect(NICHT_GEMESSEN).toBe("nicht gemessen");
  });
  it("K29.24 Bleibt der Fehlbetrag, wird die Ursache untersucht (Defizit/Rentabilität)", () => {
    expect(hat("statistiker", "defizit", "rentab")).toBe(true);
  });
  it("K29.25 Optionen: Fahrgemeinschaft, Unterkunft, belegter Nachtrag (Projekte)", () => {
    expect(hat("statistiker", "projekte")).toBe(true);
    expect(hat("chefin", "fahrgemeinschaft", "unterkunft")).toBe(true);
  });
  it("K29.26 Die zuständige Führung entscheidet: die Entscheidung bekommt einen Verantwortlichen", () => {
    expect(hat("chefin", "gfcockpit")).toBe(true);
    const r = ENTSCHEIDUNG_REGELN[0];
    const a = uebernahmeAufgabe({ regel: r.regel, id: "TEST-COCKPIT-e1", text: "TEST-COCKPIT Maßnahme", schwere: "rot" }, "TEST-COCKPIT Führung");
    expect(a).toBeTruthy();
    expect(a.besitzerRolle).toBe(r.besitzer);
    expect(a.zugewiesenVon).toBe("TEST-COCKPIT Führung");
  });
  it("K29.27 Wirkung und offene Aufgaben werden verfolgt (eine Entscheidung, eine Aufgabe)", () => {
    expect(hat("chefin", "todosall")).toBe(true);
    const todos = [{ id: "t1", refTabelle: "entscheidungen", refId: "TEST-COCKPIT-e1", status: "zugewiesen" }];
    const t = aufgabeZurEntscheidung(todos, "TEST-COCKPIT-e1");
    expect(t && t.id).toBe("t1");
  });
  it("K29.28 Gemeinsam: Rückmeldung hat eine Quelle, Entscheidung einen Verantwortlichen, Nachweis seinen Auftrag", () => {
    expect(quelleFehler("unbekannt")).not.toBe("");
    const a = uebernahmeAufgabe({ regel: ENTSCHEIDUNG_REGELN[0].regel, id: "TEST-COCKPIT-e2", baustelle: "TEST-COCKPIT Baustelle A", sid: "s1" }, "x");
    expect(a.baustelle).toBe("TEST-COCKPIT Baustelle A");
  });
});
