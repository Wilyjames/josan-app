// ROUGE VOULU : le renommage d'un Mitarbeiter joue la cascade du plan (updateWeek) et dit « Name geändert » AVANT la réponse du serveur — 25 refus « Einsatztabelle » même quand le serveur accepte (Verwaltung) — à verdir par la correction dans src/lib/bugs947/umbenennenServer.js + src/legacy/App.jsx:3050 et :18535
// ============================================================
//  PARCOURS 019 (11.11.2026) · F1b. Joué en Verwaltung (droit de renommer) :
//  « Arvid Brachfeld » → « Arvid Brachfeld Zwei » : le serveur accepte
//  (mitarbeiter_umbenennen, une transaction), mais l'écran montre
//  « Name geändert — … (101) » puis 25 × « Keine Berechtigung: Rolle
//  „verwaltung“ hat kein Schreibrecht „Einsatztabelle“ ». En Teamleiter,
//  le faux succès précède le refus du serveur.
//  CAUSE : App.jsx:3050 lance `p.wochen.forEach(updateWeek…)` avant
//  `umbenennenAmServer(...)`, et App.jsx:18535 annonce le succès sans
//  l'attendre.
//  CORRECTION : un déroulé unique, `umbenennenAblauf({ amServer, imClient,
//  erfolg, fehler })` (umbenennenServer.js) : d'abord le serveur ; `null`
//  (démo, hors ligne, fonction absente) → cascade client puis succès ;
//  réponse → succès seulement ; refus → message d'erreur seul. App.jsx:3050
//  l'appelle (cascade updateWeek déplacée dans imClient) ; 18535 passe son
//  toast en `erfolg`.
// ============================================================
import { describe, it, expect } from "vitest";
import * as mod from "../../lib/bugs947/umbenennenServer.js";

const lauf = async (amServer) => {
  const spur = [];
  await mod.umbenennenAblauf({ amServer: async () => { spur.push("server"); return amServer(); },
    imClient: () => spur.push("client"), erfolg: () => spur.push("erfolg"), fehler: (e) => spur.push("fehler:" + e.message) });
  return spur;
};

describe("parcours 019 · le renommage attend le serveur avant toute cascade et tout succès", () => {
  it("le déroulé existe", () => { expect(typeof mod.umbenennenAblauf).toBe("function"); });
  it("serveur accepte : pas de cascade client, un succès", async () => {
    expect(await lauf(async () => ({ nichts: false, geteilt: false, zahlen: {} }))).toEqual(["server", "erfolg"]);
  });
  it("serveur refuse : ni cascade ni succès, l'erreur seule", async () => {
    expect(await lauf(async () => { throw new Error("Umbenennung nicht übernommen: Keine Berechtigung"); }))
      .toEqual(["server", "fehler:Umbenennung nicht übernommen: Keine Berechtigung"]);
  });
  it("pas de serveur (null) : cascade client, puis succès", async () => {
    expect(await lauf(async () => null)).toEqual(["server", "client", "erfolg"]);
  });
});
