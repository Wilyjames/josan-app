// MA-3 · 23.12.2026 — ce qu'on demande au Mitarbeiter : le titre réclame tant que ce n'est pas répondu, puis plus.
// Et le Check-in d'Anträge : « Vor Ort » dit au Plan vaut ici aussi ; un autre jour, l'écran dit pourquoi le bouton est gris.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const S = vi.hoisted(() => ({ stell: [], checkins: [], server: {} }));
vi.mock("../../notation/hooks.js", () => ({ useMeineStellungnahmen: () => ({ laedt: false, liste: S.stell, offen: S.stell.filter((s) => !s.beantwortet), antworten: async () => {} }) }));
vi.mock("../../antraege/hooks.js", () => ({ useSonstigeAntraege: () => ({ laedt: false, checkins: S.checkins, antraege: [], checkinBuchen: async () => {} }) }));
vi.mock("../../antraege/checkinStatus.js", async (orig) => ({ ...(await orig()), eigeneStatusLesen: async () => S.server }));
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { anwesenMerken } from "../../maHeute/tagesStand.js";

const zeige = (K, props, nk = null) => { const c = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });
  if (nk instanceof Error) c.getQueryCache().build(c, { queryKey: NK_QK }).setState({ status: "error", error: nk, errorUpdateCount: 1, fetchStatus: "idle" }); else if (nk) c.setQueryData(NK_QK, nk);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: c }, createElement(K, props))); };
const me = { id: "p1", name: "Probe Person" };

describe("Stellungnahme et question de la Qualität", () => {
  const st = (b) => ({ id: "s1", betreff: "Verspätung", beantwortet: b, status: b ? "erledigt" : "offen", antwort: b ? { text: "Zug", beantwortetAm: "2026-12-23T08:00:00Z" } : null });
  it("« erbeten » seulement tant qu'une réponse manque", async () => {
    const { default: K } = await import("../../notation/components/MaStellungnahme.jsx");
    S.stell = [st(false)]; expect(zeige(K, { me })).toContain("Stellungnahme erbeten (1)");
    S.stell = [st(true)]; const t = zeige(K, { me: { ...me } }); expect(t).toContain("Deine Stellungnahme"); expect(t).not.toContain("erbeten");
  });
  const nk = (antwortAm) => [{ id: "n1", titel: "Absperrung", erklaerungen: [{ id: "e1", maId: "p1", name: me.name, frage: "Wer?", angefordertAm: "2026-12-22", ...(antwortAm ? { antwort: "Nicht ich", antwortAm } : {}) }] }];
  it("« ist gefragt » part avec la réponse", async () => {
    const { default: K } = await import("../../audit/components/MaNkErklaerungen.jsx");
    expect(zeige(K, { me }, nk(null))).toContain("Deine Erklärung ist gefragt");
    const t = zeige(K, { me }, nk("2026-12-23T08:00:00Z")); expect(t).toContain("Nicht ich"); expect(t).not.toContain("ist gefragt");
  });
  it("une lecture tombée n'annonce pas une question qui n'existe peut-être pas", async () => {
    const { default: K } = await import("../../audit/components/MaNkErklaerungen.jsx");
    const t = zeige(K, { me }, new Error("Failed to fetch")); expect(t).toContain("später noch einmal"); expect(t).not.toContain("ist gefragt"); expect(t).not.toContain("nicht gelesen");
  });
});

describe("Check-in depuis Anträge", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-09T11:00:00Z")); }); afterAll(() => vi.useRealTimers());
  const heute = new Date("2026-12-09T11:00:00Z"), wt = 2, iso = new Date(2026, 11, 7).toISOString();   // mercredi 09.12.2026
  const woche = (tage) => { const tag = (d) => (tage.includes(d) ? { uhrzeit: "00:05-23:55" } : {}); const sieben = Array.from({ length: 7 }, (_, d) => tag(d));
    return { tag: "W1", monday: iso, blocks: [{ titles: sieben.map((x) => (x.uhrzeit ? "Probe Nord" : "")), days: sieben, pers: [{ perDay: sieben.map((x) => (x.uhrzeit ? { gemeldet: me.name, funktion: "Sakra" } : {})) }] }] }; };
  it("« Vor Ort » dit au Plan : plus de bouton « Ich bin vor Ort »", async () => {
    const { default: K } = await import("../../antraege/components/MaSonstigeAntraege.jsx"); const { weekEinsaetze } = await import("../../../lib/woche.js");
    const w = woche([wt]); expect(weekEinsaetze(w).length, "la semaine du test se lit").toBeGreaterThan(0); const e = weekEinsaetze(w)[0];
    const p = { me, mitarbeiter: [], week: w, weeks: [w], ansicht: "checkin", toast: () => {} };
    expect(zeige(K, p)).toContain("checkin-btn"); 
    anwesenMerken("p1", { [`${w.tag}_${e.block}_${e.tag}_x`]: { st: "vorort", ts: heute.toISOString(), name: me.name } });
    const t = zeige(K, p); expect(t).not.toContain("checkin-btn"); expect(t).toContain("Vor Ort gemeldet");
    expect(t).toMatch(/<button[^>]*disabled=""[^>]*>🚗 Unterwegs/); anwesenMerken("p1", {});
  });
  it("un autre jour : l'écran dit pourquoi le bouton est gris", async () => {
    const { default: K } = await import("../../antraege/components/MaSonstigeAntraege.jsx"); const w = woche([wt < 3 ? wt + 3 : wt - 3]);
    expect(zeige(K, { me, mitarbeiter: [], week: w, weeks: [w], ansicht: "checkin" })).toContain("Du kannst dich nur am Tag der Schicht melden.");
  });
});
