// ============================================================
//  QCM F9 — « Mode démo global en production : bloquer son activation tant
//  qu'un module lit le nouveau stockage, puis le limiter à l'ancien
//  stockage. » Inhaber-Entscheid 30.10.2026
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md).
//
//  WAS AUF DEM SPIEL STEHT. Die globale Demo lebt von einem Präfix: ab der
//  Fahne liest und schreibt jeder Browser unter `demo:<schlüssel>`, und
//  dieses Präfix wohnt im KV. Ein Schalter `read_from` auf `tables`,
//  `dual` oder `storage` führt die Lesung am KV vorbei — dort gibt es kein
//  `demo:`. Die Demo zeigt dann echte Daten und ändert sie auch.
//
//  GEMESSEN WIRD HIER:
//   ① das Erkennen (`neueSpeicherLeser`) — jeder Wert, jede Form der
//      Karte, auch die Schalter, die NICHT vom Speicher sprechen;
//   ② die Sperre (`demoNeuerSpeicherPruefen`) — sie wirft, und ihr Satz
//      nennt jeden Schalter mit seinem Wert, damit der Master weiß, was er
//      zurückstellen müsste;
//   ③ der Rückfall, wenn die Abfrage scheitert: die geladene Karte
//      entscheidet — belegt sie einen neuen Leser, wird gesperrt; belegt
//      sie keinen, wird durchgelassen (ohne Server scheitert die
//      Aktivierung von selbst, beim Schreiben);
//   ④ die Tür selbst (`globalDemoAktivieren`): sie geht nicht an, und eine
//      LAUFENDE Demo wird von der Sperre nicht gestört (Q2, 03.09.2026).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, istGlobalDemo } from "../../../lib/storage.js";
import {
  neueSpeicherLeser, nurAlterSpeicher, neueSpeicherSatz, schalterName,
  ALTER_SPEICHER, NEUE_SPEICHER_WERTE,
} from "../neuerSpeicher.js";
import { demoNeuerSpeicherPruefen, globalDemoAktivieren, globalDemoStatus, _demoSpeicherWacheFuerBank } from "../global.js";
import { parameterNamen } from "../../../../scripts/v10/lauf4/banc/aufrufer.mjs";

const MASTER = "le propriétaire";

