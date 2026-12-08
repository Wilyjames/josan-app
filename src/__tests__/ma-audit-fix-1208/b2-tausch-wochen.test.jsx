// ============================================================
//  ma-audit-fix-1208 · B2 — LE SCHICHT-TAUSCH NE PROPOSAIT QUE LA SEMAINE COURANTE.
//  App.jsx (MaAntraege) ne passait que `week` (la semaine d'aujourd'hui) à MaSonstigeAntraege : le dimanche il
//  ne restait rien, la semaine suivante (déjà envoyée) n'existait pas, et les jours DÉJÀ PASSÉS restaient offerts.
//  Attendu : semaines N, N+1, N+2 telles que le MA les voit, Schichten d'aujourd'hui (jour de Berlin) ou après ;
//  la règle du dépôt (antragFehler) refuse une Schicht passée.
//  ROUGE sur c7856fce90, VERT après correctif. Horloge figée : mardi 08.12.2026, 00:30 à Berlin (lundi soir en UTC).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaSonstigeAntraege from "../../modules/antraege/components/MaSonstigeAntraege.jsx";
import { antragFehler } from "../../modules/antraege/logic.js";
import { tauschSchichten } from "../../modules/antraege/tauschSchichten.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-07T23:30:00Z")); });
afterAll(() => { vi.useRealTimers(); });

const ME = { id: "ma-1", name: "Test Eins" };
const KOLLEGE = { id: "ma-2", name: "Test Zwei", rolle: "baustelle" };
// une semaine : Kasten 0, le MA planifié les jours `tage` (0 = lundi) sur « BS-<tag> »
function woche(tag, mondayIso, tage) {
  const titles = Array(7).fill(""), perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) { titles[d] = `BS-${tag}-${d}`; perDay[d] = { gemeldet: ME.name, funktion: "Sakra" }; }
  return { tag, monday: mondayIso, blocks: [{ titles, days: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00" } : {})), pers: [{ perDay }] }] };
}
const W0 = woche("KW50", "2026-12-06T23:00:00.000Z", [0, 2]);   // lundi 07.12 (passé), mercredi 09.12
const W1 = woche("KW51", "2026-12-13T23:00:00.000Z", [1]);
const W2 = woche("KW52", "2026-12-20T23:00:00.000Z", [3]);
const W3 = woche("KW53", "2026-12-27T23:00:00.000Z", [0]);      // N+3 : hors fenêtre
const WEEKS = [W0, W1, W2, W3];

const html = (p) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MaSonstigeAntraege, { me: ME, mitarbeiter: [ME, KOLLEGE], toast: () => {}, ansicht: "tausch", week: W0, ...p })));

describe("B2 — les Schichten proposées à l'échange", () => {
  it("tauschSchichten : N, N+1, N+2 ; à partir d'aujourd'hui (Berlin) ; pas N+3 ; clés uniques par semaine", () => {
    const l = tauschSchichten({ weeks: WEEKS, me: ME, heute: "2026-12-08" });
    expect(l.map((x) => x.datum)).toEqual(["2026-12-09", "2026-12-15", "2026-12-24"]);
    expect(l.map((x) => x.weekTag)).toEqual(["KW50", "KW51", "KW52"]);
    expect(new Set(l.map((x) => x.key)).size).toBe(3);
    expect(l[0]).toMatchObject({ block: 0, tag: 2, baustelle: "BS-KW50-2" });
  });
  it("à l'écran : un MA sans Schicht CETTE semaine mais avec une la semaine prochaine n'est plus renvoyé à « Diese Woche keine … »", () => {
    const leer = woche("KW50", "2026-12-06T23:00:00.000Z", []);
    const h = html({ week: leer, weeks: [leer, W1] });
    expect(h).not.toContain("Diese Woche keine eingeplanten Schichten.");
    expect(h).not.toContain("Keine kommenden Schichten");
  });
  it("revue (réserve 4) : la rangée « verlassen » (ausKopie, retiré après l'envoi, lecture seule) n'est pas proposée", () => {
    const w = woche("KW51", "2026-12-13T23:00:00.000Z", [1]);
    w.blocks[0].pers = [{ perDay: Array(7).fill(null).map(() => ({})) }, { ...w.blocks[0].pers[0], ausKopie: true }];
    expect(tauschSchichten({ weeks: [w], me: ME, heute: "2026-12-08" })).toEqual([]);
    expect(tauschSchichten({ weeks: [W1], me: ME, heute: "2026-12-08" })).toHaveLength(1);   // témoin : la ligne ordinaire reste
  });
  it("revue (réserve 1) : le bouton juge aussi la date (antragFehler reçoit { heute })", () => {
    const src = readFileSync(new URL("../../modules/antraege/components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    expect(src).toContain("antragFehler({ ...f, mitarbeiterId: me.id, schichtRef: gewaehlt }, { heute: heuteIso() })");
  });
  it("App.jsx (MaAntraege) passe les semaines du Mitarbeiter", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/<MaSonstigeAntraege me=\{me\}[\s\S]{0,200}?weeks=\{data\.weeks\|\|\[\]\}/);
  });
  it("la règle du dépôt (avec `heute`) refuse une Schicht passée (jour de Berlin), accepte aujourd'hui", () => {
    const a = { typ: "tausch", grund: "Arzt", zielMitarbeiterId: "ma-2", mitarbeiterId: "ma-1", schichtRef: { weekTag: "KW50", block: 0, tag: 0, datum: "2026-12-07" } };
    expect(antragFehler(a, { heute: "2026-12-08" })).toMatch(/Vergangenheit/);
    expect(antragFehler({ ...a, schichtRef: { ...a.schichtRef, tag: 1, datum: "2026-12-08" } }, { heute: "2026-12-08" })).toBeNull();
    expect(antragFehler(a)).toBeNull();   // sans `heute` : la règle de forme d'hier (le magasin et ses bancs ne changent pas)
  });
});
