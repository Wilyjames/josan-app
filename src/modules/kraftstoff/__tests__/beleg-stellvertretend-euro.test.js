// ============================================================
//  n91 (M3 ek9d, 29.11) — le contrôle « Betrag passt zur Transaktion » du dépôt stellvertretend passe par euro().
//   ① la chaîne exacte pour 0 (non contrôlé : pas de montant > 0), 1,5, 12,34, 1234,5 — et l'ancien rendu, pour mémoire ;
//   ② l'espace avant « € » est l'espace ordinaire (U+0020) : ni insécable ni fine, comme le reste du moteur ;
//   ③ aucun euro composé à la main dans le fichier ; les autres contrôles (Mitarbeiter, Datum, Liter) ne bougent pas.
//  DONNÉES INVENTÉES.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { plausibilitaet } from "../belegStellvertretend.js";
import { euro } from "../../../lib/format.js";

const betragText = (betrag) => plausibilitaet({ transaktion: { maId: "m1", betrag, createdAt: "2026-11-27T10:00:00Z" }, maId: "m1",
  belegDatum: "2026-11-27", belegBetrag: betrag || 1 }).pruefungen.find((p) => p.regel === "betrag").text;

describe("n91 · Betrag passt zur Transaktion — par euro()", () => {
  it("① 0, 1,5, 12,34, 1234,5", () => {
    expect(betragText(0)).toBe("Betrag nicht bekannt — nicht geprüft");
    expect(betragText(1.5)).toBe("Betrag passt zur Transaktion (1,50 €)");
    expect(betragText(12.34)).toBe("Betrag passt zur Transaktion (12,34 €)");
    expect(betragText(1234.5)).toBe("Betrag passt zur Transaktion (1.234,50 €)");
    // le rendu d'hier (toFixed) : « 1.50 € », « 12.34 € », « 1234.50 € » — point décimal, sans séparateur de milliers
    for (const n of [1.5, 12.34, 1234.5]) expect(betragText(n)).toBe(`Betrag passt zur Transaktion (${euro(n)})`);
  });

  it("② l'espace avant € est U+0020", () => {
    const t = betragText(12.34);
    const vor = t.charCodeAt(t.indexOf("€") - 1);
    expect(vor).toBe(0x20);
  });

  it("③ aucun euro à la main ; les autres contrôles inchangés", () => {
    const src = readFileSync(new URL("../belegStellvertretend.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/toFixed\(2\)\}\s*€/);
    const p = plausibilitaet({ anfrage: { maId: "m1", datum: "2026-11-27", liter: 40, betragFreigegeben: 60 }, maId: "m1",
      belegDatum: "2026-11-28", belegBetrag: "61,00", liter: 40.5 }).pruefungen;
    expect(p.map((x) => x.text)).toEqual(["Gleicher Mitarbeiter wie die Transaktion", "Datum ±3 Tage (Abstand 1 Tag)",
      "Betrag passt zur Transaktion (60,00 €)", "Liter passen (40 l)"]);
  });
});
