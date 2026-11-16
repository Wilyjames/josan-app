import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  V10 · BANC GÉNÉRATIF DE LA PAIE (KONZEPT-V10.md, chapitre 4.2).
//
//  Des mois de paie FABRIQUÉS EN MASSE, reproductibles (graine fixe),
//  contre les invariants d'argent que la campagne a établis :
//
//   P1  MONEY — l'accord au centime : pour chaque homme, la somme des
//       lignes DATEV (Grundlohn 1000 + Zuschläge) égale le brutto du
//       Lohn-Monat (doctrine du n°230 et de la clôture du TEST 48).
//   P2  jamais de négatif : aucun montant ni aucune heure sous zéro
//       (les seules lignes négatives légales sont les Abzüge 2000,
//       absents de ce banc qui ne génère pas d'Anträge).
//   P3  IDENTITY (Wortlaut 159, généralisé par le n°292) : désactiver
//       N'IMPORTE QUELLE règle ne change le numéro de Lohnart d'aucune
//       autre ; un même Zuschlag porte toujours le même numéro.
//   P4  déterminisme : le même mois calculé deux fois rend l'identique.
//
//  Les attendus viennent de la doctrine, jamais de l'implémentation.
//  120 mois × ~jusqu'à 40 Einsätze : quelques secondes, zéro token.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, mitFestenLohnarten } from "../lib/lohn.js";
import { berechneLohnMonat, datevZeilen, rund2 } from "../modules/lohn/logic.js";

// PRNG déterministe (mulberry32) : la graine EST le cas de test.
const prng = (graine) => {
  let a = graine >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const entier = (r, min, max) => min + Math.floor(r() * (max - min + 1));
const parmi = (r, xs) => xs[entier(r, 0, xs.length - 1)];
const hhmm = (m) => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function moisAleatoire(graine) {
  const r = prng(graine);
  const regeln = mitFestenLohnarten([
    { id: "z-nacht", name: "Nachtzuschlag", proz: entier(r, 5, 60), typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: r() < 0.8 },
    { id: "z-so", name: "Sonntagszuschlag", proz: entier(r, 10, 100), typ: "tag", von: "", bis: "", tage: [6], aktiv: r() < 0.8 },
    { id: "z-fei", name: "Feiertagszuschlag", proz: entier(r, 50, 150), typ: "feiertag", von: "", bis: "", tage: [], aktiv: r() < 0.8 },
    { id: "z-sa", name: "Samstagszuschlag", proz: entier(r, 5, 50), typ: "tag", von: "", bis: "", tage: [5], aktiv: r() < 0.8 },
  ].map((x) => (r() < 0.2 ? { ...x, lohnart: entier(r, 4000, 4999) } : x)));

  const feiertage = r() < 0.4 ? [`2026-09-${String(entier(r, 1, 28)).padStart(2, "0")}`] : [];
  const nMa = entier(r, 1, 4);
  const mitarbeiter = [], loehne = {};
  for (let i = 0; i < nMa; i++) {
    const id = `v10-ma-${i}`;
    mitarbeiter.push({ id, name: `P-V10-MA-${i}`, personalnr: id });
    loehne[id] = { std: entier(r, 12, 30) };
  }
  const sd = normSd({ mitarbeiter, loehne, zuschlaege: { regeln, feiertage } });

  const einsaetze = [];
  for (const ma of mitarbeiter) {
    const n = entier(r, 1, 10);
    for (let k = 0; k < n; k++) {
      const jour = entier(r, 1, 28);
      const date = new Date(2026, 8, jour);
      const debut = entier(r, 0, 47) * 30;
      const duree = entier(r, 4, 20) * 30;
      const pause = parmi(r, [0, 0, 30, 60]);
      const lundi = new Date(date); lundi.setDate(date.getDate() - ((date.getDay() + 6) % 7));
      einsaetze.push({
        id: `e-${ma.id}-${k}`, name: ma.name, date, monday: lundi,
        tag: (date.getDay() + 6) % 7, funktion: "100 SI",
        von: hhmm(debut), bis: hhmm(debut + duree), net: Math.max(30, duree - pause),
        uhrzeit: `${hhmm(debut)}-${hhmm(debut + duree)}`,
        baustelle: "P-V10-BAU", wirk: statusWirkung(""),
      });
    }
  }
  return { sd, einsaetze, regeln };
}

const calcul = ({ sd, einsaetze }) => {
  const res = berechneLohnMonat({ sd, einsaetze, monat: "2026-09" });
  return { res, zeilen: datevZeilen(res, sd) };
};

describe("V10 · générateur — 120 mois contre les invariants d'argent", () => {
  const GRAINES = Array.from({ length: 120 }, (_, i) => 1000 + i * 7919);

  it("P1 MONEY : la somme des lignes DATEV égale le brutto, au centime, pour chaque homme", () => {
    for (const g of GRAINES) {
      const M = moisAleatoire(g);
      const { res, zeilen } = calcul(M);
      for (const A of res.rows) {
        const lignes = zeilen.filter((z) => z.name === A.name);
        const somme = lignes.reduce((s, z) => s + z.betrag, 0);
        expect(Math.abs(rund2(somme) - rund2(A.brutto)),
          `graine ${g} · ${A.name} : DATEV ${rund2(somme)} vs brutto ${rund2(A.brutto)}`).toBeLessThan(0.005);
      }
    }
  });

  it("P2 : aucun montant ni aucune heure négatifs (les Abzüge 2000 n'existent pas ici)", () => {
    for (const g of GRAINES) {
      const { res, zeilen } = calcul(moisAleatoire(g));
      for (const z of zeilen) {
        expect(z.betrag, `graine ${g} · lohnart ${z.lohnart}`).toBeGreaterThanOrEqual(0);
        expect(z.stunden, `graine ${g} · lohnart ${z.lohnart}`).toBeGreaterThanOrEqual(0);
      }
      for (const A of res.rows) expect(A.netMin, `graine ${g} · ${A.name}`).toBeGreaterThanOrEqual(0);
    }
  });

  it("P3 IDENTITY : désactiver une règle ne renumérote jamais les autres", () => {
    for (const g of GRAINES.slice(0, 40)) {
      const M = moisAleatoire(g);
      const avant = calcul(M).zeilen;
      const numeroDe = (zs) => {
        const m = new Map();
        for (const z of zs) if (z.lohnart >= 4000) m.set(z.bezeichnung, z.lohnart);
        return m;
      };
      const nAvant = numeroDe(avant);
      for (const cible of M.regeln) {
        const regeln2 = M.regeln.map((x) => (x.id === cible.id ? { ...x, aktiv: false } : x));
        const sd2 = normSd({
          mitarbeiter: M.sd.mitarbeiter, loehne: M.sd.loehne,
          zuschlaege: { regeln: regeln2, feiertage: M.sd.zuschlaege.feiertage },
        });
        const apres = calcul({ sd: sd2, einsaetze: M.einsaetze }).zeilen;
        for (const [nom, num] of numeroDe(apres)) {
          if (nom === cible.name) continue;
          if (nAvant.has(nom)) expect(num, `graine ${g} · ${nom} après désactivation de ${cible.name}`).toBe(nAvant.get(nom));
        }
      }
    }
  });

  it("P4 : le même mois, calculé deux fois, rend exactement la même chose", () => {
    for (const g of GRAINES.slice(0, 30)) {
      const M = moisAleatoire(g);
      const a = JSON.stringify(calcul(M).zeilen);
      const b = JSON.stringify(calcul(M).zeilen);
      expect(a, `graine ${g}`).toBe(b);
    }
  });
});
