// ============================================================
//  mod-erfahrung 3 — PLUSIEURS CARTES SUR UN ÉCRAN : CHACUNE SES IDS.
//
//  Cas : l'Unterkunft-Entscheidung monte une carte par dossier ouvert, les
//  propositions du matériel une par article. Le formulaire « Lehre festhalten »
//  posait `id="erf-text-unterkunft"` dans CHAQUE carte : toucher le libellé
//  « Was soll beim nächsten Mal anders laufen? » de la troisième carte mettait
//  le curseur dans la première (un `for` vise le premier id du document), et
//  un lecteur d'écran lisait le mauvais champ.
//  Et : le bouton « Kontakt … bestätigen » ouvre/ferme une liste — il le dit
//  (`aria-expanded`), comme « Quelle öffnen » le disait déjà.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../../modules/erfahrung/components/ErfahrungAbschnitt.jsx";
import { lehrenFuer } from "../../lib/erfahrung/lehren.js";

const welt = (bereich, lehren = []) => ({ bereich, kontext: { kunde: "Musterbahn", baustelle: "Musterstadt Nord" }, gelesen: true,
  statistik: null, verlauf: [], quellenKandidaten: [],
  lehren: lehrenFuer({ lehren, bereich, kontext: { kunde: "Musterbahn" } }) });
const GESTEN = { darfSchreiben: true, onSchreiben: async () => ({}) };

describe("mod-erfahrung 3 — eigene ids je Karte", () => {
  const html = renderToStaticMarkup(createElement(Fragment, null,
    createElement(ErfahrungKarte, { erfahrung: welt("unterkunft"), ...GESTEN }),
    createElement(ErfahrungKarte, { erfahrung: welt("unterkunft"), ...GESTEN }),
    createElement(ErfahrungKarte, { erfahrung: welt("unterkunft"), kompakt: true, ...GESTEN })));
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const fors = [...html.matchAll(/ for="([^"]+)"/g)].map((m) => m[1]);

  it("drei Karten, drei Formulare : keine id zweimal im Dokument", () => {
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("jedes Label zeigt auf das Feld SEINER Karte", () => {
    const karten = html.split('data-anker="erfahrung.karte"').slice(1);
    expect(karten).toHaveLength(3);
    for (const k of karten) {
      const eigeneIds = [...k.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      const eigeneFors = [...k.matchAll(/ for="([^"]+)"/g)].map((m) => m[1]);
      expect(eigeneFors).toHaveLength(2);
      expect(eigeneFors.sort()).toEqual(eigeneIds.sort());
    }
    expect(new Set(fors).size).toBe(fors.length);
  });
});

describe("mod-erfahrung 3 — der Kontakt-Knopf sagt, ob seine Liste offen ist", () => {
  const L = { id: "l1", text: "Vorher klären, wer unterschreibt.", bereich: "ln", geltung: { kunde: "Musterbahn" },
    aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["v1"] }, am: "2026-09-01T10:00:00.000Z", ereignisse: [] };
  it("zu : aria-expanded=false", () => {
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: welt("ln", [L]), kontakte: [] }));
    const knopf = html.match(/<button[^>]*data-anker="erfahrung\.lehre-aktion"[^>]*>/)[0];
    expect(knopf).toContain('aria-expanded="false"');
  });
  it("eine Aktion, die der Wirt öffnet (kein Aufklappen), trägt das Attribut NICHT", () => {
    const M = { ...L, id: "l2", bereich: "material", aktion: "materialbedarf_pruefen" };
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: welt("material", [M]),
      aktionen: { materialbedarf_pruefen: () => {} } }));
    const knopf = html.match(/<button[^>]*data-anker="erfahrung\.lehre-aktion"[^>]*>/)[0];
    expect(knopf).not.toContain("aria-expanded");
  });
});
