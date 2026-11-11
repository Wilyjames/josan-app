// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : l'Übersicht des absences écrit « 1 Tage » (au lieu de « 1 Tag ») pour une absence d'un jour — à verdir par la correction dans src/modules/abwesenheit/components/AbwesenheitenView.jsx (l. 63 et 65)
// ============================================================
//  PARCOURS 095 · Administrator (master) · /abwesenheiten, volet Übersicht.
//  JOUÉ À L'ÉCRAN (1366×768 et 390×844) : « Timon … 19.11.26 · 1 Tage ·
//  vom Mitarbeiter beantragt · kommend ». Faute d'allemand visible sur chaque
//  congé d'un jour (cas le plus courant des demandes ponctuelles).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setActiveLang("de"); queryClient.clear();
});

// Revue abwesenheit : des jours OUVRÉS fixes (lundi dans 2 et 3 semaines) — un samedi aurait rendu « 0 Tage » et le banc vert sans rien prouver.
const montagIn = (wochen) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7) + 7 * wochen); return d.toISOString().slice(0, 10); };
const plus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const rendre = (antraege) => {
  queryClient.setQueryData(["verwaltung", "einsatzfreigaben"], []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, { antraege, verf: {}, data: { stammdaten: { mitarbeiter: [{ id: "ma-1", name: "Erfunden, Eins" }] } }, drole: "master" })));
};
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("parcours 095 · F4 — « 1 Tag », pas « 1 Tage »", () => {
  it("un congé d'un jour se lit « 1 Tag »", () => {
    const t = montagIn(2);
    const html = rendre([{ id: "u1", typ: "urlaub", name: "Erfunden, Eins", maId: "ma-1", status: "genehmigt", von: t, bis: t }]);
    const s = text(html);
    expect(s).toMatch(/Erfunden, Eins/);
    expect(s).not.toMatch(/\b1 Tage\b/);
    expect(s).toMatch(/\b1 Tag\b/);
  });
  it("témoin : trois jours restent « 3 Tage »", () => {
    const html = rendre([{ id: "u3", typ: "urlaub", name: "Erfunden, Eins", maId: "ma-1", status: "genehmigt", von: montagIn(3), bis: plus(montagIn(3), 2) }]);
    expect(text(html)).toMatch(/\b3 Tage\b/);
  });
});
