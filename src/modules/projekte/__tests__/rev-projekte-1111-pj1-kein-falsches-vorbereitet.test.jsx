// ============================================================
//  11.11.2026 · REVUE PROJEKTE — PJ1 (signalé par l'audit phasec).
//  Pendant un suivi automatique, l'hôte (PhaseCSchirme, kontrolleVorbereitenGeste)
//  rend `null` : rien n'est écrit. L'écran disait pourtant « Kontrollbogen
//  vorbereitet — er liegt im Baustellen-Postfach. » (`!r ||` dans la condition).
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import KontrolleVorbereiten from "../components/KontrolleVorbereiten.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";

const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke (erfunden)"), days: [{ uhrzeit: "07:00-15:00" }], pers: [] }] };

async function klick(antwort) {
  const toasts = [];
  const baum = flach(KontrolleVorbereiten, { week, bi: 0, startTag: 0, darfSchreiben: true, darfVorbereiten: true,
    onVorbereiten: async () => antwort, toast: (t, k) => toasts.push([t, k]) });
  const [knopf] = alle(baum, (n) => n.props["data-testid"] === "kvb-vorbereiten");
  expect(knopf, "le bouton est rendu").toBeTruthy();
  await knopf.props.onClick();
  return toasts.map(([t]) => t);
}

describe("PJ1 — « vorbereitet » seulement quand le bogen est écrit", () => {
  it("l'hôte rend null (suivi en cours) : aucun « vorbereitet »", async () => {
    expect((await klick(null)).filter((t) => /vorbereitet/.test(t))).toEqual([]);
  });
  it("l'hôte rend undefined : aucun « vorbereitet » non plus", async () => {
    expect((await klick(undefined)).filter((t) => /vorbereitet/.test(t))).toEqual([]);
  });
  it("art « angelegt » : la phrase vient, une fois", async () => {
    expect((await klick({ art: "angelegt" })).filter((t) => /vorbereitet/.test(t))).toHaveLength(1);
  });
  it("art « unveraendert » : l'hôte a déjà parlé, l'écran se tait", async () => {
    expect((await klick({ art: "unveraendert" })).filter((t) => /vorbereitet/.test(t))).toEqual([]);
  });
});
