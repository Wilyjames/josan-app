// A5 (23.12.2026) — Baustellen-Postfach : une ligne par Baustelle, la somme des lignes = les tuiles. Noms inventés.
import { it, expect } from "vitest";
import { lnBefund } from "../verhalten/lnZwilling.js";
import { lnJeBaustelle, lnJeBaustelleAn } from "../verhalten/lnJeBaustelle1223.js";

const tag = (d) => new Date(2026, 11, d), W = "14.12-20.12.26";
const e = (title, d, x = {}) => ({ key: `${W}|${title === "Testdorf" ? 1 : 0}|${d}`, title, kunde: "Kunde Eins", anr: "A-12", sakra: "Mara Muster", teamFns: [{ name: "P", funktion: "SI" }], dd: tag(d), ...x });
const da = (d) => e("Alt", d, { key: "alt" + d, rec: { st: "geprueft", ts: `2026-12-0${d + 1}T10:00:00Z` } });
const alle = [da(1), da(2), da(3)];
const roh = (liste) => lnBefund({ liste, alle: [...alle, ...liste], heute: "2026-12-23", postfach: true });
const LISTE = [e("Testdorf", 15), e("Musterbrücke", 15), e("Testdorf", 16), e("Testdorf", 17), e("Musterbrücke", 18), e("Testdorf", 18), e("Testdorf", 23)];

it("sept jours, deux Baustellen : trois lignes, la plus grande perte d'abord, et la somme des lignes = les tuiles", () => {
  const b = roh(LISTE), n = lnJeBaustelle(b); expect(b.zeilen).toHaveLength(7); expect(n.zeilen.map((z) => [z.wer, z.anzahl, z.klein])).toEqual([["Testdorf", 4, "jetzt nachfassen"], ["Musterbrücke", 2, "jetzt nachfassen"], ["", 1, "im Zeitplan"]]);
  expect(n.zahlen).toBe(b.zahlen); expect(n.zeilen.filter((z) => z.rang === 2).reduce((a, z) => a + z.anzahl, 0)).toBe(b.zahlen[0].n); expect(n.zeilen.filter((z) => z.rang === 3).reduce((a, z) => a + z.anzahl, 0)).toBe(b.zahlen[1].n);
  expect(lnJeBaustelle(roh([...LISTE, e("Alt", 23)])).zeilen[2]).toMatchObject({ anzahl: 2, grund: "2 Leistungsnachweise noch im üblichen Zeitraum, der erste bis 24.12.", warum: ["Testdorf: 23.12., erwartet bis 24.12.", "Alt: 23.12., erwartet bis 24.12.", "aus dem Wochenplan und den abgegebenen Leistungsnachweisen"] });
  expect(n.titel).toBe("6 Leistungsnachweise von 2 Baustellen fehlen, der älteste seit 7 Tagen überfällig");
  expect(n.zeilen[0].grund).toBe("4 Leistungsnachweise fehlen, der älteste seit 7 Tagen überfällig: 15.12., 16.12., 17.12., 18.12."); expect(n.zeilen[0].warum[0]).toBe("Tage: 15.12., 16.12., 17.12., 18.12."); expect(n.zeilen[2].grund).toMatch(/^1 Leistungsnachweis noch im üblichen Zeitraum, erwartet bis 24\.12\.$/);
});
it("même nom, autre Auftraggeber : deux lignes ; un seul jour se dit au singulier", () => {
  const n = lnJeBaustelle(roh([e("Testdorf", 15), e("Testdorf", 16, { kunde: "Kunde Zwei" })])); expect(n.zeilen).toHaveLength(2); expect(n.zeilen[0].grund).toBe("1 Leistungsnachweis fehlt, seit 7 Tagen überfällig: 15.12.");
  expect(lnJeBaustelle(roh([e("Testdorf", 15)])).titel).toBe("1 Leistungsnachweis von 1 Baustelle fehlt, seit 7 Tagen überfällig");
});
it("le bouton ouvre la Baustelle du jour le plus ancien ; sans écran qui ouvre : pas de bouton", () => {
  const auf = []; const n = lnJeBaustelle(roh(LISTE), { oeffnen: (k) => auf.push(k) }); n.zeilen[0].knoepfe.liste[0].los(); expect(auf).toEqual([`${W}|1`]); expect(lnJeBaustelle(roh(LISTE)).zeilen[0].knoepfe).toBeUndefined();
});
it("rien à dire reste rien ; habitude inconnue ; clé absente : éteinte", () => {
  const leer = roh([]); expect(lnJeBaustelle(leer)).toBe(leer); expect(lnJeBaustelle(null)).toBe(null); expect(lnJeBaustelleAn()).toBe(false);
  const n = lnJeBaustelle(lnBefund({ liste: [e("Testdorf", 15), e("Testdorf", 16)], heute: "2026-12-23", postfach: true })); expect(n.zeilen).toHaveLength(1); expect(n.zeilen[0].grund).toBe("2 Leistungsnachweise fehlen, der übliche Rücklauf ist noch nicht bekannt: 15.12., 16.12.");
});
