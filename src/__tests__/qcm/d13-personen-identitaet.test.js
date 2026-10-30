// ============================================================
//  QCM D13 (30.10.2026) — DIE IDENTITÄT DER PERSONEN, IN ETAPPEN.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID D13) : « Identité des
//  personnes ». Antwort, wörtlich : « a) Oui, par étapes ».
//
//  WARUM DAS NICHT NUR ORDNUNG IST. Eine Plan-Zelle nennt ihre Person mit
//  einem TEXT; die Paie findet den Menschen PAR SON NOM
//  (`scripts/v10/balayage/lauf3-namen-formen.mjs` §①). Ein Leerzeichen zu
//  viel in den Stammdaten, und seine Zuschläge fielen (Defekt n°320); eine
//  am 30.09. entfernte Fiche zahlte « 0,00 € » weiter (Szenario S15).
//
//  « PAR ÉTAPES » IST DIE ANTWORT, UND ④ IST IHRE SCHÄRFSTE WACHE. Zwei
//  lebende Fichen mit demselben Namen — der Fall, den der Inhaber unter D14
//  als « doublons » kennt — beantwortet `maByName` mit der ERSTEN. Eine
//  Kennung darauf zu schreiben würde einen Zufall verfestigen, und zwar in
//  der Spalte, an der die Paie hängt. Mehrdeutig und unbekannt gehen darum
//  auf die Liste für die Hand, und Etappe 4 kann nicht schreiben — nicht
//  weil sie es nicht will, sondern weil `--anwenden` dort einen Refus gibt
//  (⑨) und `planStimmt` einen Befehl in einer nicht schreibenden Etappe
//  anhält (⑦).
//
//  DIE AUTORITÄT BLEIBT BEIM HAUS. Wer ein Name ist, sagen `maByName` und
//  `ausgeschiedenerStamm`; diese Bank prüft, dass dieselbe Antwort
//  herauskommt (③, inkl. der Gross-/Kleinschreibung und der Leerzeichen,
//  die n°320 gekostet haben), und dass die einzige NEUE Frage —
//  « ist die Antwort eindeutig ? » — richtig gestellt wird.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ETAPPEN, ETAPPE_JE_FALL, FELDER, etappeVon, personenZellen, lebendeMitNamen,
  urteil, etappenPlan, planStimmt, ohneNamen } from "../../lib/planung/personenIdentitaet.js";
import { argumenteFehler, argumenteLesen, bericht, berichtZeilen, SCHALTER }
  from "../../../scripts/qcm/d13-personen-identitaet.mjs";

const MODUL = readFileSync(fileURLToPath(new URL("../../lib/planung/personenIdentitaet.js", import.meta.url)), "utf8");
const SKRIPT = readFileSync(fileURLToPath(new URL("../../../scripts/qcm/d13-personen-identitaet.mjs", import.meta.url)), "utf8");
const nurCode = (q) => q.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ")
  .replace(/([^:])\/\/.*$/gm, "$1");
const MODUL_CODE = nurCode(MODUL);
const SKRIPT_CODE = nurCode(SKRIPT);

const SD = {
  mitarbeiter: [
    { id: "M1", name: "Jonas Weber" },
    { id: "M2", name: "Lena Schulz" },
    { id: "M3", name: "Mehmet Yilmaz" },
    { id: "M4", name: "Mehmet Yilmaz" },       // D14: zwei Fichen, derselbe Name
    { id: "", name: "Ohne Kennung" },          // eine Fiche ohne id
  ],
  austritte: { A9: { name: "Elena Fischer", datum: "2026-09-30", personalnr: "77" } },
};

/** Eine entfaltete Woche mit einer Personenzeile je Fall. */
const zeile = (perDay) => ({ perDay });
const pd = (o) => ({ funktion: "SIPO", gemeldet: "", abgerechnet: "", auto: "", ...o });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const woche = (zeilen, tag = "02.11-08.11.26") => ({ tag, week: { tag, blocks: [{ pers: zeilen }] } });
const sieben = (tag, wert) => Array.from({ length: 7 }, (_, i) => (i === tag ? wert : leer()));

