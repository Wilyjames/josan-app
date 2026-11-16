// ============================================================
//  R3.3 Einsatzsteuerung — ROLLEN-RUNDGANG MIT DER DEMO-WELT.
//
//  Jede Ansicht des Moduls wird mit den Wochen von `demoData()` fuer jede
//  Rolle gerendert (ohne jsdom : renderToStaticMarkup), so wie App.jsx sie
//  oeffnet: `nurLesen = !darfSchreiben("plan", rolle)` (App.jsx l.7565).
//  Geprueft wird: kein Absturz, Leserollen (QM, Mitarbeiter-Ansicht …)
//  sehen keinen Schreibknopf, Schreibrollen sehen ihn; Wochenbefund und
//  Planung rechnen auf jeder Demo-Woche ohne Fehler.
//
//  Keine personenbezogenen Daten: die Demo-Welt ist erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { demoData } from "../../../lib/demoData.js";
import { DROLE_LABEL, darfSchreiben } from "../../../lib/roles.js";
import SchichtDetail from "../components/SchichtDetail.jsx";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import PlanSendenKnopf from "../components/PlanSendenKnopf.jsx";
import PlanPraesenz from "../components/PlanPraesenz.jsx";
import PlanKonflikte from "../components/PlanKonflikte.jsx";
import BaustelleEigentum from "../components/BaustelleEigentum.jsx";
import { wochenBefund, qualitaetsZeilen, planungsKontext, befundAnsicht, befund } from "../logic.js";
import { planSendenLage } from "../planSenden.js";

const ROLLEN = [...new Set([...Object.keys(DROLE_LABEL), "mitarbeiter", "qm"])];
const D = demoData();
const WOCHEN = (D.weeks || []).filter((w) => w && (w.blocks || []).length);
const kontext = planungsKontext({ stammdaten: D.stammdaten, qualis: [] });

const schreibknopf = /Entfernen|Hinzufügen|Kontakt hinzufügen|Vorschlag bestätigen/;

describe("R3.3 · Rollen-Rundgang Einsatzsteuerung (Demo-Welt)", () => {
  it("die Demo-Welt hat Wochen mit Kaesten", () => {
    expect(WOCHEN.length).toBeGreaterThan(0);
  });

  it("Wochenbefund und Banner rechnen auf jeder Demo-Woche", () => {
    for (const w of WOCHEN) {
      const wb = wochenBefund(kontext, w);
      expect(Array.isArray(wb.schichten)).toBe(true);
      expect(Array.isArray(qualitaetsZeilen(wb))).toBe(true);
    }
  });

  it("Schicht-Schublade (befund mit Woche) fuer jeden Kasten und Tag", () => {
    for (const w of WOCHEN) {
      w.blocks.forEach((b) => {
        for (let d = 0; d < 7; d++) {
          const posten = (b.pers || []).map((p) => p && p.perDay && p.perDay[d])
            .filter((z) => z && (z.gemeldet || z.abgerechnet)).map((z) => ({ zelle: z, funktion: z.funktion }));
          if (!posten.length) continue;
          expect(() => befundAnsicht(befund(kontext, { datum: null, tag: d, baustelle: "", posten, woche: w }))).not.toThrow();
        }
      });
    }
  });

  for (const rolle of ROLLEN) {
    const nurLesen = !darfSchreiben("plan", rolle);
    it(`${rolle} (${nurLesen ? "liest" : "schreibt"}) : Schicht-Detail jedes Kastens rendert`, () => {
      for (const w of WOCHEN) {
        w.blocks.forEach((b, bi) => {
          for (let d = 0; d < 7; d++) {
            const z = { ...((b.days && b.days[d] && b.days[d].z) || {}),
              hinweise: [{ id: "h1", text: "Achtung Oberleitung", klassifizierung: "vorgeschlagen" }],
              kontakte: [{ art: "ansprechpartner", name: "Polier" }] };
            const html = renderToStaticMarkup(h(SchichtDetail, {
              z, tag: d, kasten: { name: (b.titles || [])[d] || "" }, nurLesen,
              baustelleKey: `${w.tag}|${bi}`, akteur: "Rundgang",
              onAendern: () => {}, onSchliessen: () => {}, onKopieren: () => {},
              nachweis: b.nachweis || null, personen: [], datum: "", wochentag: "MO",
            }));
            expect(html).toContain("schicht-detail");
            if (nurLesen) expect(html, `${rolle} darf nichts aendern`).not.toMatch(schreibknopf);
            else expect(html).toMatch(schreibknopf);
          }
        });
      }
    });

    it(`${rolle} : Planungsassistent, Plan senden, Praesenz und Konflikte rendern`, () => {
      for (const w of WOCHEN) {
        expect(() => renderToStaticMarkup(h(PlanungsPanel, { week: w, stammdaten: D.stammdaten, nurLesen }))).not.toThrow();
        const html = renderToStaticMarkup(h(PlanSendenKnopf, { data: D, week: w, wi: 0, hinweise: {}, drole: rolle,
          toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} }));
        const lage = planSendenLage({ week: w, waState: {}, stammdaten: D.stammdaten });
        if (!["master", "chefin", "einsatzleiter"].includes(rolle) || !lage.alle.length) expect(html).toBe("");
      }
      expect(() => renderToStaticMarkup(h(PlanPraesenz, { eintraege: [{ name: "Kollegin", kasten: "A", seit: new Date().toISOString() }], kasten: "A" }))).not.toThrow();
      expect(() => renderToStaticMarkup(h(PlanKonflikte, { konflikte: [{ pfad: "x", urheber: { name: "Kollege" } }], woche: WOCHEN[0], onWahl: () => {}, onSchliessen: () => {} }))).not.toThrow();
      expect(() => renderToStaticMarkup(h(BaustelleEigentum, { eigentum: null, nurLesen, onChange: () => {} }))).not.toThrow();
    });
  }
});
