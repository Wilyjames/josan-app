// ============================================================
//  30.10.2026 · K1-URLAUB-JAHR — DELTA auf `fix/k1-urlaub-jahreswechsel`
//  @ 366304b86: ROT 6525456155 (K3-PRÜFER-E, Befunde 1–3) und die
//  Inhaber-Entscheide QCM U1–U3 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md).
//
//  Jeder Block ist auf 366304b86 rot und auf dem Delta grün:
//   ① die Spur-Aktion steht als Literal an der Tür (k1676 ⑨), keine neue
//     Schreibtür (liens ④/⑧/⑩), kein neuer data-anker (leser-anker-poser ⑬);
//   ② die Fakten-Sperre öffnet nur, wenn alle drei Lesungen gelungen sind;
//   ③ die Inhaber-Zahl Q22 nach U1: 38 im Februar 2027;
//   U1 vollständiger Übertrag des Rests, am 31.03. verfällt alles (nach Hinweis);
//   U2 Hinweis je Konto, der Verfall gilt erst nach dem Hinweis;
//   U3 der Übertrag wird zuerst verbraucht.
//
//  Die neuen Regeln liegen in `jahreswechsel.js` und werden als Namespace
//  geladen: auf 366304b86 fehlen sie, jeder Test scheitert einzeln.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import * as JW from "../jahreswechsel.js";
import { jahresUebergang, urlaubRest, urlaubRestAnzeige, uebertragGueltig } from "../logic.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const REPO = lies("../repository.js");
const HOOKS = lies("../hooks.js");
const JSX = lies("../components/VerwaltungBereich.jsx");
const KNOPF = lies("../components/UrlaubJahreswechselKnopf.jsx");
const knopfModul = () => import("../components/UrlaubJahreswechselKnopf.jsx").then((m) => m.default);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
const konto = async (maId) => (await verwaltungRepository.uebersicht()).urlaubKonto[maId];
const spuren = async (maId) => (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));
const tage = (...l) => ({ "A-DELTA": { tage: l.length, tageListe: l, von: l[0], bis: l[l.length - 1] } });

