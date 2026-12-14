// Z1 / AUTO-RES (14.12.2026) — les mains (portes existantes), le passage, la carte. Données inventées, aucun nom réel.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { psaHand, fgAnalyseHand, fgLage, fgAdressenGeladen } from "../haende.js";
import { ressourcenKarte, restStunden } from "../karte.js";
import RessourcenAutopilot, { RessourcenAutopilotAnsicht, ressourcenLauf } from "../RessourcenAutopilot.jsx";
import { autopilotRessourcenAn } from "../schalter.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);

describe("② main PSA (porte psaBestellungSpeichern)", () => {
  it("brouillon « offen », clientRequestId = clé du geste ; plus sous le minimum → hinfällig", async () => {
    const speichern = vi.fn(async (b) => ({ id: "b1", ...b }));
    const artikel = [{ id: "a1", name: "Handschuhe", bestand: 1, mindest: 5 }, { id: "a2", name: "Helm", bestand: 9, mindest: 2 }];
    const hand = psaHand({ speichern, artikel });
    expect(await hand({ artikelId: "a1", menge: 4, schluessel: "res:psa:mindest:a1:2026-12-14" })).toBe("ok");
    expect(speichern).toHaveBeenCalledWith(expect.objectContaining({ artikelId: "a1", menge: 4, status: "offen", clientRequestId: "res:psa:mindest:a1:2026-12-14" }));
    expect(await hand({ artikelId: "a2", menge: 1, schluessel: "k" })).toBe("hinfaellig");
    expect(speichern).toHaveBeenCalledTimes(1);
  });
});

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
  it("clé AUS : rien appelé", async () => {
    const hand = vi.fn();
    expect(await ressourcenLauf({ lage: { psaArtikel: [{ id: "a1", bestand: 0, mindest: 3 }] }, haende: { psa_bestellentwurf: hand }, an: false, jetzt, erledigt: new Set() })).toEqual({ lauf: "aus", ergebnisse: [] });
    expect(hand).not.toHaveBeenCalled();
  });
  it("PSA : un brouillon par la porte, une seule fois (rejeu = rien), trace « automatisch »", async () => {
    const erledigt = new Set();
    const speichern = vi.fn(async (b) => b);
    const verlauf = vi.fn();
    const artikel = [{ id: "a1", name: "Handschuhe", bestand: 0, mindest: 3 }];
    const lage = { psaArtikel: artikel, psaBestellungen: [] };
    const haende = { psa_bestellentwurf: psaHand({ speichern, artikel }) };
    const r1 = await ressourcenLauf({ lage, haende, an: true, verlauf, jetzt, erledigt });
    expect(r1.ausgefuehrt).toBe(1);
    await ressourcenLauf({ lage, haende, an: true, verlauf, jetzt, erledigt });
    expect(speichern).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ akteur: "automatisch", rolle: "verwaltung" }));
  });
  it("un geste sans main sur cet écran n'est pas tenté", async () => {
    const r = await ressourcenLauf({ lage: { psaArtikel: [{ id: "a1", bestand: 0, mindest: 3 }], psaBestellungen: [] }, haende: {}, an: true, jetzt, erledigt: new Set() });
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

describe("la carte", () => {
  it("logique : erledigt, par module, wartet = Einspruch en cours, heures en « Std. »", () => {
    const jetzt = Date.parse("2026-12-14T10:00:00Z");
    expect(restStunden("2026-12-15T09:30:00Z", jetzt)).toBe(24);
    expect(ressourcenKarte(null)).toBeNull();
    const k = ressourcenKarte({ erledigt: 3, je_modul: { psa: 2, fuhrpark: 1 },
      einspruch_laeuft: [{ id: "x", modul: "unterkunft", grund: "Automatisch: Auszug", faellig_ab: "2026-12-14T15:00:00Z" }] }, jetzt);
    expect(k.erledigt).toBe(3);
    expect(k.jeModul.map((m) => m.name)).toEqual(["Fuhrpark", "PSA"]);
    expect(k.wartet).toHaveLength(1);
    expect(k.satz).toContain("5 Std.");
    expect(ressourcenKarte({ erledigt: 0 }).satz).toBe("Nichts wartet auf dich — alles Weitere läuft von allein.");
  });
  it("clés AUS (défaut) : rien de monté, rien écrit ; le déclencheur ne rend jamais rien à l'écran", () => {
    expect(autopilotRessourcenAn()).toBe(false);
    const verlauf = vi.fn();
    const hand = vi.fn();
    expect(renderToStaticMarkup(<RessourcenAutopilot lage={{ psaArtikel: [{ id: "a1", bestand: 0, mindest: 3 }] }} haende={{ psa_bestellentwurf: hand }} verlauf={verlauf} />)).toBe("");
    expect(renderToStaticMarkup(<RessourcenAutopilot an lage={{}} haende={{}} verlauf={verlauf} />)).toBe("");
    expect(hand).not.toHaveBeenCalled();
    expect(verlauf).not.toHaveBeenCalled();
  });
  it("vue : textes allemands, Einspruch, « Std. »", () => {
    const k = ressourcenKarte({ erledigt: 2, je_modul: { material: 2 }, einspruch_laeuft: [{ id: "x", modul: "material", grund: "Miete beenden", faellig_ab: new Date(Date.now() + 3 * 3600000).toISOString() }] });
    const html = renderToStaticMarkup(<RessourcenAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    for (const w of ["Heute automatisch erledigt", "Wartet auf dich", "Material: 2", "Std.", "Einspruch", "Lohnbuchhaltung"]) expect(html).toContain(w);
    expect(html).toContain('data-res-auto="1214"');
  });
  it("feuille : pas de px sauf 1px, pas de #000 ; vue sans <select> ni input date/time", () => {
    const css = fs.readFileSync(path.join(HIER, "..", "ressourcen-autopilot-1214.css"), "utf8");
    expect(css.match(/\b(?!1px)\d+(\.\d+)?px\b/g)).toBeNull();
    expect(/#000\b|#000000\b/i.test(css)).toBe(false);
    const jsx = fs.readFileSync(path.join(HIER, "..", "RessourcenAutopilot.jsx"), "utf8");
    expect(/<select|type="(date|time)"/.test(jsx)).toBe(false);
  });
});
