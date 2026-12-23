// A2-TERRAIN · 23.12.2026 — lot 2 : la Präsenz-Kontrolle d'une Schicht à venir, et les Ziele des Tages qui disent où. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import PraesenzKontrolle from "../components/PraesenzKontrolle.jsx";
import { zielZeile, ortVon } from "../../zwillingRegler/q2/zieleDesTages.js";

const woche = (monday) => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[3] = { uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-1", status: "" };
  const titles = Array(7).fill(""); titles[3] = "Baustelle (erfunden)";
  return { tag: "KW37", monday, blocks: [{ titles, days, pers: ["Alba Testmann", "Bruno Probe"].map((n) => ({
    perDay: Array.from({ length: 7 }, (_, d) => (d === 3 ? { gemeldet: n, abgerechnet: "", funktion: "SA" } : { gemeldet: "", abgerechnet: "", funktion: "" })) })) }] };
};
const schirm = (monday, anwesen = {}) => renderToStaticMarkup(h(QueryClientProvider, { client: queryClient }, h(PraesenzKontrolle, {
  week: woche(monday), drole: "einsatzleiter", ist: {}, anwesen, setIst: () => {}, setAnwesen: () => {}, toast: () => {} })));
const zahl = (t, x) => t.split(x).length - 1;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); });

describe("Präsenz-Kontrolle", () => {
  it("vor dem Tag : « kommt noch », kein « anwesend », keine Ist-Zeit ; eine Absage bleibt möglich", () => {
    const t = schirm("07.09.2099");
    expect(zahl(t, "kommt noch")).toBe(3);
    expect(t).not.toContain("noch nicht geprüft"); expect(t).not.toContain("noch nicht gemeldet");
    expect(zahl(t, "🟢")).toBe(0); expect(zahl(t, "🔴")).toBe(2); expect(t).not.toContain('class="pkx-ist"');
  });
  it("ein schon gesetztes « anwesend » bleibt sichtbar und zurücknehmbar", () => {
    expect(zahl(schirm("07.09.2099", { KW37_0_3_0: { st: "anwesend", grund: null } }), "🟢")).toBe(1);
  });
  it("ab dem Tag : alles wie bisher", () => {
    const t = schirm("07.09.2026");
    expect(t).toContain("noch nicht geprüft"); expect(zahl(t, "🟢")).toBe(2); expect(zahl(t, 'class="pkx-ist"')).toBe(2);
    expect(t).not.toContain("kommt noch");
  });
});

describe("Ziele des Tages : wo und wann", () => {
  it("Baustelle und Tag, wie die Liste sie trägt ; sonst nichts", () => {
    expect(ortVon({ baustelle: "Baustelle A (erfunden)", tag: "2026-12-14" })).toBe("Baustelle A (erfunden) · 14.12.");
    expect(ortVon({ tag: "KW51", person: "Alba Testmann" })).toBe("");
    expect(zielZeile({ text: "Rechnung fehlt", ort: "Baustelle A (erfunden)", anzahl: 2 })).toBe("Rechnung fehlt · Baustelle A (erfunden) · 2 Fälle");
    expect(zielZeile({ text: "Rechnung fehlt", anzahl: 1 })).toBe("Rechnung fehlt");
  });
});
