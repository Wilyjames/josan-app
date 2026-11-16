// ============================================================
//  QCM O3 (30.10.2026) — EINE SAISIE, DIE ZU LANGE IN DER TASCHE LAG, GEHT
//  NICHT MEHR BLIND RAUS.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID O3) : « Protection contre les
//  saisies hors ligne périmées ». Antwort : « a) Oui, lot suivant » — und
//  LOS-M2 ist dieses Folge-Los.
//
//  DER BEFUND, den dieses Banc einfriert. `lib/storage.js` hielt schon drei
//  Dinge auseinander: eine Kollision, einen Serverrefus und eine tote
//  Sitzung. Alle drei sind ANTWORTEN des Servers. Was nirgends geprüft
//  wurde, ist die ZEIT. Eine Eingabe vom Dienstag ging am Freitag genauso
//  raus wie eine von vor fünf Minuten — und ohne Kollision (niemand hatte
//  inzwischen geschrieben) GEWINNT sie sogar, weil sie die letzte
//  Schreibung ist. Ein Telefon, das eine Woche ohne Netz in der Jacke lag,
//  überschrieb damit still alles, was in der Woche richtiggestellt wurde.
//
//  Die Wache hat vier Teile:
//   ① die reine Frage « ist sie zu alt? » und ihre zwei Ränder ;
//   ② « veraltet » ist ein Haltegrund wie die Kollision — die Zeile wird
//     nicht ausgeliefert, aber auch nicht weggeworfen ;
//   ③ der Mensch lässt sie mit `ausstandBestaetigen` raus, und danach wird
//     sie NIE wieder festgehalten ;
//   ④ sie hat einen deutschen Satz, der sagt, was zu tun ist.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ausstandVeraltet, AUSSTAND_VERFALL_MS, AUSSTAND_TS_FRUEHESTES } from "../../lib/storage.js";
import { haltGrundSatz } from "../../lib/kollisionsText.js";

const SRC = readFileSync(fileURLToPath(new URL("../../lib/storage.js", import.meta.url)), "utf8");

const TAG = 24 * 60 * 60 * 1000;
const JETZT = Date.parse("2026-10-30T18:00:00.000Z");
const vor = (ms, extra = {}) => ({ json: "{}", ts: JETZT - ms, ...extra });

describe("O3 ① die reine Frage: ist diese Zeile zu alt?", () => {
  it("die Frist ist genau sieben Tage, als EINE benannte Konstante", () => {
    expect(AUSSTAND_VERFALL_MS).toBe(7 * TAG);
  });

  it("eine frische Eingabe ist nicht veraltet", () => {
    expect(ausstandVeraltet(vor(0), JETZT)).toBe(false);
    expect(ausstandVeraltet(vor(5 * 60 * 1000), JETZT)).toBe(false);
  });

  it("eine echte Offline-Strecke wird NICHT festgehalten — Wochenende, Baustelle ohne Netz", () => {
    expect(ausstandVeraltet(vor(3 * TAG), JETZT)).toBe(false);
    expect(ausstandVeraltet(vor(6 * TAG), JETZT)).toBe(false);
    expect(ausstandVeraltet(vor(7 * TAG), JETZT)).toBe(false);   // die Grenze selbst noch nicht
  });

  it("eine wirklich vergessene Eingabe wird festgehalten", () => {
    expect(ausstandVeraltet(vor(7 * TAG + 1), JETZT)).toBe(true);
    expect(ausstandVeraltet(vor(30 * TAG), JETZT)).toBe(true);
  });
});

