// ============================================================
//  06.09.2026 · DÉCISION 43 — LA BARRE DES MOIS OFFRE TOUJOURS LE MOIS
//  SUIVANT, VIDE, EN LECTURE SEULE.
//
//  « Barre des mois du Lohn (S20) : le mois suivant est toujours offert, vide
//  s'il n'a pas d'Einsatz — lecture seule tant qu'il est vide. »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décision 43.)
//
//  CE QUI ÉTAIT MESURÉ (S20). La barre ne listait que les mois PORTANT une
//  Schicht, plus celui d'aujourd'hui (K-1417, décision du 02.09). Le 01.10 à
//  09:00, Irina doit ouvrir « Lohn-Monat 2026-10 » pour vérifier que la nuit du
//  30.09 n'y est PAS comptée une seconde fois — c'est la première signature
//  d'échec du scénario. Tant qu'octobre ne portait aucun Einsatz, la flèche
//  droite était éteinte et le mois injoignable : donc invérifiable, et
//  inexportable puisque DATEV et CSV portent sur le mois AFFICHÉ (n°188).
//
//  UN SEUL MOIS DE PLUS, ET UN SEUL. La barre ne comble toujours aucun trou du
//  passé — elle dit ce qui a eu lieu (K-1417), plus aujourd'hui, plus le pas
//  suivant. Elle reste finie : la flèche droite du dernier mois offert reste
//  éteinte, et cette fin-là se voit.
//
//  LECTURE SEULE tant qu'il est vide : un mois du FUTUR sans le moindre Einsatz
//  ne se clôture pas et n'exporte pas — il n'y a rien à photographier ni à
//  envoyer au Steuerberater, et une clôture posée d'avance ferait ensuite
//  refuser par `monatsWache` chaque Einsatz qu'on y planifierait. Le mois
//  COURANT, lui, reste écrivable même vide : c'est K-1417, « le zéro est la
//  réponse juste ».
//
//  CE QUE CE BANC MESURE COMMENT. La moitié « offert » se lit à l'écran rendu
//  (`renderToStaticMarkup`) : la flèche droite porte le mois où elle mène. La
//  moitié « lecture seule » ne s'atteint qu'en CLIQUANT cette flèche — un rendu
//  statique n'atterrit jamais sur un mois du futur (l'atterrissage se décide
//  sur les mois qui portent des données). Elle se tient donc sur le TEXTE de la
//  source, comme les bancs de forme de la maison.
//
//  À BLANC : magasin en mémoire (MEM/DEMO), horloge pilotée, cloches
//  interceptées, aucune base, aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { LOHN_KONFIG_DEF, monateVerfuegbar } from "../logic.js";
import LohnBereich from "../components/LohnBereich.jsx";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const NAME = "P-E43-ALI";
const FKT = "100 SI";
const MA = { id: "ma-e43", name: NAME, funktionen: [FKT] };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 16.5 } } };
const VW = { dokumentTypen: [], maDokumente: [], maFunktionen: { [MA.id]: [FKT] }, schulungen: [] };

/** Une semaine de SEPTEMBRE 2026, un homme planifié cinq jours. */
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "BS-KETTE-NACHT";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({
    funktion: d < 5 ? FKT : "", gemeldet: d < 5 ? NAME : "", abgerechnet: "", auto: "" })) }];
  return { tag: "07.09-13.09", monday: "2026-09-07T00:00:00.000Z", blocks: [b] };
}

const rendre = () => {
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["verwaltung", "uebersicht"], VW);
  queryClient.setQueryData(["antraege", "lohn"], []);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche()], stammdaten: SD },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole: "lohn", goto: () => {},
    })));
};

const ECRAN = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");

const mitUhr = (iso, f) => {
  vi.setSystemTime(new Date(iso));
  return f();
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
  vi.useFakeTimers();
});
afterEach(() => { vi.useRealTimers(); });

describe("DÉCISION 43 ① · le sol — le plan ne porte que septembre", () => {
  it("`monateVerfuegbar` ne connaît que les mois où une Schicht est datée", () => {
    // La fonction reste PURE : aucune horloge dedans, et elle n'invente aucun
    // mois. C'est l'écran qui ajoute — à un seul endroit.
    expect(monateVerfuegbar([{ date: new Date(2026, 8, 10), wirk: { zaehlt: true } }]))
      .toEqual(["2026-09"]);
  });
});

