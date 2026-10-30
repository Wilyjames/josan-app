// ============================================================
//  K3 DISPO-REST · 30.10.2026 — Audit 07-B-03, B-04, B-10, B-11.
//  ① B-03 : Teamleiter/Unterkunft (lesen, nicht schreiben) sehen keine
//    Schreibgeste mehr (Analyse, Bestätigen/Ablehnen, Fahrt anlegen, Regeln
//    ändern) und lesen stattdessen den Grund ; die Einsatzleitung sieht sie.
//  ② B-04 : die Kraftstoff-Glocke nur aus einer Schreib-Sitzung, einmal je Inhalt.
//  ③ B-10 : ein abgelehntes Einsteigen nennt, wer schon drin ist.
//  ④ B-11 : ein Tag außerhalb der geladenen Wochen sagt es.
//  ROUGE SANS LE FIX : composants de ad11ace5f (① rendu, ② effet).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { darfSchreiben } from "../../lib/roles.js";
import FgVorschlaege from "../../modules/fahrgemeinschaft/components/FgVorschlaege.jsx";
import FgNichtOptimiert from "../../modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx";
import FgStatistik from "../../modules/fahrgemeinschaft/components/FgStatistik.jsx";
import { konfliktGlocken, mitfahrerEinsetzen, teilErfolgSatz, tagImPlanGeladen, FG_NUR_LESEN, FG_PLAN_NICHT_GELADEN }
  from "../../modules/fahrgemeinschaft/fgSchreibweg.js";

const DATUM = "2026-12-02";
const VORSCHLAG = { id: "v1", datum: DATUM, baustellen: ["BS-1"], uhrzeit: "06:00", mitglieder: [{ maId: "a", name: "A" }, { maId: "b", name: "B" }],
  fahrerKandidaten: [{ maId: "a", name: "A", art: "privat" }], score: { punkte: [] } };
const vorschlaegeHtml = (drole) => renderToStaticMarkup(createElement(FgVorschlaege, {
  datum: DATUM, weeks: [], mitarbeiter: [], fahrgemeinschaften: [], tagEintraege: [], fahrzeuge: [],
  vorschlaege: [{ ...VORSCHLAG, uhrzeit: "06:00", fahrer: { maId: "a", name: "A" }, mitfahrer: [{ maId: "b", name: "B" }] }],
  toast: () => {}, drole, akteur: "x" }));

describe("07-B-03 · Leserollen sehen keine Schreibgesten", () => {
  it("Vorbedingung : Teamleiter und Unterkunft lesen, schreiben nicht ; Einsatzleitung schreibt", () => {
    expect(darfSchreiben("fahrgemeinschaft", "teamleiter", null)).toBe(false);
    expect(darfSchreiben("fahrgemeinschaft", "unterkunft", null)).toBe(false);
    expect(darfSchreiben("fahrgemeinschaft", "einsatzleiter", null)).toBe(true);
  });

  it("Vorschläge : Analyse und Bestätigen nur für Schreibende", () => {
    for (const r of ["teamleiter", "unterkunft"]) {
      const html = vorschlaegeHtml(r);
      expect(html, r).not.toContain('data-anker="fg.analyse"');
      expect(html, r).not.toContain('data-anker="fg.vorschlag-bestaetigen"');
      expect(html, r).toContain(FG_NUR_LESEN);
    }
    const el = vorschlaegeHtml("einsatzleiter");
    expect(el).toContain('data-anker="fg.analyse"');
    expect(el).not.toContain(FG_NUR_LESEN);
  });

  it("Nicht optimiert : „Fahrt anlegen“ nur für Schreibende", () => {
    const props = { erkannt: [{ ...VORSCHLAG, uhrzeit: "06:00" }], onFahrtAusVorschlag: () => {} };
    expect(renderToStaticMarkup(createElement(FgNichtOptimiert, { ...props, darfIchSchreiben: false }))).not.toContain("Fahrt anlegen");
    expect(renderToStaticMarkup(createElement(FgNichtOptimiert, { ...props, darfIchSchreiben: true }))).toContain("Fahrt anlegen");
  });

  it("Statistik : „Regeln ändern“ nur für Schreibende", () => {
    const html = (drole) => renderToStaticMarkup(createElement(FgStatistik, { drole, toast: () => {}, akteur: "x" }));
    expect(html("teamleiter")).not.toContain("Regeln ändern");
    expect(html("teamleiter")).toContain(FG_NUR_LESEN);
    expect(html("einsatzleiter")).toContain("Regeln ändern");
  });
});