/** Eine Karte, die am Server gelesen würde. */
const serverKarte = (k) => async () => k;
/** Eine Abfrage, die scheitert (kein Netz). */
const keinNetz = async () => { throw new Error("fetch failed"); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ------------------------------------------------------------
//  ① DAS ERKENNEN
// ------------------------------------------------------------
describe("① Welcher Schalter liest den neuen Speicher", () => {
  it("eine leere Karte heißt: alles liest noch das KV", () => {
    expect(neueSpeicherLeser({})).toEqual([]);
    expect(nurAlterSpeicher({})).toBe(true);
    expect(nurAlterSpeicher(null)).toBe(true);
    expect(nurAlterSpeicher(undefined)).toBe(true);
  });

  it("jeder der drei Werte zählt — tables, dual und storage", () => {
    for (const wert of NEUE_SPEICHER_WERTE) {
      expect(neueSpeicherLeser({ "kvs:ln": wert })).toHaveLength(1);
      expect(nurAlterSpeicher({ "kvs:ln": wert })).toBe(false);
    }
    expect(NEUE_SPEICHER_WERTE).not.toContain(ALTER_SPEICHER);
  });

  it("der alte Wert kv zählt nicht, und ein unbekannter Wert auch nicht", () => {
    expect(neueSpeicherLeser({ "kvs:ln": "kv", verwaltung: "kv", irgendwas: "bunt" })).toEqual([]);
  });

  it("die Schalter, die NICHT vom Speicher sprechen, lösen die Sperre nicht aus", () => {
    // `<domaene>:kv` = aus (die Kopie ins KV), `chat:bilanz` = server (eine
    // Rechnung), `<domaene>:cas` = eintrag (die Form des Schreibens).
    const karte = { "notifications:kv": "aus", "chat:bilanz": "server", "dossiers:cas": "eintrag" };
    expect(neueSpeicherLeser(karte)).toEqual([]);
    expect(nurAlterSpeicher(karte)).toBe(true);
  });

  it("die Dateien-Schalter zählen mit, jeder für sich", () => {
    expect(neueSpeicherLeser({ dateien: "storage" })).toHaveLength(1);
    expect(neueSpeicherLeser({ dateien_file: "dual" })).toHaveLength(1);
    expect(neueSpeicherLeser({ dateien_foto: "storage", dateien_file: "kv" })).toHaveLength(1);
  });

  it("die verdrahteten v2-Zweige zählen mit (verwaltung, lohn, chat, ln, kraftstoff, notifications, verlauf)", () => {
    for (const d of ["verwaltung", "lohn", "chat", "ln", "kraftstoff", "notifications", "verlauf"]) {
      expect(neueSpeicherLeser({ [d]: "tables" })).toHaveLength(1);
    }
  });

  it("ein Schalter, den heute niemand kennt, wird dennoch gefunden — keine gepflegte Liste", () => {
    expect(neueSpeicherLeser({ "kvs:ein_morgen_erfundener_bereich": "tables" })).toHaveLength(1);
  });

  it("die Ausgabe ist sortiert und nennt Schalter, Name und Wert", () => {
    const leser = neueSpeicherLeser({ "kvs:zeitbefunde": "tables", dateien: "storage", "kvs:antraege": "dual" });
    expect(leser.map((x) => x.schalter)).toEqual(["dateien", "kvs:antraege", "kvs:zeitbefunde"]);
    expect(leser[1]).toEqual({ schalter: "kvs:antraege", name: "antraege", wert: "dual" });
  });

  it("das Präfix kvs: trägt keine Auskunft und fällt im Namen weg", () => {
    expect(schalterName("kvs:dokumente")).toBe("dokumente");
    expect(schalterName("dateien_foto")).toBe("dateien_foto");
    expect(schalterName("")).toBe("");
  });

  it("Werte, die keine Zeichenkette sind, werden übergangen statt zu werfen", () => {
    expect(neueSpeicherLeser({ a: null, b: 7, c: {}, d: ["tables"], e: "tables" })).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② DER SATZ, DEN DER MASTER LIEST
// ------------------------------------------------------------
describe("② Der Satz nennt, was zurückzustellen ist", () => {
  it("er nennt jeden Schalter mit seinem Wert", () => {
    const satz = neueSpeicherSatz(neueSpeicherLeser({ "kvs:ln": "tables", dateien: "storage" }));
    expect(satz).toContain("dateien = storage");
    expect(satz).toContain("ln = tables");
    expect(satz).toContain("demo:");
    expect(satz).toContain("kv");
  });

  it("ohne Leser gibt es keinen Satz", () => {
    expect(neueSpeicherSatz([])).toBe("");
    expect(neueSpeicherSatz(null)).toBe("");
  });

  it("der Satz ist deutsch", () => {
    const satz = neueSpeicherSatz(neueSpeicherLeser({ "kvs:ln": "tables" }));
    expect(satz).toContain("Die globale Demo bleibt aus");
    expect(satz).not.toMatch(/\b(the|stockage|nouveau)\b/i);
  });
});

// ------------------------------------------------------------
//  ③ DIE SPERRE UND IHR RÜCKFALL
// ------------------------------------------------------------
describe("③ Die Sperre", () => {
  it("alles am KV: sie schweigt und nennt die Quelle Server", async () => {
    const r = await demoNeuerSpeicherPruefen({ karte: serverKarte({ "kvs:ln": "kv" }) });
    expect(r.leser).toEqual([]);
    expect(r.quelle).toBe("server");
  });

  it("ein Modul am neuen Speicher: sie wirft, mit dem Namen des Schalters", async () => {
    await expect(demoNeuerSpeicherPruefen({ karte: serverKarte({ "kvs:zeitbefunde": "tables" }) }))
      .rejects.toThrow(/zeitbefunde = tables/);
  });

  it("die Abfrage scheitert, die geladene Karte belegt einen neuen Leser: gesperrt", async () => {
    await expect(demoNeuerSpeicherPruefen({ karte: keinNetz, geladen: () => ({ dateien: "storage" }) }))
      .rejects.toThrow(/dateien = storage/);
  });

  it("die Abfrage scheitert, die geladene Karte ist leer: durchgelassen, Quelle « geladen »", async () => {
    const r = await demoNeuerSpeicherPruefen({ karte: keinNetz, geladen: () => ({}) });
    expect(r.leser).toEqual([]);
    expect(r.quelle).toBe("geladen");
  });

  it("scheitern beide, wird nicht geworfen — ohne Server scheitert die Aktivierung von selbst", async () => {
    const r = await demoNeuerSpeicherPruefen({
      karte: keinNetz, geladen: () => { throw new Error("kein Speicher"); } });
    expect(r.leser).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ④ DIE TÜR
// ------------------------------------------------------------
describe("④ Die globale Demo geht nicht an, solange ein Modul den neuen Speicher liest", () => {
  it("die Fahne bleibt unten und nichts wird fotografiert", async () => {
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-1", name: "Muster" }] });
    await sSet("state:eventlog", []);
    //  FEHLER 55 (31.10.2026) — DIE KARTE KOMMT NEBEN DER TÜR HEREIN, NICHT
    //  ALS DRITTER PARAMETER. Ein dritter Parameter an `globalDemoAktivieren`
    //  hat den Rejeu von M4 umgelegt: `argumenteNachSignatur`
    //  (banc/aufrufer.mjs:1277) konnte den Namen aus keinem Drehbuch füllen,
    //  der Spieler fiel auf `modus: "objet"` zurück, und die Tür bekam EIN
    //  Objekt — `rolle` war `undefined` und `nurMaster` wies ab, lange vor
    //  dieser Sperre. Die Klausel prüft unverändert DIE TÜR; nur der Weg der
    //  Karte ist der des Hauses (`_readFromFuerBank`-Idiom).
    _demoSpeicherWacheFuerBank({ karte: serverKarte({ "kvs:zeitbefunde": "tables" }) });
    await expect(globalDemoAktivieren(MASTER, "master")).rejects.toThrow(/zeitbefunde = tables/);
    expect(istGlobalDemo()).toBe(false);
    const stand = await globalDemoStatus();
    expect(stand && stand.aktiv).toBeFalsy();
    // Kein Branchen im Journal: die Entscheidung ist nie gefallen.
    expect((MEM["state:eventlog"] || []).map((e) => e.aktion)).not.toContain("demo_global_an");
    _demoSpeicherWacheFuerBank(null);
  });

  //  FEHLER 55 · DIE TÜR BEHÄLT IHRE ZWEI STELLUNGSGEBUNDENEN PARAMETER.
  //  Diese Klausel ist der Wächter des Rückfalls, und sie ist nicht nach
  //  Augenschein gesetzt: der Rejeu von M4 (`m4-rejeu-des-presumes`) füllt die
  //  Parameternamen der Tür aus der Sitzung (`akteur`, `rolle` —
  //  banc/aufrufer.mjs:871 und :875) und aus dem Drehbuch. Ein dritter Name,
  //  den kein Drehbuch kennt, lässt `argumenteNachSignatur` abtreten (:1277),
  //  und der Spieler ruft die Tür dann als OBJEKT (:3146): `rolle` ist
  //  `undefined`, `nurMaster` wirft, und die Sperre hier wird nie erreicht.
  //  Wer der Tür wieder einen Parameter anhängt, macht `m4-rejeu` rot — diese
  //  Zeile sagt es ihm vorher, in der Datei, in der er arbeitet.
  //  AUFLAGE (31.10.2026) — DIE KLAUSEL LIEST DIE PARAMETERLISTE, NICHT
  //  `Function.length` UND KEIN MUSTER AUF DEN ROHTEXT. Zwei Gründe, beide
  //  gemessen:
  //   ① `length` ZÄHLT NUR BIS ZUM ERSTEN PARAMETER MIT VORGABE. Für
  //     `(akteur, rolle, speicherWache = {})` gibt es ebenfalls 2, also genau
  //     für den Zusatz, der den Rejeu umlegt. Die Zeile allein hätte den Fall
  //     durchgelassen; gefangen hat ihn bisher nur das Muster darunter.
  //   ② Das Muster fing ihn, war aber an die SCHREIBWEISE gebunden: ein
  //     Zeilenumbruch zwischen den zwei Parametern — der an der Tür nichts
  //     ändert — machte es rot und sagte dabei „die Tür nimmt drei
  //     Parameter". Ein Wächter, der beim Umformatieren falsch anklagt,
  //     wird abgeschaltet, und dann hütet er nichts mehr.
  //  `parameterNamen` ist DER LESER DES SPIELERS SELBST (banc/aufrufer.mjs):
  //  dieselbe Liste, die `argumenteNachSignatur` zu füllen versucht. Bank und
  //  Aufrufer können so nicht auseinanderlaufen — und die Klausel prüft die
  //  NAMEN, was strenger ist als jede Zählung.
  it("die Tür nimmt zwei stellungsgebundene Parameter, nicht drei", () => {
    expect(parameterNamen(globalDemoAktivieren)).toEqual(["akteur", "rolle"]);
    // Und der Beleg, warum nicht `length`: sie sieht einen dritten Parameter
    // mit Vorgabe NICHT. Steht hier als Zeuge, damit niemand zurückbaut.
    function zeuge(akteur, rolle, speicherWache = {}) { return [akteur, rolle, speicherWache]; }
    expect(zeuge.length).toBe(2);
    expect(parameterNamen(zeuge)).toEqual(["akteur", "rolle", "speicherWache"]);
  });
});
