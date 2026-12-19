// ============================================================
//  QUELLEN NULL-STATT-0 (audit reprise/quellen-null-1218, 18.12) — Lage complète : une Lage NON LUE ne montre jamais « 0 ».
//  ① réelle, Wochenplan non lu (ou verdicts absents) : total, compteurs de groupe, Zeitleiste → « nicht gelesen ».
//  ② réelle, Wochenplan lu, aucune intervention : le VRAI 0 reste (« 0 · Prognose », compteurs 0, « 0 Einsätze »).
//  ③ copie (kopie) : rendu inchangé (les chiffres de la copie).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";

// fix:lage_voll_c1_1219 (19.12, V2-SELBST, ordre COORD) : la ligne du total (l.89) est sous cette clé ; AUS = l'écran d'avant (banc lage-voll-c1-1219).
beforeEach(() => schalterLeserSetzen(() => ({ "fix:lage_voll_c1_1219": "an" })));
afterEach(() => schalterLeserSetzen(null));
const JETZT = 29923200;   // minutes, un instant quelconque
const echt = (o) => ({ verdikte: [], kopie: false, jetzt: JETZT, bis: null, stand: "Fr 18.12.2026", kopf: null, quellen: {}, ...o });
const gesamt = (html) => (html.match(/data-v2l-gesamt="">([^<]*)</) || [])[1];
const zaehler = (html) => [...html.matchAll(/data-v2l-zaehler="[^"]+">([^<]*)</g)].map((m) => m[1]);

describe("① Lage réelle non lue", () => {
  for (const [titel, q] of [["Wochenplan nicht gelesen", echt({ quellen: { Wochenplan: "nicht gelesen" } })], ["sans quellen", echt()], ["verdicts absents", echt({ verdikte: null, quellen: { Wochenplan: "gelesen" } })]]) {
    it(titel + " → « nicht gelesen », jamais « 0 »", () => {
      const html = r(h(LageVollAnsicht, { quelle: q, kette: null }));
      expect(gesamt(html)).toBe("nicht gelesen · Prognose");
      expect(zaehler(html).length).toBeGreaterThan(0);
      expect(zaehler(html).every((z) => z === "nicht gelesen")).toBe(true);
      expect(html).not.toMatch(/>0 Einsätze</);
      expect(html).toContain("Einsätze nicht gelesen");
    });
  }
});

describe("② Lage réelle lue, rien prévu : le vrai 0", () => {
  it("« 0 · Prognose », compteurs 0", () => {
    const html = r(h(LageVollAnsicht, { quelle: echt({ quellen: { Wochenplan: "gelesen" } }), kette: null }));
    expect(gesamt(html)).toBe("0 · Prognose");
    expect(zaehler(html).every((z) => z === "0")).toBe(true);
    expect(html).toContain("Kein Einsatz in diesem Umfang.");
  });
});

describe("③ copie : inchangée", () => {
  it("les chiffres de la copie", () => {
    const v = kopieVerdikte();
    const html = r(h(LageVollAnsicht, { quelle: { verdikte: v, kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "x", kopf: null, quellen: {} }, kette: null }));
    expect(gesamt(html)).not.toBe("nicht gelesen · Prognose");
    expect(zaehler(html).some((z) => z === "nicht gelesen")).toBe(false);
  });
});
