// ============================================================
//  30.10.2026 · K1-URLAUB-JAHR — AUDIT 18-H1 und 18-H4, FRIST 01.01.2027.
//
//  18-H1 (gemessen gegen die echte Funktion): ein Konto
//  {jahr 2026, anspruch 24, genommen 10, uebertrag 3, genommenJahre {2027: 2}}
//  ging durch `jahresUebergang(k, 2027)` mit `uebertrag 3` ins neue Jahr. Der
//  Übertrag aus 2025, am 01.04.2026 schon verfallen, galt wieder bis zum
//  31.03.2027 (Rest 25), die 14 Resttage aus 2026 fehlten ganz, und die
//  Liste zeigte vor dem Öffnen der Akte 22 — zwei Wahrheiten für ein Konto.
//
//  18-H4: ein Konto OHNE Tasche blieb im Vorjahr stehen. Am 01.02.2027 las
//  der Mitarbeiter „Urlaubsanspruch 2026 · Rest 14“, der Anspruch 2027
//  entstand nie, und nur das Öffnen der Akte (mit Tasche) buchte einen
//  Jahreswechsel. Es gab keinen Lauf für alle Konten.
//
//  DIE REGEL, wie der Bericht sie verlangt: beim Wechsel in ein späteres Jahr
//  wird der Übertrag aus dem Rest des Vorjahres am 31.12. berechnet
//  (`max(0, urlaubRest(Vorjahr))`, also ohne den dann verfallenen alten
//  Übertrag), der alte Übertrag bleibt im Konto (`uebertragJahre`) und im
//  Verlauf stehen, und die Anzeige rechnet mit derselben Funktion wie die
//  Buchung. Offen beim Inhaber (RENDU): Verfallsdatum des Übertrags und
//  Verbrauchsreihenfolge, Teilzeit, anteiliger Anspruch.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { jahresUebergang, urlaubRest, urlaubRestAnzeige, urlaubKontoAnzeige } from "../logic.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Der Knopf ist eine NEUE Datei: lazy geladen, damit der Banc auf ad11ace5f
// Test für Test rot wird (und nicht als Ganzes am fehlenden Import scheitert).
const lies = (rel) => { try { return readFileSync(new URL(rel, import.meta.url), "utf8"); } catch { return ""; } };
const JSX = lies("../components/VerwaltungBereich.jsx");
const HOOKS = lies("../hooks.js");
const KNOPF = lies("../components/UrlaubJahreswechselKnopf.jsx");
const knopfModul = () => import("../components/UrlaubJahreswechselKnopf.jsx").then((m) => m.default);
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const FEB_2027 = new Date("2027-02-01T09:00:00");
const APR_2027 = new Date("2027-04-01T09:00:00");
const BELEG_H1 = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3, genommenJahre: { 2027: 2 } });
const BELEG_H4 = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3 });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
const spurenFuer = async (maId) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

