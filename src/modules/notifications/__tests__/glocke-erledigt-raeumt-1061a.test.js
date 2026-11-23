// n°1061-a · « la cloche s'éteint quand l'élément est erledigt » (ordre du propriétaire, 23.11.2026).
// Clé NEUVE `glocke:erledigt_raeumt_1123`, AUS. Pour chaque famille : AUS = aujourd'hui (la cloche reste) ;
// AN = la cloche de l'élément part quand il devient erledigt, et la cloche d'un AUTRE élément reste.
// ROUGE sur 007d46ec30 (module erledigtRaeumt absent, aucun retrait), VERT avec le correctif.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { klaerungRepository } from "../../ln/klaerung.js";
import { befundRepository, _befundGlockenRuhe } from "../../statistik/befunde.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../../unterkunft/repository.js";
import { _ukGlockenRuhe } from "../../unterkunft/glockenReihe.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { nachPhasen } from "../../kraftstoff/logic.js";
import { lohnKlaerungRepository } from "../../lohn/klaerung.js";

const KEY = "glocke:erledigt_raeumt_1123";
const karte = (an) => _readFromFuerBank(an ? { [KEY]: "an" } : {});
const offen = async (drole, typ, re = null) => (await notificationsRepository.list({ art: "dispo", drole }))
  .filter((n) => n.typ === typ && !n.zurueckgezogen_am && (!re || re.test(`${n.titel || ""} ${n.text || ""}`)));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); karte(false); });
afterEach(() => { karte(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("n°1061-a · l'id stable (cause 1)", () => {
  it("le module, la clé, === an seulement", async () => {
    const M = await import("../erledigtRaeumt.js");
    expect(M.GLOCKE_ERLEDIGT_SCHALTER).toBe(KEY);
    karte(true); expect(M.glockeErledigtRaeumtAn()).toBe(true);
    for (const v of ["aus", "", "AN", "ein", true]) { _readFromFuerBank({ [KEY]: v }); expect(M.glockeErledigtRaeumtAn()).toBe(false); }
  });
  it("gx:<typ>:<an>:<ref> quand la cloche nomme un élément ; null sinon (l'id aléatoire reste)", async () => {
    const { stabileGlockeId } = await import("../erledigtRaeumt.js");
    expect(stabileGlockeId({ typ: "dokument", an: "dispo:lnb", ziel: { view: "ln", dokumentId: "d-7" } })).toBe("gx:dokument:dispo:lnb:dokumentId=d-7");
    expect(stabileGlockeId({ typ: "ln_x", an: "dispo:lnb", ziel: { view: "ln", weekTag: "W48", bi: 2, tag: 0 } })).toBe("gx:ln_x:dispo:lnb:weekTag=W48|bi=2|tag=0");
    expect(stabileGlockeId({ typ: "statistik_zuordnungen_zurueck", an: "dispo:statistiker", ziel: { view: "statistik" } })).toBe(null);
    expect(stabileGlockeId({ typ: "x", an: "dispo:a", ziel: { view: "v", tag: 3 } })).toBe(null);   // un jour seul ne nomme pas une Schicht
    expect(stabileGlockeId({ typ: "x", an: "dispo:a" })).toBe(null);
  });
  it("ohneKvMeldung (le chemin prod : notifications=tables, notifications:kv=aus) prend l'id stable sous AN, l'aléatoire sous AUS", () => {
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toMatch(/function ohneKvMeldung\(n\) \{\n  return \{\n    id: \(glockeErledigtRaeumtAn\(\) && stabileGlockeId\(n\)\) \|\| "nx-" \+ Date\.now\(\)/);
  });
});

describe("n°1061-a · Aufgabe : « Neue Aufgabe zugewiesen » part quand la tâche est erledigt/geprüft/storniert", () => {
  const neu = (titel) => koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel, prioritaet: "wichtig",
    deadline: "2026-11-30T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "Test Chefin" });
  beforeEach(() => setVerlaufAkteur({ name: "Test Chefin", rolle: "Geschäftsführung" }));
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const a = await neu("T1061 Aufgabe A"); await neu("T1061 Aufgabe B");
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061 Aufgabe A/)).length).toBe(1);
    await koordinationRepository.todoStatus({ id: a.id, status: "erledigt", wer: "Einsatzleitung", rolle: "einsatzleiter" });
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061 Aufgabe A/)).length).toBe(an ? 0 : 1);
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061 Aufgabe B/)).length).toBe(1);
  });
});

