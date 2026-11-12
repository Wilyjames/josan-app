// ============================================================
//  SIM5 — Kraftstoff, NOUVEL ORDRE DE LE PROPRIÉTAIRE (23.10, relais) :
//  « pour le carburant au nveau des parametres, il faut ajouter un endroit
//    ou on met einstellen la tolerance.. »
//  UNE seule valeur (schwelleProzent / verbrauchRegeln, deja construite et
//  deja gardee par entscheidungsRechtFehler), lue par deux usages : (a)
//  l'alerte de depassement de la semaine (deja cablee, VerbrauchWoche) ;
//  (b) la Freigabe automatique (volet SUIVANT, pas celui-ci). Ce commit ne
//  pose QUE l'endroit nomme : aucune seconde autorite, aucune seconde
//  valeur -- meme cle de cache (VERBRAUCH_REGELN_QK), meme porte
//  (verbrauchRegelnSpeichern).
// ------------------------------------------------------------
//  Convention de la maison : AUCUN test interactif (pas de
//  @testing-library/react). Composant feuille, pilote par props -> rendu
//  statique (renderToStaticMarkup), comme MitAutoRecap/Schaetzung.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KraftstoffEinstellungen from "../components/KraftstoffEinstellungen.jsx";
import { korrekturBrauchtHand } from "../logic.js";

const rendre = (props = {}) => renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
  drole: "kraftstoff", schreibRechte: null, wer: "Kraftstoff-Manager", toast: () => {},
  regeln: { schwelleProzent: 20, gesetztVon: null, gesetztAm: null },
  ...props,
}));

describe("SIM5 Kraftstoff — Toleranz dans les Einstellungen (endroit nomme)", () => {
  it("① porte un endroit nomme « Einstellungen », anker dedie", () => {
    const html = rendre();
    expect(html).toMatch(/kraftstoff\.einstellungen-toleranz/);
  });

  it("② affiche la valeur courante de la MEME regle (schwelleProzent), pas une seconde valeur", () => {
    const html = rendre({ regeln: { schwelleProzent: 33, gesetztVon: "T. Testperson", gesetztAm: null } });
    expect(html).toMatch(/33/);
    expect(html).toMatch(/T\. Testperson/);
  });

  it("③ dit les DEUX usages dans son propre texte (alerte ET Freigabe) — et le second n'est pas qu'une promesse : la relecture LOT A (23.10) a signale qu'au moment de ce commit (bcdf94f76) aucun code ne lisait encore schwelleProzent pour la Freigabe automatique ; depuis 1118f8284, korrekturBrauchtHand() (logic.js) le fait reellement — ce test le verifie, pas seulement le mot a l'ecran", () => {
    const html = rendre();
    expect(html.toLowerCase()).toMatch(/alarm|warnung|schwelle/);
    expect(html.toLowerCase()).toMatch(/freigabe/);
    // La phrase n'engage que si le code engage : meme schwelleProzent, meme porte.
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 150, schwelleProzent: 20 })).toBe(true);
    expect(korrekturBrauchtHand({ betragVorschlag: 100, betragNeu: 105, schwelleProzent: 20 })).toBe(false);
  });

  it("④ sans le droit d'ecriture, le champ est desactive mais la valeur reste visible", () => {
    const html = rendre({ schreibRechte: null, drole: "statistiker" });
    expect(html).toMatch(/disabled/);
    expect(html).toMatch(/20/);
  });

  it("⑤ avec le droit, le champ n'est pas desactive", () => {
    const html = rendre({ drole: "kraftstoff" });
    const champ = html.match(/<input[^>]*id="kf-einst-toleranz-feld"[^>]*>/);
    expect(champ && champ[0]).not.toMatch(/disabled/);
  });

  it("⑥ regeln absent (lecture pas encore arrivee) : n'affiche aucune valeur inventee", () => {
    const html = rendre({ regeln: null });
    expect(html).not.toMatch(/undefined|NaN|null/);
  });
});
