// ============================================================
//  05.09.2026 (21 h) · KONF2 · S24 — « DER ABGELAUFENE SCHEIN SPERRT DIE
//  LOHN-FREIGABE ». Confirmation d'écran RENDUE ROUGE, réparée ici.
//
//  CE QUE LE MESUREUR A RENDU (S24.confirm.json, voie3) — verdikt ROUGE, les
//  TROIS lignes `repariert[]` marquées `ecran_manquant:true` :
//    gelesen : « 1 SEULE ligne au mois entier : "Ionuț Barbu" — 0 h, 0,00 €,
//               non gesperrt. Aucun nom ne porte les préfixes P-R01/T4-MA/
//               T14-MA/P-KETTE. » … « 0 ligne sur 1 porte le jeton 🔒. »
//
//  LE MOTIF DU ROUGE EST EXACT, ET IL DÉSIGNE UN VRAI DÉFAUT D'ÉCRAN — pas
//  seulement un sol trop maigre. Une LIGNE du Lohn-Monat n'existe que pour un
//  homme qui a un Einsatz réel dans le mois (`berechneLohnMonat`). Le cadenas
//  d'un homme SANS Einsatz n'a donc, dans tout l'écran, qu'une seule surface :
//  le BANDEAU rouge du haut. Or ce bandeau écrivait sa propre phrase, à la
//  main, et elle disait MOINS que la porte :
//
//      AVANT   `x.typName + (x.fehlt ? " fehlt"
//                : x.pruef === "ungeprueft" ? " nicht kontrolliert"
//                : x.pruef ? " " + x.pruef : " abgelaufen")`
//
//   (a) PAS DE DATE. « BÜP-Schein abgelaufen » ne distingue pas un retard
//       d'un jour d'un papier mort depuis deux ans. La porte, elle, a reçu la
//       date le 05.09 (`lohnSperrGrundText`, doctrine S35 « le motif dit le
//       type ET depuis quand ») — et c'est cette moitié-là que la ligne
//       `repariert[]` n°3 promettait à l'écran. Elle n'y était que dans le
//       `title` du jeton de LIGNE, c'est-à-dire nulle part pour un homme sans
//       ligne.
//   (b) LE CODE TECHNIQUE SORTAIT. `" " + x.pruef` affiche `ungueltig` —
//       le code, pas le mot, et sans tréma. La porte le rend par
//       `PRUEF_LABEL` (« ungültig »), comme VerwaltungBereich.jsx. Deux
//       textes pour une seule règle : celui qu'on lit toujours était le plus
//       pauvre des deux.
//
//  ET LE TROISIÈME DÉFAUT, sur la même ligne JSX que la Freigabe :
//   (c) L'IDENTITÉ. `frei={istFreigegeben(freigaben, mk, maIdVon(A.name))}`
//       reconnaît l'HOMME (décision 27, `lohnFreigabeId` : « deux "Müller"
//       ne partagent pas une Freigabe ») ; `dokSperre={lohnSperren.get(
//       A.name)}`, posé le lendemain, repartait du NOM BRUT. Deux hommes du
//       même nom n'ont qu'UNE entrée dans la carte : celui dont le dossier
//       est propre porte le 🔒 de l'autre, et son clic est refusé À L'ÉCRAN
//       avec des papiers qui ne sont pas les siens — pendant que la porte
//       (`dokumentSperre`, qui juge sur l'ID) l'aurait laissé passer.
//
//  Ce banc REND l'écran (`renderToStaticMarkup`), comme agenten-bauB — la
//  question posée est « qu'est-ce qui est LU », pas « qu'est-ce qui est
//  calculé ». Le sol est celui du banc S24 de la porte : même homme, même
//  type Pflicht, même exemplaire périmé le 14.09.2026, jugé le 15.09.2026.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { nichtPlanbar } from "../../verwaltung/logic.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { LOHN_KONFIG_DEF } from "../logic.js";
import LohnBereich from "../components/LohnBereich.jsx";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MA = "p-kette-k2s24-frei";
const NAME = "P-KETTE-K2S24 (Dorian Frei)";
const TYP = "typ-kette-k2s24-buep";
const TYP_NAME = "BÜP-Schein";
const FKT = "325 BÜP";
// Le 15.09.2026 : l'exemplaire du 06.09.2026 est périmé depuis neuf jours.
//
// 11.09.2026 — POURQUOI L'ÉCHÉANCE A RECULÉ DU 14 AU 06. Sur ordre du CEO, la
// porte de la paie juge LE MOIS TRAVAILLÉ : les fonctions réellement exercées,
// chacune à SA date (`maPlanbarFuerEinsaetze`). La semaine jouée par ce banc va
// du 07 au 11.09 ; un papier périmé le 14.09 était donc VALABLE chacune de ces
// cinq journées, et arrêter l'argent d'un travail fait en règle serait une
// faute. Les QUATRE exigences de phrase du 05.09 (l'homme, le type, la DATE,
// le code technique qui ne sort pas) sont toutes reprises telles quelles — sur
// un dossier qui est réellement en défaut aux jours travaillés.
const JETZT = new Date("2026-09-15T09:05:00.000Z");