describe("ROT ① · die Wachen: Literal an der Tür, keine neue Tür, kein neuer Anker", () => {
  it("k1676 ⑨: beide Türen schreiben `aktion: \"urlaub_jahreswechsel\"` als Literal", () => {
    const n = REPO.split('await spure({ ...jahreswechselSpur(maId, wer, bisher, k, ueb), aktion: "urlaub_jahreswechsel" })').length - 1;
    expect(n, "Formular und erste Lesung").toBe(2);
  });

  it("liens ④: keine neue Schreibtür — der Lauf für alle nutzt `urlaubJahrUebernehmen`", () => {
    expect(REPO).not.toMatch(/async urlaubJahreswechselAlle\(/);
    expect(HOOKS).not.toMatch(/urlaubJahreswechselAlle/);
    expect(KNOPF).not.toMatch(/urlaubJahreswechselAlle/);
    expect(KNOPF).toContain("await vw.urlaubJahrUebernehmen(m.id, jahr, wer, kontoOpts(m.id))");
  });

  it("leser-anker-poser ⑬: der Knopf trägt `data-testid`, keinen neuen `data-anker`", () => {
    expect(KNOPF).toContain('data-testid="verwaltung-urlaub-jahreswechsel-alle"');
    expect(KNOPF).not.toMatch(/data-anker=/);
  });
});

describe("ROT ② · ein Lesefehler öffnet die Fakten-Sperre nicht", () => {
  it("die Sperre ist nur offen, wenn alle drei Lesungen gelingen", async () => {
    expect(await JW.faktenSperre([Promise.resolve([]), Promise.resolve([]), Promise.resolve(null)])).toBe(true);
    expect(await JW.faktenSperre([Promise.reject(new Error("offline")), Promise.resolve([]), Promise.resolve(null)]),
      "state:antraege nicht lesbar").toBe(false);
    expect(await JW.faktenSperre([Promise.resolve([]), Promise.resolve([]), Promise.reject(new Error("5xx"))])).toBe(false);
  });

  it("der Urlaub-Reiter schluckt keinen Lesefehler mehr und hängt Akte und Knopf an die Sperre", () => {
    expect(JSX).not.toMatch(/sGet\("state:antraege", \[\]\)\.then\([^\n]*\.catch\(\(\) => \{\}\)/);
    expect(JSX).not.toMatch(/sGet\("app:stammdaten", null\)\.then\([^\n]*\.catch\(\(\) => \{\}\)/);
    expect(JSX).toContain("faktenSperre([a, b, c]).then((da) => { if (ok) { setFaktenDa(da); setFaktenFehler(!da); } });");
    expect(JSX, "die Akte schreibt keinen Wechsel ohne Fakten").toContain("if (!faktenDa) return;");
    expect(JSX).toContain("faktenFehler={faktenFehler}");
  });

  it("Lesefehler → kein Wechsel geschrieben: der Knopf ist gesperrt und sagt warum", async () => {
    const Knopf = await knopfModul();
    let gerufen = 0;
    const html = renderToStaticMarkup(createElement(Knopf, {
      vw: { urlaubKonto: { m1: { jahr: 2026, anspruch: 24, genommen: 10 } }, urlaubJahrUebernehmen: async () => { gerufen++; return {}; } },
      mitarbeiter: [{ id: "m1", name: "Muster A" }], now: new Date("2027-02-01T09:00:00"),
      kontoOpts: () => ({ standard: 24, belegtDurch: {} }), faktenDa: false, faktenFehler: true, wacheFehler: null }));
    expect(html).toMatch(/disabled=""/);
    expect(html).toContain("Anträge konnten nicht gelesen werden");
    expect(gerufen).toBe(0);
  });
});

describe("ROT ③ / QCM U1 · der Rest geht vollständig über, am 31.03. verfällt alles (nach Hinweis)", () => {
  it("Q22 (Wilfrids Fall) nach U1: 38 im Februar 2027, nach dem 01.04. 38 ohne und 24 mit Hinweis", async () => {
    const MA = "P-DELTA-Q22";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    await verwaltungRepository.urlaubVerbuchen({ maId: MA, antragId: "A-DELTA-Q22", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung" });
    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung", { standard: 24 });
    const k = await konto(MA);
    expect([k.jahr, k.uebertrag, +k.genommen]).toEqual([2027, 20, 6]);
    expect(urlaubRestAnzeige(k, new Date("2027-02-02T09:00:00"), 24, {}).wert, "U1: 24 + 20 − 6").toBe(38);
    expect(urlaubRestAnzeige(k, new Date("2027-04-02T09:00:00"), 24, {}).wert, "U2: ohne Hinweis kein Verfall").toBe(38);
    const averti = { ...k, uebertragHinweise: { 2027: "2027-01-20" } };
    expect(urlaubRestAnzeige(averti, new Date("2027-04-02T09:00:00"), 24, {}).wert, "U3: Januar hat den Übertrag verbraucht").toBe(24);
  });

  it("ein nicht verfallener Übertrag geht am 31.12. vollständig in den Rest und damit in den nächsten Übertrag", () => {
    const k = { jahr: 2027, anspruch: 24, genommen: 4, uebertrag: 5 };
    expect(jahresUebergang(k, 2028).konto.uebertrag, "ohne Hinweis: 24 + 5 − 4").toBe(25);
    const averti = { ...k, uebertragHinweise: { 2027: "2027-02-01" } };
    expect(jahresUebergang(averti, 2028).konto.uebertrag, "mit Hinweis: alles verfallen, 24 − 4").toBe(20);
  });
});

describe("QCM U2 · Hinweis je Konto, der Verfall gilt erst nach dem Hinweis", () => {
  const K27 = { jahr: 2027, anspruch: 24, genommen: 0, uebertrag: 5 };
  const APR = new Date("2027-04-01T00:00:00");

  it("ohne Hinweis lebt der Übertrag 2027 nach dem 31.03. weiter", () => {
    expect(uebertragGueltig(K27, new Date("2027-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(K27, APR)).toBe(true);
    expect(urlaubRest(K27, APR)).toBe(29);
  });

  it("mit Hinweis vor dem 01.04. verfällt er am 01.04. vollständig; ein späterer Hinweis lässt ihn leben", () => {
    expect(JW.uebertragHinweisAm({ ...K27, uebertragHinweise: { 2027: "2027-03-15" } })).toBe("2027-03-15");
    expect(uebertragGueltig({ ...K27, uebertragHinweise: { 2027: "2027-03-15" } }, new Date("2027-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig({ ...K27, uebertragHinweise: { 2027: "2027-03-15" } }, APR)).toBe(false);
    expect(urlaubRest({ ...K27, uebertragHinweise: { 2027: "2027-03-15" } }, APR)).toBe(24);
    expect(uebertragGueltig({ ...K27, uebertragHinweise: { 2027: "2027-04-10" } }, new Date("2027-05-01T09:00:00")), "zu spät").toBe(true);
    expect(uebertragGueltig({ ...K27, uebertragHinweise: { 2026: "2026-01-10" } }, APR), "der Hinweis eines anderen Jahres zählt nicht").toBe(true);
  });

  it("vor 2027 bleibt es wie heute: der Übertrag 2026 ist am 01.04.2026 verfallen", () => {
    expect(JW.UEBERTRAG_HINWEIS_AB).toBe(2027);
    expect(uebertragGueltig({ jahr: 2026, anspruch: 24, uebertrag: 5 }, new Date("2026-04-01T00:00:00"))).toBe(false);
    expect(urlaubRest({ jahr: 2026, anspruch: 24, uebertrag: 5 }, new Date("2026-10-30T09:00:00"))).toBe(24);
  });

  it("das Formular trägt den Hinweis ins Konto ein (je Jahr), mit Verlauf; leer nimmt ihn zurück", async () => {
    const MA = "P-DELTA-U2";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027 }, "Verwaltung");
    const k1 = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027,
      basis: { anspruch: 24, genommen: 0, uebertrag: 5 }, uebertragHinweisAm: "2027-02-01" }, "Verwaltung");
    expect(k1.uebertragHinweise).toEqual({ 2027: "2027-02-01" });
    expect(urlaubRest(await konto(MA), APR)).toBe(24);
    const z = (await spuren(MA)).filter((e) => e.aktion === "urlaubkonto_korrigiert");
    expect(z.some((e) => e.details.uebertragHinweisAm === "2027-02-01")).toBe(true);
    const ohne = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027,
      basis: { anspruch: 24, genommen: 0, uebertrag: 5 } }, "Verwaltung");
    expect(ohne.uebertragHinweise, "ohne Feld bleibt der Hinweis").toEqual({ 2027: "2027-02-01" });
    const weg = await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027,
      basis: { anspruch: 24, genommen: 0, uebertrag: 5 }, uebertragHinweisAm: "" }, "Verwaltung");
    expect(weg.uebertragHinweise).toEqual({});
    await expect(verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2027,
      uebertragHinweisAm: "01.02.2027" }, "Verwaltung")).rejects.toThrow(/Hinweisdatum/);
  });

  it("der Hinweis gehört seinem Jahr: nach dem Wechsel bleibt er abgelegt, der neue Übertrag braucht einen eigenen", () => {
    const k = { jahr: 2027, anspruch: 24, genommen: 24, uebertrag: 5, uebertragHinweise: { 2027: "2027-02-01" } };
    const u = jahresUebergang(k, 2028).konto;
    expect(u.uebertragHinweise).toEqual({ 2027: "2027-02-01" });
    expect(JW.uebertragHinweisAm(u)).toBe(null);
  });

  it("der Schirm: Datumsfeld im Formular, Stand des Hinweises in der Zeile", () => {
    expect(JSX).toContain('data-testid="verwaltung-urlaub-hinweis"');
    expect(JSX).toContain('data-testid="verwaltung-urlaub-hinweis-stand"');
    expect(JSX).toContain("uebertragHinweisAm: uebertragHinweisAm(k) || \"\"");
    expect(JSX, "der Hinweis geht nur mit, wenn er geändert wurde")
      .toContain('...((entwurf.uebertragHinweisAm ?? "") !== ((entwurf.basis || {}).uebertragHinweisAm ?? "") ? { uebertragHinweisAm: entwurf.uebertragHinweisAm || "" } : {})');
  });
});

describe("QCM U3 · der Übertrag wird zuerst verbraucht", () => {
  const MAI = new Date("2027-05-03T09:00:00");
  const HIN = { 2027: "2027-01-10" };

  it("Tage vor dem 01.04. verbrauchen den Übertrag; nach dem Verfall fällt nur der Rest weg", () => {
    const k = { jahr: 2027, anspruch: 24, genommen: 5, uebertrag: 5, uebertragHinweise: HIN,
      gebuchteAntraege: tage("2027-02-08", "2027-02-09", "2027-02-10", "2027-05-10", "2027-05-11") };
    expect(urlaubRest(k, new Date("2027-03-15T09:00:00")), "vor dem Verfall: 24 + 5 − 5").toBe(24);
    expect(urlaubRest(k, MAI), "3 Februartage aus dem Übertrag, 2 Mai-Tage aus dem Anspruch: 24 − 2").toBe(22);
    expect(jahresUebergang(k, 2028).konto.uebertrag, "derselbe Rest am 31.12. wird Übertrag 2028").toBe(22);
  });

  it("ein von Krank verdrängter Tag verbraucht nichts; Tage ohne Datum verbrauchen nichts (wie heute)", () => {
    const k = { jahr: 2027, anspruch: 24, genommen: 3, uebertrag: 5, uebertragHinweise: HIN,
      gebuchteAntraege: tage("2027-02-08", "2027-02-09", "2027-02-10") };
    expect(urlaubRest(k, MAI, null, { "2027-02-09": "Krank" }), "2 verbraucht, 2 effektiv genommen: 24 + 2 − 2").toBe(24);
    expect(urlaubRest({ jahr: 2027, anspruch: 24, genommen: 3, uebertrag: 5, uebertragHinweise: HIN }, MAI), "ohne Tage: 24 − 3").toBe(21);
  });

  it("auch für das laufende Jahr 2026: Februartage haben den Übertrag 2025 verbraucht", () => {
    const k = { jahr: 2026, anspruch: 24, genommen: 2, uebertrag: 3, gebuchteAntraege: tage("2026-02-09", "2026-02-10") };
    expect(urlaubRest(k, new Date("2026-10-30T09:00:00")), "24 + 2 − 2, nicht 22").toBe(24);
    expect(JW.uebertragVerbraucht(k, ["2026-02-09", "2026-02-10"], null, "2026-04-01", 2)).toBe(2);
  });
});
