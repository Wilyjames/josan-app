// ============================================================
//  BA-06 (11.11.2026, audit métier « Verwaltung ») — PLANSPERRE JE FUNKTION :
//  l'avis « interrupteur éteint » ne montre plus la CLÉ TECHNIQUE au lecteur.
//
//  Vu au parcours local (master/chefin/verwaltung, Personal, 390/820/1440 px) :
//  « 🔒 Schalter plansperre.je_funktion ist AUS: Einstellungen nur lesbar … ».
//  Une Verwaltung ne sait pas ce qu'est « plansperre.je_funktion » : c'est le
//  nom d'un interrupteur serveur (docs/schalter). Le texte dit maintenant ce qui
//  se passe en allemand clair ; la clé reste lisible pour l'administrateur dans
//  l'attribut `title` et `data-schalter` (diagnostic), pas dans la phrase.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PlansperreJeFunktion from "../components/PlansperreJeFunktion.jsx";
import { PLANSPERRE_SCHALTER, plansperreJeFunktionAn } from "../plansperreFunktion.js";

const sichtbar = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("BA-06 · Plansperre je Funktion — Schalter AUS in Klartext", () => {
  it("l'interrupteur est AUS par défaut (prémisse du banc)", () => {
    expect(plansperreJeFunktionAn()).toBe(false);
  });
  it("le texte visible ne contient pas la clé technique, il dit « noch nicht freigeschaltet »", () => {
    const html = renderToStaticMarkup(<PlansperreJeFunktion vw={{ dokumentTypen: [] }} mitarbeiter={[]} />);
    const hinweis = /data-testid="plansperre-schalter-aus"[^>]*>([\s\S]*?)<\/div>/.exec(html);
    expect(hinweis, "l'avis est rendu").toBeTruthy();
    const text = sichtbar(hinweis[1]);
    expect(text).not.toContain(PLANSPERRE_SCHALTER);
    expect(text).not.toMatch(/Schalter\s/);
    expect(text).toContain("noch nicht freigeschaltet");
    expect(text).toContain("nur lesbar");
  });
  it("la clé reste lisible pour le diagnostic (title / data-schalter)", () => {
    const html = renderToStaticMarkup(<PlansperreJeFunktion vw={{ dokumentTypen: [] }} mitarbeiter={[]} />);
    expect(html).toContain(`data-schalter="${PLANSPERRE_SCHALTER}"`);
  });
});
