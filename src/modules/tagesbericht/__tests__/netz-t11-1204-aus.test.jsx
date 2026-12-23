// ============================================================
//  NETZ · LOT T11 « COCKPIT FÜR ALLE + ECHTE PAUSE » — AUS À L'OCTET (M10-A10, 04.12 ; clés netz:cockpit_alle_1204 et
//  netz:pause_fragt_1204). VRAI React, rendu serveur.
//   ① les empreintes md5 prises sur la base ecb654f141 (prod) AVANT tout changement (fixtures/netz-t11-1204-aus.json) : l'onglet
//      Abläufe de la Leitung (sans Cockpit, Cockpit seul, toutes les clés de prod en automatique / « fragt vorher » / test) et
//      « Mein Tagesbericht » (Einsatzleitung, Abteilung, Büro, Leitung ; avec et sans QV-2) — sous clés absentes, « aus », « AN »
//      (seul « an » allume), chacune seule puis les deux ;
//   ② « an » sans tagesbericht:netz : le rendu de tagesbericht:netz éteint sans les clés du lot, à l'octet.
//  23.12.2026 : quatre empreintes « leitung » reprises, une date du Cockpit dit maintenant son année (« seit 30.11.2026 ») ; les neuf autres rendus sont inchangés.
//  DONNÉES INVENTÉES. Réécrire la fixture (sur la BASE seulement) : T11_FIXTURE_SCHREIBEN=1.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5 } from "./_t11-aus-faelle.js";

const DATEI = path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-t11-1204-aus.json");
const A = "netz:cockpit_alle_1204"; const P = "netz:pause_fragt_1204";
if (process.env.T11_FIXTURE_SCHREIBEN === "1") {
  const md = {}; const laenge = {};
  for (const [n, f] of Object.entries(FAELLE)) { const h = f({}); md[n] = md5(h); laenge[n] = h.length; }
  fs.writeFileSync(DATEI, `${JSON.stringify({ basis: process.env.T11_BASIS || "", md5: md, laenge }, null, 1)}\n`);
}
const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
const AUS = [{}, { [A]: "aus" }, { [A]: "AN" }, { [A]: "true" }, { [A]: "" }, { [P]: "aus" }, { [P]: "AN" }, { [P]: "ein" }, { [A]: "aus", [P]: "aus" }, { [A]: "AN", [P]: "AN" }];

describe("NETZ · T11 Cockpit für alle + echte Pause — AUS", () => {
  it("① AUS : les 13 rendus d'hier à l'octet (md5 de la base ecb654f141), sous toutes les formes d'AUS", () => {
    expect(BASIS.basis).toBe("ecb654f141");
    expect(Object.keys(BASIS.md5)).toHaveLength(13);
    expect(Object.keys(FAELLE).sort()).toEqual(Object.keys(BASIS.md5).sort());
    for (const aus of AUS) for (const [n, f] of Object.entries(FAELLE)) {
      const h = f(aus);
      expect(md5(h), `${n} ${JSON.stringify(aus)}`).toBe(BASIS.md5[n]);
      expect(h.length, n).toBe(BASIS.laenge[n]);
    }
  });
  it("② « an » sans tagesbericht:netz : le rendu sans les clés du lot, à l'octet", () => {
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [A]: "an", [P]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
  });
});
