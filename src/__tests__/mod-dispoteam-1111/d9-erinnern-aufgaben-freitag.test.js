// ============================================================
//  11.11.2026 · AUDIT dispoteam · F09, K14, C6 — und zwei Fehler des alten Fensters (B6, B10).
//
//  F09 « Erinnern » (Anforderungen) : der Server rendet die ZAHL der gesendeten Erinnerungen.
//      Bei 0 (die letzte ist jünger als 10 Minuten, oder der Empfänger hat kein Konto) sagte der
//      Schirm trotzdem « Erinnerung gesendet ». Jetzt « Keine neue Erinnerung gesendet » — ohne eine
//      einzelne Ursache zu nennen.
//  K14 Die Puce « Aufgaben » der Chat-Liste war IMMER leer : keine Zeile trug je `aufgabe`.
//  C6  Erinnerung « Freitag » an einem Freitag nach 08:00 : sichtbarAb lag in der Vergangenheit,
//      sie klingelte sofort. Jetzt der nächste Freitag ; vor der Uhrzeit bleibt es heute.
//  B6  Altes Fenster : einen Status « bis ich es ändere » zu korrigieren stellte die Dauer auf « heute ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { erinnertSatz, ERINNERT_KEINE, erinnerungAb, chatZeilen } from "../../modules/dispoteam/komm/kommAnsicht.js";
import { offeneAufgabeMit, nachrichtBauen, aufgabeVermerkt, aufgabeErledigtSetzen } from "../../modules/dispoteam/logic.js";
import { StatusWahl } from "../../modules/dispoteam/components/Moderne.jsx";

const TZ = process.env.TZ;
beforeAll(() => { process.env.TZ = "Europe/Berlin"; });
afterAll(() => { process.env.TZ = TZ; });

describe("dispoteam F09 · « Erinnern » sagt, was der Server getan hat", () => {
  it("0 gesendet → « Keine neue Erinnerung gesendet » (keine Ursache genannt) ; 1 oder mehr → « Erinnerung gesendet »", () => {
    expect(erinnertSatz(0)).toBe(ERINNERT_KEINE);
    expect(ERINNERT_KEINE).toBe("Keine neue Erinnerung gesendet");
    expect(ERINNERT_KEINE).not.toMatch(/Minuten|Konto/);
    expect(erinnertSatz(1)).toBe("Erinnerung gesendet");
    expect(erinnertSatz(7)).toBe("Erinnerung gesendet");
  });
  it("ein Server, der keine Zahl rendet (null, undefined) : wie bisher, nichts behauptet, was er nicht sagt", () => {
    expect(erinnertSatz(null)).toBe("Erinnerung gesendet");
    expect(erinnertSatz(undefined)).toBe("Erinnerung gesendet");
  });
});

describe("dispoteam K14 · die Puce « Aufgaben » findet die Fäden mit offener Aufgabe", () => {
  const ich = { email: "ada@beispiel.test", id: "k-ada" }, bo = { email: "bo@beispiel.test", id: "k-bo", name: "Bo Muster" }, cy = { email: "cy@beispiel.test", id: "k-cy", name: "Cy Probe" };
  const aufgabe = nachrichtBauen({ id: "a1", von: ich, vonName: "Ada", an: [bo], art: "aufgabe", titel: "Plan prüfen", ts: "2026-11-10T09:00:00.000Z" });
  const gruss = nachrichtBauen({ id: "n1", von: ich, vonName: "Ada", an: [cy], text: "Hallo", ts: "2026-11-10T09:05:00.000Z" });
  it("offen : ja ; nur Nachrichten : nein ; erledigt : nein", () => {
    const msgs = [aufgabe, gruss];
    expect(offeneAufgabeMit(msgs, ich, bo)).toBe(true);
    expect(offeneAufgabeMit(msgs, ich, cy)).toBe(false);
    const erledigt = aufgabeErledigtSetzen(aufgabeVermerkt(msgs, "a1", "todo-1"), "a1");
    expect(offeneAufgabeMit(erledigt, ich, bo)).toBe(false);
    expect(offeneAufgabeMit([], ich, bo)).toBe(false);
  });
  it("die Liste : der Filter « aufgaben » zeigt genau diesen Faden (vorher : immer leer)", () => {
    const zeile = (k, m) => ({ ...k, letzte: { ts: m.ts, mein: true, art: "", inhalt: "x" }, aufgabe: offeneAufgabeMit([aufgabe, gruss], ich, k) });
    const z = chatZeilen({ ich, gespraeche: [zeile(bo, aufgabe), zeile(cy, gruss)], filter: "aufgaben" });
    expect(z.map((x) => x.id)).toEqual(["dm:bo@beispiel.test"]);
  });
});

describe("dispoteam C6 · Erinnerung « Freitag »", () => {
  const am = (tag, h, m) => new Date(2026, 10, tag, h, m).getTime();   // 13.11.2026 ist ein Freitag
  it("Freitag 10:00, Standardzeit 08:00 (schon vorbei) → der NÄCHSTE Freitag", () => {
    expect(erinnerungAb("Freitag", "", am(13, 10, 0))).toBe("2026-11-20T08:00");
  });
  it("Freitag 07:00 → heute 08:00 ; Freitag 10:00 mit Uhrzeit 15:30 → heute 15:30", () => {
    expect(erinnerungAb("Freitag", "", am(13, 7, 0))).toBe("2026-11-13T08:00");
    expect(erinnerungAb("Freitag", "15:30", am(13, 10, 0))).toBe("2026-11-13T15:30");
  });
  it("Mittwoch → der kommende Freitag ; « Heute » und « Morgen » wie bisher ; Monatswechsel", () => {
    expect(erinnerungAb("Freitag", "", am(11, 10, 0))).toBe("2026-11-13T08:00");
    expect(erinnerungAb("Heute", "", am(13, 10, 0))).toBe("2026-11-13T08:00");
    expect(erinnerungAb("Morgen", "09:15", am(30, 23, 50))).toBe("2026-12-01T09:15");
    expect(erinnerungAb("Freitag", "", am(27, 12, 0))).toBe("2026-12-04T08:00");
  });
});

describe("dispoteam B6 · altes Fenster : die Dauer eines Status bleibt beim Korrigieren", () => {
  const gewaehlt = (jetzig) => {
    const h = renderToStaticMarkup(createElement(StatusWahl, { jetzig, onSpeichern: () => {}, onZu: () => {} }));
    const m = h.match(/<option[^>]*selected[^>]*>([^<]*)</) || h.match(/aria-pressed="true"[^>]*>([^<]*)</) || h.match(/aria-checked="true"[^>]*>([^<]*)</);
    return { h, wort: m ? m[1] : null };
  };
  it("« bis ich es ändere » bleibt gewählt ; ein befristeter oder neuer Status startet bei « heute »", () => {
    const offen = gewaehlt({ text: "Im Lager", emoji: "", bis: null }), frist = gewaehlt({ text: "Pause", emoji: "", bis: "2026-11-10T22:59:59.999Z" }), neu = gewaehlt(null);
    expect(offen.wort).toBe("bis ich es ändere");
    expect(frist.wort).toBe("heute");
    expect(neu.wort).toBe("heute");
  });
});
