// ============================================================
//  FAUTE-A2-modules-08 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  `anfragen` : un `getUserMedia` qui lève `NotFoundError` (aucune caméra, aucun
//  micro) ou `OverconstrainedError` rendait « unbekannt » et laissait le bouton
//  « Erlauben … » : sur un PC sans caméra, on redemande sans fin, sans motif.
//  Exigence (en-tête du fichier, Wortlaut 460) : distinguer « auf diesem Gerät
//  nicht verfügbar » → `NICHT_MOEGLICH`, avec son motif.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { anfragen, abgeschaltetGrund, ZUSTAND } from "../berechtigungen.js";

const navMit = (name) => ({ mediaDevices: { getUserMedia: vi.fn(async () => { const e = new Error("x"); e.name = name; throw e; }) } });

describe("FAUTE-A2-modules-08 · pas de caméra ni de micro : « nicht verfügbar », pas « unbekannt »", () => {
  it("ROUGE : NotFoundError → NICHT_MOEGLICH, avec un motif", async () => {
    expect(await anfragen("kamera", { nav: navMit("NotFoundError") })).toBe(ZUSTAND.NICHT_MOEGLICH);
    expect(await anfragen("mikrofon", { nav: navMit("NotFoundError") })).toBe(ZUSTAND.NICHT_MOEGLICH);
    expect(abgeschaltetGrund("kamera", ZUSTAND.NICHT_MOEGLICH)).toMatch(/gibt es auf diesem Gerät/);
  });
  it("ROUGE : OverconstrainedError → NICHT_MOEGLICH", async () => {
    expect(await anfragen("kamera", { nav: navMit("OverconstrainedError") })).toBe(ZUSTAND.NICHT_MOEGLICH);
  });
  it("témoin : refus = VERWEIGERT ; appareil occupé (NotReadableError) reste UNBEKANNT", async () => {
    expect(await anfragen("kamera", { nav: navMit("NotAllowedError") })).toBe(ZUSTAND.VERWEIGERT);
    expect(await anfragen("kamera", { nav: navMit("NotReadableError") })).toBe(ZUSTAND.UNBEKANNT);
  });
});