describe("18-H1 · der Übertrag kommt aus dem Rest des Vorjahres", () => {
  it("der Beleg des Berichts: Übertrag 14 statt 3, Rest am 01.02.2027 36 statt 25", () => {
    const u = jahresUebergang(BELEG_H1(), 2027);
    expect(u.konto.jahr).toBe(2027);
    expect(u.konto.genommen, "die zwei Januartage aus der Tasche").toBe(2);
    expect(u.konto.uebertrag, "24 − 10 aus 2026; der verfallene Übertrag 2025 zählt nicht").toBe(14);
    expect(urlaubRest(u.konto, FEB_2027)).toBe(24 + 14 - 2);
    // QCM U2 (DELTA) : ab 01.04.2027 verfällt der Übertrag nur nach dem Hinweis im Konto.
    expect(urlaubRest(u.konto, APR_2027), "ohne Hinweis verfällt nichts").toBe(36);
    expect(urlaubRest({ ...u.konto, uebertragHinweise: { 2027: "2027-01-10" } }, APR_2027), "mit Hinweis verfällt der Übertrag").toBe(22);
  });

  it("eine Wahrheit: die Liste vor dem Öffnen der Akte rechnet wie die Buchung", () => {
    const k = BELEG_H1();
    const u = jahresUebergang(k, 2027);
    expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(urlaubRest(u.konto, FEB_2027, 24));
    expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(36);
  });

  it("der alte Übertrag lebt nicht auf, er steht im Konto als Verlauf", () => {
    const k = { jahr: 2026, anspruch: 24, genommen: 24, uebertrag: 3 };
    const u = jahresUebergang(k, 2027);
    expect(u.konto.uebertrag, "Rest 2026 ist 0, die 3 aus 2025 sind verfallen").toBe(0);
    expect(u.konto.uebertragJahre[2026], "der alte Wert ist abgelegt").toBe(3);
    expect(urlaubRest(u.konto, FEB_2027)).toBe(24);
  });

  it("ein Minus im Vorjahr wird kein negativer Übertrag", () => {
    expect(jahresUebergang({ jahr: 2026, anspruch: 24, genommen: 27 }, 2027).konto.uebertrag).toBe(0);
  });

  it("ohne Eintrag gilt der Anspruch aus dem Vertrag auch für den Rest des Vorjahres", () => {
    const k = { jahr: 2026, genommen: 5 };
    expect(jahresUebergang(k, 2027, { standard: 24 }).konto.uebertrag).toBe(19);
    expect(urlaubRestAnzeige(k, FEB_2027, 24).wert, "24 Anspruch 2027 + 19 Übertrag").toBe(43);
  });

  it("von Krank mit AU verdrängte Urlaubstage des Vorjahres gehen in den Übertrag", () => {
    const tageListe = ["2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12"];
    const k = { jahr: 2026, anspruch: 24, genommen: 5,
      gebuchteAntraege: { "A-K1-AU": { tage: 5, tageListe, von: "2026-06-08", bis: "2026-06-12" } } };
    const belegt = { "2026-06-10": "Krank" };
    expect(jahresUebergang(k, 2027, { belegtDurch: belegt }).konto.uebertrag).toBe(20);
  });

  it("Rückweg: zurück ins Vorjahr gibt genommen, Tasche und Übertrag von vorher", () => {
    const k = BELEG_H1();
    const zurueck = jahresUebergang(jahresUebergang(k, 2027).konto, 2026).konto;
    expect(zurueck.jahr).toBe(2026);
    expect(zurueck.genommen).toBe(10);
    expect(zurueck.uebertrag).toBe(3);
    expect(+zurueck.genommenJahre[2027]).toBe(2);
  });

  it("idempotent: ein zweiter Wechsel ins selbe Jahr ändert nichts", () => {
    const u = jahresUebergang(BELEG_H1(), 2027);
    const zwei = jahresUebergang(u.konto, 2027);
    expect(zwei.gewechselt).toBeFalsy();
    expect(zwei.konto).toBe(u.konto);
  });
});

