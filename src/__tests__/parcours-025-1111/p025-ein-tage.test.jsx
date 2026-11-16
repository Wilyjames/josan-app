// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : l'écran Abwesenheiten écrit « 19.11.26 · 1 Tage » pour un Urlaub d'un jour (et « 1 Tage ohne AU ») — à verdir par la correction dans src/modules/abwesenheit/components/AbwesenheitenView.jsx l.63 (et l.421).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Abwesenheiten.
//  JOUÉ EN LOCAL (1366×768 et 390×844) : Kommunikation → Abwesenheiten,
//  famille « URLAUB (GENEHMIGT) », colonne « bis » : « 19.11.26 · 1 Tage ».
//  La maison a déjà la forme juste ailleurs (material/MaterialMiete.jsx
//  l.138 : `tt(kosten.tage === 1 ? "Tag" : "Tage")`).
//  Le banc rend l'écran réel avec un monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

const MA = [{ id: "ma-1", name: "Erika Beispiel (erfunden)" }, { id: "ma-2", name: "Kai Muster (erfunden)" }];
// Revue abwesenheit : un lundi fixe (dans 1 à 2 semaines) — un samedi aurait donné « 0 Tage » et un banc rouge sans faute.
const morgen = (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7) + 7); return d.toISOString().slice(0, 10); })();
const ANTRAEGE = [
  { id: "u1", typ: "urlaub", name: MA[0].name, maId: "ma-1", status: "genehmigt", von: morgen, bis: morgen, erstellt: new Date().toISOString() },
];
function rendu(antraege) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AbwesenheitenView, { antraege, verf: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [] }, drole: "einsatzleiter", akteur: "Einsatzleitung", setAntraege: () => {}, toast: () => {} })));
}

describe("P025-F5 · un jour est « 1 Tag »", () => {
  it("l'Urlaub d'un jour s'affiche dans la famille URLAUB (GENEHMIGT)", () => {
    const html = rendu(ANTRAEGE);
    expect(html).toContain(MA[0].name);
    expect(html).toMatch(/· 1 Tag(?!e)/);
  });
  it("et jamais « 1 Tage »", () => {
    expect(rendu(ANTRAEGE)).not.toMatch(/\b1 Tage\b/);
  });
  it("une Krankmeldung d'hier sans AU : « 1 Tag ohne AU », pas « 1 Tage ohne AU » (l.421)", () => {
    const gestern = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const html = rendu([{ id: "k1", typ: "krank", name: MA[1].name, maId: "ma-2", status: "genehmigt", von: gestern, bis: gestern, erstellt: new Date().toISOString() }]);
    expect(html).toContain("ohne AU");
    expect(html.replace(/<[^>]+>/g, "")).not.toMatch(/\b1 Tage ohne AU/);
  });
});