describe("n°1061-a · LN-Klärung : la question part à la réponse, question et réponse partent à la clôture", () => {
  const frage = (tag) => klaerungRepository.fragen({ ref: { weekTag: "23.11-29.11.26", bi: 0, tag }, baustelle: `T1061-BAU-${tag}`, frage: "Nacht?" }, "LN-Management");
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const k = await frage(1); await frage(2);
    expect((await offen("einsatzleiter", "ln_klaerung", /T1061-BAU-1/)).length).toBe(1);
    await klaerungRepository.antworten(k.id, "Ja, ganze Nacht.", "Einsatzleitung");
    expect((await offen("einsatzleiter", "ln_klaerung", /Klärung zur Schicht T1061-BAU-1/)).length).toBe(an ? 0 : 1);
    expect((await offen("lnb", "ln_klaerung", /T1061-BAU-1/)).length).toBe(1);
    await klaerungRepository.abschliessen(k.id, "Nacht bestätigt.", "LN-Management");
    expect((await offen("lnb", "ln_klaerung", /Antwort der Einsatzleitung — T1061-BAU-1/)).length).toBe(an ? 0 : 1);
    expect((await offen("einsatzleiter", "ln_klaerung", /Klärung zur Schicht T1061-BAU-2/)).length).toBe(1);   // l'autre question reste
  });
});

describe("n°1061-a · Statistik : la cloche d'un Befund part quand il est abgeschlossen", () => {
  const BEFUND = (titel) => ({ baustelle: "T1061-NORD", titel, beschreibung: "x", besitzerRolle: "verwaltung", frist: "2026-12-10",
    nachweis: "Eine Position storniert.", betrag: 100, vorherWert: -200, monat: "2026-11", belege: [{ art: "kostenposition", id: "KP-" + titel }],
    ursacheArt: "bestaetigt" });
  beforeEach(() => setVerlaufAkteur({ name: "Test", rolle: "Statistiker", drole: "statistiker" }));
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const b = await befundRepository.befundAnlegen(BEFUND("A1061"), "Test"); await befundRepository.befundAnlegen(BEFUND("B1061"), "Test");
    await _befundGlockenRuhe();
    expect((await offen("verwaltung", "statistik_befund", /Befund T1061-NORD: A1061/)).length).toBe(1);
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: 0, grund: "korrigiert", akteur: "Test" });
    await _befundGlockenRuhe();
    expect((await offen("verwaltung", "statistik_befund", /Befund T1061-NORD: A1061/)).length).toBe(an ? 0 : 1);
    expect((await offen("verwaltung", "statistik_befund", /Befund T1061-NORD: B1061/)).length).toBe(1);
  });
});

describe("n°1061-a · Unterkunft : « zugeordnet » part quand la Zuordnung est beendet", () => {
  beforeEach(() => setVerlaufAkteur({ name: "T1061", rolle: "Unterkunft" }));
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const u = await U.anlegen({ name: "T1061 Haus", adresse: "Teststr. 1", plaetze: 6, kostenMonat: 900 }, "T1061");
    const z1 = await Z.anlegen({ unterkunftId: u.id, baustelle: "T1061-B1", von: "2026-11-01", geplant: 2 }, "T1061");
    await Z.anlegen({ unterkunftId: u.id, baustelle: "T1061-B2", von: "2026-11-01", geplant: 2 }, "T1061");
    await _ukGlockenRuhe();
    expect((await offen("unterkunft", "unterkunft_zuordnung_geaendert", /T1061-B1/)).length).toBe(1);
    await Z.beenden(z1.id, "2026-11-20", "T1061", "Bauphase vorbei");
    await _ukGlockenRuhe();
    expect((await offen("unterkunft", "unterkunft_zuordnung_geaendert", /T1061-B1/)).length).toBe(an ? 0 : 1);
    expect((await offen("einsatzleiter", "unterkunft_zuordnung_geaendert", /T1061-B1/)).length).toBe(an ? 0 : 1);
    expect((await offen("unterkunft", "unterkunft_zuordnung_geaendert", /T1061-B2/)).length).toBe(1);
  });
});

