// ============================================================
//  SM-14 · « FÜR DICH » NE S'ÉCRIT PLUS DEUX FOIS DANS HEUTE.
//
//  Ordre écrit : ORDRES-LOT-16, PREUVE-ma-cablage-T2.md:48 — « Sans Schicht, ne pas
//  afficher deux titres "Für dich" dans Heute » (jamais corrigé ; LageMitarbeiter.jsx
//  :165 pour le titre de la liste à faire, :215 pour le bloc FuerDichPlatz).
//
//  ROUGE AVANT, et toujours sous AUS : sans Schicht du jour, le mot paraît DEUX fois.
//  Interrupteur smart.fuer_dich_einmal — AN : le titre de la liste redevient
//  « Jetzt zu tun » et « Für dich » ne nomme plus que le bloc des Anforderungen.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LageMitarbeiter from "../components/LageMitarbeiter.jsx";
import { lageMitarbeiter } from "../../../lib/smart/lageMitarbeiter.js";
import { setSmartSchalterLeser, SMART_SCHALTER } from "../schalter.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";

const LUNDI = new Date("2026-10-05T00:00:00");
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
// Une semaine SANS Schicht pour cette personne : c'est le cas de la faute.
const DATA = { weeks: [{ tag: "2026-W41", monday: LUNDI, blocks: [{
  titles: tage(() => ""), days: tage(() => ({})), pers: [{ perDay: tage(() => ({})) }] }] }] };
const lage = lageMitarbeiter({ data: DATA, person: { name: "Erika Muster" },
  jetzt: new Date("2026-10-06T08:00:00"), welt: null, dossiers: [], auftraege: [] });

// `heuteQuellen` présent = la liste à faire est montée avec ses sources (le `q` du composant).
const QUELLEN = { me: { maId: "ma-1" }, verf: null, psaq: null, anwesen: null, mappe: null,
  istSakra: false, nurLesen: false, data: DATA, msgs: [], teamUngelesen: 0,
  onTab: () => {}, onSchicht: () => {}, onProfil: () => {}, onAushaenge: () => {}, toast: () => {} };

// La liste à faire monte des hooks react-query : on leur donne un client muet.
const rendu = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(LageMitarbeiter,
      { lage, dimensionen: [], name: "Erika Muster", jetzt: new Date("2026-10-06T08:00:00"), heuteQuellen: QUELLEN })));
};
const compte = (html) => (html.match(/Für dich/g) || []).length;

afterEach(() => { setSmartSchalterLeser(null); });

describe("SM-14 · un seul « Für dich » dans Heute", () => {
  it("AUS : le titre de la liste à faire est encore « Für dich » — la faute d'aujourd'hui", () => {
    setSmartSchalterLeser(() => ({}));
    const html = rendu();
    expect(compte(html)).toBe(1);
    expect(html).not.toContain("Jetzt zu tun");
  });
  it("AN : le titre devient « Jetzt zu tun », le mot ne sort plus de la liste", () => {
    setSmartSchalterLeser(() => ({ [SMART_SCHALTER.FUER_DICH_EINMAL]: "ein" }));
    const html = rendu();
    expect(compte(html)).toBe(0);
    expect(html).toContain("Jetzt zu tun");
  });
  it("le SECOND « Für dich » est bien monté dans le même écran : le bloc des Anforderungen", () => {
    // Il ne se REND pas ici : MaFuerDich lit team_fuer_dich_lesen (auth.uid()) et ne s'affiche
    // pas sans session — c'est pourquoi le rendu ci-dessus n'en porte qu'un. La seconde source
    // du mot est donc attestée sur la source, à l'endroit que l'ordre écrit désigne (:215).
    const src = readFileSync(new URL("../components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    expect(src).toContain("<FuerDichPlatz");
    const titre = src.split("\n").filter((l) => l.includes("const tunTitel"));
    expect(titre).toHaveLength(1);
    expect(titre[0], "le titre ne doit dire « Für dich » que sous AUS").toContain("FUER_DICH_EINMAL");
  });
});
