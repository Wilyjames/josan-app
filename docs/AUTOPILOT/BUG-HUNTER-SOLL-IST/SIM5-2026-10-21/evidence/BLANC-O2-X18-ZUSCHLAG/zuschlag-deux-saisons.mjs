// Les MAJORATIONS aux deux nuits irregulieres, mesurees sur le code en place.
// Aucune horloge truquee : les deux nuits portent le cas pour de vrai.
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../../../../../../src/lib/lohn.js";

const ecoule = (a, b) => (b - a) / 60000;
const SD = { zuschlaege: ZUSCHLAG_DEF };
const TAUX = 20;

const NUITS = [
  { nom: "OCTOBRE · nuit de 25 h (24→25.10.2026)", datum: "2026-10-24", d0: new Date(2026, 9, 24),
    von: "22:00", bis: "06:00", brutReel: ecoule(new Date(2026, 9, 24, 22), new Date(2026, 9, 25, 6)) },
  { nom: "MARS · nuit de 23 h (28→29.03.2026)", datum: "2026-03-28", d0: new Date(2026, 2, 28),
    von: "22:00", bis: "06:00", brutReel: ecoule(new Date(2026, 2, 28, 22), new Date(2026, 2, 29, 6)) },
  { nom: "TEMOIN · nuit ordinaire (17→18.10.2026)", datum: "2026-10-17", d0: new Date(2026, 9, 17),
    von: "22:00", bis: "06:00", brutReel: ecoule(new Date(2026, 9, 17, 22), new Date(2026, 9, 18, 6)) },
];

console.log("fuseau :", Intl.DateTimeFormat().resolvedOptions().timeZone, "| taux :", TAUX, "EUR/h\n");

for (const n of NUITS) {
  const net = netMinutes(n.von, n.bis, n.d0);
  const brutHorloge = 480;
  console.log("=== " + n.nom + " ===");
  console.log(`  brut HORLOGE ${brutHorloge} min | brut ECOULE ${n.brutReel} min | net (deja ecoule) ${net} min`);
  const z = zuschlaegeFuer(SD, { von: n.von, bis: n.bis, net }, n.datum, TAUX);
  for (const l of z.list) console.log(`    ${l.name} · ${l.h.toFixed(4)} h · ${l.eur.toFixed(4)} EUR`);
  console.log(`    somme : ${z.sum.toFixed(4)} EUR\n`);
}