/** L'exemplaire PÉRIMÉ, contrôlé en son temps — celui qui bloque. */
const ALT = { id: "dok-k2s24-alt", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2026-09-06", createdAt: "2024-03-14T09:00:00.000Z",
  pruefung: { status: "geprueft" } };
/** Un exemplaire VALABLE mais déclaré invalide au contrôle — le cas (b). */
const UNGUELTIG = { id: "dok-k2s24-ung", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2029-09-14", createdAt: "2026-09-01T09:00:00.000Z",
  pruefung: { status: "ungueltig" } };

// DÉCISION 13 (05.09) : « GARDER `auch_fehlend` » — c'est le régime que la
// maison fait tourner, et celui que la mesure S24 a lu à l'écran (Dorian Frei
// portait cinq motifs « fehlt » à côté de son papier périmé). Le banc juge
// donc sous le régime réel, pas sous le standard du code (`nur_abgelaufen`).
const SD = (mitarbeiter) => ({
  mitarbeiter,
  dokumentRegel: "auch_fehlend",
  loehne: Object.fromEntries(mitarbeiter.map((m) => [m.id, { std: 18, satz: 18 }])),
});

const VW = (mitarbeiter, dokumente) => ({
  dokumentTypen: [{ id: TYP, name: TYP_NAME, pflicht: true }],
  maDokumente: dokumente,
  maFunktionen: Object.fromEntries(mitarbeiter.map((m) => [m.id, [FKT]])),
  schulungen: [],
});

/** Une semaine de SEPTEMBRE 2026. `gemeldet` vide → aucun Einsatz, donc
 *  aucune ligne de paie : c'est le mois exact que la confirmation a lu. */
function woche(gemeldet = "") {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 && gemeldet ? FKT : "", gemeldet: d < 5 ? gemeldet : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: "07.09-13.09", monday: "2026-09-07T00:00:00.000Z", blocks: [b] };
}

const rendre = ({ mitarbeiter, dokumente, gemeldet = "", drole = "lohn" }) => {
  const sd = SD(mitarbeiter);
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["verwaltung", "uebersicht"], VW(mitarbeiter, dokumente));
  queryClient.setQueryData(["antraege", "lohn"], []);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche(gemeldet)], stammdaten: sd },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole, goto: () => {},
    })));
};

const UN = [{ id: MA, name: NAME, funktionen: [FKT] }];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
  vi.useFakeTimers();
  vi.setSystemTime(JETZT);
});
afterEach(() => { vi.useRealTimers(); });

