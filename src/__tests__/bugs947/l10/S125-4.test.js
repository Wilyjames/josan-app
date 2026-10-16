// ============================================================
//  BUGS-947 / L10 · S125-4 — « DIESEN KASTEN » SANS KASTEN.
//
//  `PlanPraesenz` a deux usages, ecrits dans son propre en-tete : filtre sur
//  un Kasten, ou « absent = toute la semaine ». Dans le second cas la bulle
//  affirmait quand meme « Kollege X bearbeitet diesen Kasten » a cote d'une
//  liste venue de TOUS les Kaesten — donc d'un Kasten que le lecteur ne voit
//  pas, et qui n'est pas celui sous sa souris. La pastille est deja
//  best-effort sur le TEMPS ; elle n'a pas a mentir en plus sur le LIEU.
//
//  Sans filtre, on nomme le Kasten de l'entree ; s'il manque aussi, on dit
//  seulement ce qu'on sait : quelqu'un planifie.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanPraesenz from "../../../modules/einsatzsteuerung/components/PlanPraesenz.jsx";

const rendre = (p) => String(renderToStaticMarkup(createElement(PlanPraesenz, p)))
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

const EINTRAEGE = [
  { sitzung: "s1", name: "Anna Beispiel", kasten: "Nordstrecke", seit: "2026-10-16T08:10:00.000Z" },
  { sitzung: "s2", name: "Bruno Beispiel", kasten: "Südstrecke", seit: "2026-10-16T08:12:00.000Z" },
];

describe("S125-4 · la pastille ne nomme un Kasten que s'il y en a un", () => {
  it("garde son texte d'avant quand on FILTRE sur un Kasten", () => {
    const h = rendre({ eintraege: EINTRAEGE, kasten: "Nordstrecke" });
    expect(h).toContain("Anna Beispiel bearbeitet diesen Kasten");
    expect(h).not.toContain("Bruno");
  });

  it("sans filtre, NOMME le Kasten de chacun au lieu de dire « diesen »", () => {
    const h = rendre({ eintraege: EINTRAEGE });
    expect(h).toContain("Anna Beispiel plant gerade Nordstrecke");
    expect(h).toContain("Bruno Beispiel plant gerade Südstrecke");
    expect(h).not.toContain("bearbeitet diesen Kasten");
  });

  it("sans filtre et sans Kasten sur l'entree, ne dit que ce qu'elle sait", () => {
    const h = rendre({ eintraege: [{ sitzung: "s3", name: "Clara Beispiel" }] });
    expect(h).toContain('title="Clara Beispiel plant gerade"');
    expect(h).not.toContain("Kasten");
  });

  it("une session sans nom non plus ne promet pas un Kasten", () => {
    const h = rendre({ eintraege: [{ sitzung: "s4", kasten: "Nordstrecke" }] });
    expect(h).toContain("plant gerade Nordstrecke");
    expect(h).not.toContain("bearbeitet diesen Kasten");
  });

  it("le compteur « +n » suit la meme regle", () => {
    const viele = [1, 2, 3, 4, 5].map((i) => ({ sitzung: "s" + i, name: "P" + i, kasten: "K" + i }));
    expect(rendre({ eintraege: viele })).toContain("Weitere Sitzungen planen gerade");
    expect(rendre({ eintraege: viele.map((e) => ({ ...e, kasten: "Nordstrecke" })), kasten: "Nordstrecke" }))
      .toContain("Weitere Sitzungen bearbeiten diesen Kasten");
  });

  it("rien de mesure, rien de rendu — la promesse de l'en-tete tient", () => {
    expect(rendre({ eintraege: null })).toBe("");
    expect(rendre({ eintraege: [], kasten: "Nordstrecke" })).toBe("");
  });
});
