// AUDIT 10.11.2026 (lot « reste », suite de Lohn M1) — le livre « Lohn » de la Dokumentation se disait « calculé
// EXACTEMENT comme l'écran Lohn-Monat », mais il appelait berechneLohnMonat sans statusMap ni bisTag : les Schichten
// non confirmées et à venir y étaient payées. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnZaehltMarkiert, lohnMonatKonfig } from "../../lohn/lohnMonatQuelle.js";
import { zaehltMit } from "../../lohn/logic.js";

const D = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const fn = D.slice(D.indexOf("async function lohnMonateLesen("), D.indexOf("LESER.lohn = async"));

describe("Dokumentation · Lohn : la porte du Lohn-Monat", () => {
  it("① la Konfig est celle de l'écran (lohnMonatKonfig : bisTag, bisJetzt)", () => {
    expect(fn).toContain("const konfig = lohnMonatKonfig(konfigRoh || {});");
  });
  it("② la carte des confirmations est lue (conf, conf2) et passée au calcul", () => {
    expect(fn).toContain('sGet("state:conf", {}), sGet("state:conf2", {})');
    expect(fn).toContain("statusMapAlle({ weeks }, conf || {}, conf2 || {})");
    expect(fn).toContain("lohnMonatRechner({ einsaetze, sd, konfig, statusMap,");   // paie A1 (10.11.2026) : le calcul passe par la recette entière de l'écran (lohn/lohnMonatRezept.js) — même exigence (Konfig, statusMap, Einsätze marqués), plus les quatre arguments qui manquaient
    expect(fn).not.toContain("berechneLohnMonat(");
  });
  it("③ les Einsätze portent la marque lohnZaehltNicht, comme pour le Nachweis et l'AZK", () => {
    expect(fn).toMatch(/const einsaetze = lohnZaehltMarkiert\(mitNamenAusStamm\(allEinsaetze\(/);   // Z2, 25.12.2026 : zuerst die Namen des Plans, wie im Lohn-Monat
    const e = { id: "x", date: "2026-11-02", wirk: { lohn: true, zuschl: true } };
    const K = lohnMonatKonfig({}, "2026-11-30");
    expect(lohnZaehltMarkiert([e], K, new Map())[0].lohnZaehltNicht).toBe(!zaehltMit(e, K, new Map()));
  });
});
