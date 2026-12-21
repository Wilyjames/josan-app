// ============================================================
//  11.11.2026 · REVUE PROJEKTE — PJ1 (signalé par l'audit phasec).
//  Pendant un suivi automatique, l'hôte (PhaseCSchirme, kontrolleVorbereitenGeste)
//  rend `null` : rien n'est écrit. L'écran disait pourtant « Kontrollbogen
//  vorbereitet — er liegt im Baustellen-Postfach. » (`!r ||` dans la condition).
//  Monde inventé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
// lib/woche.js#emptyBlock et #effektiveZelle (même bouchon) — modèle INVENTÉ, d'après la forme que les bancs et demoData.js écrivent :
// un Kasten vide (adresse, n° de facture, 7 titres, 7 jours vides, ni personnes ni matériel) ; la cellule effective d'une personne
// = la cellule, son nom étant « gemeldet ».
vi.mock("../../../lib/woche.js", async (orig) => {
  const tag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
  return { ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN,
    emptyBlock: () => ({ addr: "", rechnr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, tag), pers: [], mat: [] }),
    effektiveZelle: (pd) => ({ ...(pd || {}), name: String((pd && pd.gemeldet) || "").trim() }) };
});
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