describe("07-B-04 · Kraftstoff-Glocke", () => {
  const K = [{ datum: DATUM, baustelle: "BS 1", text: "3 Anfragen bei 2 Fahrzeugen" }];
  it("Leser : nichts ; Schreiber : einmal ; gleicher Inhalt : nicht nochmal ; neuer Inhalt : wieder", () => {
    expect(konfliktGlocken(K, { darf: false }).senden).toBe(false);
    const a = konfliktGlocken(K, { darf: true });
    expect(a.senden).toBe(true);
    expect(konfliktGlocken([...K], { darf: true, zuletzt: a.signatur }).senden).toBe(false);
    expect(konfliktGlocken([{ ...K[0], text: "4 Anfragen" }], { darf: true, zuletzt: a.signatur }).senden).toBe(true);
    expect(konfliktGlocken([], { darf: true }).senden).toBe(false);
  });

  describe("Komponente", () => {
    let sende;
    beforeEach(async () => {
      const { notificationsRepository } = await import("../../modules/notifications/repository.js");
      sende = vi.spyOn(notificationsRepository, "sendeAlle").mockResolvedValue(undefined);
    });
    it("die Komponente reicht `darfIchSchreiben` an die Regel (Quelltext)", async () => {
      const { readFileSync } = await import("node:fs");
      const src = readFileSync(new URL("../../modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx", import.meta.url), "utf8");
      expect(src).toContain("konfliktGlocken(konflikte, { darf: darfIchSchreiben, zuletzt: gesendet.current }); if (!senden) return;");
      expect(sende).not.toHaveBeenCalled();
    });
  });
});

describe("07-B-10 · Teil-Erfolg beim Besetzen", () => {
  it("B steigt ein, C wird abgelehnt, D bleibt offen — der Satz nennt alle drei", async () => {
    const ein = async (p) => { if (p.name === "C") throw new Error("Monat abgeschlossen"); };
    const r = await mitfahrerEinsetzen([{ name: "B" }, { name: "C" }, { name: "D" }], ein);
    expect(r.gesetzt.map((p) => p.name)).toEqual(["B"]);
    expect(r.fehler).toEqual({ name: "C", grund: "Monat abgeschlossen" });
    expect(r.offen.map((p) => p.name)).toEqual(["D"]);
    expect(teilErfolgSatz(r)).toBe("Fahrt angelegt, aber nicht vollständig besetzt: eingestiegen B · nicht eingestiegen C — Monat abgeschlossen · noch offen D");
    expect((await mitfahrerEinsetzen([{ name: "B" }], ein)).fehler).toBeNull();
  });
});

describe("07-B-11 · Plan nicht geladen", () => {
  const W = { monday: "2026-11-30T00:00:00.000+01:00", blocks: [] };
  it("geladene Woche deckt den Tag, sonst nicht ; der Schirm sagt es", () => {
    expect(tagImPlanGeladen([W], "2026-12-02")).toBe(true);
    expect(tagImPlanGeladen([W], "2026-12-09")).toBe(false);
    expect(tagImPlanGeladen([], "2026-12-02")).toBe(false);
    expect(vorschlaegeHtml("einsatzleiter")).toContain(FG_PLAN_NICHT_GELADEN);
  });
});

// Hinweis K3-PRÜFER-J (6526112462, Mutation M2) : B-10 auch am Schirm — `fahrtAusVorschlag`
// VERBATIM aus FahrgemeinschaftBereich.jsx, der zweite Einsteigen-Aufruf wirft.
describe("07-B-10 · am Schirm", () => {
  it("fahrtAusVorschlag : Teil-Erfolg als Warnung mit allen Namen, kein Erfolgs-Toast", async () => {
    const { readFileSync } = await import("node:fs");
    const SRC = readFileSync(new URL("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", import.meta.url), "utf8");
    const a = SRC.indexOf("const fahrtAusVorschlag = async (v) => {");
    const b = SRC.indexOf("const maName =", a);
    expect(a).toBeGreaterThan(-1);
    const body = SRC.slice(a + "const fahrtAusVorschlag = ".length, b).trim().replace(/;$/, "");
    const toasts = []; let n = 0;
    const deps = {
      fahrgemeinschaftRepository: {
        anlegen: async () => ({ id: "f1", plaetze: 4 }),
        einsteigen: async () => { n++; if (n === 2) throw new Error("Monat abgeschlossen"); },
      },
      toast: (m, art) => toasts.push({ m, art }), tt: (s) => s, sitzplaetze: () => 4, fahrzeuge: [], fpk: {}, recht: {},
      akteur: "x", mitfahrerEinsetzen, teilErfolgSatz,
    };
    const k = Object.keys(deps);
    const fn = new Function(...k, `"use strict"; return (${body});`)(...k.map((x) => deps[x]));
    await fn({ datum: DATUM, baustellen: ["BS-1"], uhrzeit: "06:00", fahrerKandidaten: [{ maId: "a", name: "A", art: "privat" }],
      mitglieder: [{ maId: "a", name: "A" }, { maId: "b", name: "B" }, { maId: "c", name: "C" }, { maId: "d", name: "D" }] });
    expect(toasts).toEqual([{ m: "Fahrt angelegt, aber nicht vollständig besetzt: eingestiegen B · nicht eingestiegen C — Monat abgeschlossen · noch offen D", art: "warn" }]);
  });
});
