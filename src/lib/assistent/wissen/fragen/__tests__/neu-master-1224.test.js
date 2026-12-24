// S1-FRAGEN · zwanzig neue Fragen für die Administration (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen, keine Adresse in einer Antwort.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit, id } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

describe("Administration", () => {
  jede("master", [
    ["geht alles", "sys-f1", "Das System läuft"], ["Welche Funktion ist kaputt?", "sys-f1", "Das System läuft"], ["Wer hat sich heute angemeldet?", "sys-f4", "2 Personen haben sich angemeldet"], ["Wer hat welche Rechte?", "sys-f3", "jede mit eigenen Rechten"],
    ["Welche Daten sind doppelt?", "sys-f5", "3 Stellen sind doppelt"], ["Wann war die letzte Sicherung?", "koo-f7", "Sicherung"], ["Wie viele Nutzer haben wir?", "sys-f6", "4 Konten sind aktiv"], ["Wer ist gerade online?", "sys-f4", "angemeldet"],
    ["Was wurde heute geändert?", "dok-f20", "16.12.2026"], ["Wer hat den Plan geändert?", "plan-f10", "1 Änderung am Plan"], ["Welche Benutzer haben kein Konto?", "sys-f6", "2 Mitarbeiter haben kein Konto"], ["Welche Schalter sind an?", "koo-f7", "Schalter"],
    ["Gibt es Fehler im System?", "sys-f1", "Das System läuft"], ["Wer ist gesperrt?", "pers-f2", "nicht oder nur teilweise planbar"], ["Welche Version haben wir?", "koo-f7", "Version"], ["Wer hat das Passwort vergessen?", "koo-f7", "Passwort"],
    ["Wie viele Mails sind nicht rausgegangen?", "koo-f7", "führt die App nicht"], ["Qui a changé les droits ?", "sys-f8", "keine Änderung an den Rechten"], ["Wer darf den Lohn sehen?", "sys-f7", "Lohn: "], ["Welches Gerät hat eine alte Version?", "koo-f7", "Version"],
  ]);
  it("Konten : nie eine Adresse ; abgeschaltet getrennt ; nicht gelesen ist nie 0", () => {
    const K = welt().fragen.sysKonten.wert, w = mit("sysKonten", K.map((k) => (k.id === "k4" ? { ...k, aktiv: false } : k)));
    expect(text(frag("master", "Wie viele Konten gibt es?", w))).toContain("3 Konten sind aktiv, 1 ist abgeschaltet."); for (const t of ["Wie viele Konten gibt es?", "Wer hat kein Konto?", "Wer war noch nie angemeldet?"]) { expect(text(frag("master", t)), t).not.toMatch(/@|GEHEIM/); expect(frag("master", t, mit("sysKonten", null)).antwort.gemessen, t).toBe(false); }
  });
  it("wer hat die Rechte geändert : Tag, Name, was", () => { const v = welt().fragen.verlauf.wert, e = frag("master", "Wer hat die Rechte geändert?", mit("verlauf", [...v, { ts: "2026-12-14T09:00:00Z", domaene: "stammdaten", aktion: "schreibrechte_geaendert", ref: "x", akteur: "Muster Admin" }])); expect(id(e)).toBe("sys-f8"); expect(text(e)).toContain("1 Änderung an den Rechten"); expect(text(e)).toContain("Schreibrechte geändert, Muster Admin"); });
  it("wer darf was sehen : so wie das Menü ; ohne Bereich eine Rückfrage", () => { const t = text(frag("master", "Wer darf den Lohn sehen?")); expect(t).toContain("Lohnbuchhaltung"); expect(t).not.toMatch(/Fuhrpark|Material/); expect(frag("master", "Wer darf das sehen?") === null || frag("master", "Wer darf Blumen sehen?").antwort.kopf).toBeTruthy(); });
  it("fremde Profile : Konten und Rechte bleiben zu", () => { for (const p of ["verwaltung", "teamleiter", "lohn"]) for (const t of ["⇢sys-f6 konten", "⇢sys-f7 lohn"]) { const e = frag(p, t); expect(e === null || (e.refus && e.refus.code) === "kein_recht", `${p} ${t}`).toBe(true); } });
});