describe("D13 ① die Etappen sind benannt, geordnet, und nur zwei schreiben", () => {
  it("vier Etappen, in der Reihenfolge der Antwort", () => {
    expect(ETAPPEN.map((e) => e.nr)).toEqual([1, 2, 3, 4]);
    expect(ETAPPEN.map((e) => e.name)).toEqual(["zaehlen", "eindeutige", "ausgeschiedene", "fuer_die_hand"]);
  });
  it("zählen und die Liste für die Hand schreiben NICHT", () => {
    expect(etappeVon(1).schreibt).toBe(false);
    expect(etappeVon(2).schreibt).toBe(true);
    expect(etappeVon(3).schreibt).toBe(true);
    expect(etappeVon(4).schreibt).toBe(false);
    expect(etappeVon(5)).toBe(null);
    expect(etappeVon("2").nr).toBe(2); // die Kommandozeile gibt Zeichenketten
  });
  it("jeder Fall hat genau eine Etappe", () => {
    expect(ETAPPE_JE_FALL).toMatchObject({ eindeutig: 2, ausgeschieden: 3, mehrdeutig: 4, unbekannt: 4 });
    expect(ETAPPE_JE_FALL.hat_schon_kennung).toBe(0);
  });
  it("die zwei Felder einer Zeile tragen ihre Kennung getrennt", () => {
    expect(FELDER).toEqual([{ feld: "gemeldet", kennung: "maId" }, { feld: "abgerechnet", kennung: "abMaId" }]);
  });
});

describe("D13 ② welche Zellen eine Person nennen", () => {
  it("beide Felder einer Zelle werden einzeln gelesen", () => {
    const zellen = personenZellen({ blocks: [{ pers: [zeile(sieben(1, pd({ gemeldet: "Jonas Weber", abgerechnet: "Lena Schulz" })))] }] });
    expect(zellen.map((c) => [c.schluessel, c.feld, c.kennungsFeld, c.name])).toEqual([
      ["b0:t1:p0", "gemeldet", "maId", "Jonas Weber"],
      ["b0:t1:p0", "abgerechnet", "abMaId", "Lena Schulz"],
    ]);
  });
  it("eine Zeile ohne Namen nennt niemanden (auch mit Funktion)", () => {
    expect(personenZellen({ blocks: [{ pers: [zeile(sieben(0, pd({})))] }] })).toEqual([]);
  });
  it("Block, Tag und Zeile stehen im Schlüssel", () => {
    const zellen = personenZellen({ blocks: [
      { pers: [] },
      { pers: [zeile(sieben(0, leer())), zeile(sieben(6, pd({ gemeldet: "Jonas Weber" })))] },
    ] });
    expect(zellen.map((c) => c.schluessel)).toEqual(["b1:t6:p1"]);
    expect(zellen[0]).toMatchObject({ bi: 1, tag: 6, pi: 1 });
  });
  it("eine kaputte Woche nennt niemanden, statt zu fallen", () => {
    for (const w of [null, {}, { blocks: null }, { blocks: [null] }, { blocks: [{ pers: null }] }])
      expect(personenZellen(w)).toEqual([]);
  });
  it("die Kennung, die schon da steht, wird mitgelesen", () => {
    const zellen = personenZellen({ blocks: [{ pers: [zeile(sieben(2, pd({ gemeldet: "Jonas Weber", maId: "M1" })))] }] });
    expect(zellen[0].id).toBe("M1");
  });
});

