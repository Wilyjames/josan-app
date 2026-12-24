// Z0 · 24.12.2026 — « Welche Frage ist seit zwei Stunden unbeantwortet? » : die Mitarbeiter-Nachrichten, die das Büro nicht gelesen hat, zählen mit ; « zwei Stunden » sind zwei. Erfundene Namen, kein Text einer Nachricht.
import { describe, it, expect } from "vitest";
import { fragenStellen, frageAntworten } from "../../lib/assistent/wissen/fragen/index.js";
import { welt, JETZT } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = { drole: "chefin", person: { name: "Muster Chefin" } };
const mit = (q) => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => { const n = String(k).split("|")[0]; return n in q ? { wert: q[n], stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]; } }); return w; };
const frag = (t, w) => { const e = fragenStellen(t, K, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, K, w, new Date(w.jetzt)) : e; };
const vor = (h) => new Date(new Date(JETZT).getTime() - h * 3600e3).toISOString();
const POST = [{ wer: "Gesa Platzhalter", maId: "m7", letzteTs: vor(12) }, { wer: "Alba Testmann", maId: "m1", letzteTs: vor(3) }, { wer: "Enno Sandmark", maId: "m9", letzteTs: vor(1.5) }];
const leer = { abteilungen: [], faeden: [] };
describe("unbeantwortet : auch die Mitarbeiter-Nachrichten", () => {
  it("zwei Stunden : zwei warten länger, die dritte (anderthalb Stunden) noch nicht", () => {
    const a = frag("Welche Frage ist seit zwei Stunden unbeantwortet?", mit({ chatFaeden: leer, maNachrichten: POST })).antwort;
    expect(a.kopf).toBe("2 Nachrichten warten seit mehr als 2 Stunden auf Antwort, die älteste seit 12 Stunden."); expect(a.zeilen.map((z) => z.text).join("\n")).toMatch(/^Gesa Platzhalter an das Büro \(Mitarbeiter-Nachrichten\): seit .+\nAlba Testmann an /);
  });
  it("ohne Zahl : eine Stunde, alle drei ; nichts da und kein Postfach : wie bisher ; nicht gelesen : gesagt", () => {
    expect(frag("Welche Frage ist seit Stunden unbeantwortet?", mit({ chatFaeden: leer, maNachrichten: POST })).antwort.kopf).toMatch(/^3 Nachrichten warten seit mehr als einer Stunde/);
    expect(frag("Welche Frage ist seit Stunden unbeantwortet?", mit({ chatFaeden: leer, maNachrichten: [] })).antwort).toMatchObject({ gemessen: false, kopf: "Dein Profil hat kein eigenes Postfach für Mitarbeiter." });
    expect(frag("Welche Frage ist seit Stunden unbeantwortet?", mit({ chatFaeden: { abteilungen: ["a"], faeden: [] }, maNachrichten: null })).antwort.grenze).toContain("Die Mitarbeiter-Nachrichten sind nicht gelesen.");
  });
});
