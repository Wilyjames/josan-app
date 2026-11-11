// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F13 (basse) : un budget négatif (« -5000 ») s'enregistrait
//  dans « Neues Projekt » et dans le SOLL du projet (P039-5 ne gardait que Preis/Soll-Stunden). Attendu, côté écran :
//  les deux champs Budget refusent un nombre < 0 (ZahlFeld `min={0}` : « Mindestens 0 — Wert unverändert », rien n'est
//  émis). La garde du repository (projekte/repository.js, gelé par le Lot C) part en FAUTE à A.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlEingabeLesen } from "../../../lib/zahlEingabe.js";

const SRC = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

describe("F13 · le budget du client n'est jamais négatif à l'écran", () => {
  it("les deux champs « Budget (€, vom Kunden) » portent min={0}", () => {
    const felder = SRC.split('{tt("Budget (€, vom Kunden)")}').slice(1).map((x) => x.slice(0, x.indexOf("/>")));
    expect(felder).toHaveLength(2);
    for (const f of felder) expect(f).toContain("min={0}");
  });
  it("la lecture du champ avec min 0 refuse « -5000 » et garde « 5000 »", () => {
    expect(zahlEingabeLesen("-5000", { min: 0 }).wert).toBeNull();
    expect(zahlEingabeLesen("5000", { min: 0 }).wert).toBe(5000);
  });
});
