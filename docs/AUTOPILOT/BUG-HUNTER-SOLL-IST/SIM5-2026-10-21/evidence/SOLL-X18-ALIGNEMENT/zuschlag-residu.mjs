// Ce que la DECISION laisse ouvert : les majorations de nuit sur la nuit de 25 h.
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../../../../../../src/lib/lohn.js";

const nuit = new Date(2026, 9, 24);
const netAvant = 450, netApres = netMinutes("22:00", "06:00", nuit);
console.log("net HORLOGE (avant) :", netAvant, "| net ECOULE (apres) :", netApres);

for (const [nom, net] of [["AVANT (450)", netAvant], ["APRES (495)", netApres]]) {
  const e = { von: "22:00", bis: "06:00", net };
  const z = zuschlaegeFuer({ zuschlaege: ZUSCHLAG_DEF }, e, "2026-10-24", 20);
  console.log("\n" + nom + " · zuschlaegeFuer, taux 20 EUR :");
  for (const l of z.list) console.log("   ", l.name, "·", l.h.toFixed(3), "h ·", l.eur.toFixed(2), "EUR");
  console.log("    somme :", z.sum.toFixed(2), "EUR");
}
console.log("\nPresence reelle cette nuit-la : 540 min brutes, 495 nettes (9 h / 8:15 h).");