describe("18-H4 · kein Konto bleibt im Vorjahr stehen", () => {
  it("der Beleg des Berichts: ohne Tasche zeigt der 01.02.2027 2027, Rest 38 statt 14", () => {
    const k = BELEG_H4();
    const a = urlaubKontoAnzeige(k, FEB_2027);
    expect(a.konto.jahr, "das Konto wird in 2027 gezeigt").toBe(2027);
    expect(a.konto.genommen, "die 10 Tage gehören zu 2026").toBe(0);
    expect(a.konto.uebertrag).toBe(14);
    expect(urlaubRestAnzeige(k, FEB_2027, 24).wert).toBe(24 + 14);
    expect(k.jahr, "die Anzeige schreibt nichts").toBe(2026);
  });

  it("ein Konto, das ein Jahr übersprungen hat, rechnet Jahr für Jahr", () => {
    const u = jahresUebergang({ jahr: 2025, anspruch: 24, genommen: 20, genommenJahre: { 2026: 4 } }, 2027);
    // 2025: Rest 4 → Übertrag 2026 (verfällt 01.04.2026); 2026: 24 − 4 = 20 → Übertrag 2027.
    expect(u.konto.jahr).toBe(2027);
    expect(u.konto.uebertrag).toBe(20);
    expect(u.konto.genommen).toBe(0);
  });

  it("die Akte ohne Tasche bucht den Wechsel einmal, mit Übertrag im Verlauf", async () => {
    const MA = "P-K1-H4-AKTE";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
    const a = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
    const b = await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(k.jahr).toBe(2027);
    expect(k.uebertrag).toBe(14);
    expect(+k.genommen).toBe(0);
    expect(a.gewechselt).toBe(true);
    expect(b.gewechselt, "der zweite Aufruf schreibt nichts").toBeFalsy();
    const w = (await spurenFuer(MA)).filter((e) => e.aktion === "urlaub_jahreswechsel");
    expect(w.length).toBe(1);
    expect(w[0].details.uebertragAlt).toBe(3);
    expect(w[0].details.uebertragNeu).toBe(14);
  });

  it("der Jahreslauf für alle (über die bestehende Tür, Konto für Konto): jedes alte Konto einmal, aktuelle bleiben", async () => {
    // DELTA ROT 6525456155 ①: keine neue Schreibtür — der Knopf ruft `urlaubJahrUebernehmen` je Konto.
    await verwaltungRepository.urlaubSpeichern("P-K1-ALLE-A", { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubSpeichern("P-K1-ALLE-B", { anspruch: 12, genommen: 2, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubSpeichern("P-K1-ALLE-C", { anspruch: 24, genommen: 1, uebertrag: 5, jahr: 2027 }, "Verwaltung");
    const lauf = async () => { const out = []; for (const [maId, opts] of [["P-K1-ALLE-A", { standard: 24 }], ["P-K1-ALLE-B", { standard: 12 }], ["P-K1-ALLE-C", { standard: 24 }]]) {
      const r = await verwaltungRepository.urlaubJahrUebernehmen(maId, 2027, "Verwaltung", opts); if (r.gewechselt) out.push(maId); } return out; };
    expect((await lauf()).sort()).toEqual(["P-K1-ALLE-A", "P-K1-ALLE-B"]);
    const S = (await verwaltungRepository.uebersicht()).urlaubKonto;
    expect([S["P-K1-ALLE-A"].jahr, S["P-K1-ALLE-A"].uebertrag]).toEqual([2027, 14]);
    expect([S["P-K1-ALLE-B"].jahr, S["P-K1-ALLE-B"].uebertrag]).toEqual([2027, 10]);
    expect(S["P-K1-ALLE-C"], "schon in 2027: unberührt").toMatchObject({ jahr: 2027, genommen: 1, uebertrag: 5 });
    expect((await lauf()).length, "idempotent").toBe(0);
    expect((await spurenFuer("P-K1-ALLE-A")).filter((e) => e.aktion === "urlaub_jahreswechsel").length).toBe(1);
  });

  it("das Formular, das nur das Jahr ändert, nimmt den Übertrag mit und nicht die alten Tage", async () => {
    const MA = "P-K1-H4-FORM";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2026 }, "Verwaltung");
    const k = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 10, uebertrag: 3, jahr: 2027,
      basis: { anspruch: 24, genommen: 10, uebertrag: 3 } }, "Verwaltung");
    expect([k.jahr, +k.genommen, k.uebertrag]).toEqual([2027, 0, 14]);
  });

  it("das Formular rechnet den Übertrag mit denselben Fakten wie die Liste (Krank mit AU), und schreibt sie nicht ins Konto", async () => {
    const MA = "P-K1-H1-FORM-AU";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubVerbuchen({ maId: MA, antragId: "A-K1-FAU", von: "2026-06-08", bis: "2026-06-12", akteur: "Verwaltung" });
    const roh = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(+roh.genommen).toBe(5);
    const belegtDurch = { "2026-06-10": "Krank" };
    expect(urlaubRestAnzeige(roh, FEB_2027, 24, belegtDurch).wert, "Liste: 24 + (24 − 4)").toBe(44);
    const k = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 5, uebertrag: 0, jahr: 2027,
      basis: { anspruch: 24, genommen: 5, uebertrag: 0 }, standard: 24, belegtDurch }, "Verwaltung");
    expect([k.jahr, +k.genommen, k.uebertrag], "Formular: derselbe Übertrag wie die Liste").toEqual([2027, 0, 20]);
    expect(k.belegtDurch, "die Fakten werden nicht ins Konto geschrieben").toBeUndefined();
    expect(k.standard).toBeUndefined();
    expect(JSX, "das Formular gibt Vertrag und Fakten mit").toMatch(/basis: entwurf\.basis \|\| null, \.\.\.kontoOpts\(maId\)/);
  });
});

