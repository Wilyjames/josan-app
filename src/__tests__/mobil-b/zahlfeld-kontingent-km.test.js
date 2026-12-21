// ============================================================
//  MOBIL-B (30.11.2026) · P2-7 — h/Woche (pas de 0,5) et « Strecke (km) » : la virgule d'un iPhone.
//
//  · Stammdaten › Wochenkontingent (PlanungNachVertrag, WochenkontingentListe) : `GeduldigesFeld`
//    `type="number" step="0.5"`. Le champ garde SA porte (jugé au blur par `zahlUrteil`, posé par
//    `zahlWert`) et passe en texte à clavier décimal — `ZahlFeld` n'a pas cette porte au blur. La lecture
//    lit déjà la virgule : « 37,5 » et « 37.5 » posent le NOMBRE 37.5, comme hier « 37.5 ».
//  · Fuhrpark › Fahrzeug-Bedarf « Strecke (km) » : le LeseFeld d'AUDIT 09-H1 (le calcul reste possible en
//    lecture seule ; le fichier garde ses 2377 lignes citées par numéro) passe en texte décimal, et la
//    distance se lit par `zahlAusWert` (virgule et point) — un état d'écran, rien n'est enregistré.
//  ROUGE sur ec1f65c688 : les trois champs étaient `type="number"`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlUrteil, zahlWert } from "../../lib/eingabeUrteil.js";
import { zahlAusWert } from "../../lib/zahlEingabe.js";
import { KONTINGENT_MAX_H } from "../../lib/planung/vertragsKontingent.js";

const lies = (p) => readFileSync(p, "utf8");

describe("Wochenkontingent (h/Woche) : texte décimal, la même valeur posée", () => {
  for (const f of ["src/modules/stammdaten/PlanungNachVertrag.jsx", "src/modules/stammdaten/WochenkontingentListe.jsx"]) {
    it(f.split("/").pop() + " : plus de type=number, clavier décimal, la porte et l'écriture d'hier", () => {
      const s = lies(f);
      expect(s).toContain('ankerName="ma-wochenkontingent" type="text" inputMode="decimal"');
      expect(s).not.toContain('ankerName="ma-wochenkontingent" type="number"');
      expect(s).toContain("zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H })");
      expect(s).toContain("const wert = zahlWert(v);");
    });
  }
  it("« 37,5 » (iPhone), « 37.5 », « 40 », « 0,5 » : acceptés et posés comme le nombre d'hier", () => {
    const porte = (v) => zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H });
    for (const [komma, punkt] of [["37,5", "37.5"], ["40", "40"], ["0,5", "0.5"], ["", ""]]) {
      expect(porte(komma)).toBe(porte(punkt));
      expect(Object.is(zahlWert(komma), zahlWert(punkt))).toBe(true);
    }
    expect(zahlWert("37,5")).toBe(37.5);
    expect(porte(String(KONTINGENT_MAX_H + 1))).not.toBe("");   // la borne haute tient toujours
    expect(porte("-1")).not.toBe("");   // la borne basse aussi
  });
});

describe("Fuhrpark · Strecke (km) : texte décimal, la virgule lue", () => {
  it("le champ reste le LeseFeld d'AUDIT 09-H1 (lignes citées par numéro, 2377 lignes), en texte décimal ; la lecture passe par zahlAusWert", () => {
    const s = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(s).toContain('<LeseFeld className="inp sm w-menge" type="text" inputMode="decimal" autoComplete="off"\n              value={km} onChange={(e) => setKm(e.target.value)} /></label>');
    expect(s).toContain("distanzKm: zahlAusWert(km) || 0");
    expect(s).not.toContain("+km");
  });
  it("« 12,5 » (iPhone) et « 12.5 » donnent 12,5 km ; « 120 » identique ; vide = 0", () => {
    expect(zahlAusWert("12,5") || 0).toBe(12.5);
    expect(zahlAusWert("12.5") || 0).toBe(12.5);
    expect(zahlAusWert("120") || 0).toBe(+"120");
    expect(zahlAusWert("") || 0).toBe(0);
  });
});
