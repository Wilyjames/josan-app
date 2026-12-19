// ============================================================
//  V2 · LAGE COMPLÈTE · date « Stand » (n1-stand 02, compte 2, 19.12.2026) — règle d'écran n° 4 du Chef (TT.MM.JJJJ),
//  derrière la clé fix:lage_voll_datum_1219 (AUS). Fiche : docs/schalter/fix-lage-voll-datum-1219.md.
//  ① AN : l'en-tête et le volet Experte écrivent la date à l'allemande, aucune date ISO dans « Stand ».
//  ② AUS (absente, « aus », « AN », « ») : la valeur brute, comme avant.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";

const K = "fix:lage_voll_datum_1219";
afterEach(() => schalterLeserSetzen(null));
const KETTE = { glieder: [1, 2, 3, 4, 5, 7].map((nr) => ({ nr, gemessen: false })) };
const Q = (stand) => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand, kopf: { datum: "2026-12-17" }, quellen: {} });
const bild = (karte, stand) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { quelle: Q(stand), kette: KETTE, heute: "2026-12-18" })); };
const kopfStand = (html) => (html.match(/data-v2l-stand="">([^<]*)</) || [])[1];
const exStand = (html) => (html.match(/<dt>Stand<\/dt><dd>([^<]*)<\/dd>/) || [])[1];

describe("① clé AN", () => {
  it("« Stand: 18.12.2026 » dans l'en-tête et le volet Experte", () => {
    const html = bild({ [K]: "an" }, "2026-12-18");
    expect(kopfStand(html)).toBe("Stand: 18.12.2026");
    expect(exStand(html)).toBe("18.12.2026");
    expect(`${kopfStand(html)} ${exStand(html)}`).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("instant UTC → heure de Berlin ; texte déjà allemand inchangé ; absent → nicht gelesen", () => {
    expect(kopfStand(bild({ [K]: "an" }, "2026-12-18 21:50 UTC"))).toBe("Stand: 18.12.2026, 22:50");
    expect(kopfStand(bild({ [K]: "an" }, "Mo 14.12.2026, 18:00"))).toBe("Stand: Mo 14.12.2026, 18:00");
    expect(exStand(bild({ [K]: "an" }, ""))).toBe("17.12.2026");
  });
});

describe("② clé AUS : la valeur brute", () => {
  for (const karte of [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }]) {
    it(JSON.stringify(karte), () => {
      const html = bild(karte, "2026-12-18");
      expect(kopfStand(html)).toBe("Stand: 2026-12-18");
      expect(exStand(html)).toBe("2026-12-18");
    });
  }
});
