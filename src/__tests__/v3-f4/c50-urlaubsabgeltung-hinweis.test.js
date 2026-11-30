// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ② (C50) — À L'AUSTRITT, « URLAUBSABGELTUNG PRÜFEN ».
//  La cloche Austritt → Lohn existe (lohn:austritt_glocke_1130, AN en prod) mais ne dit rien de
//  l'Urlaubsabgeltung. Sous la clé NEUVE lohn:austritt_urlaubsabgeltung_1130 (AUS), la MÊME cloche
//  ajoute la phrase « Urlaubsabgeltung prüfen. ». Une phrase : aucun solde lu, aucun calcul.
//  Rouge sur 264be35ca3 (la phrase n'existe pas). Monde inventé, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";

afterEach(() => { _readFromFuerBank(null); });

const lauf = async (karte) => {
  const { austrittLohnMelden } = await import("../../modules/stammdaten/austrittLohnGlocke.js");
  _readFromFuerBank(karte);
  const gesendet = [];
  await austrittLohnMelden({ maId: "ma-bank-f4", name: "MA-Bank", datum: "2026-11-30",
    istGeschlossen: async () => false, senden: async (n) => { gesendet.push(n); return n; } });
  return gesendet;
};

describe("F4 ② C50 · Urlaubsabgeltung prüfen", () => {
  it("clé neuve AN (avec la cloche Austritt AN) : la même cloche, une phrase de plus", async () => {
    const [n, ...rest] = await lauf({ "lohn:austritt_glocke_1130": "an", "lohn:austritt_urlaubsabgeltung_1130": "an" });
    expect(rest).toHaveLength(0);
    expect(n).toMatchObject({ an: "dispo:lohn", typ: "austritt_lohn_schluss", id: "austritt-lohn:ma-bank-f4:2026-11-30" });
    expect(n.text).toMatch(/ Urlaubsabgeltung prüfen\.$/);
    expect(n.daten.urlaubsabgeltungPruefen).toBe(true);
    expect(n.text, "aucun chiffre de congé ni montant").not.toMatch(/€|EUR|\bTage\b|Resturlaub \d/);
  });
  it("clé neuve AUS (absente) : la cloche d'hier, octet pour octet", async () => {
    const [n] = await lauf({ "lohn:austritt_glocke_1130": "an" });
    expect(n.text).not.toMatch(/Urlaubsabgeltung/);
    expect("urlaubsabgeltungPruefen" in n.daten).toBe(false);
    const { austrittLohnGlocke } = await import("../../modules/stammdaten/austrittLohnGlocke.js");
    expect(n).toEqual(austrittLohnGlocke({ maId: "ma-bank-f4", name: "MA-Bank", datum: "2026-11-30", geschlossen: false }));
  });
  it("clé Austritt AUS : rien ne part, même avec la clé neuve AN", async () => {
    expect(await lauf({ "lohn:austritt_urlaubsabgeltung_1130": "an" })).toEqual([]);
  });
  it("« an » seul allume", async () => {
    const [n] = await lauf({ "lohn:austritt_glocke_1130": "an", "lohn:austritt_urlaubsabgeltung_1130": "ein" });
    expect(n.text).not.toMatch(/Urlaubsabgeltung/);
  });
  it("le module ne lit aucune donnée de congé ni de paie", () => {
    const src = readFileSync("src/modules/stammdaten/austrittLohnGlocke.js", "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/urlaub\/|urlaubKonto|resturlaub|lohnsaetze|state:urlaub|state:lohn/i);
  });
});
