// REV-LN 1111 · P032-5 (parcours 032, MAJEUR) — double tap « 📨 LN anfordern » : UNE demande, `mahnungen: 0`.
// Avant : le premier envoi revenu et la file relue, le second tap (40 ms) portait une autre clef
// (`clientRequestId` de l'état VU, MOD-LN 24) et la porte y lisait une relance : `mahnungen: 1`,
// cloche « Erinnerung » kritisch. La garde vit dans le hook (ln/anfordernEinmal.js) : la vue garde ses
// `onClick` (be-2409 ⑭) et la porte garde « une re-demande délibérée EST une Mahnung » (be-2409 ⑤).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { queryClient } = await import("../../data/queryClient.js");
const { LNANFRAGE_QK, LNANFRAGE_KEY, lnAnfrageRepository } = await import("../../modules/ln/anfrageRepository.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const { anfordernWache, einmalJeSchluessel, ANFORDERN_RUHE_MS } = await import("../../modules/ln/anfordernEinmal.js");

const TAG = "09.11-15.11.26";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "P032-Baustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-P032" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? "P-Ria Probe" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
const BOX = { key: `${TAG}|0`, bi: 0, title: "P032-Baustelle", anr: "A-P032", von: "2026-11-09", bis: "2026-11-09" };
function mgmtFuer(toasts) {
  let mgmt = null; const w = woche();
  function Sonde() {
    mgmt = useLnManagement({ weeks: [w], stammdaten: { mitarbeiter: [{ id: "m-ria", name: "P-Ria Probe" }] } }, w, 0,
      { lnState: {}, setLnState: () => {}, updateWeek: () => {}, akteur: "P-LN-Management", toast: (t, art) => toasts.push([art, t]) });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
const liste = () => { const v = MEM[LNANFRAGE_KEY]; return (typeof v === "string" ? JSON.parse(v) : v) || []; };
// ce que fait `anfragenQ.refetch()` dans l'app : la file relue arrive dans le cache
const fileRelue = async () => queryClient.setQueryData(LNANFRAGE_QK, await lnAnfrageRepository.list());

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); queryClient.removeQueries({ queryKey: LNANFRAGE_QK }); setVerlaufAkteur({ name: "P-LN-Management", drole: "lnb" }); });
afterEach(() => { setVerlaufAkteur(null); vi.useRealTimers(); });

describe("P032-5 — double tap « LN anfordern » : une demande, pas une relance", () => {
  it("deux taps simultanés → une demande, mahnungen 0, un seul toast", async () => {
    const toasts = []; const m = mgmtFuer(toasts);
    await Promise.all([m.lnAnfordern(BOX), m.lnAnfordern(BOX)]);
    expect(liste().filter((a) => a.key === BOX.key)).toHaveLength(1);
    expect(liste()[0].mahnungen).toBe(0);
    expect(toasts).toHaveLength(1);
  });

  it("second tap 40 ms après, le premier envoi déjà revenu et la file relue → toujours mahnungen 0", async () => {
    const toasts = []; const m = mgmtFuer(toasts);
    await m.lnAnfordern(BOX); await fileRelue();
    await m.lnAnfordern(BOX);
    expect(liste()[0].mahnungen, "le second tap du même doigt est devenu une « Erinnerung »").toBe(0);
    expect(toasts.filter(([, t]) => /Erinnerung/.test(t))).toHaveLength(0);
  });

  it("témoin : passé le délai, « Erneut erinnern » relance bien (be-2409 ⑤ reste vrai)", async () => {
    const m = mgmtFuer([]);
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
    await m.lnAnfordern(BOX); await fileRelue();
    vi.setSystemTime(new Date(Date.parse("2026-11-11T08:00:00Z") + ANFORDERN_RUHE_MS + 61000));
    await m.lnAnfordern(BOX);
    expect(liste()[0].mahnungen).toBe(1);
  });

  it("la garde est par box : une autre box part tout de suite", async () => {
    const w = anfordernWache(); let n = 0; const fn = async () => { n++; return n; };
    const t = { v: 1000 }; const opt = { jetzt: () => t.v };
    expect(await einmalJeSchluessel(w, "a", fn, opt)).toBe(1);
    expect(await einmalJeSchluessel(w, "a", fn, opt)).toBeNull();
    expect(await einmalJeSchluessel(w, "b", fn, opt)).toBe(2);
    t.v += ANFORDERN_RUHE_MS;
    expect(await einmalJeSchluessel(w, "a", fn, opt)).toBe(3);
  });

  it("un envoi qui jette libère la garde (le refus se relit, puis on peut réessayer)", async () => {
    const w = anfordernWache(); const t = { v: 0 };
    await expect(einmalJeSchluessel(w, "a", async () => { throw new Error("Keine Berechtigung"); }, { jetzt: () => t.v })).rejects.toThrow("Keine Berechtigung");
    expect(w.laeuft.has("a")).toBe(false);
  });
});
