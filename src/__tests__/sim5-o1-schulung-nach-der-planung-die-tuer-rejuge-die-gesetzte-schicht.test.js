// ===========================================================================
//  SIM5 O1 · ABW-SCHULUNG-KONFLIKT-BESTEHENDE-SCHICHT-01 — ETAPE (1), LE
//  CONSTAT. 23.10.2026.
//
//  L ORDRE : « une Schicht deja planifiee AVANT l inscription d une Schulung
//  doit apparaitre dans le plan comme un conflit nomme. Rien n est efface en
//  silence, la personne tranche. 1. Confirme dans App.jsx qu aucun
//  avertissement de ce genre n existe. 2. S il manque, construis-le. »
//
//  MESURE : IL NE MANQUE PAS. Et il ne manque pas parce que la maison n a pas
//  construit un avertissement de plus — elle REFAIT TOURNER LA PORTE sur les
//  cellules DEJA POSEES, a chaque rendu du plan. L ordre des deux actes (la
//  Schicht d abord, la Schulung ensuite) ne change donc rien : le constat
//  n est pas un evenement attache a l ecriture, c est un JUGEMENT RECALCULE.
//
//  LA CHAINE, RELEVEE LIGNE A LIGNE :
//   logic.js:1098 `wochenBefund` balaie les cellules qui portent `gemeldet`
//                 ou `abgerechnet` — donc les POSEES, pas les brouillons.
//   logic.js:853  `befund` -> `darfEingeplantWerden(ma,{datum,funktion},k)`
//                 « Le Befund ne rejuge rien, il rapporte. »
//   logic.js:855  chaque motif rendu par la porte part en EBENE.A, avec
//                 `{von, bis, thema}`.
//   logic.js:501  le motif Schulung de la porte : `SPERRE.SCHULUNG`,
//                 text « in Schulung », `thema` de la formation.
//   logic.js:831  `item` colle a chaque constat sa REPARATION
//                 (`REPARATUR[code]`) — « une par code, en un seul endroit ».
//   App.jsx:10985 le tiroir de la Schicht : `befundAnsicht(schichtBefund(...))`
//   App.jsx:11009 ce qui s affiche : le NOM (`z.wer`), le MOTIF (`tt(pt.text)`)
//                 et la REPARATION (`tt(pt.fix)`).
//
//  RIEN N EST EFFACE EN SILENCE, ET LA PERSONNE TRANCHE : la cellule RESTE
//  posee (le Befund ne touche pas au plan), le conflit est nomme a cote
//  d elle, et la reparation proposee est « Schulung verschieben oder andere
//  Person waehlen » — deux issues, aucune prise par la machine.
//
//  CINQ LANGUES : les deux mots affiches sont deja des clefs dans les cinq
//  blocs (mesure ci-dessous, clause ⑤). C est le benefice de lire l autorite
//  au lieu d ecrire une deuxieme fois la regle : aucune clef neuve a poser.
//
//  CE QUI MANQUE VRAIMENT, ET CE N EST PAS A MOI (`logic.js` = perimetre O3,
//  PERIMETRES-SIM5.md:94) : `befund` MET le `thema` et les dates dans le
//  constat (clause ③), et `befundAnsicht` ne les emporte PAS dans `punkte`
//  (clause ④, mesuree). Le plan dit donc « in Schulung » la ou le panneau
//  des candidats, SUR LE MEME ECRAN, dit « in Schulung (Erste Hilfe) ·
//  03.11.26 » par `sperrText` (logic.js:578). Deux mots pour un seul fait a
//  quelques lignes d ecart — la contradiction d ecran que S35 existe pour
//  fermer, et la maison l a deja ecrit pour un autre membre de CETTE famille
//  (App.jsx:10420-10434). La reparation tient en une ligne : porter
//  `thema/von/bis` dans `punkte`, et laisser `sperrText` dire le motif.
//
//  AUCUNE CLAUSE ICI NE GELE CE DEFAUT : la clause ④ verifie que le constat
//  PORTE le thema — ce qu une reparation utilisera — et non que la vue le
//  perd. Le jour ou O3 repare, ce banc reste vert.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { befund, befundAnsicht, wochenBefund, planungsKontext, sperrText,
  SPERRE, REPARATUR } from "../modules/einsatzsteuerung/logic.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const AUTO = fs.readFileSync(path.resolve("src/i18n.auto.js"), "utf8");

