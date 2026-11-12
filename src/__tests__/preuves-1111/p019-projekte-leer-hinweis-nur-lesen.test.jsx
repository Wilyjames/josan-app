// BANC (vert sur la prod 145305cc56, la faute est corrigée) : liste Projekte vide → « oben anlegen, oder unten … übernehmen » affiché à un profil qui n'a ni « Anlegen » ni « übernehmen » — à verdir par la correction dans src/modules/projekte/components/ProjekteBereich.jsx
// ============================================================
//  PARCOURS 019 (11.11.2026) · Teamleiter · Projekte.
//
//  Le Teamleiter voit Projekte (vue « projekte ») sans le droit `projekte`
//  ni `nachtrag` : aucun bouton « Neues Projekt », aucune reprise des numéros
//  du plan. L'état vide lui dit pourtant « Noch kein Projekt — oben anlegen,
//  oder unten aus den Nummern des Plans übernehmen. » (ProjekteBereich.jsx:479).
//  ATTENDU : sans droit, une phrase qui ne promet pas un geste absent
//  (p. ex. « Noch kein Projekt angelegt. »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { PROJEKTE_QK } from "../../modules/projekte/repository.js";
import ProjekteBereich from "../../modules/projekte/components/ProjekteBereich.jsx";

const rendre = (drole) => {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [], nachtraege: [], kataloge: {} });
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <ProjekteBereich data={{ weeks: [] }} drole={drole} toast={() => {}} />
    </QueryClientProvider>);
};

describe("parcours 019 · l'état vide de Projekte ne promet pas un geste absent", () => {
  beforeEach(() => { queryClient.clear(); });
  it("Teamleiter (lecture seule) : pas de « oben anlegen »", () => {
    const html = rendre("teamleiter");
    expect(html).toContain("Noch kein Projekt");
    expect(html).not.toMatch(/oben anlegen/);
  });
  it("témoin : le Projektmanager garde l'invitation", () => {
    expect(rendre("projektmanager")).toMatch(/oben anlegen/);
  });
});
