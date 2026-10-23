// ============================================================
//  W2 · BANC D'ÉCRAN — LA QUESTION, ET LA PASTILLE DE QUI PLANTE.
//  Clause 241 ② du Wortlaut ; clause 228 (le rendu est une exigence) ;
//  clause 232 (ancres stables et recette).
//
//  Les composants se rendent par `renderToStaticMarkup`, comme tous les bancs
//  d'écran de la maison (SchichtDetail, MonatsAbschluss, DateiVorschau) : la
//  suite tourne en environnement `node`, sans DOM. On lit donc le HTML RENDU,
//  jamais une intention écrite en commentaire.
//
//  CE QU'IL ÉPINGLE :
//   ① chaque conflit montre SON endroit (champ, jour, Kasten) et LES DEUX
//      valeurs — celui qui décide voit ce qu'il compare ;
//   ② l'état vide DIT POURQUOI, il n'affiche pas un tiret ;
//   ③ une case VIDÉE s'écrit « (leer) » et une valeur ABSENTE « nicht
//      gesetzt » : `null` n'est pas `""`, et aucun blanc n'est muet ;
//   ④ sans porte d'écriture, les deux boutons sont fermés ET DISENT pourquoi
//      (audit-knopf-ohne-grund) ;
//   ⑤ « Schließen » refuse tant qu'il reste une question, avec son motif ;
//   ⑥ l'auteur de la valeur enregistrée est NOMMÉ quand la présence le donne,
//      et « eine andere Sitzung » sinon — jamais un nom deviné ;
//   ⑦ les ancres du registre F7 sont toutes là ;
//   ⑧ la présence : `null` ≠ `[]` ≠ une liste ; au-delà de trois, on compte ;
//   ⑨ les cinq langues, par le dictionnaire de la maison ;
//   ⑩ sous 430 px, une colonne : la classe est posée et la feuille la connaît.
//
//  Fixtures INVENTÉES ; aucune donnée de personne réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AUTO from "../../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../../i18n.js";
import { css } from "../../../styles.js";
import PlanKonflikte from "../components/PlanKonflikte.jsx";
import PlanPraesenz from "../components/PlanPraesenz.jsx";

beforeAll(() => { uebersetzungenEinmischen(AUTO); });
afterEach(() => { setActiveLang("de"); });

/** renderToStaticMarkup échappe l'apostrophe et le guillemet : on lit le
 *  texte comme un humain le lit. */
const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const rendre = (C, p) => lisbar(renderToStaticMarkup(createElement(C, p)));

const WOCHE = {
  tag: "2026-KW41", monday: "2026-10-05T00:00:00.000Z",
  blocks: [
    { addr: "", rechnr: "", titles: Array(7).fill("Nordstrecke"), days: [], pers: [], mat: [] },
    { addr: "", rechnr: "", titles: Array(7).fill(""), days: [], pers: [], mat: [] },
  ],
};
const KONFLIKT = {
  pfad: "blocks.0.days.1.uhrzeit", meins: "22:00", server: "06:00", basis: "18:00",
};
const PRAESENZ = [{ sitzung: "sz-2", name: "Planer Nord", kasten: "Nordstrecke", seit: "2026-10-05T07:12:00.000Z" }];

