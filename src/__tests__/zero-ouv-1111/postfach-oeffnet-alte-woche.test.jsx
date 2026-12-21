// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : le Baustellen-Postfach s'ouvre sur la PLUS ANCIENNE semaine du plan (KW 29, juillet), pas sur la semaine en cours — à verdir par la correction dans src/modules/dateien/components/BaustellenPostfach.jsx:710
// ============================================================
//  PARCOURS 041 (Verwaltung · Plan, Einsätze, Schichten), 11.11.2026.
//  Geste : menu Disposition › « Baustellen-Postfach » (sans Baustelle choisie).
//  Obtenu dans l'app construite : « Karlsruhe Gbf · KW 29 · 13.07.26 » — quatre
//  mois en arrière ; il faut trouver le bouton « Diese KW » pour revenir.
//  Cause : `useState(props.baustelleKey || (baustellen[0] && baustellen[0].key) || "")`
//  — `postfachBaustellen` range les Kästen par semaine croissante, [0] est le
//  plus ancien. Attendu : sans Baustelle demandée, le Kasten de la semaine en
//  cours (s'il existe), sinon comme aujourd'hui.
//  Monde inventé, rendu serveur (même voie que mod-1111-4 du domaine dateien).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BaustellenPostfach from "../../modules/dateien/components/BaustellenPostfach.jsx";

const block = (titel, anr) => ({ addr: "Gleis 4", titles: Array(7).fill(titel), days: [{ uhrzeit: "07:00-15:00", anr }, { uhrzeit: "07:00-15:00", anr }], pers: [], mat: [] });
const ALT = { tag: "13.07-19.07.26", monday: "2026-07-12T22:00:00.000Z", blocks: [block("Nordbogen", "A-100")] };
const JETZT = { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", blocks: [block("Nordbogen", "A-100")] };

const zeige = (weeks) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h(BaustellenPostfach, { data: { weeks, stammdaten: {} }, lnState: {}, drole: "verwaltung", updateWeek: () => {}, toast: () => {} })));

afterEach(() => { vi.useRealTimers(); });

describe("Parcours 041 · le Baustellen-Postfach s'ouvre sur la semaine en cours", () => {
  it("mercredi 11.11.2026 : le Kasten choisi est celui de la KW 46, pas celui de la KW 29", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T09:00:00Z"));
    const html = zeige([ALT, JETZT]);
    expect(html).toContain("Nordbogen");
    expect(html, "la navigation de semaine montre la KW du Kasten choisi").toMatch(/class="wm-kw">KW 46</);
  });
  it("témoin : sans Kasten dans la semaine en cours, le Postfach s'ouvre comme aujourd'hui", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T09:00:00Z"));
    expect(zeige([ALT])).toMatch(/class="wm-kw">KW 29</);
  });
});
