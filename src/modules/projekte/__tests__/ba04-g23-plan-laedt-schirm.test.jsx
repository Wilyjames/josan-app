// ============================================================
//  BA-04 (12.11.2026) · G23 À L'ÉCRAN — la lib L-REFUS-8 (ladeplan.js:306-345, `planLaedtNoch`,
//  `PLAN_LAEDT_TEXT`) est en prod depuis le train 33a, mais AUCUN écran ne la lisait (git grep : zéro appel
//  hors src/lib). Pendant les vagues de chargement, l'Ist d'un projet ancien restait trop petit, sans un mot.
//   ① Projekte (ProjekteBereich.jsx:193) : tant qu'une semaine passée manque, la carte et le VERLAUF le disent ;
//   ② la fin du chargement retire le mot ;
//   ③ le Projektbuch (buecher/projekte.js:49) porte le même texte en hinweis.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { PROJEKTE_QK } from "../repository.js";
import * as L from "../../../lib/ladeplan.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { projektbuch } from "../../dokumentation/buecher/projekte.js";

const HEUTE = new Date();
function index() {   // un an et demi de lundis jusqu'à aujourd'hui : la fenêtre (−240 j) en laisse pour plus tard
  const out = []; const p = (n) => String(n).padStart(2, "0");
  let t = new Date(HEUTE.getTime() - 540 * 86400000); t = new Date(t.getTime() - ((t.getDay() + 6) % 7) * 86400000); t.setHours(12, 0, 0, 0);
  for (; t <= HEUTE; t = new Date(t.getTime() + 7 * 86400000)) {
    const so = new Date(t.getTime() + 6 * 86400000);
    out.push(`${p(t.getDate())}.${p(t.getMonth() + 1)}-${p(so.getDate())}.${p(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`);
  }
  return out;
}
const PROJEKT = { id: "p1", titel: "Altprojekt Süd (erfunden)", kunde: "Kunde X", pnr: "P-G23", budget: { gesamt: 1000 }, baustellen: [], anrs: [] };
const rendre = () => {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [PROJEKT], nachtraege: [], kataloge: {} });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="master" toast={() => {}}/></QueryClientProvider>);
};
const MOT = /Plan wird noch geladen/;
beforeEach(() => { queryClient.clear(); L._planLadestandLeeren(); });

describe("① Projekte : pendant le chargement, la carte le dit", () => {
  it("des semaines passées restent à charger → « Plan wird noch geladen » sur la liste", () => {
    L.wochenFenster(index(), HEUTE);
    expect(L.planLaedtNoch(null, HEUTE)).toBe(true);
    const html = rendre();
    expect(html).toMatch(MOT);
    expect(html).toContain('data-anker="projekte.plan-laedt"');
  });
});
describe("② chargement fini : plus un mot", () => {
  it("rien à charger → aucun « Plan wird noch geladen »", () => {
    expect(L.planLadestand().laedt).toBe(false);
    expect(rendre()).not.toMatch(MOT);
  });
});
describe("③ Projektbuch : le même texte en hinweis", () => {
  const welt = { projekte: [PROJEKT], nachtraege: [], kataloge: {}, weeks: [] };
  const spanne = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
  it("pendant le chargement, buch.hinweise porte PLAN_LAEDT_TEXT", () => {
    L.wochenFenster(index(), HEUTE);
    expect(projektbuch(welt, { spanne, jetzt: HEUTE }).buch.hinweise).toContain(L.PLAN_LAEDT_TEXT);
  });
  it("chargement fini : pas de hinweis", () => {
    expect(projektbuch(welt, { spanne, jetzt: HEUTE }).buch.hinweise || []).not.toContain(L.PLAN_LAEDT_TEXT);
  });
});