describe("W2 ① l'écran montre la question, pas une décision déjà prise", () => {
  it("chaque conflit porte son endroit et LES DEUX valeurs", () => {
    const h = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: PRAESENZ, onWahl: () => {}, onSchliessen: () => {} });
    expect(h).toContain("Uhrzeit");
    expect(h).toContain("Nordstrecke");
    expect(h).toContain("Dienstag");
    expect(h).toContain("22:00");
    expect(h).toContain("06:00");
    expect(h).toContain("Meine behalten");
    expect(h).toContain("Die andere behalten");
    // Ce qui est ENREGISTRÉ est dit en clair : personne ne le devine.
    expect(h).toContain("Gespeichert ist derzeit:");
  });

  it("l'état vide DIT POURQUOI — il n'affiche pas un tiret", () => {
    const h = rendre(PlanKonflikte, { konflikte: [], woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    expect(h).toContain('data-anker="plan-konflikte-leer"');
    expect(h).toContain("Kein offener Konflikt.");
    expect(h).toContain("Pfad für Pfad zusammengeführt");
    expect(h).toContain("Alles zusammengeführt");   // la pastille, pas un bouton
  });

  it("une case VIDÉE et une valeur ABSENTE ne se disent pas de la même façon", () => {
    const h = rendre(PlanKonflikte, {
      konflikte: [
        { pfad: "blocks.0.days.2.kunde", meins: "", server: "Bahnbau Nord", basis: "Alt" },
        { pfad: "blocks.0.pers.0", meins: null, server: { perDay: [] }, basis: { perDay: [] } },
      ],
      woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {},
    });
    expect(h).toContain("(leer)");           // la case qu'on a vidée : une saisie
    expect(h).toContain("nicht gesetzt");    // la valeur qui n'existe pas
    expect(h).toContain("ganzer Eintrag");
    expect(h).toContain("Ganze Einsatzzeile");
  });

  // 16.10.2026 · BUGS-947 S125-3 — CE BANC MESURAIT LA DEVINETTE.
  // Il exigeait que la PRESENCE nomme l'auteur de la valeur du serveur. Or une
  // présence dit « cette session tient ce Kasten maintenant », jamais « cette
  // session a écrit cette valeur » : un collègue qui avait seulement ouvert le
  // Kasten était nommé auteur dans la boîte où l'on tranche entre sa saisie et
  // la sienne, et deux Kästen de même titre désignaient l'autre. L'exigence
  // reste la même — « jamais deviné » — mais elle vaut maintenant AUSSI quand
  // une présence existe : seul un auteur porté par le conflit lui-même se dit.
  it("l'auteur est NOMMÉ quand le conflit le porte, et jamais deviné sinon", () => {
    const avec = rendre(PlanKonflikte, {
      konflikte: [{ ...KONFLIKT, urheber: { name: "Planer Nord", seit: "2026-10-05T07:12:00.000Z" } }],
      woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {},
    });
    expect(avec).toContain("Planer Nord");
    const sans = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    expect(sans).toContain("Eingabe aus einer anderen Sitzung");
    expect(sans).not.toContain("Planer Nord");
  });

  it("une présence sur le même Kasten ne devient PAS une signature", () => {
    const h = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: PRAESENZ, onWahl: () => {}, onSchliessen: () => {} });
    expect(h).not.toContain("Planer Nord");
    expect(h).toContain("Eingabe aus einer anderen Sitzung");
  });

  it("un Kasten sans titre se DIT « ohne Namen » au lieu d'un blanc", () => {
    const h = rendre(PlanKonflikte, {
      konflikte: [{ pfad: "blocks.1.days.0.status", meins: "abgesagt", server: "bestaetigt", basis: "" }],
      woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {},
    });
    expect(h).toContain("Kasten ohne Namen");
  });
});

