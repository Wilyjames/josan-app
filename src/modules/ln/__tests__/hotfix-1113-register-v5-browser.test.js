// ============================================================
//  M3.rech (13.11.2026, hotfix du propriétaire) — BANC NAVIGATEUR de l'écran « Erlös je Schicht ».
//  Chromium + build de prod local + monde PGlite (boot-bank) ; aucun réseau hors 127.0.0.1. DONNÉES INVENTÉES.
//  À jouer sous le lanceur-piège, dans un arbre qui porte la garde (règle « Bancs navigateur »).
//  Captures : $BANK_TMP/rech-v5-bilder (ou le dossier temporaire).
//  AUS (prod) : l'écran d'aujourd'hui, un sélecteur par Schicht, bureau et 390 px.
//  EIN : 3 factures TAPÉES sur une Schicht (fiche visible avant le clic), puces, somme 600 € à la Baustelle,
//        Storno refusé ; stocké { nr, nrs:[…] } ; mobile 390 px rend les puces.
//  Rouge sur 5899d6dff3 (EIN : aucun bloc « erloes-mehrfach ») ; vert sur m3/rechnung-register-v5-1113.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
// 13.12 (Z1 t7) : un build PAR fichier — les deux bancs register-v5 tournent en parallèle et se vidaient le dossier commun
// (« marqueur __MA_VORRAT__ absent de sw.js ») ; retiré après le fichier.
const DIST = fs.mkdtempSync(path.join(TMP, "rech-v5-dist-"));
const BILDER = path.join(TMP, "rech-v5-bilder");
const SKRIPT = path.join("src", "modules", "ln", "__tests__", "hotfix-1113-register-v5", "erloes-mehrfach.mjs");
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 1800000);
afterAll(() => { fs.rmSync(DIST, { recursive: true, force: true }); });

describe("AUS (état de prod) : l'écran d'aujourd'hui", () => {
  it("bureau et 390 px : des Schichten, un sélecteur « Rechnung (Schicht) » par Schicht, pas de liste multiple", () => {
    expect(aus.anr, "le monde porte une A-Nr. dans la semaine courante").not.toBe("");
    for (const l of aus.laeufe) {
      expect(l.schichten, `breite ${l.breite}`).toBeGreaterThan(0);
      expect(l.selects, `breite ${l.breite}`).toBe(l.schichten);
      expect(l.mehrfach).toBe(0);
      expect(l.fremd).toEqual([]);
      expect(l.konsole).toEqual([]);
    }
  });
});

describe("EIN (read_from[\"rechnung.register_v5\"] = \"an\")", () => {
  it("la liste multiple remplace le sélecteur", () => {
    const l = ein.laeufe[0];
    expect(l.mehrfach).toBe(1);
    expect(l.selects).toBe(0);
  });
  it("numéro tapé : la fiche montre la ligne du registre avant le clic", () => {
    const f = ein.laeufe[0].fiche;
    for (const t of ["Nr. NAV-1", "Datum: 02.11.2026", "Leistungszeitraum: 02 -06.11.2026", "Kunde: Kunde Nord GmbH", "Bestellnummer: BEST-NAV", "Fälligkeit: 16.11.2026", "Status: bez."])
      expect(f).toContain(t);
  });
  it("trois factures sur une Schicht : trois puces, stockées { nr, nrs }, Storno refusé", () => {
    const l = ein.laeufe[0];
    expect(l.puce.map((t) => (/NAV-\d/.exec(t) || [])[0])).toEqual(["NAV-1", "NAV-2", "NAV-3"]);
    expect(l.pucesNachStorno).toBe(3);
    const e = Object.values(l.gespeichert || {})[0];
    expect(e).toMatchObject({ nr: "NAV-1", nrs: ["NAV-1", "NAV-2", "NAV-3"] });
  });
  it("Geldeingang je Baustelle : la Baustelle porte les trois factures, Summe 600 €", () => {
    const zeilen = ein.laeufe[0].geldeingang.join(" | ");
    expect(zeilen).toMatch(/NAV-1.*NAV-2.*NAV-3/);
    expect(zeilen).toMatch(/Summe.*600,00/);
  });
  it("390 px : les puces se rendent ; aucun réseau sortant, 0 erreur console", () => {
    expect(ein.laeufe[1].puce.length).toBe(3);
    for (const l of ein.laeufe) { expect(l.fremd).toEqual([]); expect(l.konsole).toEqual([]); }
  });
});