describe("D13 ③ wer ein Name ist, entscheidet das Haus", () => {
  const u = (o) => urteil({ name: o.name, id: o.id || "" }, SD);
  it("ein eindeutiger lebender Name gibt seine Kennung", () => {
    expect(u({ name: "Jonas Weber" })).toEqual({ fall: "eindeutig", id: "M1" });
  });
  it("die Schreibweise entscheidet nicht — das ist die Lehre von n°320", () => {
    for (const n of ["jonas weber", "  Jonas Weber  ", "JONAS WEBER"])
      expect([n, u({ name: n })]).toEqual([n, { fall: "eindeutig", id: "M1" }]);
  });
  it("ein ausgeschiedener Name kommt aus dem Austritts-Register", () => {
    expect(u({ name: "Elena Fischer" })).toEqual({ fall: "ausgeschieden", id: "A9" });
  });
  it("ein Name, den niemand trägt, bleibt unbekannt", () => {
    expect(u({ name: "Niemand Hier" })).toEqual({ fall: "unbekannt", id: "" });
  });
  it("eine Fiche ohne Kennung ist kein Urteil, sondern ein Fall für die Hand", () => {
    expect(u({ name: "Ohne Kennung" })).toEqual({ fall: "fiche_ohne_kennung", id: "" });
    expect(ETAPPE_JE_FALL.fiche_ohne_kennung).toBe(4);
  });
  it("eine Zelle ohne Namen und eine mit Kennung werden nicht beurteilt", () => {
    expect(u({ name: "" })).toEqual({ fall: "ohne_name", id: "" });
    expect(u({ name: "Jonas Weber", id: "M1" })).toEqual({ fall: "hat_schon_kennung", id: "M1" });
    // Auch eine Kennung, die zu einem ANDEREN Namen gehört, wird nicht
    // beurteilt: sie zu korrigieren wäre ein Überschreiben.
    expect(u({ name: "Lena Schulz", id: "M1" })).toEqual({ fall: "hat_schon_kennung", id: "M1" });
  });
});

describe("D13 ④ mehrdeutig schreibt NIE", () => {
  it("zwei lebende Fichen mit demselben Namen: mehrdeutig, keine Kennung", () => {
    expect(urteil({ name: "Mehmet Yilmaz", id: "" }, SD)).toEqual({ fall: "mehrdeutig", id: "", anzahl: 2 });
    expect(lebendeMitNamen(SD, "mehmet yilmaz").map((m) => m.id)).toEqual(["M3", "M4"]);
  });
  it("gezählt wird mit derselben Rechnung, mit der das Haus vergleicht", () => {
    // `gleicherName = namensSchluessel(a) === namensSchluessel(b)` (format.js),
    // und `namensSchluessel = clean(x).toLowerCase()`, wobei `clean` auch die
    // Leerzeichen IM Namen zusammenzieht. Diese Bank fragt die Gruppierung
    // also nicht anders als `maByName` — genau das war die Lehre von n°320.
    expect(lebendeMitNamen(SD, "  MEHMET   Yilmaz")).toHaveLength(2);
    expect(lebendeMitNamen(SD, " Mehmet Yilmaz ")).toHaveLength(2);
    expect(lebendeMitNamen(SD, "MehmetYilmaz")).toHaveLength(0); // ohne Leerzeichen ist es ein anderer Name
    expect(lebendeMitNamen(SD, "")).toEqual([]);
    expect(lebendeMitNamen(null, "Jonas Weber")).toEqual([]);
  });
  it("in Etappe 2 bekommt ein mehrdeutiger Name keinen Befehl, sondern die Liste", () => {
    const w = [woche([zeile(sieben(0, pd({ gemeldet: "Mehmet Yilmaz" })))])];
    const p = etappenPlan(w, SD, 2);
    expect(p.befehle).toEqual([]);
    expect(p.fuer_die_hand).toEqual([{ woche: "02.11-08.11.26", schluessel: "b0:t0:p0",
      feld: "gemeldet", name: "Mehmet Yilmaz", grund: "mehrdeutig", anzahl: 2 }]);
    expect(p.zaehlung.mehrdeutig).toBe(1);
  });
});