describe("n°1061-a · Tankbeleg : « eingereicht — bitte prüfen » part quand le Beleg est geprüft", () => {
  const MA = (n) => ({ id: "ma-t1061-" + n, name: "Testa Muster " + n });
  const reichEin = async (ma) => {
    const a = await kraftstoffRepository.einreichen({ maId: ma.id, name: ma.name, zielAdresse: "Speyer", km: 50, betragGeschaetzt: 8 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 7, notiz: "T1061", bearbeiter: "Kraftstoff" });
    const tx = (await kraftstoffRepository.uebersicht(ma.id)).anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ma.id, transaktionId: tx.id, dateiId: "f-" + ma.id, belegBetrag: 7 });
    return a.id;
  };
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const a1 = await reichEin(MA(1)); await reichEin(MA(2));
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).length).toBe(2);
    const karteA1 = nachPhasen((await kraftstoffRepository.leitstand()).anfragen).beleg_erhalten.find((x) => x.id === a1);
    await kraftstoffRepository.belegPruefen({ belegId: karteA1.beleg.id, bearbeiter: "Kraftstoff-Manager" });
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).length).toBe(an ? 1 : 2);
  });
});

// PAIE (M3 relit) : retrait de cloche SEUL — aucun montant, aucun statut de cas, aucune écriture.
describe("n°1061-a · Lohn-Klärung : la question part à la réponse, question et réponse partent à geklärt", () => {
  const anlegen = (name) => lohnKlaerungRepository.anlegen({ name, monat: "2026-11", schicht: "Teststadt · 2026-11-12", grund: "T1061 ohne Nachweis" }, "Lohnbüro");
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const f = await anlegen("Testa Muster"); const g = await anlegen("Probe Beispiel");
    await lohnKlaerungRepository.fragen(f.id, "Nachweis dabei?", "Lohnbüro"); await lohnKlaerungRepository.fragen(g.id, "Nachweis dabei?", "Lohnbüro");
    expect((await offen("einsatzleiter", "lohn_klaerung", /Testa Muster/)).length).toBe(1);
    await lohnKlaerungRepository.antworten(f.id, "Ja.", "Einsatzleitung");
    expect((await offen("einsatzleiter", "lohn_klaerung", /Testa Muster/)).length).toBe(an ? 0 : 1);
    expect((await offen("lohn", "lohn_klaerung", /Antwort der Einsatzleitung — Testa Muster/)).length).toBe(1);
    await lohnKlaerungRepository.geklaert(f.id, "bezahlt", "Lohnbüro");
    expect((await offen("lohn", "lohn_klaerung", /Antwort der Einsatzleitung — Testa Muster/)).length).toBe(an ? 0 : 1);
    expect((await offen("einsatzleiter", "lohn_klaerung", /Probe Beispiel/)).length).toBe(1);   // l'autre cas garde sa question
    const fall = (await lohnKlaerungRepository.liste()).find((x) => x.id === f.id);
    expect(fall.status).toBe("geklärt");   // le cas lui-même : inchangé par la clé
  });
});