// ============================================================
//  ① RESSERRÉ LE 06.09.2026 — DÉCISION 40.
//
//  « Bandeau "Lohn-Freigabe gesperrt" (S24) : ne nomme que les hommes qui ont
//  une paie dans le mois affiché ; les autres bloqués restent sur le radar
//  "nicht planbar", pas sur la paie. » (ENTSCHEIDUNGEN-26-2026-09-05.md,
//  décision 40.)
//
//  CE QUE CE BLOC TENAIT LA VEILLE, ET POURQUOI IL CHANGE DE SURFACE. Le
//  05.09 à 21 h, la seule surface du cadenas pour un homme SANS ligne était ce
//  bandeau : le banc l'a donc mesuré sur le mois VIDE. La décision 40 tranche
//  l'autre moitié de la question — `nichtPlanbar` juge le REGISTRE ENTIER, et
//  un bandeau qui nomme cinquante hommes dont quarante-neuf n'ont pas un euro
//  dans le mois n'est plus lu du tout.
//
//  RIEN N'EST DÉSARMÉ, et c'est la règle du dépôt : les QUATRE exigences de
//  phrase du 05.09 — l'homme, le type, la DATE (S35), le code technique qui ne
//  sort pas, la formulation unique de `lohnSperrGrundText` — sont toutes
//  reprises mot pour mot ci-dessous, sur la surface où la décision 40 les
//  garde : le mois où l'homme a une paie. Ce qui s'ajoute est le silence, sur
//  le mois où il n'en a pas.
// ============================================================
describe("KONF2 · S24 ① — le bandeau parle du mois affiché (décision 40)", () => {
  it("LE SOL DE LA CONFIRMATION : Lohn-Monat 09/2026 sans le moindre Einsatz", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT] });
    expect(html, "c'est bien le mois vide qu'a lu la voie3")
      .toContain("Keine Einsätze in diesem Monat");
    expect(html, "aucune ligne, donc aucun jeton de ligne : le rouge du mesureur était juste")
      .not.toContain("🔒 " + TYP_NAME + "</span>");
  });

  it("DÉCISION 40 — sur un mois SANS paie pour lui, le bandeau se tait", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT] });
    expect(html, "il n'a pas un euro dans ce mois : la paie n'a rien à lui dire")
      .not.toContain("Lohn-Freigabe gesperrt");
    expect(html, "…et son dossier reste entier ailleurs — le radar « nicht planbar » de la Verwaltung")
      .not.toContain("abgelaufen 06.09.2026");
  });

  it("SIGNATURE DU ROUGE — le bandeau NOMME l'homme, le TYPE et LA DATE", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT], gemeldet: NAME });
    expect(html, "le bandeau parle dès que l'homme a une paie dans ce mois")
      .toContain("Lohn-Freigabe gesperrt");
    expect(html).toContain(NAME);
    expect(html, "le type — signature d'échec n°3 du scénario").toContain(TYP_NAME);
    expect(html, "S35 : le motif dit le type ET DEPUIS QUAND — c'est ce qui manquait")
      .toContain("abgelaufen 06.09.2026");
  });

  it("le code technique `ungueltig` ne sort plus à l'écran — « ungültig »", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [UNGUELTIG], gemeldet: NAME });
    expect(html).toContain("ungültig");
    expect(html, "`\" \" + x.pruef` crachait le code de la base dans le bandeau")
      .not.toMatch(/ungueltig/);
  });

  it("« fehlt » reste « fehlt » — sans date, un papier absent n'en a pas", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [], gemeldet: NAME });
    expect(html).toContain(`${TYP_NAME} (fehlt)`);
    expect(html, "décision 13 : `auch_fehlend` RESTE — un dossier vide bloque aussi la paie")
      .toContain("Lohn-Freigabe gesperrt");
  });

  it("UNE SEULE FORMULATION : l'écran ne recopie plus la règle de la porte", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT], gemeldet: NAME });
    // La phrase du bandeau est celle que `lohnSperrGrundText` produit : type,
    // parenthèse, état, date. L'ancienne était « BÜP-Schein abgelaufen » nu.
    expect(html).toContain(`${TYP_NAME} (abgelaufen 06.09.2026)`);
  });
});

