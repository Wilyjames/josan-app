// S1-FRAGEN · Planung : une vraie réponse par question, le jour et la semaine dits respectés, « nicht gelesen » sans source. Noms inventés.
import { describe, it, expect, afterEach } from "vitest";
import { fragenStellen } from "../index.js";
import { setBestaetigungsTor, weekEinsaetze, geplanteSchicht } from "../../../../woche.js";
import { wocheLuecken } from "../../../../schichtVollstaendig.js";
import { welt } from "./welt.js";
import { personenLageMelden } from "../../../../../modules/abwesenheit/trittAn1224.js";
import { abwesenheitsListe, heuteAbwesend } from "../../../../../modules/abwesenheit/logic.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text)].join("\n");
afterEach(() => setBestaetigungsTor(null));

describe("S1-FRAGEN · Planung", () => {
  it("plan-f4: wer nicht bestätigt hat", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    const e = frag("Wer hat seine Schicht am Donnerstag noch nicht bestätigt?");
    expect(e.antwort.kopf).toBe("Donnerstag, 17.12.2026: 3 Schichten sind noch nicht bestätigt (2 Personen).");
    expect(text(e)).toContain("Beispiel Ben: Donnerstag, 17.12.2026, 22:00–06:00, Gleis Beispiel");
  });
  it("plan-f4: die ganze Woche wie im Schirm, davon ab heute, ein Nein getrennt, wer kommt zuerst", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    const w = welt(), conf2 = { "KW51_max muster": { schichten: { "b0:t0:p0": { st: "abgelehnt", ts: "2026-12-12T08:00:00Z" } } } };
    const mit = { ...w, fragen: new Proxy({}, { get: (_, n) => (n === "bestStand" ? { wert: { conf: {}, conf2 }, stand: "2026-12-16T09:59:50" } : w.fragen[n]) }) };
    const a = frag("Wer hat seine Schicht noch nicht bestätigt?").antwort, b = frag("Wer hat seine Schicht noch nicht bestätigt?", mit);
    expect(a.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 10 Schichten sind noch nicht bestätigt (2 Personen), davon 6 ab heute.");
    expect(b.antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 9 Schichten sind noch nicht bestätigt (2 Personen), davon 6 ab heute, dazu 1 abgelehnt.");
    expect(a.zeilen[0].text).toContain("16.12.2026"); expect(text(b)).toContain("Max Muster: Montag, 14.12.2026, 06:00–14:00, Bahnhof Muster (abgelehnt)");
  });
  it("plan-f4: wer dann abwesend ist, zählt nicht als fehlende Zusage, und es steht da (25.12.)", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} }); const q = "Wer hat seine Schicht am Donnerstag noch nicht bestätigt?";
    personenLageMelden({ antraege: [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "Beispiel Ben", von: "2026-12-17", bis: "2026-12-17" }] });
    try { const a = frag(q).antwort; expect(a.kopf).toMatch(/^Donnerstag, 17\.12\.2026: \S+ Schicht(?:en sind| ist) noch nicht bestätigt \(1 Person\)\. Beispiel Ben: abwesend, dort braucht es für \d+ Schicht(?:en)? einen Ersatz statt einer Zusage\.$/); expect(a.zeilen.map((z) => z.text).join()).not.toContain("Beispiel Ben"); } finally { personenLageMelden({}); }
  });
  it("plan-f5: zu wenig Ruhe, mit beiden Schichten", () => {
    expect(text(frag("Wer hat in dieser Woche zu wenig Ruhezeit?"))).toContain("Max Muster: nur 8 Stunden Ruhe, 17.12.2026 06:00–14:00, dann 17.12.2026 22:00–06:00");
    expect(frag("Wer hat nächste Woche zu wenig Ruhe?").antwort.kopf).toContain("Niemand hat weniger als 11 Stunden Ruhe");
  });
  it("plan-f6: offene Posten der genannten Woche", () => {
    const e = frag("Welche Posten sind in KW 51 offen?");
    expect(e.antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 2 Posten sind ohne Person.");   // Donnerstag ohne Namen, Freitag ganz leer (Regel vom 24.12, 17:24)
    expect(frag("Welche Posten sind in KW 52 offen?").antwort.kopf).toContain("Alle geplanten Posten sind besetzt");
    expect(frag("Welche Posten sind in KW 40 offen?").antwort.kopf).toContain("noch keinen Wochenplan");
  });
  it("plan-f11: « wie viele Stunden haben wir » : die geplanten ; verloren und gearbeitet sind andere Fragen", () => {
    expect(frag("Wie viele Stunden haben wir diese Woche?").antwort.kopf).toMatch(/^KW 51 .*Std\. sind geplant/);
    for (const t of ["Wie viele Stunden haben wir diese Woche verloren?", "Wie viele Stunden haben wir diese Woche gearbeitet?", "Wie viele Überstunden haben wir diese Woche?", "Wie viele Stunden hat Max Muster diese Woche?"]) { const e = frag(t); expect([t, !!e && e.antwort && /sind geplant/.test(e.antwort.kopf)]).toEqual([t, false]); }
    expect(frag("Wie viele Stunden haben wir diese Woche verloren?").antwort).toMatchObject({ gemessen: false });
  });
  it("plan-f7: unvollständige Schichten, mit dem, was fehlt", () => {
    expect(text(frag("Welche Schichten sind am Donnerstag auf Bahnhof Muster unvollständig?"))).toContain("SIPO · Name fehlt");
  });
  it("plan-f7: ohne Zeit die ganze Woche, wie der Zähler im Wochenplan, und was noch kommt", () => {
    const e = frag("Welche Schichten sind unvollständig?"), alle = wocheLuecken(welt().data.weeks[1]).length;
    expect(e.antwort.kopf).toMatch(new RegExp(`^KW 51 \\(14\\.12\\.2026 bis 20\\.12\\.2026\\): ${alle} Schichten sind unvollständig, davon \\d+ ab heute\\.$`));
    expect(e.antwort.zeilen[0].text >= "").toBe(true); expect(e.antwort.zeilen[0].text).toContain("16.12.2026");
  });
  it("plan-f11: Baustellen und Stunden der Woche, mit dem Zeitraum", () => {
    expect(frag("Wie viele Baustellen haben wir diese Woche?").antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 2 Baustellen sind im Plan, 1 mehr als in der Woche davor.");
    const e = frag("Wie viele Stunden sind diese Woche geplant?"), net = weekEinsaetze(welt().data.weeks[1]).filter(geplanteSchicht).reduce((s, x) => s + x.net, 0) / 60;
    expect(e.antwort.kopf).toBe(`KW 51 (14.12.2026 bis 20.12.2026): ${net.toLocaleString("de-DE")} Std. sind geplant, 37,5 Std. mehr als in der Woche davor.`); expect(net).toBeGreaterThan(50);
    const nur = welt(); nur.data = { ...nur.data, weeks: nur.data.weeks.slice(1) };   // die Woche davor ist nicht geladen: kein Vergleich, keine falsche Null
    expect(frag("Wie viele Stunden sind diese Woche geplant?", nur).antwort.kopf).toMatch(/Std\. sind geplant\.$/);
    expect(frag("Wie viele Baustellen haben wir in KW 40?").antwort.kopf).toContain("noch keinen Wochenplan"); expect(frag("Wie viele Baustellen haben wir diese Woche?", { ...welt(), data: {} }).antwort.gemessen).toBe(false);
  });
  it("plan-f8: nächste Woche abwesend, nie der Grund", () => {
    const e = frag("Wer ist in der nächsten Woche abwesend?");
    expect(e.antwort.kopf).toBe("KW 52 (21.12.2026 bis 27.12.2026): 2 Personen sind im ganzen Betrieb abwesend, 1 Antrag wartet noch auf Entscheidung.");
    expect(JSON.stringify(e)).not.toMatch(/GEHEIM|krank|Urlaub/i);
  });
  it("plan-f8: heute dieselbe Zahl wie der Schirm Abwesenheiten; wer noch im Plan steht, wird genannt", () => {
    const w = welt(); w.antraege = [...w.antraege, { id: "x1", typ: "abwesend", name: "Max Muster", maId: "m1", von: "2026-12-16", bis: "2026-12-16", status: "genehmigt" }];   // der Server zeigt eine Krankheit ohne Gesundheitsrecht als „abwesend“
    const e = frag("Wer ist heute abwesend?", w), schirm = heuteAbwesend(abwesenheitsListe({ antraege: w.antraege, verf: w.fragen.maVerfuegbar.wert, mitarbeiter: w.data.stammdaten.mitarbeiter, heute: "2026-12-16T12:00:00" }));
    expect(schirm).toHaveLength(2); expect(e.antwort.kopf).toBe("Mittwoch, 16.12.2026: 2 Personen sind im ganzen Betrieb abwesend."); expect(JSON.stringify(e.antwort.zeilen)).toContain("Max Muster: 16.12.2026, steht noch im Wochenplan"); expect(e.antwort.grenze).toContain("1 davon steht an dem Tag noch im Wochenplan.");
    expect(frag("Wer ist heute abwesend?", welt({ tot: ["maVerfuegbar"] })).antwort.grenze).toContain("Selbst gemeldete freie Tage: nicht gelesen.");
  });
  it("plan-f11: Stunden in Gefahr, nicht lesbar: warum, und wer sie sehen kann", () => { const e = frag("Wie viele Stunden sind diese Woche in Gefahr?"); expect(e.antwort.gemessen).toBe(false); expect(e.antwort.recht).toBe(true); expect(e.antwort.kopf).toContain("nur der Digitale Zwilling"); expect(e.antwort.grenze).toMatch(/(Sehen kann es|Sehen können es|Frag die Geschäftsführung)/); });
  it("plan-f9: Nächte einer Person im Monat", () => {
    expect(frag("Wie viele Nächte hat Beispiel Ben in diesem Monat?").antwort.kopf).toBe("Beispiel Ben hat im Zeitraum Dezember 2026 5 Nächte im Plan.");
    expect(frag("Wie viele Nächte hat Beispiel Ben im November?").antwort.kopf).toContain("keine Nacht");
  });
  it("plan-f10: Änderungen seit gestern, mit Uhrzeit und Person", () => {
    const e = frag("Was hat sich seit gestern im Plan geändert?");
    expect(e.antwort.kopf).toBe("Seit 15.12.2026: 1 Änderung am Plan.");
    expect(e.antwort.zeilen[0].text).toContain("15.12.2026, 14:05 Uhr, Schicht gelöscht, KW51, Muster Planerin");
  });
});
