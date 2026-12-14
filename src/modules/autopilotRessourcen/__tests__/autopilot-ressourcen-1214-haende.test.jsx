// Z1 / AUTO-RES (14.12.2026) — les mains (portes existantes), le passage, la carte. Données inventées, aucun nom réel.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fgAnalyseHand, fgLage, fgAdressenGeladen } from "../haende.js";
import RessourcenAutopilot, { ressourcenLauf } from "../RessourcenAutopilot.jsx";
import { autopilotRessourcenAn } from "../schalter.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);

describe("③ main Fahrgemeinschaft (fonction du bouton « Analyse aktualisieren »)", () => {
  it("seulement la Baustelle et le jour affichés ; non enregistrée → erreur (le geste reste « wartet »)", async () => {
    const analysieren = vi.fn(async () => true);
    const hand = fgAnalyseHand({ analysieren, baustelle: "B1", datum: "2026-12-15" });
    expect(await hand({ baustelle: "B1", tag: "2026-12-15" })).toBe("ok");
    await expect(hand({ baustelle: "B2", tag: "2026-12-15" })).rejects.toThrow();
    const nein = fgAnalyseHand({ analysieren: async () => false, baustelle: "B1", datum: "2026-12-15" });
    await expect(nein({ baustelle: "B1", tag: "2026-12-15" })).rejects.toThrow();
    expect(analysieren).toHaveBeenCalledTimes(1);
  });
  it("fgLage : einsatz du jour affiché, analyse déjà là si une proposition existe ; adresses géocodées", () => {
    const l = fgLage({ datum: "2026-12-15", baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }], vorschlaege: [] });
    expect(l.einsaetze).toEqual([{ baustelle: "B1", tag: "2026-12-15", maIds: ["A", "B"] }]);
    expect(l.fgLetzteAnalyse).toEqual({});
    expect(fgLage({ datum: "2026-12-15", baustelle: "B1", eintraege: [], vorschlaege: [{ datum: "2026-12-15", baustelle: " b1 " }] }).fgLetzteAnalyse).toEqual({ "B1|2026-12-15": "da" });
    const gleich = (a, b) => a === b;
    const ma = [{ name: "A", start: "Ort 1" }];
    expect(fgAdressenGeladen({ eintraege: [{ name: "A" }], mitarbeiter: ma, koords: {}, gleich })).toBe(false);
    expect(fgAdressenGeladen({ eintraege: [{ name: "A" }], mitarbeiter: ma, koords: { "Ort 1": null }, gleich })).toBe(true);
  });
});

describe("le passage (planifier → mains de l'écran → Verlauf)", () => {
  const jetzt = new Date("2026-12-14T10:00:00Z");
  const fg = (datum, analysieren) => ({ lage: fgLage({ datum, baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }], vorschlaege: [] }),
    haende: { fg_analyse: fgAnalyseHand({ analysieren, baustelle: "B1", datum }) } });
  it("clé AUS : rien appelé", async () => {
    const analysieren = vi.fn(async () => true);
    expect(await ressourcenLauf({ ...fg("2026-12-15", analysieren), an: false, jetzt, erledigt: new Set() })).toEqual({ lauf: "aus", ergebnisse: [] });
    expect(analysieren).not.toHaveBeenCalled();
  });
  it("une seule fois par onglet (rejeu = rien), trace « automatisch » au profil du module", async () => {
    const erledigt = new Set();
    const analysieren = vi.fn(async () => true);
    const verlauf = vi.fn();
    const r1 = await ressourcenLauf({ ...fg("2026-12-15", analysieren), an: true, verlauf, jetzt, erledigt });
    expect(r1.ausgefuehrt).toBe(1);
    await ressourcenLauf({ ...fg("2026-12-15", analysieren), an: true, verlauf, jetzt, erledigt });
    expect(analysieren).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ akteur: "automatisch", rolle: "fahrgemeinschaft" }));
  });
  it("un geste sans main sur cet écran n'est pas tenté ; PSA n'est plus un geste du navigateur", async () => {
    const r = await ressourcenLauf({ lage: { psaArtikel: [{ id: "a1", bestand: 0, mindest: 3 }], psaBestellungen: [] }, haende: { psa_bestellentwurf: vi.fn() }, an: true, jetzt, erledigt: new Set() });
    expect(r.ergebnisse).toEqual([]);
  });
  it("Fahrgemeinschaft : seulement le lendemain (Berlin)", async () => {
    const erledigt = new Set();
    const analysieren = vi.fn(async () => true);
    const mk = (datum) => ({ lage: fgLage({ datum, baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }], vorschlaege: [] }),
      haende: { fg_analyse: fgAnalyseHand({ analysieren, baustelle: "B1", datum }) } });
    await ressourcenLauf({ ...mk("2026-12-14"), an: true, jetzt, erledigt, verlauf: () => {} });
    expect(analysieren).not.toHaveBeenCalled();
    const r = await ressourcenLauf({ ...mk("2026-12-15"), an: true, jetzt, erledigt, verlauf: () => {} });
    expect(r.ausgefuehrt).toBe(1);
  });
});

describe("le déclencheur (la carte viendra de je_bereich, lot à part)", () => {
  it("clés AUS (défaut) : rien de monté, rien écrit ; le déclencheur ne rend jamais rien à l'écran", () => {
    expect(autopilotRessourcenAn()).toBe(false);
    const verlauf = vi.fn();
    const hand = vi.fn();
    expect(renderToStaticMarkup(<RessourcenAutopilot lage={fgLage({ datum: "2026-12-15", baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }] })} haende={{ fg_analyse: hand }} verlauf={verlauf} />)).toBe("");
    expect(renderToStaticMarkup(<RessourcenAutopilot an lage={{}} haende={{}} verlauf={verlauf} />)).toBe("");
    expect(hand).not.toHaveBeenCalled();
    expect(verlauf).not.toHaveBeenCalled();
  });
  it("pas de feuille ni de vue ici ; sans <select> ni input date/time", () => {
    expect(fs.existsSync(path.join(HIER, "..", "ressourcen-autopilot-1214.css"))).toBe(false);
    const jsx = fs.readFileSync(path.join(HIER, "..", "RessourcenAutopilot.jsx"), "utf8");
    expect(/<select|type="(date|time)"/.test(jsx)).toBe(false);
  });
});