// Point 3 : les cloches ANCIENNES (posées sous AUS, id aléatoire ou déjà stable) — le balai MANUEL, sous AN seulement.
describe("n°1061-a · le balai « Erledigte aufräumen » juge les familles n°1061 (AN), rien de plus sous AUS", () => {
  const MA = (n) => ({ id: "ma-t1061b-" + n, name: "Probe Beispiel " + n });
  const reichEin = async (ma) => {
    const a = await kraftstoffRepository.einreichen({ maId: ma.id, name: ma.name, zielAdresse: "Speyer", km: 50, betragGeschaetzt: 8 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 7, notiz: "T1061", bearbeiter: "Kraftstoff" });
    const tx = (await kraftstoffRepository.uebersicht(ma.id)).anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ma.id, transaktionId: tx.id, dateiId: "f-" + ma.id, belegBetrag: 7 });
    return a.id;
  };
  const pruefe = async (aId) => { const k = nachPhasen((await kraftstoffRepository.leitstand()).anfragen).beleg_erhalten.find((x) => x.id === aId); await kraftstoffRepository.belegPruefen({ belegId: k.beleg.id, bearbeiter: "Kraftstoff-Manager" }); };
  const besen = async (drole) => { setVerlaufAkteur({ name: "Test", drole: "master" }); const { aufraeumenAusfuehren } = await import("../aufraeumen.js"); return aufraeumenAusfuehren(await notificationsRepository.list({ art: "dispo", drole })); };

  it("Tankbeleg sans id (posé sous AUS) : un Beleg encore à prüfen → la famille reste ; plus aucun → elle part (AN). AUS : le balai n'y touche pas", async () => {
    const a1 = await reichEin(MA(1)); const a2 = await reichEin(MA(2));   // sous AUS : ids aléatoires
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).some((n) => String(n.id).startsWith("tankbeleg-"))).toBe(false);
    await pruefe(a1);
    karte(true); await besen("kraftstoff");
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).length).toBe(2);   // a2 attend encore : on ne sait pas laquelle est laquelle → aucune ne part
    karte(false); await pruefe(a2); await besen("kraftstoff");
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).length).toBe(2);   // AUS : le balai d'aujourd'hui ne connaît pas la famille
    karte(true); const r = await besen("kraftstoff");
    expect((await offen("kraftstoff", "tankbeleg_eingereicht")).length).toBe(0);
    expect(r.familien).toContain("Tankbelege — geprüft");
  });
  it("Aufgabe close sous AUS : sa cloche (id stable aufgabe-zugewiesen) part au balai sous AN ; celle d'une tâche ouverte reste", async () => {
    setVerlaufAkteur({ name: "Test Chefin", rolle: "Geschäftsführung" });
    const neu = (titel) => koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel, prioritaet: "wichtig", deadline: "2026-11-30T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "Test Chefin" });
    const a = await neu("T1061B Aufgabe A"); await neu("T1061B Aufgabe B");
    await koordinationRepository.todoStatus({ id: a.id, status: "erledigt", wer: "Einsatzleitung", rolle: "einsatzleiter" });   // AUS : la cloche reste
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061B Aufgabe A/)).length).toBe(1);
    karte(true); await besen("einsatzleiter");
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061B Aufgabe A/)).length).toBe(0);
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061B Aufgabe B/)).length).toBe(1);
  });
});

// R1 (M3, k97p 9eyr) : une tâche VERWORFEN est réglée elle aussi — sa cloche « Neue Aufgabe zugewiesen » part (AN), comme l'Erinnerung.
describe("n°1061-a · R1 — Aufgabe verworfen : « Neue Aufgabe zugewiesen » part aussi", () => {
  const neu = (titel) => koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel, prioritaet: "wichtig",
    deadline: "2026-11-30T00:00:00.000Z", quelle: "zugewiesen", zugewiesenVon: "Test Chefin" });
  beforeEach(() => setVerlaufAkteur({ name: "Test Chefin", rolle: "Geschäftsführung" }));
  for (const [modus, an] of [["AUS", false], ["AN", true]]) it(`${modus}`, async () => {
    karte(an);
    const a = await neu("T1061V Aufgabe A"); await neu("T1061V Aufgabe B");
    await koordinationRepository.todoStatus({ id: a.id, status: "verworfen", wer: "Test Chefin", rolle: "chefin", grund: "doppelt angelegt" });
    const t = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === a.id);
    expect(t.status).toBe("verworfen");
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061V Aufgabe A/)).length).toBe(an ? 0 : 1);
    expect((await offen("einsatzleiter", "aufgabe_zugewiesen", /T1061V Aufgabe B/)).length).toBe(1);
  });
  it("le balai (AN) juge aussi verworfen réglé", async () => {
    const { offeneFakten1061 } = await import("../aufraeumen.js");
    const a = await neu("T1061V Aufgabe C");
    await koordinationRepository.todoStatus({ id: a.id, status: "verworfen", wer: "Test Chefin", rolle: "chefin", grund: "doppelt angelegt" });
    karte(true);
    expect((await offeneFakten1061()).fakten.has(`aufgabe-zugewiesen:${a.id}`)).toBe(false);
  });
});
