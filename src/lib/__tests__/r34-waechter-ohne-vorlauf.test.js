// ============================================================
//  R3.4 · 28.10.2026 — WÄCHTER OHNE VORLAUF (frische Welt, jede Rolle bootet
//  selbst): was beim Öffnen schrieb, und warum es jetzt schweigt.
//   ① Brett-Migration: Session ohne Profil → sie WARTET (kein Schreiben) ;
//     kommt ein Profil OHNE `anschlaege` (lohn), fragt sie die Porte nicht —
//     keine `zugriff_verweigert`-Zeile im eventlog ;
//   ② dieselbe Wartung, Profil MIT Recht (teamleiter): die Migration läuft
//     (benannte Ausnahme `erststart`, nur solange die Marke fehlt) ;
//   ③ Schlüsselkarten conf/wa/conf2/durchfuehrung normalisieren beim Laden
//     nur im Speicher ;
//   ④ Unterkunft-Wächter: ohne `unterkunft` keine Inscription und kein
//     Retrait (stille Frage, keine Spur).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, sGet, sSet, setDemo, setGlobalDemo } from "../storage.js";
import { setVerlaufAkteur, akteurErwarten } from "../verlauf.js";
import { anschlaegeRepository } from "../../modules/anschlaege/repository.js";

const warte = () => new Promise((r) => setTimeout(r, 30));
const BRETT = [{ id: "b-1", titel: "Wichtig", text: "Unterweisung Montag", ts: "2026-10-20T08:00:00.000Z" }];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  await sSet("state:brett", BRETT);
});

const eventlog = async () => JSON.stringify(await sGet("state:eventlog", []));

describe("R3.4 · Wächter ohne Vorlauf", () => {
  it("① ohne Profil wartet die Migration; Profil ohne Recht → keine Porte, keine Spur", async () => {
    akteurErwarten(true);
    try {
      const r = await anschlaegeRepository.migriereVomLegacy();
      expect(r).toEqual({ migriert: 0, wartet: true });
      expect(await sGet("state:anschlaege", null)).toBe(null);
      setVerlaufAkteur({ name: "Lohnbüro", rolle: "Lohn", drole: "lohn" });
      await warte();
      expect(await sGet("state:anschlaege", null)).toBe(null);
      expect(await eventlog()).not.toContain("zugriff_verweigert");
    } finally { akteurErwarten(false); }
  });

  it("② Profil mit Recht: die Migration läuft nach dem Profil", async () => {
    akteurErwarten(true);
    try {
      await anschlaegeRepository.migriereVomLegacy();
      setVerlaufAkteur({ name: "Teamleitung", rolle: "Teamleiter", drole: "teamleiter" });
      await warte();
      const a = await sGet("state:anschlaege", null);
      expect(a && a.items.length).toBe(1);
    } finally { akteurErwarten(false); }
  });

  it("③ conf/wa/conf2/durchfuehrung: Normalisierung nur im Speicher", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    for (const [f, k] of [["confGeladen", "conf"], ["waGeladen", "wa"], ["conf2Geladen", "conf2"], ["dfGeladen", "durchfuehrung"]]) {
      const i = src.indexOf(`const ${f}=(v)=>{`);
      expect(i, f).toBeGreaterThan(-1);
      const zeile = src.slice(i, src.indexOf("\n", i));
      expect(zeile, f).toContain("schluesselKarteNormalisieren(v)");
      expect(zeile, f).not.toContain(`sSet("state:${k}"`);
    }
  });

  it("④ Unterkunft-Wächter fragt still und lässt ohne Recht die Porten zu", () => {
    const src = readFileSync("src/modules/unterkunft/components/UnterkunftWaechter.jsx", "utf8");
    expect(src).toMatch(/const ohneRecht = !!torWache\("unterkunft"\)\.still\("kandidatHinzufuegen"\);/);
    expect(src).toMatch(/for \(const k of \(ohneRecht \? \[\] : lauf\.anlegen\)\)/);
    expect(src).toMatch(/for \(const e of \(ohneRecht \? \[\] : lauf\.entfernen\)\)/);
  });
});
