// A2-TERRAIN · 23.12.2026 — lot 5 : la Zeiterfassung du Sakra au téléphone ne porte que ce qui lui sert. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { leererZeitbefund } from "../logic.js";
import Zeiterfassung from "../components/Zeiterfassung.jsx";

const TAG = "2026-11-10";
const befund = (i) => { const zb = leererZeitbefund({ sid: "S-1", tag: TAG, person: { name: `Testperson ${i} (erfunden)` }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: i } });
  zb.plan = { von: "07:00", bis: "15:00", netto: 480, funktion: "300", baustelle: "Baustelle (erfunden)", kunde: null, status: null }; return zb; };
const schirm = (sicht, n) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(Zeiterfassung, {
  zeitbefunde: Array.from({ length: n }, (_, i) => befund(i)), klaerungen: [], sicht, heute: TAG, eigenesTeam: "Baustelle (erfunden)", drole: sicht === "sakra" ? "mitarbeiter" : "lohn", schreibRechte: null })));
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); });

describe("Zeiterfassung des Sakra", () => {
  it("drei Personen : keine Büro-Sätze, die drei Auswahllisten wieder da (Chef, 24.12.), eigenes Wort, kurze leere Uhrzeit", () => {
    const t = schirm("sakra", 3);
    expect(t).toContain("Testperson 2 (erfunden)");
    expect(t).not.toContain('data-anker="ze-wo"'); for (const x of ["baustelle", "person", "kanal"]) expect(t).toContain(`data-anker="ze-filter-${x}"`);
    expect(t).toContain("Nach der Schicht zu erfassen"); expect(t).not.toContain("Vor dem Abschluss zu erfassen");
    expect(t).not.toContain("Uhrzeit wählen"); expect(t).toMatch(/class="zeit-anzeige"[^>]*>von</);
  });
  it("sechs Personen : die Auswahllisten sind da", () => { expect(schirm("sakra", 6)).toContain('data-anker="ze-filter-person"'); });
  it("das Büro behält alles", () => {
    const t = schirm("lohn", 3);
    for (const x of ['data-anker="ze-wo"', 'data-anker="ze-filter-person"', "Vor dem Abschluss zu erfassen", "Uhrzeit wählen", "Abwesend ohne Befund", "Abweichung Ist zum Plan", "Abrechnung (Lohn-Manager)"]) expect(t).toContain(x);
  });
  it("der Sakra und die Teamleitung am Telefon lesen Wörter der Baustelle, dieselben Spalten", () => {
    const t = schirm("sakra", 3).replace(/ title="[^"]*"/g, ""); for (const x of ["Abwesend, Grund fehlt", "Anders als geplant", "Stunden für den Lohn"]) expect(t).toContain(x);
    for (const x of ["Abwesend ohne Befund", "Abweichung Ist zum Plan", "Abrechnung (Lohn-Manager)", "wird im Lohn-Monat", "liegt im LN-Management"]) expect(t).not.toContain(x);
    expect(t).toContain('data-anker="ze-kopf-abrechnung"');
  });
});
