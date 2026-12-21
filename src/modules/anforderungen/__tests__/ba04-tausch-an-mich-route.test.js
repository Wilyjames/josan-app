// ============================================================
//  BA-04 (12.11.2026) · « Tausch an mich » (Für dich) branché sur la route des Anträge qui MARCHE.
//  Avant : MaFuerDich lisait team_tausch_lesen (voie RPC sans aucun appelant de `vorschlagen`) → cartes toujours
//  vides, le collègue ne voyait la demande que dans Anträge › Tausch. Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tauschAnMich, tauschAntragRoute } from "../tauschAntragRoute.js";
import { tauschFuerDich } from "../tauschRepository.js";
import { tauschKarten } from "../tauschAnsicht.js";

const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "MaFuerDich.jsx"), "utf8");
const ANTRAEGE = [
  { id: "t1", typ: "tausch", status: "kollege", zielMitarbeiterId: "ma-b", name: "Kollege A (erfunden)", grund: "Arzttermin", schichtRef: { label: "Mi 18.11. · Bruchsal" } },
  { id: "t2", typ: "tausch", status: "beantragt", zielMitarbeiterId: "ma-b", name: "X" },        // le collègue a déjà répondu
  { id: "t3", typ: "tausch", status: "kollege", zielMitarbeiterId: "ma-c", name: "Y" },          // pas pour moi
  { id: "v1", typ: "vorschuss", status: "kollege", zielMitarbeiterId: "ma-b", name: "Z" },
];

describe("① lesen : les Tausch qui attendent MA réponse, et seulement eux", () => {
  it("statut « kollege », collègue nommé = moi", () => {
    expect(tauschAnMich(ANTRAEGE, "ma-b").map((x) => x.id)).toEqual(["t1"]);
    expect(tauschAnMich(ANTRAEGE, null)).toEqual([]);
  });
  it("la carte se lit : titre, demandeur, Schicht, motif", async () => {
    const route = tauschAntragRoute({ repo: { uebersicht: async () => ({ antraege: ANTRAEGE }) }, maId: async () => "ma-b" });
    const [k] = tauschKarten(tauschFuerDich(await route.lesen()));
    expect(k).toEqual({ id: "t1", titel: "Tausch an mich", von: "Kollege A (erfunden)", schicht: "Mi 18.11. · Bruchsal", grund: "Arzttermin" });
  });
  it("sans compte MA : rien lu, rien montré", async () => {
    const uebersicht = vi.fn();
    expect(await tauschAntragRoute({ repo: { uebersicht }, maId: async () => null }).lesen()).toEqual({ eintraege: [] });
    expect(uebersicht).not.toHaveBeenCalled();
  });
});

describe("② antworten : la garde du magasin des Anträge", () => {
  it("oui → tauschKollegeAntwort(ja) au nom du MA ; non → avec son motif", async () => {
    const tauschKollegeAntwort = vi.fn(async () => ({}));
    const route = tauschAntragRoute({ repo: { tauschKollegeAntwort }, maId: async () => "ma-b" });
    await route.antworten("t1", true);
    await route.antworten("t1", false, "selbst eingeplant");
    expect(tauschKollegeAntwort.mock.calls).toEqual([[{ id: "t1", mitarbeiterId: "ma-b", antwort: "ja", grund: null }], [{ id: "t1", mitarbeiterId: "ma-b", antwort: "nein", grund: "selbst eingeplant" }]]);
  });
  it("par défaut, la route parle au vrai magasin des Anträge", async () => {
    const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js");
    expect(typeof sonstigeAntraegeRepository.tauschKollegeAntwort).toBe("function");
    expect(typeof sonstigeAntraegeRepository.uebersicht).toBe("function");
  });
});

describe("③ MaFuerDich : branché sur la route qui marche", () => {
  it("le défaut de tauschRepo est la route des Anträge, plus team_tausch_*", () => {
    expect(SRC).toMatch(/tauschRepo = tauschAntragRepository/);
    expect(SRC).not.toMatch(/tauschRepo = tauschRepository\b/);
  });
  it("Ablehnen demande le motif (pflicht) ; hors ligne, WARTET_TEXT", () => {
    expect(SRC).toMatch(/if \(!ja\) \{ const r = await frage\(/);
    expect(SRC).toMatch(/pflicht: true/);
    expect(SRC).toMatch(/wartetInSchlange\(SONSTIGE_KEY\) \? tt\(WARTET_TEXT\)/);
  });
});
