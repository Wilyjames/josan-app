// ============================================================
//  R3.5.5 · EXT-27 · P17 (28.10.2026, Koordinator #20 6479380000) — DIE
//  ARCHIVE AUF ABRUF, HINTER `archive_auf_abruf`, STANDARD AUS.
//   ① AUS : das Nachladen beginnt sofort (wie bisher), einmal ;
//   ② AN : nichts bis zum Abruf ; der Abruf startet es einmal ;
//   ③ AN, kein Abruf : spätestens nach ARCHIV_SPAETESTENS_MS ;
//   ④ der Schalter : nur `archive_auf_abruf === true` in read_from schaltet,
//     ohne eigene Lesung ; Demo / ohne Team : AUS ;
//   ⑤ App.jsx : das Nachladen der Wochen außerhalb des Fensters läuft über
//     archivPlanen ; Abruf an der Wochen-Navigation (‹ › Auswahl) und am
//     Knopf « Archiv » ; zeilenneutral (22520).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { archivPlanen, archivAbrufen, ARCHIV_SPAETESTENS_MS, _archivVergessen } from "../lib/archivAbruf.js";
import { archiveAufAbruf } from "../data/repositories/planung.js";

const ROOT = path.resolve(import.meta.dirname, "../..");
afterEach(() => { _archivVergessen(); vi.useRealTimers(); });

describe("R3.5.5 · P17 : Archive auf Abruf", () => {
  it("① AUS : sofort, einmal", () => {
    const start = vi.fn();
    archivPlanen(start, { an: () => false });
    expect(start).toHaveBeenCalledTimes(1);
    archivAbrufen();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("② AN : erst beim Abruf, einmal", () => {
    vi.useFakeTimers();
    const start = vi.fn();
    archivPlanen(start, { an: () => true });
    expect(start).not.toHaveBeenCalled();
    archivAbrufen(); archivAbrufen();
    expect(start).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(ARCHIV_SPAETESTENS_MS * 2);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("③ AN ohne Abruf : spätestens nach der Frist", () => {
    vi.useFakeTimers();
    const start = vi.fn();
    archivPlanen(start, { an: () => true });
    vi.advanceTimersByTime(ARCHIV_SPAETESTENS_MS - 1);
    expect(start).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(start).toHaveBeenCalledTimes(1);
    expect(ARCHIV_SPAETESTENS_MS).toBeLessThanOrEqual(30000);
  });

  it("④ der Schalter : Standard AUS, nur === true, aus derselben read_from-Zeile", () => {
    expect(archiveAufAbruf()).toBe(false);
    const p = fs.readFileSync(path.join(ROOT, "src/data/repositories/planung.js"), "utf8");
    expect(p).toMatch(/archivSchalter = !!\(data && data\.value && data\.value\.archive_auf_abruf === true\)/);
    expect(p).toMatch(/let archivSchalter = false;/);
    expect(p).toMatch(/export function archiveAufAbruf\(\) \{ return !DEMO && istTeamModus\(\) && archivSchalter; \}/);
    // ein Schalter, der wirft, gilt als AUS
    const start = vi.fn();
    archivPlanen(start, { an: () => { throw new Error("x"); } });
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("⑤ App.jsx : archivPlanen am Nachladen, Abruf an Navigation und Archiv, zeilenneutral", () => {
    const app = fs.readFileSync(path.join(ROOT, "src/legacy/App.jsx"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toMatch(/import \{ archivPlanen, archivAbrufen \} from "\.\.\/lib\/archivAbruf\.js";/);
    expect(app).toMatch(/if\(fenster\.spaeter\.length\)\{archivPlanen\(async\(\)=>\{/);
    expect(app).not.toMatch(/if\(fenster\.spaeter\.length\)\{\(async\(\)=>\{/);
    expect(app).toMatch(/onClick=\{\(\)=>\{if\(wi<=1\)archivAbrufen\(\);setWi\(Math\.max\(0,wi-1\)\);\}\}/);
    expect(app).toMatch(/onClick=\{\(\)=>\{if\(wi>=data\.weeks\.length-2\)archivAbrufen\(\);setWi\(Math\.min/);
    expect(app).toMatch(/onChange=\{e=>\{if\(\+e\.target\.value<=0\|\|\+e\.target\.value>=data\.weeks\.length-1\)archivAbrufen\(\);/);
    expect(app).toMatch(/onClick=\{\(\)=>\{archivAbrufen\(\);setMitArchiv\(v=>!v\);\}\}/);
  });
});