/** Le corps d une fonction, borne par la PROCHAINE declaration de meme
 *  indentation — jamais une fenetre de taille fixe (« chantier des fenetres »,
 *  17.10 : `SRC.slice(i, i+900)` est la forme malade). */
const corpsDe = (src, entete) => {
  const i = src.indexOf(entete);
  if (i < 0) return "";
  const creux = (entete.match(/^\s*/) || [""])[0];
  const re = new RegExp("^" + creux + "\\S", "m");
  const reste = src.slice(i + entete.length);
  const j = reste.search(re);
  return j < 0 ? reste : reste.slice(0, j);
};

const MA = { id: "ma-schul-1", name: "Alice Muster" };
const STAMM = { mitarbeiter: [MA] };
const JOUR = "2026-11-03";
// La forme REELLE d un enregistrement de Schulung (`datum` / `bisDatum`,
// `schulungsSperren` logic.js(verwaltung):741) — pas une forme inventee pour
// le banc : si la porte ne lisait que `von`/`bis`, ce banc le dirait.
const SCHULUNG = { id: "s-1", mitarbeiterId: MA.id, thema: "Erste Hilfe",
  datum: JOUR, bisDatum: JOUR };

const kontext = () => planungsKontext({ stammdaten: STAMM, schulungen: [SCHULUNG],
  antraege: [], verfuegbarkeit: {}, maDokumente: [], dokumentTypen: [] });

/** La cellule DEJA POSEE : elle porte `gemeldet`, c est ce qui la distingue
 *  d un brouillon pour `wochenBefund` (logic.js:1110). */
const POSTEN = [{ zelle: { gemeldet: MA.name }, funktion: "SA" }];

