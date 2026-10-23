// ============================================================
//  SIM5 · A16 — LE STAND DE TOUTE LA SEMAINE, ET CELUI QUI A FINI EN FAIT
//  PARTIE.
//
//  L'ORDRE. Wilfrid, 23.10.2026 à 04 h 43 (CONSIGNES-SIM5 §0 bis, 38267cb2f,
//  point (2)) : « panel des Mitarbeiter : Schichten bestätigt / pas encore ».
//
//  CE QUI EXISTAIT DÉJÀ, ET QUI NE SE REFAIT PAS. Le compte a UN SEUL JUGE
//  depuis le 22.10 — `standProPerson` (bestaetigung/logic.js:423), qui rend
//  un enregistrement par homme avec son `{n,m}` et ses états, et dont le `m`
//  est le DÛ (`zaehlende` écarte les Schichten non zählenden : une annulée
//  n'a jamais été à confirmer). Trois écrans le LISENT déjà. Ce banc n'en
//  fabrique pas un quatrième : il mesure un écran qui LIT le même juge.
//
//  CE QUI MANQUAIT, MESURÉ. Le juge rend TOUS les hommes de la semaine ;
//  l'écran, lui, coupait l'ensemble en deux. `UnbestaetigtBoard` rend une
//  ligne complète — nom, `n/m`, puces d'état — pour les seuls qui n'ont pas
//  fini (`ub.zeilen`), et ceux qui sont à `n===m` n'apparaissent qu'en bas,
//  comme une suite de NOMS dans une ligne de résumé (UnbestaetigtBoard:752),
//  sans leur compte et sans leurs états. « Combien a-t-il confirmé, celui
//  qui a tout confirmé ? » n'avait donc pas de réponse à l'écran.
//
//  CE QUE CE BANC TIENT :
//   ① celui qui a FINI apparaît, avec son compte — c'est le rouge d'abord ;
//   ② celui qui n'a pas fini apparaît aussi, avec son compte et ses états ;
//   ③ `m` est le DÛ : une Schicht stornierte n'entre pas au compte ;
//   ④ le filtre montre ce que son nom dit, et rien d'autre ;
//   ⑤ une semaine sans rien à confirmer le DIT, au lieu d'une liste vide ;
//   ⑥ TÉMOIN — l'écran ne recalcule RIEN : il n'importe que le juge. Un
//      quatrième calcul de « cette Schicht compte-t-elle ? » est le défaut
//      n°97, et c'est précisément ce que le juge du 22.10 a supprimé.
//
//  DONNÉES INVENTÉES : « Baustelle Muster », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungsStand from "../components/BestaetigungsStand.jsx";
import { standProPerson } from "../logic.js";

const TAG = "19.10-25.10.26";

/** Deux hommes, une semaine. Anna tient trois Schichten dues ; Bero en tient
 *  deux dues plus une TROISIÈME qui est stornierte — elle ne doit compter
 *  nulle part, et c'est la clause ③. */
const woche = () => ({
  tag: TAG, monday: "2026-10-19",
  blocks: [
    { titles: ["Baustelle Muster", "Baustelle Muster", "Baustelle Muster"],
      days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
      pers: [
        { perDay: [{ gemeldet: "Anna Muster" }, { gemeldet: "Anna Muster" }, { gemeldet: "Anna Muster" }] },
        { perDay: [{ gemeldet: "Bero Muster" }, { gemeldet: "Bero Muster" }, {}] },
      ] },
    { titles: ["Baustelle Zwei"], days: [{ uhrzeit: "07:00-15:00", status: "storniert" }],
      pers: [{ perDay: [{ gemeldet: "Bero Muster" }] }] },
  ],
});

/** Anna a tout confirmé (3/3) ; Bero a confirmé un jour et refusé l'autre
 *  (1/2). Un refus EST une réponse, mais il n'est pas une confirmation. */
const stati = () => new Map([
  [`${TAG}_0_0_0`, { st: "bestaetigt" }],
  [`${TAG}_0_1_0`, { st: "bestaetigt" }],
  [`${TAG}_0_2_0`, { st: "bestaetigt" }],
  [`${TAG}_0_0_1`, { st: "bestaetigt" }],
  [`${TAG}_0_1_1`, { st: "abgelehnt" }],
]);

const rendre = (props) => renderToStaticMarkup(
  createElement(BestaetigungsStand, { week: woche(), statusMap: stati(), ...props }));