describe("18-H1/H4 · die Schirme lesen dieselbe Regel", () => {
  it("MA-Profil: das Jahr im Titel ist das Jahr des gezeigten Kontos, der Vertrag geht in den Übertrag", () => {
    expect(APP).toContain("const yr=konto.jahr||now.getFullYear();");
    expect(APP).toContain("urlaubKontoAnzeige(kontoRoh,now,{standard:std,belegtDurch:belegtU})");
  });

  it("Urlaub-Verwaltung: Liste und Akte geben Vertrag und Belegung mit, der Knopf bucht alle", () => {
    expect(JSX).toMatch(/urlaubKontoAnzeige\(kRoh, now, \{ standard: std, belegtDurch: belegt \}\)/);
    expect(JSX).toContain("<UrlaubJahreswechselKnopf ");
    expect(JSX).toMatch(/vw\.urlaubJahrUebernehmen\(maId, jahr, [^\n]*kontoOpts\(maId\)\)/);
    expect(KNOPF).toContain('data-testid="verwaltung-urlaub-jahreswechsel-alle"');   // DELTA ROT ①/⑬: kein neuer data-anker
    expect(KNOPF).toContain("vw.urlaubJahrUebernehmen(m.id, jahr, wer, kontoOpts(m.id))");   // DELTA ROT ①: die bestehende Tür
    expect(HOOKS).not.toMatch(/urlaubJahreswechselAlle/);
  });
});

describe("18-H4 · der Knopf „Jahreswechsel für alle buchen“", () => {
  const MA = [{ id: "m1", name: "Muster A" }, { id: "m2", name: "Muster B" }];
  const knopf = async (urlaubKonto, extra = {}) => renderToStaticMarkup(createElement(await knopfModul(), {
    vw: { urlaubKonto, urlaubJahrUebernehmen: async () => ({ gewechselt: false }) }, mitarbeiter: MA, now: FEB_2027,
    kontoOpts: () => ({ standard: 24, belegtDurch: {} }), faktenDa: true, wacheFehler: null, toast: () => {}, akteur: "Verwaltung", ...extra }));

  it("nennt die Konten im Vorjahr und bietet den Lauf an", async () => {
    const html = await knopf({ m1: BELEG_H4(), m2: { jahr: 2027, anspruch: 24, genommen: 0 } });
    expect(html).toContain('data-testid="verwaltung-urlaub-jahreswechsel-alle"');
    expect(html).toMatch(/1 Urlaubskonten stehen noch im Vorjahr/);
    expect(html).toContain("Jahreswechsel 2027");
  });

  it("schweigt, wenn kein Konto im Vorjahr steht; ohne Schreibrecht kein Knopf", async () => {
    expect(await knopf({ m1: { jahr: 2027, anspruch: 24 } })).toBe("");
    const gesperrt = await knopf({ m1: BELEG_H4() }, { wacheFehler: "gesperrt" });
    expect(gesperrt).toContain("Urlaubskonten stehen noch im Vorjahr");
    expect(gesperrt).not.toContain("verwaltung-urlaub-jahreswechsel-alle");
  });
});
