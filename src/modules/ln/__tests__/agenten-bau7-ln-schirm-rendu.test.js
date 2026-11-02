// ============================================================
//  04.09.2026 — BANC DE RENDU (ronde 7) · CE QUE CHAQUE RÔLE A SOUS LES YEUX
//  DANS `LnManagementView`.
//
//  CE QUI MANQUAIT (ronde 6, point 9 de la liste ouverte) : les deux boutons
//  de reprise construits le 04.09 au matin — « ↩ Entscheidung zurücknehmen »
//  sur un LN accepté, « ↩ Korrigieren » sur une Klärung close — n'avaient
//  AUCUN banc de rendu. La liste des rôles (`lnEntscheider`) était prouvée,
//  et l'écran l'importait au lieu de la recopier ; mais rien ne prouvait que
//  le bouton APPARAÎT pour un rôle habilité et RESTE ABSENT pour les autres.
//  C'est la moitié visible de la garde : une porte bien gardée derrière un
//  bouton offert à tout le monde ne protège que le magasin, pas la personne
//  qui clique et se fait refuser sans comprendre.
//
//  Le composant monte PraesenzKontrolle, RechnungAbgleich et SakraKanal : le
//  harnais ci-dessous leur donne le strict minimum (une semaine, un LN, un
//  QueryClient) et rend en `react-dom/server` — aucun DOM, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LN_ENTSCHEIDER_STANDARD } from "../managementRepository.js";
import LnManagementView from "../components/LnManagementView.jsx";

const TAG = "24.08-30.08";
const MONTAG = new Date("2026-08-24T00:00:00.000Z").toISOString();
const SAKRA = { id: "ma-piotr", name: "Piotr Zielinski" };

/** Une semaine à UNE Baustelle, cinq jours, un Sakra dessus. */
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? SAKRA.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

/** L'état LN : le jour 0 porte un LN ACCEPTÉ (`st: "geprueft"`). */
const AKZEPTIERT = { [`${TAG}|0|0`]: { st: "geprueft", quelle: "sakra", wer: SAKRA.name,
  fileId: "f-ln", fname: "LN-KW35.pdf", pruefer: "Tobias", pruefTs: "2026-08-29T09:00:00.000Z" } };

const rendre = (drole, lnState = AKZEPTIERT, schreibrechte = null) => {
  const w = woche();
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, {
      data: { weeks: [w], stammdaten: { mitarbeiter: [SAKRA], ...(schreibrechte ? { schreibrechte } : {}) } },
      week: w, wi: 0, lnState, setLnState: () => {},
      updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole,
      // Le deep-link de la cloche (S-082) ouvre l'onglet PAR JOUR — c'est là
      // que vivent les cartes de LN et leurs boutons de décision. Sans lui,
      // l'écran s'ouvre sur les Baustellenboxen et ce banc mesurerait un
      // onglet où aucune décision LN ne se prend.
      lnZiel: { key: `${TAG}|0|0`, t: 1 },
    })));
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  queryClient.clear();
});

describe("« ↩ Entscheidung zurücknehmen » sur un LN accepté", () => {
  for (const drole of LN_ENTSCHEIDER_STANDARD) {
    it(`« ${drole} » voit le bouton — le LN accepté n'est plus une impasse`, () => {
      const html = rendre(drole);
      expect(html, "la carte du LN est bien rendue").toContain("Homburg");
      expect(html).toContain("Entscheidung zurücknehmen");
    });
  }

  for (const drole of ["sakra", "lohn", "einsatzleiter", "material", "teamleiter"]) {
    it(`« ${drole} » LIT le LN accepté et n'a AUCUN bouton pour le reprendre`, () => {
      const html = rendre(drole);
      expect(html, "il voit toujours la Baustelle").toContain("Homburg");
      expect(html, "un rôle sans droit ne doit pas voir la porte").not.toContain("zurücknehmen");
    });
  }

  it("la SURCHARGE de la matrice décide, pas une liste recopiée dans l'écran", () => {
    // Le Teamleiter n'est pas dans la liste standard : la GF l'y met.
    const html = rendre("teamleiter", AKZEPTIERT, { ln: ["lnb", "teamleiter"] });
    expect(html).toContain("Entscheidung zurücknehmen");
    // …et l'Administrator n'en sort JAMAIS, même d'une surcharge qui l'oublie.
    expect(rendre("master", AKZEPTIERT, { ln: ["teamleiter"] })).toContain("Entscheidung zurücknehmen");
  });

  it("un LN NON accepté n'offre pas de reprise — il n'y a pas de décision à défaire", () => {
    const html = rendre("lnb", { [`${TAG}|0|0`]: { st: "hochgeladen", quelle: "sakra",
      wer: SAKRA.name, fileId: "f-ln", fname: "LN-KW35.pdf" } });
    expect(html, "le LN déposé est bien là").toContain("Homburg");
    expect(html, "on ne reprend pas ce qui n'a pas été tranché").not.toContain("zurücknehmen");
  });
});

describe("le 🗑 du Nachweis reste offert — mais il passe désormais par la question", () => {
  it("un LN déposé garde ses trois gestes : accepter, refuser, retirer la pièce", () => {
    const html = rendre("lnb", { [`${TAG}|0|0`]: { st: "hochgeladen", quelle: "sakra",
      wer: SAKRA.name, fileId: "f-ln", fname: "LN-KW35.pdf" } });
    expect(html).toContain("Akzeptieren");
    expect(html).toContain("Ablehnen");
    // Le bouton n'a pas disparu — c'est son CHEMIN qui a changé
    // (`dateiLoeschenFragen`, avec `frage()` et motif obligatoire) : la
    // vérification du geste lui-même vit au banc de la porte, agenten-bau7-
    // ln-datei-und-zeitraum.
    expect(html).toContain("Datei löschen");
  });
});
