// ============================================================
//  05.11.2026 · LAUF 4, Gate Sweep — LA BASCULE PFLICHT ACCEPTE SA CIBLE.
//
//  Décision : SYNC GO coordinateur 05.11.2026 15:10, délégation le propriétaire.
//  Mesuré au banc (26.11) : DOUBLE CLICK et IDEMPOTENCE FAIL sur
//  `verwaltungRepository.dokumentTypPflichtUmschalten` — deux clics en vol
//  donnaient deux bascules, la seconde défaisant la première.
//
//  Le geste de l'écran a une intention : « rendre Pflicht » ou « rendre
//  optionnel ». La porte reçoit désormais cette CIBLE (troisième argument,
//  `pflicht`) : le second clic identique trouve la cible déjà posée et
//  n'écrit rien de plus — ni magasin, ni seconde ligne de Verlauf.
//  Sans cible (appelants historiques), la porte bascule comme avant (n°402).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const typAus = (id) => ((MEM[VERWALTUNG_KEY] || {}).dokumentTypen || []).find((t) => t.id === id) || null;
const pflichtSpuren = async (id) => (await verlaufListe("verwaltung"))
  .filter((e) => e.ref === id && e.aktion === "dokumenttyp_pflicht_geaendert");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  queryClient.clear();
});

describe("dokumentTypPflichtUmschalten(id, akteur, pflicht) — la cible, pas la bascule", () => {
  it("deux clics EN VOL avec la même cible : Pflicht posé une fois, une seule ligne", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P2 Bahnarzt", kategorie: "medizinisch", pflicht: false, akteur: "Ida" });
    await Promise.all([
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", true),
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", true),
    ]);
    expect(typAus(t.id).pflicht, "la cible est posée, le second clic ne la défait pas").toBe(true);
    expect((await pflichtSpuren(t.id)).length, "une seule ligne dokumenttyp_pflicht_geaendert").toBe(1);
  });

  it("rejouée l'une après l'autre (même soumission) : rien ne change au second appel", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P2 Führerschein", kategorie: "fuehrerschein", pflicht: true, akteur: "Ida" });
    const r1 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", false);
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    const r2 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", false);
    expect(r1.pflicht).toBe(false);
    expect(r2.pflicht).toBe(false);
    expect(JSON.stringify(MEM[VERWALTUNG_KEY]), "le magasin n'a pas bougé").toBe(avant);
    expect((await pflichtSpuren(t.id)).length).toBe(1);
  });

  it("le retour se joue par la même porte avec la cible inverse", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P2 Schein", kategorie: "schein", pflicht: false, akteur: "Ida" });
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", true);
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida", false);
    expect(typAus(t.id).pflicht).toBe(false);
    expect((await pflichtSpuren(t.id)).length).toBe(2);
  });

  it("sans cible, l'appelant historique bascule toujours (n°402)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P2 Alt", kategorie: "schein", pflicht: false, akteur: "Ida" });
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida");
    expect(typAus(t.id).pflicht).toBe(true);
  });
});
