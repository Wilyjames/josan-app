// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-X-002 — deux appelants relisaient le
//  journal ENTIER (verlaufListe() sans borne : jusqu'à 5 000 lignes, puis
//  coupe) pour n'y chercher qu'UNE ou cinq aktions :
//   · verlauf/repository.js (seconde garde de la Richtigstellung) ;
//   · ln/managementRepository.js (garde « déjà semé » du Verlauf de démo).
//  Ils lisent désormais la MÊME fenêtre (pas de date, même liveGrenze), ciblée
//  sur leurs aktions : une requête `verlauf_gezielt` (lot B, AUD-D08-421).
//  Mesure : lectures pleines de la table (tabelleLesen) 1 → 0, ciblées 0 → 1.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const zaehler = { voll: 0, gezielt: [] };
let gezieltAntwort = [];
vi.mock("../../lib/verlaufTabelle.js", async (importOriginal) => {
  const echt = await importOriginal();
  return {
    ...echt,
    verlaufModus: () => "tables",
    verlaufNurEinfuegen: () => false,
    tabelleLesen: async () => { zaehler.voll += 1; return { eintraege: gezieltAntwort, abgeschnitten: false }; },
    tabelleGezielt: async (q) => { zaehler.gezielt.push(q); return { eintraege: gezieltAntwort.filter((e) => (q.aktionen || []).includes(e.aktion)), abgeschnitten: false }; },
    tabelleAnhaengen: async () => ({ ok: true }),
  };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { verlaufRepository } = await import("../../modules/verlauf/repository.js");

beforeEach(() => {
  zaehler.voll = 0; zaehler.gezielt.length = 0; gezieltAntwort = [];
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Probe Admin", rolle: "master", drole: "master" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("AUD-X-002 · verlauf/repository.js — la seconde garde lit ciblé", () => {
  it("le clic qui revient retrouve SA ligne par une lecture ciblée, sans relire tout le journal", async () => {
    const original = { id: "orig-1", aktion: "kontrolle_bestaetigt", domaene: "durchfuehrung", akteur: "Probe", ts: "2026-10-20T08:00:00.000Z", vorher: "offen", nachher: "bestaetigt" };
    gezieltAntwort = [{ id: "k-1", aktion: "eintrag_richtiggestellt", domaene: "durchfuehrung", grund: "Tippfehler", nachher: "offen",
      ref: { korrigiert: "orig-1" }, details: { art: "korrektur", korrigiert: "orig-1", richtig: "offen" }, ts: "2026-10-21T08:00:00.000Z" }];
    const r = await verlaufRepository.richtigstellen({ original, grund: "Tippfehler", richtig: "offen", drole: "master" });
    expect(r.ok).toBe(true);
    expect(r.doppelt, "la ligne déjà écrite est rendue, pas doublée").toBe(true);
    expect(zaehler.voll, "aucune lecture pleine du journal").toBe(0);
    expect(zaehler.gezielt.map((q) => q.aktionen)).toEqual([["eintrag_richtiggestellt"]]);
  });
});

describe("AUD-X-002 · ln/managementRepository.js — la garde du semis lit ciblé", () => {
  it("la garde « déjà semé » ne demande que les aktions du semis", () => {
    const src = readFileSync(new URL("../../modules/ln/managementRepository.js", import.meta.url), "utf8");
    const fn = src.slice(src.indexOf("async function seedVerlaufEinmal"), src.indexOf("async function seedVerlaufEinmal") + 2500);
    expect(fn).toMatch(/verlaufListeGezielt\(\{ aktionen: DEMO_LN_AKTIONEN \}\)/);
    expect(fn).not.toMatch(/\bverlaufListe\(\)/);
    for (const a of ["ln_akzeptiert", "ln_abgelehnt", "ln_neu_zugeordnet", "rechnung_zugeordnet", "rechnung_manuell_zugeordnet"]) {
      expect(fn, a + " est semé").toContain('aktion: "' + a + '"');
      expect(src.slice(src.indexOf("const DEMO_LN_AKTIONEN")), a + " est cherché").toContain('"' + a + '"');
    }
  });
});
