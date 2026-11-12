// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : l'écran Abwesenheiten écrit « 19.11.26 · 1 Tage » pour un Urlaub d'un jour (et « 1 Tage ohne AU ») — à verdir par la correction dans src/modules/abwesenheit/components/AbwesenheitenView.jsx l.63 (et l.421).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Abwesenheiten.
//  JOUÉ EN LOCAL (1366×768 et 390×844) : Kommunikation → Abwesenheiten,
//  famille « URLAUB (GENEHMIGT) », colonne « bis » : « 19.11.26 · 1 Tage ».
//  La maison a déjà la forme juste ailleurs (material/MaterialMiete.jsx
//  l.138 : `tt(kosten.tage === 1 ? "Tag" : "Tage")`).
//  Le banc rend l'écran réel avec un monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

const MA = [{ id: "ma-1", name: "Erika Beispiel (erfunden)" }, { id: "ma-2", name: "Kai Muster (erfunden)" }];
// DELTA-33 (M2) : HORLOGE FIGÉE. Le banc lisait l'horloge réelle : J+2 un samedi
// donnait « 0 Tage » (jour non ouvré), et le « lundi dans 1-2 semaines » qui l'avait
// remplacé tombait parfois sur un lundi férié (Ostermontag, Pfingstmontag…) → rouge
// sans faute de l'app. On fige donc la date : mardi 24.11.2026, 11:00 à Berlin
// (10:00 UTC, même jour dans tout fuseau) → J+2 = jeudi 26.11.2026, ouvré, non férié.
// Seul `Date` est faux (toFake) : promesses et timers restent réels.
const DIENSTAG = new Date("2026-11-24T10:00:00Z");
const DONNERSTAG = new Date("2026-11-26T10:00:00Z");   // cas week-end : J+2 = samedi 28.11.2026
const jPlus = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const urlaubEinTag = (iso) => [
  { id: "u1", typ: "urlaub", name: MA[0].name, maId: "ma-1", status: "genehmigt", von: iso, bis: iso, erstellt: new Date().toISOString() },
];
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(DIENSTAG); });
afterEach(() => { vi.useRealTimers(); });
function rendu(antraege) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AbwesenheitenView, { antraege, verf: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [] }, drole: "einsatzleiter", akteur: "Einsatzleitung", setAntraege: () => {}, toast: () => {} })));
}

describe("P025-F5 · un jour est « 1 Tag »", () => {
  it("l'Urlaub d'un jour s'affiche dans la famille URLAUB (GENEHMIGT)", () => {
    expect(jPlus(2)).toBe("2026-11-26");   // l'horloge est bien figée (jeudi ouvré)
    const html = rendu(urlaubEinTag(jPlus(2)));
    expect(html).toContain(MA[0].name);
    expect(html).toMatch(/· 1 Tag(?!e)/);
  });
  it("et jamais « 1 Tage »", () => {
    expect(rendu(urlaubEinTag(jPlus(2)))).not.toMatch(/\b1 Tage\b/);
  });
  it("une Krankmeldung d'hier sans AU : « 1 Tag ohne AU », pas « 1 Tage ohne AU » (l.421)", () => {
    const gestern = jPlus(-1);
    const html = rendu([{ id: "k1", typ: "krank", name: MA[1].name, maId: "ma-2", status: "genehmigt", von: gestern, bis: gestern, erstellt: new Date().toISOString() }]);
    expect(html).toContain("ohne AU");
    expect(html.replace(/<[^>]+>/g, "")).not.toMatch(/\b1 Tage ohne AU/);
    expect(html.replace(/<[^>]+>/g, "")).toMatch(/\b1 Tag ohne AU/);
  });
  // DELTA-33 : la règle de l'app (logic.js `urlaubTageOhneFeiertag` → `urlaubstageListe`) compte
  // les jours OUVRÉS lundi–vendredi, moins les jours fériés. Un Urlaub d'un seul samedi débite
  // donc 0 jour, et l'écran le dit « 0 Tage » (`tageWort(0)`). L'app est juge : ce cas fige sa règle.
  it("règle week-end : J+2 = samedi → l'écran dit « 0 Tage », jamais « 1 Tag »", () => {
    vi.setSystemTime(DONNERSTAG);
    expect(jPlus(2)).toBe("2026-11-28");
    expect(new Date(jPlus(2) + "T12:00:00").getDay()).toBe(6);
    const html = rendu(urlaubEinTag(jPlus(2)));
    expect(html).toContain(MA[0].name);
    expect(html).toMatch(/· 0 Tage\b/);
    expect(html).not.toMatch(/· 1 Tag(?!e)/);
  });
});
