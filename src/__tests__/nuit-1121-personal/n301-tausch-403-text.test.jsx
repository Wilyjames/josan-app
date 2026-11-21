// ============================================================
//  n°301 (nuit 21.11.2026, M8.personal, M3 2hfe) — TEAM › FÜR DICH, « TAUSCH AN MICH » : UN 403 N'EST PAS UNE PANNE.
//  `team_tausch_lesen` répond 403 (42501) pour un compte de test, ou pour les 2 Mitarbeiter dont l'Akte est déjà
//  occupée. Aujourd'hui `fuerDichStand` compte ce refus comme une lecture TOMBÉE : tout « Für dich » dit
//  « Deine offenen Punkte konnten nicht vollständig geladen werden. Prüfe die Verbindung. » — faux, ce n'est pas
//  la connexion. Sous la clé NEUVE `team:tausch_403_text_1121` (AUS) : le refus de droit de la seule lecture Tausch
//  rend « Tausch ist für dein Konto gerade nicht verfügbar. Bitte wende dich an das Büro. », sans erreur ; une
//  vraie panne reste une panne. Aucune donnée, aucun nom, aucun droit serveur changé.
//  Fonctions pures + renderToStaticMarkup ; carte des interrupteurs doublée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";

const SCHALTER = "team:tausch_403_text_1121";
const KARTE = new Map();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.get(k) === "an" }));

const { renderToStaticMarkup } = await import("react-dom/server");
const { fuerDichStand } = await import("../../modules/maTeamB1/useTeamFuerDich.js");
const { default: TeamFuerDich } = await import("../../modules/maTeamB1/TeamFuerDich.jsx");

const TEXT = "Tausch ist für dein Konto gerade nicht verfügbar. Bitte wende dich an das Büro.";
const PANNE = "Deine offenen Punkte konnten nicht vollständig geladen werden. Prüfe die Verbindung.";
const ok = (value) => ({ status: "fulfilled", value });
const weg = (code, message = "x") => ({ status: "rejected", reason: Object.assign(new Error(message), { code }) });
const F = ok([]), A = ok({ antraege: [] });
const T403 = weg("42501", "Nicht erlaubt");
const zeig = (daten) => renderToStaticMarkup(createElement(TeamFuerDich, { daten, me: { id: "ma-301" }, onNeu: () => {} }));

beforeEach(() => KARTE.clear());

describe("n°301 · clé « an » : un 403 de team_tausch_lesen dit le texte, sans erreur", () => {
  beforeEach(() => KARTE.set(SCHALTER, "an"));
  it("Tausch refusé (42501), le reste lu → pas de « fehler », tauschGesperrt, le texte à l'écran, pas la phrase de panne", () => {
    const d = fuerDichStand([F, T403, A], "ma-301", false);
    expect(d.fehler).toBe(false);
    expect(d.tauschGesperrt).toBe(true);
    const h = zeig({ ...d, laedt: false });
    expect(h).toContain(TEXT);
    expect(h).not.toContain(PANNE);
    expect(h).not.toContain('role="alert"');
  });
  it("une VRAIE panne de la lecture Tausch (réseau, 500) reste une panne", () => {
    for (const r of [weg(null, "Failed to fetch"), weg("XX000", "boom")]) {
      const d = fuerDichStand([F, r, A], "ma-301", false);
      expect(d.fehler).toBe(true); expect(d.tauschGesperrt).toBeUndefined();
    }
  });
  it("403 sur Tausch ET une autre lecture tombée → la panne reste dite (pour l'autre)", () => {
    const d = fuerDichStand([weg(null, "Failed to fetch"), T403, A], "ma-301", false);
    expect(d.fehler).toBe(true);
    expect(d.tauschGesperrt).toBe(true);
  });
});

describe("n°301 · TÉMOIN — clé ÉTEINTE : aujourd'hui, octet pour octet", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → le 403 reste « fehler », la phrase de panne, aucun texte neuf`, () => {
      if (wert !== undefined) KARTE.set(SCHALTER, wert);
      const d = fuerDichStand([F, T403, A], "ma-301", false);
      expect(d.fehler).toBe(true);
      expect(d).not.toHaveProperty("tauschGesperrt");
      const h = zeig({ ...d, laedt: false });
      expect(h).toContain(PANNE);
      expect(h).not.toContain(TEXT);
      KARTE.clear();
      expect(fuerDichStand([F, T403, A], "ma-301", false)).toEqual(d);
    });
});
