// ============================================================
//  04.11.2026 · AUD-D20-G5-007 (Business-Audit, lot d20-ma) — « TÜV BIS » SANS
//  DATE ET « ADAC-Nr. … · gültig bis » SANS DATE sur la carte MEIN FAHRZEUG.
//
//  L'écran (src/legacy/App.jsx:20438 et :20374) formate par `dateLabel`
//  (lib/dates.js:85), qui ne connaît qu'un objet Date et rend "" pour une
//  chaîne. `maTuevChip` rendait `datum: fahrzeug.tuevBis` (la chaîne ISO du
//  magasin) et `maAdacText` passait `adacBis` (chaîne) au formateur : le
//  libellé partait, la date restait vide. Les deux helpers rendent désormais
//  une date que le formateur de l'écran sait lire, et ne posent jamais
//  « gültig bis » devant une date qu'aucun formateur n'a su écrire.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { maTuevChip, maAdacText } from "../logic.js";
import { dateLabel } from "../../../lib/dates.js";

const NOW = new Date("2026-11-04T09:00:00+01:00");

describe("AUD-D20-G5-007 · TÜV et ADAC du Mitarbeiter, avec leur date", () => {
  it("le chip TÜV, formaté comme l'écran le formate (dateLabel), porte la date", () => {
    const c = maTuevChip({ tuevBis: "2027-03-31" }, NOW);
    expect(c.text).toBe("TÜV bis");
    expect(dateLabel(c.datum)).toBe("31.03.27");
    expect(c.datumIso).toBe("2027-03-31");
  });

  it("la ligne ADAC, formatée par dateLabel, porte la date", () => {
    expect(maAdacText({ adac: true, adacNummer: "ADAC-T-1", adacBis: "2027-01-31" }, dateLabel)).toBe("🛟 ADAC-Nr. ADAC-T-1 · gültig bis 31.01.27");
  });

  it("une date illisible : pas de « gültig bis » orphelin", () => {
    expect(maAdacText({ adac: true, adacNummer: "ADAC-T-1", adacBis: "irgendwann" }, dateLabel)).toBe("🛟 ADAC-Nr. ADAC-T-1");
  });

  it("le formateur par défaut (identité) reste celui d'avant", () => {
    expect(maAdacText({ adac: true, adacNummer: " 123 456 ", adacBis: "2027-01-31" })).toBe("🛟 ADAC-Nr. 123 456 · gültig bis 2027-01-31");
  });
});