describe("ABW-SCHULUNG-KONFLIKT-BESTEHENDE-SCHICHT-01 · la porte rejuge la Schicht posee", () => {
  it("① PREUVE DE LECTURE — la porte juge, et sans Schulung elle ne dit rien de la Schulung", () => {
    const sans = planungsKontext({ stammdaten: STAMM, schulungen: [],
      antraege: [], verfuegbarkeit: {}, maDokumente: [], dokumentTypen: [] });
    const r = befund(sans, { datum: JOUR, tag: 1, baustelle: "Musterstadt A", posten: POSTEN });
    expect(r, "le Befund a bien tourne").toBeTruthy();
    expect(r.a.filter((i) => i.code === SPERRE.SCHULUNG), "aucune Schulung, aucun motif Schulung")
      .toHaveLength(0);
  });

  it("② LA SCHULGUNG INSCRITE APRES COUP EST NOMMEE SUR LA CELLULE POSEE", () => {
    const r = befund(kontext(), { datum: JOUR, tag: 1, baustelle: "Musterstadt A", posten: POSTEN });
    const sch = r.a.filter((i) => i.code === SPERRE.SCHULUNG);
    expect(sch, "un constat Schulung, et un seul").toHaveLength(1);
    expect(sch[0].wer, "il NOMME la personne").toBe(MA.name);
    expect(sch[0].text, "et il nomme le motif, avec le mot de l autorite").toBe("in Schulung");
  });

  it("③ LA REPARATION VIENT DE L AUTORITE, PAS D UNE PHRASE DE PLUS", () => {
    const r = befund(kontext(), { datum: JOUR, tag: 1, baustelle: "Musterstadt A", posten: POSTEN });
    const sch = r.a.find((i) => i.code === SPERRE.SCHULUNG);
    expect(REPARATUR[SPERRE.SCHULUNG], "l autorite a bien un conseil pour ce code")
      .toBe("Schulung verschieben oder andere Person wählen");
    expect(sch.fix, "et le constat porte CELUI-LA — deux issues, la personne tranche")
      .toBe(REPARATUR[SPERRE.SCHULUNG]);
  });

  it("④ LE CONSTAT PORTE LE THEMA ET LES DATES (ce qu une vue peut afficher)", () => {
    const r = befund(kontext(), { datum: JOUR, tag: 1, baustelle: "Musterstadt A", posten: POSTEN });
    const sch = r.a.find((i) => i.code === SPERRE.SCHULUNG);
    expect(sch.thema, "le constat sait DE QUELLE formation il parle").toBe("Erste Hilfe");
    expect(sch.von, "et depuis quand").toBe(JOUR);
    // Et l autorite sait DEJA le dire en entier — c est `sperrText` qui le
    // fait pour le panneau des candidats, sur le MEME ecran.
    expect(sperrText([sch], (x) => x), "la phrase complete existe deja")
      .toContain("in Schulung (Erste Hilfe)");
  });

  it("⑤ CINQ LANGUES — les deux mots affiches sont des clefs dans les cinq blocs", () => {
    for (const mot of ["in Schulung", REPARATUR[SPERRE.SCHULUNG]]) {
      const n = AUTO.split(`"${mot}":`).length - 1;
      expect(n, `« ${mot} » dans les cinq blocs de i18n.auto.js`).toBe(5);
    }
  });

  it("⑥ LE PLAN LE LIT VRAIMENT — nom, motif, reparation, et par `tt`", () => {
    expect(APP, "le tiroir de la Schicht appelle la vue du Befund")
      .toContain("befundAnsicht(schichtBefund(planKontext,{datum:dayDate(week.monday,d)");
    expect(APP, "le NOM de la personne s affiche").toContain("<b>{z.wer}</b>");
    expect(APP, "le MOTIF s affiche traduit").toContain("{tt(pt.text)}");
    expect(APP, "la REPARATION s affiche traduite").toContain("{tt(pt.fix)}");
  });

  it("⑦ LE BALAYAGE DE LA SEMAINE PREND LES CELLULES POSEES, PAS LES BROUILLONS", () => {
    const corps = corpsDe(
      fs.readFileSync(path.resolve("src/modules/einsatzsteuerung/logic.js"), "utf8"),
      "export function wochenBefund(kontext, week) {");
    expect(corps, "le balayage a bien ete lu").toBeTruthy();
    expect(corps, "il ne retient que les cellules qui portent un nom pose")
      .toContain('clean(z.gemeldet) || clean(z.abgerechnet)');
    const woche = { monday: "2026-11-02",
      blocks: [{ titles: ["", "Musterstadt A", "", "", "", "", ""],
        days: [null, { geplant: true }, null, null, null, null, null],
        pers: [{ perDay: [null, { gemeldet: MA.name, funktion: "SA" }, null, null, null, null, null] }] }] };
    const wb = wochenBefund(kontext(), woche);
    const alle = wb.schichten.flatMap((s) => s.a || []);
    expect(alle.filter((i) => i.code === SPERRE.SCHULUNG),
      "la semaine entiere remonte le conflit de la cellule posee").toHaveLength(1);
  });

  it("⑧ ET LA VUE GROUPE PAR PERSONNE — deux constats sur un homme se lisent ensemble", () => {
    const r = befund(kontext(), { datum: JOUR, tag: 1, baustelle: "Musterstadt A", posten: POSTEN });
    const sekt = befundAnsicht(r);
    const verboten = sekt.find((s) => s.ebene === "verboten");
    expect(verboten, "la section bloquante existe").toBeTruthy();
    const zeile = verboten.zeilen.find((z) => z.wer === MA.name);
    expect(zeile, "la ligne de la personne existe").toBeTruthy();
    expect(zeile.punkte.some((p) => p.code === SPERRE.SCHULUNG && p.text === "in Schulung"),
      "et elle porte le conflit Schulung avec son mot").toBe(true);
    expect(zeile.punkte.find((p) => p.code === SPERRE.SCHULUNG).fix,
      "et sa reparation").toBe(REPARATUR[SPERRE.SCHULUNG]);
  });
});
