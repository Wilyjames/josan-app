// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 5) — X3 vu de Heute.
//  Schicht lundi 22:00–06:00, arrivée mardi 00:05 : le héros montrait « Ich bin vor Ort »
//  GRISÉ (« Check-in nur am Tag der Schicht »). Décision tranchée côté antraege (7a7de5daf2) :
//  la nuit d'hier pas finie pointe encore. Heute passe l'horaire à checkinTagFehler.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../antraege/hooks.js", () => ({ useSonstigeAntraege: () => ({ checkins: [], laedt: false }) }));
const { HeuteCheckin } = await import("../components/HeuteHeld.jsx");

const nacht = { ref: "KW46:0:0:ma-1", von: "22:00", bis: "06:00", vortag: true, dd: new Date(2026, 10, 9, 12), baustelle: "BS-021", startIso: "" };
const knopf = (jetzt, s = nacht) => { vi.useFakeTimers(); vi.setSystemTime(jetzt);
  const html = renderToStaticMarkup(<HeuteCheckin me={{ id: "ma-1" }} schicht={s} />); vi.useRealTimers();
  return /<button[^>]*data-anker="heute\.checkin"[^>]*>/.exec(html)[0]; };
afterEach(() => vi.useRealTimers());

describe("rev-maheute 5 · la nuit d'hier pointe jusqu'à sa fin", () => {
  it("mardi 00:05 (Berlin) : bouton actif", () => {
    expect(knopf(new Date("2026-11-09T23:05:00Z"))).not.toMatch(/disabled/);
  });
  it("mardi 06:30 : la Schicht est finie → grisé « nur am Tag der Schicht »", () => {
    expect(knopf(new Date("2026-11-10T05:30:00Z"))).toMatch(/disabled/);
  });
  it("une Schicht de JOUR d'hier reste grisée le lendemain", () => {
    expect(knopf(new Date("2026-11-09T23:05:00Z"), { ...nacht, von: "07:00", bis: "15:00" })).toMatch(/disabled/);
  });
});
