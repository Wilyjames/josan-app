// ============================================================
//  r3638 · K1-BAU-TEMPO Folge 3) (01.11.2026) — MA-BOOT : DIE RECHTE MIT DEN
//  DATEN, DER CODE DER STARTANSICHT SCHON BEIM TOKEN.
//   ① rechteWecken : weckt die schlafende Lesung (20-M7) genau einmal ; ohne
//     schlafende Lesung oder mit gelesener Tabelle : nichts.
//   ② maStartCodeVorladen : nur die drei Chunks, einmal ; maStartVorladen lädt
//     sie danach nicht noch einmal, Plan und Katalog bleiben beim Profil.
//   ③ AuthGate : rechteWecken mit dem gelesenen Profil (nicht vorher) ; der Code
//     beim Token nur, wenn das Gerät zuletzt einen Mitarbeiter sah.
//  Messung (tempo-messung, mitarbeiter/390, ma_schlank AUS wie Prod) :
//  /home/user/k1/tempo/m-p3-vor.log · m-p3-nach.log.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

beforeEach(() => vi.resetModules());

describe("r3638 TEMPO Folge · MA-Boot", () => {
  it("① rechteWecken weckt die schlafende Lesung einmal, sonst nichts", async () => {
    const s = await import("../lib/rechteSpeicher.js");
    expect(s.rechteWecken(), "keine schlafende Lesung").toBe(false);
    const bedarf = vi.fn(() => s.setRechteBedarf(null));
    s.setRechteBedarf(bedarf);
    expect(s.rechteWecken()).toBe(true);
    expect(s.rechteWecken()).toBe(false);
    expect(bedarf).toHaveBeenCalledTimes(1);
    s.setRechteBedarf(vi.fn());
    s.setRechteZeilen([{ rolle: "mitarbeiter", permission: "ansicht.plan" }]);
    expect(s.rechteWecken(), "Tabelle schon gelesen").toBe(false);
  });

  it("② maStartCodeVorladen : nur die Chunks, einmal ; maStartVorladen lädt sie nicht doppelt", async () => {
    const m = await import("../lib/maStartVorladen.js");
    m._maStartVergessen();
    const lade = vi.fn(async () => ({}));
    expect(m.maStartCodeVorladen(lade)).toBe(true);
    expect(m.maStartCodeVorladen(lade)).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(lade.mock.calls.map((c) => c[0])).toEqual([...m.MA_START_MODULE]);
    const lade2 = vi.fn(async () => ({}));
    expect(m.maStartVorladen("mitarbeiter", lade2)).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(lade2, "Chunks schon beim Token").not.toHaveBeenCalled();
  });

  it("③ AuthGate : Rechte mit dem Profil, Code beim Token nur mit Merker « mitarbeiter »", () => {
    const AG = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
    expect(AG).toMatch(/const erg = profilLadeErgebnis\(\{ error, data \}\);\s*if \(erg\.zustand === "ok"\) maStartVorladen\(data && data\.role\); if \(erg\.zustand === "ok"\) rechteWecken\(\);/);
    expect(AG).toMatch(/ {4}appVorladen\(\); if \(letzteRolleLesen\(\) === "mitarbeiter"\) maStartCodeVorladenBeimToken\(\);/);
    expect(AG.match(/rechteWecken\(\)/g)).toHaveLength(1);
    const token = AG.indexOf("    appVorladen();");
    expect(AG.indexOf("rechteWecken()")).toBeGreaterThan(AG.indexOf('supabase.from("profiles").select("role,drole', token));
  });
});