describe("O3 ② die zwei Ränder, und jeder schützt jemanden", () => {
  it("« bestaetigt » wird NIE wieder festgehalten — der Mensch hat gerade entschieden", () => {
    expect(ausstandVeraltet(vor(99 * TAG, { grund: "bestaetigt" }), JETZT)).toBe(false);
  });

  it("OHNE Zeitstempel kein Urteil — eine Zeile von vor diesem Tag bleibt, wie sie war", () => {
    expect(ausstandVeraltet({ json: "{}" }, JETZT)).toBe(false);
    expect(ausstandVeraltet({ json: "{}", ts: 0 }, JETZT)).toBe(false);
    expect(ausstandVeraltet({ json: "{}", ts: null }, JETZT)).toBe(false);
    expect(ausstandVeraltet({ json: "{}", ts: "gestern" }, JETZT)).toBe(false);
  });

  it("ein UNGLAUBWÜRDIGER Zeitstempel ist keiner — die Platzhalter-Zeit von vor dieser App", () => {
    // `ts:1` ist das Platzhalter-Datum, das eine vor dem Fix n°404 geoeffnete
    // Seite hinterliess (bancs n404 ⑤ und r24 ⑦). Es ist kein Alter, sondern
    // « von vorher ». Wer darauf urteilte, hielte die Zeile fuer immer fest.
    expect(ausstandVeraltet({ json: "{}", ts: 1 }, JETZT)).toBe(false);
    expect(ausstandVeraltet({ json: "{}", ts: AUSSTAND_TS_FRUEHESTES - 1 }, JETZT)).toBe(false);
    expect(ausstandVeraltet({ json: "{}", ts: AUSSTAND_TS_FRUEHESTES }, JETZT)).toBe(true);
  });

  it("eine Uhr, die vorgeht, haelt nichts fest", () => {
    expect(ausstandVeraltet(vor(-5 * TAG), JETZT)).toBe(false);
  });

  it("nichts und Unsinn urteilen nicht", () => {
    expect(ausstandVeraltet(null, JETZT)).toBe(false);
    expect(ausstandVeraltet(undefined, JETZT)).toBe(false);
    expect(ausstandVeraltet("alt", JETZT)).toBe(false);
  });

  it("die Frist ist überschreibbar, ohne die Konstante anzufassen", () => {
    expect(ausstandVeraltet(vor(2 * TAG), JETZT, 1 * TAG)).toBe(true);
    expect(ausstandVeraltet(vor(2 * TAG), JETZT, 30 * TAG)).toBe(false);
  });
});

describe("O3 ③ « veraltet » ist ein Haltegrund — festgehalten, nicht weggeworfen", () => {
  it("die Datei führt ihn in BEIDEN Mengen: HALTEGRUENDE und BEKANNTE_GRUENDE", () => {
    const halte = /const HALTEGRUENDE=new Set\(\[([^\]]*)\]\)/.exec(SRC);
    const bekannt = /const BEKANNTE_GRUENDE=new Set\(\[([^\]]*)\]\)/.exec(SRC);
    expect(halte, "HALTEGRUENDE muss lesbar bleiben").toBeTruthy();
    expect(bekannt, "BEKANNTE_GRUENDE muss lesbar bleiben").toBeTruthy();
    expect(halte[1]).toContain('"veraltet"');
    expect(bekannt[1]).toContain('"veraltet"');
  });

  it("der Rejeu hält sie fest und SENDET NICHT — vor dem Selbst-Erledigen-Zweig", () => {
    const i = SRC.indexOf('if(o[key]&&o[key].grund==="veraltet"&&ausstandVerfallAn())continue;');   // G5 : + le Schalter
    const j = SRC.indexOf("if(o[key]&&HALTEGRUENDE.has(o[key].grund)){");
    expect(i, "die O3-Wache muss im Rejeu stehen").toBeGreaterThan(0);
    expect(j).toBeGreaterThan(0);
    expect(i, "sie muss VOR dem Zweig stehen, der zusammenführt und sendet").toBeLessThan(j);
  });

  it("der Rejeu schreibt den Grund auch auf die Platte, nicht nur in den Lauf", () => {
    expect(SRC).toContain('ausstandGrundSetzen(key,"veraltet")');
  });

  it("die Zeile wird nirgends geworfen: kein delete, kein Leeren in der O3-Wache", () => {
    const i = SRC.indexOf("QCM O3 : zu alt → festhalten");
    const teil = SRC.slice(i, i + 700);
    expect(teil).not.toMatch(/delete o\[key\]|ausstandVerwerfen|=\s*\{\}/);
  });
});

