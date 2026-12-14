// Z1 / AUTO-RES (14.12.2026) — l'exécuteur sans journal propre (retiré : 2e moteur). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { ressourcenAusfuehren, MAX_GESTEN_PRO_LAUF } from "../ausfuehren.js";

const g = (s, art = "psa_bestellentwurf", stunden = 0) => ({ schluessel: s, modul: "psa", katalog: "psa-mindest", stunden, profil: "verwaltung", grund: "Automatisch: Banc", bezug: s, geste: { art } });

describe("exécuteur", () => {
  it("clé AUS : rien appelé", async () => {
    const hand = vi.fn();
    expect(await ressourcenAusfuehren([g("a")], { haende: { psa_bestellentwurf: hand }, an: false })).toEqual({ lauf: "aus", ergebnisse: [] });
    expect(hand).not.toHaveBeenCalled();
  });
  it("exécute par la main avec la clé du geste, trace « automatisch » une seule fois par onglet", async () => {
    const hand = vi.fn(async () => "ok");
    const verlauf = vi.fn();
    const erledigt = new Set();
    const r1 = await ressourcenAusfuehren([g("a")], { haende: { psa_bestellentwurf: hand }, verlauf, an: true, erledigt });
    expect(r1.ausgefuehrt).toBe(1);
    expect(hand).toHaveBeenCalledWith(expect.objectContaining({ art: "psa_bestellentwurf", schluessel: "a" }));
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ akteur: "automatisch", aktion: "autopilot_ressourcen", grund: "Automatisch: Banc" }));
    const r2 = await ressourcenAusfuehren([g("a")], { haende: { psa_bestellentwurf: hand }, verlauf, an: true, erledigt });
    expect(r2.ergebnisse[0].stand).toBe("schon_erledigt");
    expect(hand).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledTimes(1);
  });
  it("délai d'opposition : jamais exécuté ici ; hinfällig sans trace ; sans main ; erreur isolée", async () => {
    const verlauf = vi.fn();
    const kaputt = vi.fn(async () => { throw new Error("x"); });
    const r = await ressourcenAusfuehren([g("w", "psa_bestellentwurf", 24), g("h", "hin"), g("o", "unbekannt"), g("k", "kaputt"), g("b")],
      { haende: { psa_bestellentwurf: async () => "ok", hin: async () => "hinfaellig", kaputt }, verlauf, an: true });
    expect(r.ergebnisse.map((e) => e.stand)).toEqual(["nicht_sofort", "hinfaellig", "ohne_hand", "fehler", "ausgefuehrt"]);
    expect(verlauf).toHaveBeenCalledTimes(1);
  });
  it("plafond par passage", async () => {
    const viele = Array.from({ length: 40 }, (_, i) => g(`n${i}`));
    const r = await ressourcenAusfuehren(viele, { haende: { psa_bestellentwurf: async () => "ok" }, an: true, max: 99 });
    expect(r.ergebnisse).toHaveLength(MAX_GESTEN_PRO_LAUF);
  });
});
