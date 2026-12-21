// T51 · W1 — le jeu FICTIF : 4 Lose (« Los 010 » à « Los 013 », Projekt-Nr. 9001 à 9004), sans nom réel ni montant.
export const los = (n, projektNr = String(9000 + n - 9)) => ({ id: `los_${projektNr}`, projektNr, titel: `Los 0${n}` });
export const P1 = { id: "p1", titel: "Strecke Erfunden", lose: [los(10, "9001"), los(11, "9002"), los(12, "9003"), los(13, "9004")] };
export const kasten = (tage) => ({ titles: tage.map((t) => t.titel || ""), days: tage.map((t) => ({ pnr: t.pnr || "", anr: t.anr || "" })) });
export const woche = (...bloecke) => ({ blocks: bloecke });