// G5 (14.11.2026) : « festhalten » ist NEU, also hinter einem Schalter, AUS.
// AUS ist der Rejeu genau der heutige ; die reine Frage (`ausstandVeraltet`)
// bleibt davon unberuehrt — sie urteilt, sie handelt nicht.
describe("O3 ③b der Schalter offline:ausstand_verfall, AUS", () => {
  it("die Wache im Rejeu fragt den Schalter — und zwar NACH der reinen Frage", () => {
    expect(SRC).toContain('ausstandVeraltet(o[key])&&ausstandVerfallAn()');
    // Die Reihenfolge ist Pflicht: `ausstandVerfallAn()` liest ueber
    // backendFlag.schalterAnGemerkt, und das ruft `ladeKonfig()` — eine
    // ASYNCHRONE Kartenlesung. Bei jedem Rejeu gefragt, faerbte das
    // lib/__tests__/agenten-konf2-S10 rot (gemessen 14.11). Zuerst die reine
    // Frage: der Schalter wird nur beruehrt, wenn eine Zeile wirklich alt ist.
    // Positionen am CODE gemessen, nicht am Kommentar (der nennt beide Namen).
    const code = SRC.slice(SRC.indexOf("async function ausstandSendenIntern"))
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");   // ohne Kommentare: die nennen beide Namen
    const i = code.indexOf("ausstandVeraltet(o[key])");
    const j = code.indexOf("ausstandVerfallAn()");
    expect(i, "die reine Frage muss im Rejeu stehen").toBeGreaterThan(0);
    expect(i, "die reine Frage muss VOR dem Schalter stehen").toBeLessThan(j);
    expect(SRC, "der Schalter darf nicht vor der reinen Frage gefragt werden").not.toContain("if(ausstandVerfallAn()){if(o[key]");
  });
  // Der Schalter wohnt in einem Blatt-Modul (data/ausstandVerfall.js), NICHT in
  // storage.js : 23 baenke doubeln storage.js (vi.mock), und ein neuer Export,
  // den backendFlag.js hier aufruft, zerbricht sie alle (gemessen : 8 rote).
  it("der Schalter wohnt im Blatt-Modul, storage.js LIEST ihn nur", () => {
    expect(SRC).toContain('import { ausstandVerfallAn } from "../data/ausstandVerfall.js"');
    expect(SRC, "kein Schalter-Zustand mehr in storage.js").not.toContain("ausstandVerfallSchalterSetzen");
  });
  it("AUS ist die Vorgabe: ohne Leser haelt nichts fest", async () => {
    const M = await import("../../data/ausstandVerfall.js");
    M._ausstandVerfallFuerBank();
    expect(M.ausstandVerfallAn()).toBe(false);
  });
  it("EIN nur bei « an » — der Leser wird von backendFlag.js gesetzt", async () => {
    const M = await import("../../data/ausstandVerfall.js");
    M.ausstandVerfallSchalterSetzen((k) => k === M.AUSSTAND_VERFALL_SCHALTER);
    expect(M.ausstandVerfallAn()).toBe(true);
    M.ausstandVerfallSchalterSetzen(null);
    expect(M.ausstandVerfallAn()).toBe(false);
    M._ausstandVerfallFuerBank();
  });
  it("der Schalter heisst genau offline:ausstand_verfall und steht in GEMERKTE_SCHALTER", async () => {
    const M = await import("../../data/ausstandVerfall.js");
    expect(M.AUSSTAND_VERFALL_SCHALTER).toBe("offline:ausstand_verfall");
    const B = await import("../../data/backendFlag.js");
    expect(B.GEMERKTE_SCHALTER).toContain("offline:ausstand_verfall");
  });
});

describe("O3 ④ sie sagt dem Menschen auf Deutsch, was zu tun ist", () => {
  it("der Haltegrund hat seinen eigenen Satz, nicht den Rückfall « Kein Netz »", () => {
    const satz = haltGrundSatz("veraltet");
    expect(satz).not.toBe(haltGrundSatz("netz"));
    expect(satz).toContain("zu lange ohne Netz");
    expect(satz).toContain("freigegeben");
  });

  it("ein unbekannter Grund fällt weiter auf den Tunnel zurück — unverändert", () => {
    expect(haltGrundSatz("was-auch-immer")).toBe(haltGrundSatz("netz"));
  });
});