describe("W2 ② tout bouton qui refuse dit pourquoi", () => {
  it("sans porte d'écriture, les deux réponses sont fermées ET motivées", () => {
    const h = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: [], onWahl: null, onSchliessen: () => {} });
    expect(h).toContain("Diese Ansicht darf den Plan nicht schreiben.");
    // Deux boutons fermés : la réponse « meine » et la réponse « die andere ».
    expect((h.match(/disabled=""/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  it("« Schließen » refuse tant qu'il reste une question, avec son motif", () => {
    const offen = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    expect(offen).toContain("Erst entscheiden — sonst bleibt deine Eingabe ungespeichert.");
    const leer = rendre(PlanKonflikte, { konflikte: [], woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    // Plus rien à trancher : le bouton s'ouvre, et il n'a plus de motif à dire.
    expect(leer).not.toContain("Erst entscheiden");
  });
});

describe("W2 ③ les ancres du registre F7", () => {
  it("chaque zone et chaque geste porte la sienne", () => {
    const h = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: PRAESENZ, onWahl: () => {}, onSchliessen: () => {} });
    for (const a of ["plan-konflikte", "plan-konflikte-kopf", "plan-konflikte-pastille",
      "plan-konflikt-0", "plan-konflikt-0-meins", "plan-konflikt-0-server",
      "plan-konflikt-0-nimm-meins", "plan-konflikt-0-nimm-server", "plan-konflikte-schliessen"]) {
      expect(h, `ancre manquante : ${a}`).toContain(`data-anker="${a}"`);
    }
  });
});

describe("W2 ④ « wer plant gerade »", () => {
  it("rien de MESURÉ, rien de montré — `null` n'est pas une liste vide", () => {
    expect(rendre(PlanPraesenz, { eintraege: null, kasten: "Nordstrecke" })).toBe("");
    expect(rendre(PlanPraesenz, { eintraege: [], kasten: "Nordstrecke" })).toBe("");
  });

  it("le collègue de CE Kasten, et lui seul", () => {
    const h = rendre(PlanPraesenz, {
      eintraege: [...PRAESENZ, { sitzung: "sz-3", name: "Planer Süd", kasten: "Südtunnel", seit: null }],
      kasten: "Nordstrecke",
    });
    expect(h).toContain("Planer Nord");
    expect(h).not.toContain("Planer Süd");
    expect(h).toContain('data-anker="plan-praesenz-0"');
    expect(h).toContain("bearbeitet diesen Kasten");
  });

  it("au-delà de trois, on COMPTE au lieu d'empiler", () => {
    const viele = [1, 2, 3, 4, 5].map((n) => ({ sitzung: "sz-" + n, name: "Planer " + n, kasten: "Nordstrecke", seit: null }));
    const h = rendre(PlanPraesenz, { eintraege: viele, kasten: "Nordstrecke" });
    expect(h).toContain('data-anker="plan-praesenz-mehr"');
    expect(h).toContain("+2");
  });

  it("une session sans nom ne s'invente pas un nom", () => {
    const h = rendre(PlanPraesenz, { eintraege: [{ sitzung: "sz-9", name: "", kasten: "Nordstrecke", seit: null }], kasten: "Nordstrecke" });
    expect(h).toContain("Andere Sitzung");
  });
});

describe("W2 ⑤ les cinq langues", () => {
  const DE = ["Gleichzeitige Änderungen im Plan", "Meine behalten", "Die andere behalten",
    "Kein offener Konflikt.", "Deine Eingabe", "Wer plant gerade"];
  for (const l of ["fr", "en", "tr", "pl", "ro"]) {
    it(`${l} : l'écran ne reste pas allemand`, () => {
      for (const s of DE) {
        expect(AUTO[l][s], `« ${s} » sans ${l}`).toBeTruthy();
        expect(AUTO[l][s], `« ${s} » non traduit en ${l}`).not.toBe(s);
      }
    });
  }

  it("l'écran RENDU parle bien la langue choisie", () => {
    setActiveLang("fr");
    const h = rendre(PlanKonflikte, { konflikte: [KONFLIKT], woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    expect(h).toContain("Garder la mienne");
    expect(h).toContain("Garder l'autre");
    expect(h).not.toContain("Meine behalten");
  });
});

describe("W2 ⑥ le rendu est une exigence (clause 228)", () => {
  it("sous 430 px, les deux côtés passent en UNE colonne — la feuille le dit", () => {
    const i = css.indexOf("== ANKER-W2-PLANKONFLIKTE ==");
    expect(i, "le bloc nommé de W2 est dans la feuille").toBeGreaterThan(-1);
    const bloc = css.slice(i);
    expect(bloc).toMatch(/@media\(max-width:430px\)\{[\s\S]*\.pk-seiten\{grid-template-columns:1fr\}/);
    expect(bloc).toMatch(/\.pk-knopf\{[^}]*min-height:var\(--tap\)/);
  });

  it("aucune couleur en dur, aucun !important neuf dans le bloc de W2", () => {
    // On repart du `/*` QUI OUVRE l'en-tête : sinon le retrait des
    // commentaires ne trouve pas son début, et la phrase « aucun !important
    // n est ajoute » de l'en-tête se compte elle-même comme une infraction.
    const anker = css.indexOf("== ANKER-W2-PLANKONFLIKTE ==");
    expect(anker).toBeGreaterThan(-1);
    const i = css.lastIndexOf("/*", anker);
    const j = css.indexOf("\n/* ====", anker + 10);
    const bloc = css.slice(i, j < 0 ? undefined : j).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toMatch(/\brgba?\(/);
    expect(bloc).not.toMatch(/!important/);
  });

  it("chaque classe écrite par les deux écrans existe dans la feuille", () => {
    for (const k of ["pk-wrap", "pk-kopf", "pk-titel", "pk-erklaerung", "pk-leer", "pk-liste",
      "pk-fall", "pk-ort", "pk-feld", "pk-wo", "pk-seiten", "pk-seite", "pk-quelle", "pk-wert",
      "pk-knopf", "pk-gespeichert", "pk-fehler", "pk-fuss",
      "pp-wrap", "pp-chip", "pp-punkt", "pp-name"]) {
      expect(css, `classe absente de la feuille : .${k}`).toContain("." + k);
    }
  });
});
