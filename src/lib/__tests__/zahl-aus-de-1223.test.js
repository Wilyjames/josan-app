// La lecture commune d'un nombre tapé à l'allemande : `zahlAusDe` (src/lib/format.js). Pour un champ de texte LIBRE.
// Pas derrière `ZahlFeld` : il rend déjà « 1.125 » au sens de JavaScript (1,125), que zahlAusDe lirait 1125.
import { it, expect } from "vitest";
import { zahlAusDe } from "../format.js";
import { zahlEingabeLesen } from "../zahlEingabe.js";

const FAELLE = [["1.250", 1250], ["1.250,50", 1250.5], ["12.345,67", 12345.67], ["1285,20", 1285.2], ["1285.2", 1285.2], ["7,5", 7.5], ["7.5", 7.5],
  ["0.500", 0.5], ["1.234.567", 1234567], ["-1.250", -1250], ["1.250,00 €", 1250], ["0", 0]];
it.each(FAELLE)("« %s » → %s, comme dans le champ de la maison", (text, zahl) => {
  expect(zahlAusDe(text)).toBe(zahl); expect(zahlEingabeLesen(text, { nachkomma: 3 }).wert).toBe(zahl);
});
it("texte, vide, anglais : null, jamais 0 ; l'appelant refuse avec un mot, celui du champ est prêt", () => {
  for (const t of ["", "  ", null, undefined, "abc", "12abc", "1,234.56", "1,2,3", "7:30"]) expect(zahlAusDe(t), String(t)).toBeNull();
  expect(zahlEingabeLesen("abc")).toEqual({ wert: null, fehler: "Keine gültige Zahl (z. B. 7,5 oder 1.234,56)" });
});
