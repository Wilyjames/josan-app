// ROUGE VOULU : le Wochenplan dit trois choses différentes de la même Uhrzeit.
//   « 25:00-99:00 », « 07:00-07:00 » : le champ ne signale RIEN, la carte affiche « bis Di 03:00 » /
//   « bis Di 07:00 » (une Schicht qui passe minuit), et la paie compte 0 minute (bandeau
//   « h geplant · Lohn » : 53:00 h → 38:00 h, 1.172,17 € → 1.029,67 €, sans un mot).
//   « 07:00–15:00 » (tiret long, correcteur du téléphone) : le champ crie « sonst zählt die Schicht
//   0 Stunden » alors que la paie compte bien 8 h.
// — à verdir par la correction dans src/lib/format.js (NOUVELLE `uhrzeitGueltig(u)`, appelée par le juge
//   `ok` du champ kasten-uhrzeit, src/legacy/App.jsx:10231, remplacement une ligne pour une) et
//   src/lib/schichtSpuren.js:132-140 (minuten/intervall, lus par ueberMitternacht :189).
//
// PARCOURS 091 (Administrator · Wochenplan, 1366×768 et 390×844), 11.11.2026, Kasten « Karlsruhe Gbf »,
// Montag : saisies jouées au navigateur, lues au champ, à la carte et au bandeau Kosten.
// La paie (lohn.js:1070 netMinutes, décision « une saisie impossible ne se paie pas, elle vaut
// zéro — et zéro se voit ») est la référence : le champ et la carte doivent dire la même chose.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { netMinutes } from "../../lib/lohn.js";
import * as FORMAT from "../../lib/format.js";
import { ueberMitternacht } from "../../lib/schichtSpuren.js";

// Le juge du champ, tel qu'il est exécuté à l'écran : on PREND sa regex dans App.jsx (le composant
// n'est pas rendable seul) et on la JOUE sur les saisies.
const Z = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const ankerZeile = Z.findIndex((l) => l.includes('ankerName="kasten-uhrzeit"'));
const okZeile = (() => { let i = ankerZeile; while (i > 0 && !Z[i].includes("const ok=")) i--; return Z[i]; })();
const quelle = (/\|\|\/(.+)\/\.test\(D\.uhrzeit\)/.exec(okZeile) || [])[1] || null;
// Après correction : le juge vit dans format.js (`uhrzeitGueltig`) et App.jsx l'appelle ; avant : la regex en ligne.
const feldOk = (u) => !String(u || "").trim() || (typeof FORMAT.uhrzeitGueltig === "function" ? FORMAT.uhrzeitGueltig(u) : new RegExp(quelle).test(u));

const paieMinuten = (u) => { const [von, bis] = FORMAT.splitUhrzeit(u); return von && bis ? netMinutes(von, bis, new Date(2026, 10, 9), u) : 0; };

describe("PARCOURS 091 · Wochenplan — le champ Uhrzeit, la carte et la paie disent la même chose", () => {
  it("le juge du champ est trouvé", () => { expect(ankerZeile).toBeGreaterThan(0); expect(typeof FORMAT.uhrzeitGueltig === "function" || !!quelle).toBe(true); });

  for (const u of ["25:00-99:00", "07:00-07:00", "07:60-15:00"]) {
    it(`« ${u} » : heure impossible ou durée nulle → le champ le SIGNALE`, () => {
      if (paieMinuten(u) === 0) expect(feldOk(u), "le champ doit marquer une saisie qui compte 0 heure").toBe(false);
      else expect(feldOk(u), "07:60 n'est pas une heure : le champ doit la marquer").toBe(false);
    });
  }

  for (const u of ["25:00-99:00", "07:00-07:00"]) {
    it(`« ${u} » : la carte n'annonce pas une Schicht jusqu'au lendemain que la paie ne compte pas`, () => {
      expect(paieMinuten(u)).toBe(0);
      expect(ueberMitternacht(u, 0)).toBeNull();
    });
  }

  it("« 07:00–15:00 » (tiret long) : compté par la paie (8 h moins la pause) → le champ ne dit pas « 0 Stunden »", () => {
    expect(paieMinuten("07:00–15:00")).toBe(paieMinuten("07:00-15:00"));
    expect(paieMinuten("07:00–15:00")).toBeGreaterThan(0);
    expect(feldOk("07:00–15:00")).toBe(true);
  });

  it("témoins : « 22:00-06:00 » passe minuit et compte ; « 07:00-15:00 » est juste partout", () => {
    expect(ueberMitternacht("22:00-06:00", 0)).toEqual({ tag: 1, bis: "06:00" });
    expect(paieMinuten("22:00-06:00")).toBeGreaterThan(0);
    expect(feldOk("07:00-15:00")).toBe(true);
    expect(ueberMitternacht("07:00-15:00", 0)).toBeNull();
  });
});

// Audit 11.11.2026 (mod-lib) — la part src/lib de P091-4 : le juge unique.
describe("P091-4 · uhrzeitGueltig — une vraie plage, ou rien", () => {
  for (const u of ["07:00-15:00", "07:00–15:00", "22:00 - 06:00", "7.30-15.00", "16:00-24:00", "00:00-24:00"])
    it(`« ${u} » est une plage`, () => { expect(FORMAT.uhrzeitGueltig(u)).toBe(true); });
  for (const u of ["25:00-99:00", "07:00-07:00", "07:60-15:00", "24:30-06:00", "24:00-00:00", "ab 09:00", "", null, "07:00"])
    it(`« ${u} » n'en est pas une`, () => { expect(FORMAT.uhrzeitGueltig(u)).toBe(false); });
});