describe("DÉCISION 43 ② · la flèche droite mène toujours quelque part", () => {
  it("septembre affiché, octobre vide : la flèche droite porte « Oktober 2026 »", () => {
    const html = mitUhr("2026-09-15T09:05:00.000Z", rendre);
    expect(html, "le mois affiché est bien septembre").toContain('title="2026-09"');
    expect(html, "…et le pas suivant est offert, vide")
      .toMatch(/title="Oktober 2026" aria-label="Oktober 2026">›/);
  });

  it("la flèche gauche, elle, reste éteinte au premier mois — la barre a un début", () => {
    const html = mitUhr("2026-09-15T09:05:00.000Z", rendre);
    expect(html).toContain('<button disabled="">‹</button>');
  });

  it("le 01.10, le mois d'octobre existe déjà dans la barre — S20 peut le vérifier", () => {
    // Le mois courant entre toujours (K-1417) ; la décision 43 ajoute novembre
    // derrière lui. L'atterrissage ne bouge pas : septembre, qui porte les
    // données.
    const html = mitUhr("2026-10-01T09:00:00.000Z", rendre);
    expect(html).toContain('title="2026-09"');
    expect(html).toMatch(/title="Oktober 2026" aria-label="Oktober 2026">›/);
  });

  it("la barre reste FINIE : elle n'ajoute qu'un mois, pas une suite sans fin", () => {
    const bloc = ECRAN.slice(ECRAN.indexOf("function MonatTab("));
    const ajouts = [...bloc.matchAll(/\[\.\.\.monateMitJetzt,\s*folge\]/g)];
    expect(ajouts.length, "un seul pas de plus").toBe(1);
    expect(bloc.slice(0, 6000), "et toujours aucun comblement des trous du passé")
      .not.toMatch(/while\s*\(/);
  });
});

describe("DÉCISION 43 ③ · le mois offert est en LECTURE SEULE tant qu'il est vide", () => {
  it("la règle est nommée, et elle épargne le mois COURANT (K-1417)", () => {
    expect(ECRAN).toContain("const nurLesen = !monateMitDaten.includes(mk) && mk > monatJetzt;");
  });

  it("rien ne sort de la maison depuis un mois vide du futur", () => {
    // Les quatre portes d'export restent VISIBLES et éteintes : un bouton qui
    // disparaît laisse croire au droit manquant, un bouton éteint dit qu'il n'y
    // a rien à envoyer.
    for (const p of ["onClick={pdf} disabled={nurLesen}", "onClick={excel} disabled={nurLesen}",
      "onClick={csv} disabled={nurLesen}", "onClick={datev} disabled={nurLesen}"])
      expect(ECRAN, p).toContain(p);
  });

  it("et il ne se photographie pas : la clôture cède la place à une phrase", () => {
    expect(ECRAN).toContain("{nurLesen\n        ? <div className=\"hint\">🔒 {tt(\"Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.\")}</div>");
    expect(ECRAN, "le refus se LIT — il ne se devine pas dans un bloc absent")
      .toContain("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.");
  });

  it("le mois d'aujourd'hui, vide, reste écrivable — le zéro est une réponse", () => {
    // `mk > monatJetzt` est strict : le mois courant n'est jamais « du futur ».
    const html = mitUhr("2026-09-15T09:05:00.000Z", rendre);
    expect(html, "septembre porte des données ici : la phrase de lecture seule ne paraît pas")
      .not.toContain("Vorschau, schreibgeschützt");
  });
});

describe("DÉCISION 43 ④ · `folgeMonat` franchit décembre sans se tromper d'année", () => {
  it("la règle est écrite une fois, en heure locale (n°252)", () => {
    const i = ECRAN.indexOf("const folgeMonat = (mk)");
    expect(i, "elle vit au module, pas dans un corps de composant").toBeGreaterThan(-1);
    const corps = ECRAN.slice(i, ECRAN.indexOf("\n};", i));
    expect(corps, "jamais minuit UTC : le mois d'avant à l'ouest de Greenwich")
      .toContain("new Date(+m[1], +m[2], 1)");
    expect(corps, "et une clé illisible ne fabrique aucun mois").toContain("null");
  });

  it("décembre 2026 affiché : la flèche droite dit « Januar 2027 »", () => {
    const b = emptyBlock();
    b.titles[0] = "BS-KETTE-NACHT";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({
      funktion: d === 0 ? FKT : "", gemeldet: d === 0 ? NAME : "", abgerechnet: "", auto: "" })) }];
    const dez = { tag: "28.12-03.01", monday: "2026-12-28T00:00:00.000Z", blocks: [b] };
    vi.setSystemTime(new Date("2026-12-29T09:00:00.000Z"));
    queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
    queryClient.setQueryData(LOHN_FREIGABE_QK, {});
    queryClient.setQueryData(["verwaltung", "uebersicht"], VW);
    queryClient.setQueryData(["antraege", "lohn"], []);
    const html = renderToStaticMarkup(createElement(
      QueryClientProvider, { client: queryClient },
      createElement(LohnBereich, {
        data: { weeks: [dez], stammdaten: SD },
        ist: {}, setStammdaten: () => {}, toast: () => {}, drole: "lohn", goto: () => {},
      })));
    expect(html).toContain('title="2026-12"');
    expect(html, "l'année tourne, la barre suit").toMatch(/title="Januar 2027"/);
  });
});
