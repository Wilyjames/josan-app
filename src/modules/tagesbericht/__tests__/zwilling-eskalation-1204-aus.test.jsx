// ============================================================
//  ZWILLING · LOT G2 « paliers d'escalade réels » (M10, 04.12 ; clé zwilling:eskalation_1204) — AUS À L'OCTET, rendu serveur,
//  VRAI React. Les empreintes md5 (fixtures/zwilling-eskalation-1204-aus.json) ont été prises sur la BASE prod 3ae450df14,
//  AVANT tout changement du lot, avec les scènes de _eskalation-aus-render.js (Cockpit Leitung / Büro, carte du lot L, carte du
//  lot R ouverte ; brouillons d'escalade : chaîne en noms du lot L, Lohn, forme globale). Paires base ↔ branche sous chaque forme
//  d'AUS (clé absente, « aus », « AN », « true », « »). Sous « an » : contre-épreuve (seules les cartes L / R avec un brouillon
//  d'escalade changent). Écrire l'empreinte (UNE fois, sur la base) : ESKALATION_FIXTURE_SCHREIBEN=1. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { SZENEN, KARTE_LR } from "./_eskalation-aus-render.js";
import { ohneErstenFall } from "./_erster-fall-1224.js";

const CLE = "zwilling:eskalation_1204";
const DATEI = path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-eskalation-1204-aus.json");
const md5 = (h) => crypto.createHash("md5").update(h).digest("hex");
const AUS = [undefined, "aus", "AN", "true", ""];
const mitG2 = (w) => (w === undefined ? { ...KARTE_LR } : { ...KARTE_LR, [CLE]: w });
const alle = (k) => Object.fromEntries(Object.entries(SZENEN).flatMap(([n, f]) => (n === "cockpit" || n === "lernKarte"
  ? [[`${n}_leitung`, f(k, "chefin")], [`${n}_buero`, f(k, "verwaltung")]] : [[n, f(k)]])));

describe("zwilling:eskalation_1204 — AUS = la base 3ae450df14 à l'octet", () => {
  if (process.env.ESKALATION_FIXTURE_SCHREIBEN === "1") {
    it("ÉCRIT l'empreinte de la base (une fois, avant tout changement)", () => {
      const h = alle(mitG2(undefined));
      const szenen = Object.fromEntries(Object.entries(h).map(([n, x]) => [n, { md5: md5(x), laenge: x.length }]));
      fs.writeFileSync(DATEI, `${JSON.stringify({ _zweck: "Empreintes md5 du rendu serveur (vrai React) prises sur la BASE prod 3ae450df14 (m3/train5-1204), avant le lot G2, avec src/modules/tagesbericht/__tests__/_eskalation-aus-render.js ; lots L et R allumés, clé G2 absente.", basis: "3ae450df14", szenen }, null, 1)}\n`);
      expect(Object.keys(szenen).length).toBeGreaterThan(5);
    });
    return;
  }
  const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
  it("empreinte prise sur la base", () => {
    expect(BASIS.basis).toBe("3ae450df14");
    expect(Object.keys(alle(mitG2(undefined)))).toEqual(Object.keys(BASIS.szenen));
  });
  it("clé absente / « aus » / « AN » / « true » / « » : chaque scène = la base (md5 et longueur)", () => {
    for (const w of AUS) {
      const h = alle(mitG2(w));
      for (const [n, x] of Object.entries(h)) expect({ md5: md5(ohneErstenFall(x)), laenge: ohneErstenFall(x).length }, `${n} ${String(w)}`).toEqual(BASIS.szenen[n]);
    }
  });
  it("« an » : le Cockpit, la carte R sans brouillon et le Büro restent la base ; la carte L et la chaîne du lot R changent (contre-épreuve)", () => {
    const h = alle(mitG2("an"));
    for (const n of ["cockpit_buero", "lernKarte_buero", "regelOffen", "regelGlobal"]) expect(md5(h[n]), n).toBe(BASIS.szenen[n].md5);
    for (const n of ["lernKarte_leitung", "regelKette"]) expect(md5(h[n]), n).not.toBe(BASIS.szenen[n].md5);
  });
});
