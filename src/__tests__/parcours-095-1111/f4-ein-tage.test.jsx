// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : l'Übersicht des absences écrit « 1 Tage » (au lieu de « 1 Tag ») pour une absence d'un jour — à verdir par la correction dans src/modules/abwesenheit/components/AbwesenheitenView.jsx (l. 63 et 65)
// ============================================================
//  PARCOURS 095 · Administrator (master) · /abwesenheiten, volet Übersicht.
//  JOUÉ À L'ÉCRAN (1366×768 et 390×844) : « Timon … 19.11.26 · 1 Tage ·
//  vom Mitarbeiter beantragt · kommend ». Faute d'allemand visible sur chaque
//  congé d'un jour (cas le plus courant des demandes ponctuelles).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

// DELTA-33 (M2) : HORLOGE FIGÉE. Le banc lisait l'horloge réelle (« lundi dans 2 et 3
// semaines ») : un lundi férié (Ostermontag, Pfingstmontag, 1.5/25.12 un lundi…) donnait
// « 0 Tage » ou « 2 Tage » → rouge sans faute de l'app. On fige la date : mardi 24.11.2026,
// 11:00 à Berlin (10:00 UTC, même jour dans tout fuseau) → J+2 = jeudi 26.11.2026 ouvré,
// J+6..J+8 = lundi 30.11 – mercredi 02.12.2026, sans jour férié. Seul `Date` est faux.
const DIENSTAG = new Date("2026-11-24T10:00:00Z");
const DONNERSTAG = new Date("2026-11-26T10:00:00Z");   // cas week-end : J+2 = samedi 28.11.2026
const jPlus = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(DIENSTAG);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setActiveLang("de"); queryClient.clear();
});
afterEach(() => { vi.useRealTimers(); });

const rendre = (antraege) => {
  queryClient.setQueryData(["verwaltung", "einsatzfreigaben"], []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, { antraege, verf: {}, data: { stammdaten: { mitarbeiter: [{ id: "ma-1", name: "Erfunden, Eins" }] } }, drole: "master" })));
};
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("parcours 095 · F4 — « 1 Tag », pas « 1 Tage »", () => {
  it("un congé d'un jour se lit « 1 Tag »", () => {
    const t = jPlus(2);
    expect(t).toBe("2026-11-26");   // l'horloge est bien figée (jeudi ouvré)
    const html = rendre([{ id: "u1", typ: "urlaub", name: "Erfunden, Eins", maId: "ma-1", status: "genehmigt", von: t, bis: t }]);
    const s = text(html);
    expect(s).toMatch(/Erfunden, Eins/);
    expect(s).not.toMatch(/\b1 Tage\b/);
    expect(s).toMatch(/\b1 Tag\b/);
  });
  it("témoin : trois jours restent « 3 Tage »", () => {
    const html = rendre([{ id: "u3", typ: "urlaub", name: "Erfunden, Eins", maId: "ma-1", status: "genehmigt", von: jPlus(6), bis: jPlus(8) }]);
    expect(text(html)).toMatch(/\b3 Tage\b/);
  });
  // DELTA-33 : la règle de l'app (logic.js `urlaubTageOhneFeiertag` → `urlaubstageListe`) compte
  // les jours OUVRÉS lundi–vendredi, moins les jours fériés : un Urlaub d'un seul samedi débite
  // 0 jour, et l'Übersicht le dit « 0 Tage » (`tageWort(0)`). L'app est juge : ce cas fige sa règle.
  it("règle week-end : J+2 = samedi → l'Übersicht dit « 0 Tage », jamais « 1 Tag »", () => {
    vi.setSystemTime(DONNERSTAG);
    const t = jPlus(2);
    expect(t).toBe("2026-11-28");
    expect(new Date(t + "T12:00:00").getDay()).toBe(6);
    const s = text(rendre([{ id: "u6", typ: "urlaub", name: "Erfunden, Eins", maId: "ma-1", status: "genehmigt", von: t, bis: t }]));
    expect(s).toMatch(/Erfunden, Eins/);
    expect(s).toMatch(/\b0 Tage\b/);
    expect(s).not.toMatch(/\b1 Tag\b/);
  });
});
