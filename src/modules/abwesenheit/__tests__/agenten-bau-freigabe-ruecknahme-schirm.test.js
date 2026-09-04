// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · L'ÉCRAN DE LA REPRISE.
//  Compagnon de `verwaltung/__tests__/agenten-bau-einsatzfreigabe-rueckweg`
//  (la porte) : ici on REND le composant et on regarde ce que chaque rôle a
//  sous les yeux.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN §4) : la liste « entschieden »
//  de `AbwesenheitenView` était un texte figé — `✕ Anna Meier · 12.08. —
//  abgelehnt`, et rien d'autre. Pas un bouton, pour aucun rôle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { EINSATZ_FREIGABE_ROLLEN } from "../../verwaltung/repository.js";
import AbwesenheitenView from "../components/AbwesenheitenView.jsx";

const BASIS = { antraege: [], verf: {}, data: { stammdaten: { mitarbeiter: [] } } };

const freigabe = (status) => ({
  antragId: "a-schirm", maId: "ma-schirm", maName: "Piotr Zielinski",
  von: "2026-06-01", bis: "2026-06-01", schichten: [],
  status, grund: status === "abgelehnt" ? "Baustelle hält nicht" : null,
  entschiedenVon: "Ott", entschiedenAm: "2026-05-20T10:00:00.000Z",
});

const rendre = (props, liste) => {
  queryClient.setQueryData(["verwaltung", "einsatzfreigaben"], liste);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, { ...BASIS, ...props })));
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  queryClient.clear();
});

describe("le bouton de reprise — présent pour le rôle habilité, absent pour les autres", () => {
  for (const drole of EINSATZ_FREIGABE_ROLLEN) {
    it(`« ${drole} » voit « ↩ Entscheidung zurücknehmen » sur un refus`, () => {
      const html = rendre({ drole, akteur: "Ott" }, [freigabe("abgelehnt")]);
      expect(html, "la ligne décidée est bien rendue").toContain("Piotr Zielinski");
      expect(html).toContain("Entscheidung zurücknehmen");
    });
  }

  for (const drole of ["lohn", "verwaltung", "material", "statistiker", "teamleiter"]) {
    it(`« ${drole} » LIT la décision et n'a AUCUN bouton pour la reprendre`, () => {
      const html = rendre({ drole, akteur: "Wer" }, [freigabe("abgelehnt")]);
      expect(html, "il voit toujours ce qui a été décidé").toContain("Piotr Zielinski");
      expect(html, "un rôle sans droit ne doit pas voir la porte").not.toContain("zurücknehmen");
    });
  }

  it("une décision FREIGEGEBEN se reprend aussi — un oui de trop coûte autant qu'un non", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Ott" }, [freigabe("freigegeben")]);
    expect(html).toContain("Entscheidung zurücknehmen");
  });

  for (const status of ["hinfaellig", "entfallen"]) {
    it(`« ${status} » n'est la décision de personne : aucun bouton, même pour l'Einsatzleitung`, () => {
      const html = rendre({ drole: "einsatzleiter", akteur: "Ott" }, [freigabe(status)]);
      expect(html, "la ligne reste lisible").toContain("Piotr Zielinski");
      expect(html, "rouvrir une question sans objet serait fabriquer une décision")
        .not.toContain("zurücknehmen");
    });
  }

  it("une question encore OUVERTE garde ses deux boutons d'arbitrage et pas celui de reprise", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Ott" },
      [{ ...freigabe("offen"), entschiedenVon: null, grund: null }]);
    expect(html).toContain("Freigeben");
    expect(html).toContain("Ablehnen");
    expect(html).not.toContain("zurücknehmen");
  });

  it("l'écran ne se casse pas quand la file est vide", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Ott" }, []);
    expect(html).toContain("ABWESENHEITEN");
  });
});