describe("D13 ⑤ eine Kennung, die schon da steht, wird nie überschrieben", () => {
  it("Etappe 2 fasst eine Zelle mit Kennung nicht an", () => {
    const w = [woche([zeile(sieben(0, pd({ gemeldet: "Jonas Weber", maId: "M1" })))])];
    const p = etappenPlan(w, SD, 2);
    expect(p.befehle).toEqual([]);
    expect(p.zaehlung).toMatchObject({ mit_name: 1, hat_schon_kennung: 1, eindeutig: 0 });
  });
  it("die zwei Felder einer Zelle sind getrennt: das leere wird gesetzt, das volle bleibt", () => {
    const w = [woche([zeile(sieben(3, pd({ gemeldet: "Jonas Weber", maId: "M1",
      abgerechnet: "Lena Schulz", abMaId: "" })))])];
    const p = etappenPlan(w, SD, 2);
    expect(p.befehle).toEqual([{ woche: "02.11-08.11.26", schluessel: "b0:t3:p0", bi: 0, tag: 3, pi: 0,
      feld: "abMaId", wert: "M2", name: "Lena Schulz", grund: "eindeutig" }]);
  });
  it("im Quelltext steht kein Schreibweg", () => {
    expect(MODUL_CODE).not.toMatch(/\bsSet\b/);
    expect(MODUL_CODE).not.toMatch(/repositories?\//);
    expect(MODUL_CODE).not.toMatch(/supabase|createClient/i);
  });
});

describe("D13 ⑥ keine Etappe nimmt der nächsten die Arbeit weg", () => {
  const welt = [woche([
    zeile(sieben(0, pd({ gemeldet: "Jonas Weber" }))),        // eindeutig
    zeile(sieben(1, pd({ gemeldet: "Elena Fischer" }))),      // ausgeschieden
    zeile(sieben(2, pd({ gemeldet: "Mehmet Yilmaz" }))),      // mehrdeutig
    zeile(sieben(3, pd({ gemeldet: "Niemand Hier" }))),       // unbekannt
    zeile(sieben(4, pd({ gemeldet: "Lena Schulz", maId: "M2" }))), // schon fertig
  ])];
  it("Etappe 1 zählt alles und schreibt nichts", () => {
    const p = etappenPlan(welt, SD, 1);
    expect(p.zaehlung).toMatchObject({ mit_name: 5, eindeutig: 1, ausgeschieden: 1,
      mehrdeutig: 1, unbekannt: 1, hat_schon_kennung: 1 });
    expect(p.befehle).toEqual([]);
    expect(p.fuer_die_hand.map((h) => h.grund)).toEqual(["mehrdeutig", "unbekannt"]);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("Etappe 2 fasst nur die eindeutigen an", () => {
    const p = etappenPlan(welt, SD, 2);
    expect(p.befehle.map((b) => [b.schluessel, b.feld, b.wert])).toEqual([["b0:t0:p0", "maId", "M1"]]);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("Etappe 3 fasst nur die ausgeschiedenen an", () => {
    const p = etappenPlan(welt, SD, 3);
    expect(p.befehle.map((b) => [b.schluessel, b.feld, b.wert])).toEqual([["b0:t1:p1", "maId", "A9"]]);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("Etappe 4 schreibt nichts und zählt die Liste", () => {
    const p = etappenPlan(welt, SD, 4);
    expect(p.befehle).toEqual([]);
    expect(p.fuer_die_hand).toHaveLength(2);
    expect(planStimmt(p).ok).toBe(true);
  });
  it("die leere Welt ist kein Fehler", () => {
    const p = etappenPlan([], SD, 2);
    expect(p.zaehlung.mit_name).toBe(0);
    expect(planStimmt(p).ok).toBe(true);
  });
});

describe("D13 ⑦ die Probe hält an, wenn etwas nicht passt", () => {
  const plan = (o) => ({ etappe: etappeVon(2), zaehlung: { eindeutig: 1, ausgeschieden: 0 },
    befehle: [{ woche: "w", schluessel: "b0:t0:p0", feld: "maId", wert: "M1", grund: "eindeutig" }],
    fuer_die_hand: [], ...o });
  it("ein Befehl in einer Etappe, die nicht schreiben darf", () => {
    const p = plan({ etappe: etappeVon(4) });
    expect(planStimmt(p).ok).toBe(false);
    expect(planStimmt(p).grund).toMatch(/schreibt nicht/);
  });
  it("ein Befehl ohne Kennung", () => {
    expect(planStimmt(plan({ befehle: [{ woche: "w", schluessel: "x", feld: "maId", wert: "", grund: "eindeutig" }] })).ok).toBe(false);
  });
  it("ein Befehl auf ein anderes Feld", () => {
    expect(planStimmt(plan({ befehle: [{ woche: "w", schluessel: "x", feld: "gemeldet", wert: "M1", grund: "eindeutig" }] })).grund)
      .toMatch(/anderes Feld/);
  });
  it("ein Befehl aus dem falschen Fall", () => {
    expect(planStimmt(plan({ befehle: [{ woche: "w", schluessel: "x", feld: "maId", wert: "A9", grund: "ausgeschieden" }] })).grund)
      .toMatch(/nur « eindeutig »/);
  });
  it("mehr oder weniger Befehle als gezählte Zellen", () => {
    expect(planStimmt(plan({ zaehlung: { eindeutig: 2, ausgeschieden: 0 } })).grund).toMatch(/Befehl\(e\) für 2/);
  });
  it("zwei Befehle auf dieselbe Zelle", () => {
    const b = { woche: "w", schluessel: "b0:t0:p0", feld: "maId", wert: "M1", grund: "eindeutig" };
    expect(planStimmt(plan({ befehle: [b, { ...b }], zaehlung: { eindeutig: 2, ausgeschieden: 0 } })).grund)
      .toMatch(/zwei Befehle/);
  });
  it("kein Plan, keine Etappe", () => {
    expect(planStimmt(null).ok).toBe(false);
    expect(planStimmt({ zaehlung: {}, befehle: [], etappe: null }).ok).toBe(false);
  });
});

describe("D13 ⑧ die Namen sind Daten, keine Anzeige", () => {
  const w = [woche([zeile(sieben(0, pd({ gemeldet: "Jonas Weber" }))),
    zeile(sieben(1, pd({ gemeldet: "Mehmet Yilmaz" })))])];
  it("die Zusammenfassung trägt keinen Namen", () => {
    const kurz = ohneNamen(etappenPlan(w, SD, 2));
    const text = JSON.stringify(kurz);
    for (const n of ["Jonas", "Weber", "Mehmet", "Yilmaz"]) expect([n, text.includes(n)]).toEqual([n, false]);
    expect(kurz.befehle).toEqual([{ woche: "02.11-08.11.26", schluessel: "b0:t0:p0", feld: "maId" }]);
    expect(kurz.fuer_die_hand).toEqual([{ woche: "02.11-08.11.26", schluessel: "b0:t1:p1",
      feld: "gemeldet", grund: "mehrdeutig" }]);
  });
  it("die Zeilen für die Konsole tragen keinen Namen", () => {
    const text = berichtZeilen(bericht(w, SD, 2)).join("\n");
    for (const n of ["Jonas", "Weber", "Mehmet", "Yilmaz"]) expect([n, text.includes(n)]).toEqual([n, false]);
    expect(text).toMatch(/SETZT {2}: 02\.11-08\.11\.26 b0:t0:p0 maId/);
    expect(text).toMatch(/HAND {3}: .*b0:t1:p1 gemeldet · mehrdeutig/);
    expect(text).toMatch(/Probe : stimmt/);
  });
  it("der Befund, der neben den Daten liegt, trägt sie — für die Hand, die korrigiert", () => {
    const b = bericht(w, SD, 2);
    expect(JSON.stringify(b.plan.fuer_die_hand)).toMatch(/Mehmet Yilmaz/);
    expect(b.sicherung).toMatch(/Foto/);
    expect(b.naechster_schritt).toMatch(/eigenes Los/);
  });
});

describe("D13 ⑨ das Werkzeug: Etappe 1 ist der Standard", () => {
  it("ohne --etappe wird gezählt, ohne --anwenden wird nichts geschrieben", () => {
    expect(argumenteLesen(["staging"])).toMatchObject({ welt: "staging", etappe: 1, anwenden: false, vorschau: true });
    expect(argumenteLesen(["staging", "--etappe", "2", "--anwenden"]))
      .toMatchObject({ welt: "staging", etappe: 2, anwenden: true, vorschau: false });
  });
  it("die Zahl der Etappe wird nicht als Welt gelesen", () => {
    expect(argumenteLesen(["--etappe", "3", "production"]).welt).toBe("production");
  });
  it("Etappe 4 mit --anwenden gibt einen Refus MIT GRUND", () => {
    const r = argumenteFehler({ welt: "staging", etappe: 4, anwenden: true });
    expect(r).toMatch(/schreibt nicht/);
    expect(r).toMatch(/Zufall/);
    expect(r).toMatch(/D14/);
  });
  it("Etappe 1 mit --anwenden ebenso", () => {
    expect(argumenteFehler({ welt: "staging", etappe: 1, anwenden: true })).toMatch(/zählt/);
  });
  it("Etappe 2 und 3 dürfen schreiben", () => {
    for (const e of [2, 3]) expect([e, argumenteFehler({ welt: "staging", etappe: e, anwenden: true })]).toEqual([e, null]);
  });
  it("Produktion nur nach der Messung im Staging", () => {
    expect(argumenteFehler({ welt: "production", etappe: 2, anwenden: true })).toMatch(/--produktion-bestaetigt/);
    expect(argumenteFehler({ welt: "production", etappe: 2, anwenden: true, produktionBestaetigt: true })).toBe(null);
    expect(argumenteFehler({ welt: "production", etappe: 4 })).toBe(null); // die Vorschau darf immer
  });
  it("eine unbekannte Etappe und eine unbekannte Angabe werden nicht geschluckt", () => {
    expect(argumenteFehler({ welt: "staging", etappe: 9 })).toMatch(/--etappe muss/);
    expect(argumenteFehler({ welt: "staging", etappe: 2, unbekannt: ["--alles"] })).toMatch(/Unbekannte Angabe/);
    for (const s of SCHALTER) expect(argumenteLesen(["staging", s]).unbekannt).toEqual([]);
  });
  it("das Werkzeug hat keinen eigenen Zugang zu einer Welt", () => {
    expect(SKRIPT_CODE).not.toMatch(/supabase|createClient|SERVICE_ROLE|process\.env/i);
    expect(SKRIPT_CODE).toMatch(/d13-quelle\.mjs/);
  });
  it("die Reihenfolge: Probe, dann Foto, dann schreiben, dann nachzählen", () => {
    const probe = SKRIPT_CODE.indexOf("b.probe.ok");
    const foto = SKRIPT_CODE.indexOf("quelle.sicherung(");
    const schreiben = SKRIPT_CODE.indexOf("quelle.kennungSetzen(");
    const nach = SKRIPT_CODE.lastIndexOf("quelle.wochen(");
    expect(probe).toBeGreaterThan(0);
    expect(probe).toBeLessThan(foto);
    expect(foto).toBeLessThan(schreiben);
    expect(schreiben).toBeLessThan(nach);
    expect(SKRIPT_CODE).toMatch(/if \(!Number\(fotos\)\)[\s\S]{0,160}return 1/);
  });
});