describe("SIM5 · A16 — le stand de toute la semaine", () => {
  it("① CELUI QUI A FINI EST LÀ, AVEC SON COMPTE — et c'est ce qui manquait", () => {
    const html = rendre();
    expect(html, "son nom").toContain("Anna Muster");
    // LE FAIT QUI COMPTE : pas seulement le nom, le NOMBRE. Un nom dans une
    // ligne de résumé ne dit pas sur combien.
    expect(html, "trois sur trois, écrit").toContain("3/3");
  });

  it("② celui qui n'a pas fini est là aussi, avec son compte et son état", () => {
    const html = rendre();
    expect(html).toContain("Bero Muster");
    expect(html, "un sur deux").toContain("1/2");
    expect(html, "et le refus est nommé, pas fondu dans « pas encore »").toContain("abgelehnt");
  });

  it("③ `m` EST LE DÛ : une Schicht stornierte n'entre pas au compte", () => {
    // Bero porte TROIS Schichten dans la semaine ; une est stornierte. Le
    // juge en compte deux, et l'écran ne doit pas en inventer une troisième.
    const p = standProPerson(woche(), stati());
    expect(p.find((x) => x.name === "Bero Muster").m, "le juge dit deux").toBe(2);
    expect(rendre(), "l'écran dit deux").toContain("1/2");
    expect(rendre(), "et jamais trois").not.toContain("1/3");
  });

  it("④ le filtre montre ce que son nom dit, et rien d'autre", () => {
    const pasEncore = rendre({ anfangsFilter: "offen" });
    expect(pasEncore, "« pas encore » garde celui qui n'a pas fini").toContain("Bero Muster");
    expect(pasEncore, "et laisse celui qui a fini").not.toContain("Anna Muster");

    const fini = rendre({ anfangsFilter: "fertig" });
    expect(fini, "« tout confirmé » garde celui qui a fini").toContain("Anna Muster");
    expect(fini, "et laisse l'autre").not.toContain("Bero Muster");
  });

  it("⑤ une semaine sans rien à confirmer le DIT, au lieu d'une liste vide", () => {
    const html = renderToStaticMarkup(createElement(BestaetigungsStand,
      { week: { tag: TAG, monday: "2026-10-19", blocks: [] }, statusMap: new Map() }));
    // Une liste vide se lit comme « tout va bien » ; une phrase se lit comme
    // ce qu'elle est. La maison tranche toujours pour la phrase.
    expect(html).toContain("Keine Schichten in dieser Woche");
  });

  it("⑦ les six mots du panneau parlent les cinq langues, et SYMÉTRIQUEMENT", async () => {
    // La règle maison (note n°273) : toute chaîne d'interface vit dans
    // `i18n.auto.js`. Et « cinq langues » se mesure clé par clé, pas sur le
    // compte : cinq blocs qui ont le bon TOTAL peuvent porter des clés
    // différentes. C'est exactement le défaut que ce lot a relevé ailleurs
    // (les huit refus du Lohn, traduits dans zéro langue), et il serait
    // ridicule de le commettre ici.
    const auto = (await import("../../../i18n.auto.js")).default;
    const MOTS = ["Stand der ganzen Woche", "Noch nicht vollständig", "Vollständig bestätigt",
      "Keine Schichten in dieser Woche", "Alle haben bestätigt",
      "Noch hat niemand vollständig bestätigt"];
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      for (const mot of MOTS) {
        expect(auto[lang] && auto[lang][mot], `${lang} · ${mot}`).toBeTruthy();
        expect(auto[lang][mot], `${lang} · ${mot} n'est pas l'allemand recopié`).not.toBe(mot);
      }
    }
  });

  it("⑥ TÉMOIN — l'écran ne recalcule rien : il LIT le juge, il n'en refait pas un quatrième", () => {
    const src = readFileSync("src/modules/bestaetigung/components/BestaetigungsStand.jsx", "utf8");
    expect(src, "le compte vient du juge").toContain("standProPerson");
    // La règle « cette Schicht compte-t-elle ? » (`wirk.zaehlt || unbestaetigt`)
    // vit dans `zaehlende` (logic.js:253) et NULLE PART AILLEURS. La réécrire
    // ici serait la quatrième copie — le défaut n°97.
    expect(src, "aucune copie de la règle du dû").not.toMatch(/wirk\s*\.\s*zaehlt/);
    expect(src, "aucun parcours brut de la semaine").not.toContain("weekEinsaetze");
    // Et aucune écriture : ce panneau lit, il ne décide pas. Donc aucune
    // porte à garder, et c'est pour cela qu'il n'en ouvre aucune.
    expect(src, "aucune écriture de magasin").not.toMatch(/\bsSet\s*\(|\bsSeriell\s*\(/);
  });
});
