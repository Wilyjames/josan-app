// ROUGE VOULU : Kraftstoff → Einstellungen zeigt die gespeicherte Toleranz „5,5 %“ als „5.5“ (englischer Dezimalpunkt) — à verdir par la correction dans src/modules/kraftstoff/components/KraftstoffEinstellungen.jsx et WegToleranzEinstellung.jsx
// ============================================================
//  PARCOURS 093 · Administrator · Kraftstoff — F3.
//
//  RELEVÉ (local, monde de banc, 390×844 et 1366×768) : Einstellungen →
//  Toleranz « 5,5 » → Speichern (« Schwelle gespeichert ») ; le champ se vide
//  et la valeur EN VIGUEUR ne se lit plus qu'en gris, dans le placeholder :
//  « 5.5 ». Pareil pour la Weg-Toleranz « 7,5 » → « 7.5 ». Partout ailleurs
//  l'écran écrit les nombres à l'allemande (« 1.234,56 », « 20 % »).
//  CAUSE : `placeholder={jetzt == null ? "" : String(jetzt)}`
//  (KraftstoffEinstellungen.jsx:63, WegToleranzEinstellung.jsx:61).
//  ATTENDU : « 5,5 » et « 7,5 » ; un entier reste « 20 ».
//  Banc de rendu (le vrai composant, rendu serveur) : on lit ce que l'écran émet.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KraftstoffEinstellungen from "../../modules/kraftstoff/components/KraftstoffEinstellungen.jsx";

const rendu = (regeln) => renderToStaticMarkup(
  h(KraftstoffEinstellungen, { regeln, drole: "master", schreibRechte: null, wer: "Administrator", toast: () => {} }));
const platzhalter = (html, id) => {
  const feld = html.match(new RegExp(`<input[^>]*${id}[^>]*>`));
  return feld && (feld[0].match(/placeholder="([^"]*)"/) || [])[1];
};

describe("PARCOURS 093 · F3 — la tolérance en vigueur s'écrit à l'allemande", () => {
  it("Toleranz 5,5 % → « 5,5 »", () => {
    expect(platzhalter(rendu({ schwelleProzent: 5.5, wegToleranzProzent: 10 }), 'id="kf-einst-toleranz-feld"')).toBe("5,5");
  });
  it("Weg-Toleranz 7,5 % → « 7,5 »", () => {
    const html = rendu({ schwelleProzent: 20, wegToleranzProzent: 7.5 });
    const alle = [...html.matchAll(/<input[^>]*placeholder="([^"]*)"[^>]*>/g)].map((m) => m[1]);
    expect(alle).toContain("7,5");
    expect(alle).not.toContain("7.5");
  });
  it("contrôle : un entier reste « 20 »", () => {
    expect(platzhalter(rendu({ schwelleProzent: 20, wegToleranzProzent: 5 }), 'id="kf-einst-toleranz-feld"')).toBe("20");
  });
});
