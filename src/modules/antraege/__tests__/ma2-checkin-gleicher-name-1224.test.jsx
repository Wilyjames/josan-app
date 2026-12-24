// MA-2 · 24.12.2026 — Check-in : deux personnes portent le même nom, chacune ne voit que SES Schichten. Monde inventé.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
vi.mock("../hooks.js", () => ({ useSonstigeAntraege: () => ({ laedt: false, checkins: [], antraege: [], checkinBuchen: async () => {} }) }));
vi.mock("../checkinStatus.js", async (orig) => ({ ...(await orig()), eigeneStatusLesen: async () => ({}) }));
import MaSonstigeAntraege from "../components/MaSonstigeAntraege.jsx";

const N = "Kim Muster", MI = 2;   // mercredi 09.12.2026
const kasten = (baustelle, zelle) => { const nur = (x) => Array.from({ length: 7 }, (_, d) => (d === MI ? x : {}));
  return { titles: nur(baustelle).map((x) => (typeof x === "string" ? x : "")), days: nur({ uhrzeit: "00:05-23:55" }), pers: [{ perDay: nur({ funktion: "Sakra", ...zelle }) }] }; };
const woche = () => ({ tag: "W1", monday: new Date(2026, 11, 7).toISOString(), blocks: [
  kasten("Probe Nord", { gemeldet: N, maId: "k1" }), kasten("Probe Sued", { gemeldet: N, maId: "k2" }), kasten("Probe West", { gemeldet: N })] });
const checkin = (me) => { const w = woche(), qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(MaSonstigeAntraege, { me, mitarbeiter: [], week: w, weeks: [w], ansicht: "checkin", toast: () => {} }))); };
const orte = (h) => ["Nord", "Sued", "West"].filter((o) => h.includes(`Probe ${o}`));

describe("Check-in, zwei Personen mit gleichem Namen", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-09T11:00:00Z")); }); afterAll(() => vi.useRealTimers());
  it("jede sieht nur ihre Schichten ; eine Schicht ohne Nummer bleibt am Namen", () => {
    expect(orte(checkin({ id: "k1", name: N }))).toEqual(["Nord", "West"]);
    expect(orte(checkin({ id: "k2", name: N }))).toEqual(["Sued", "West"]);
  });
  it("die Meldung geht auf ihre Nummer und auf keine Schicht der anderen", () => {
    const refs = [...checkin({ id: "k1", name: N }).matchAll(/data-anker="mitarbeiter-checkin" data-id="([^"]+)"/g)].map((m) => m[1]);
    expect(refs).toEqual(["W1:0:2:k1", "W1:2:2:k1"]);
  });
  it("umbenannt : die eigene Nummer reicht", () => {
    expect(orte(checkin({ id: "k1", name: "Kim Neu" }))).toEqual(["Nord"]);
  });
});
