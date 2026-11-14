// ============================================================
//  14.11.2026 · train 41 · P1 P25 (couloir app37, repris par M1.a3-sql/M5).
//  PREUVE demandée par M4 (…upei) : « lohnRepository.konfigSetzen ·
//  IDEMPOTENCE gruen → ohne » au gate-sweep du candidat 41.
//  CAUSE : le « vert » du registre (src/diagnose/gate-sweep.json) citait UNE
//  ligne, `.upsert({ key: "lohn_konfig", value: neu }, { onConflict: "key" })`
//  — le miroir mort vers app_config que P25 retire, et que personne ne relisait
//  (T10 ②). Le détecteur textuel perd son mot ; le COMPORTEMENT, lui, ne
//  dépend pas de ce miroir : la porte écrit l'objet entier sous UNE clé fixe
//  (state:lohnkonfig, kv.konfigSetzen) et compare à l'état relu avant de
//  journaliser (`geaendert`). Ce banc joue le geste deux fois et le mesure.
//  Joué AUSSI sur le gel cad00277cf (miroir présent) : même résultat.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const MEM = new Map();
const JOURNAL = [];
vi.mock("../../lib/storage.js", async (importOriginal) => ({
  ...(await importOriginal()),
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? structuredClone(MEM.get(k)) : d),
  sSet: async (k, v) => { MEM.set(k, structuredClone(v)); return v; },
  sSeriell: async (_k, fn) => fn(),
  seriellesRepository: (_key, roh) => roh,
  dualSchreiben: () => false,
}));
vi.mock("../../lib/verlauf.js", async (importOriginal) => ({
  ...(await importOriginal()),
  logEreignis: async (e) => { JOURNAL.push(e); return e; },
}));

const { lohnRepository } = await import("../../modules/lohn/repository.js");
const lignes = () => JOURNAL.filter((e) => e && e.aktion === "lohn_konfig_geaendert").length;

describe("P25 · konfigSetzen reste idempotent sans le miroir app_config", () => {
  it("le geste rejoué avec le même patch : même valeur au magasin, aucune seconde ligne de journal", async () => {
    MEM.clear(); JOURNAL.length = 0;
    const vorher = await lohnRepository.konfig();
    expect(vorher.ausfallBezahltZuschlaege, "l'état de départ diffère du patch (sinon le banc ne mesure rien)").not.toBe(true);
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }, "Sabine Krug");
    const nach1 = structuredClone([...MEM.entries()]);
    expect(lignes(), "le premier geste écrit et journalise").toBe(1);
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }, "Sabine Krug");
    expect([...MEM.entries()], "le rejeu ne change pas le magasin").toEqual(nach1);
    expect(lignes(), "le rejeu n'empile aucune ligne").toBe(1);
    expect(MEM.size, "une seule clé, toujours la même (adresse stable)").toBe(1);
  });
  it("un second patch différent se fusionne (rien de perdu) : deux lignes", async () => {
    await lohnRepository.konfigSetzen({ rundung: "cent" }, "Sabine Krug");
    const k = await lohnRepository.konfig();
    expect(k.ausfallBezahltZuschlaege).toBe(true);
    expect(k.rundung).toBe("cent");
    expect(lignes()).toBe(2);
  });
});