// ============================================================
//  ② LA LIGNE — le jeton 🔒 quand l'homme a bien un Einsatz.
// ============================================================
describe("KONF2 · S24 ② — sur une VRAIE ligne, le jeton et le bouton", () => {
  it("la ligne existe, elle porte le jeton 🔒 avec le type", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT], gemeldet: NAME });
    expect(html, "cette fois le mois porte une ligne").not.toContain("Keine Einsätze in diesem Monat");
    expect(html).toContain(NAME);
    expect(html, "le jeton de la ligne — repariert[] n°3, 2e moitié").toContain("🔒 " + TYP_NAME);
  });

  it("le motif COMPLET voyage dans le `title` du jeton — type ET date", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT], gemeldet: NAME });
    expect(html).toMatch(/title="[^"]*Lohn-Freigabe gesperrt[^"]*06\.09\.2026/);
  });

  it("le bouton « Lohn freigeben » reste offert — la porte refuse, l'écran ne cache rien", () => {
    const html = rendre({ mitarbeiter: UN, dokumente: [ALT], gemeldet: NAME });
    expect(html, "un bouton retiré n'apprend rien ; c'est le refus NOMMÉ qui apprend")
      .toContain("Lohn freigeben");
  });

  it("dossier propre : ni bandeau, ni jeton", () => {
    const OK = { id: "dok-k2s24-ok", mitarbeiterId: MA, typId: TYP,
      ablaufAm: "2029-09-14", createdAt: "2026-09-01T09:00:00.000Z",
      pruefung: { status: "geprueft" } };
    const html = rendre({ mitarbeiter: UN, dokumente: [OK], gemeldet: NAME });
    expect(html).not.toContain("Lohn-Freigabe gesperrt");
    expect(html).not.toContain("🔒 " + TYP_NAME);
  });
});

// ============================================================
//  ③ L'IDENTITÉ — deux hommes, un seul nom.
// ============================================================
describe("KONF2 · S24 ③ — la carte des verrous s'indexe sur l'HOMME, pas sur son nom", () => {
  const A = { id: "p-kette-k2s24-mueller-a", name: "P-KETTE-K2S24 Müller", funktionen: [FKT] };
  const B = { id: "p-kette-k2s24-mueller-b", name: "P-KETTE-K2S24 Müller", funktionen: [FKT] };

  it("LE DÉFAUT, mesuré sur la logique de la maison : la clé par NOM en perd un", () => {
    const gesperrt = nichtPlanbar([A, B],
      [{ ...ALT, id: "dok-a", mitarbeiterId: A.id }],
      [{ id: TYP, name: TYP_NAME, pflicht: true }],
      { [A.id]: [FKT], [B.id]: [FKT] }, JETZT, SD([A, B]));
    expect(gesperrt.length, "les DEUX sont bloqués (A périmé, B n'a rien — décision 13)").toBe(2);
    expect(new Map(gesperrt.map((x) => [x.name, x.gruende])).size,
      "l'ANCIENNE clé : deux hommes, une seule entrée — le second écrase le premier").toBe(1);
    expect(new Map(gesperrt.map((x) => [x.id, x])).size,
      "la clé NEUVE, celle de `lohnFreigabeId` (décision 27) : chacun la sienne").toBe(2);
  });

  it("chacun garde SON motif : celui de A dit la date, celui de B dit « fehlt »", () => {
    const gesperrt = nichtPlanbar([A, B],
      [{ ...ALT, id: "dok-a", mitarbeiterId: A.id }],
      [{ id: TYP, name: TYP_NAME, pflicht: true }],
      { [A.id]: [FKT], [B.id]: [FKT] }, JETZT, SD([A, B]));
    const parId = new Map(gesperrt.map((x) => [x.id, x.gruende]));
    expect(parId.get(A.id)[0].ablaufAm, "A : l'exemplaire périmé, avec sa date").toBe("2026-09-06");
    expect(parId.get(B.id)[0].fehlt, "B : rien au dossier").toBe(true);
    // Sous l'ancienne clé, l'un des deux aurait porté le motif de l'autre —
    // un refus à l'écran nommant un papier qui n'est pas le sien.
    expect(parId.get(A.id)[0].fehlt).toBeUndefined();
  });
});
