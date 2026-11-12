// ============================================================
//  SIM5 · ORDRE PAIE n°3 DE LE PROPRIÉTAIRE — UN POURCENTAGE DE PAIE A UNE SEULE
//  DECIMALE, TRONQUEE.
//  O4, 22.10.2026. CONSIGNES §0 bis, 23 h 20 (sim5/kampagne a5339c116), qui
//  cite ses mots : « le calcul des prozent doit etre a 1 chiffre apres la
//  virgule — 6,59 = 6,5 ». Donc TRONQUE, jamais arrondi : 6,59 ne devient
//  pas 6,6. Le perimetre d'O4 y est etendu PAR ECRIT, pour ce seul ordre, a
//  src/lib/lohn.js, lohnarten.js, lnw.js et aux generateurs PDF/export.
//
//  C'EST UNE REGLE D'ARGENT, PAS D'AFFICHAGE. `lib/lohn.js:669` compose
//  `eur: h*rate*(+r.proz)/100` : tronquer le taux DEPLACE un montant. Le
//  chiffre avant/apres est dans la clause ⑦, pour que le propriétaire le voie.
//
//  LE PIEGE BINAIRE N'EST PAS THEORIQUE, IL EST MESURE. La troncature naive
//  `Math.trunc(x*10)/10` echoue sur un pourcentage CALCULE : 29/100*100 vaut
//  28.999999999999996 en binaire, et le naif rendrait « 28,9 % » pour vingt-
//  neuf pour cent. Balayage de ~80 000 couples a/b : 65 cas faux. La loi
//  normalise donc par `toPrecision(12)` AVANT de tronquer (clause ③).
// ============================================================
import { describe, it, expect } from "vitest";
import { prozentSatz, zuschlaegeFuer, statusWirkung } from "../../../lib/lohn.js";
import { nachweisSaetze } from "../nachweis.js";

const SONNTAG = "2026-08-23";
const EINSATZ = {
  id: "e1", name: "P-PROZ", date: new Date(SONNTAG + "T00:00:00"),
  monday: new Date(2026, 7, 17), tag: 6, funktion: "100 SI",
  von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00",
  baustelle: "P-PROZ-ZUSCHLAG", wirk: statusWirkung(""),
};
const SATZ = 18;
const SD = (proz) => ({
  mitarbeiter: [{ id: "u1", name: "P-PROZ" }],
  zuschlaege: {
    regeln: [{ id: "z-so", name: "Sonntagszuschlag", proz, typ: "tag", von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101 }],
    feiertage: [],
  },
});
const ligne = (proz) => zuschlaegeFuer(SD(proz), EINSATZ, EINSATZ.date, SATZ).list
  .find((z) => z.name === "Sonntagszuschlag");

describe("ORDRE PAIE n°3 · la loi, sur les chiffres de le propriétaire", () => {
  it("① ses quatre cas, mot pour mot", () => {
    expect(prozentSatz(6.59)).toBe(6.5);
    expect(prozentSatz(6.50)).toBe(6.5);
    expect(prozentSatz(6.99)).toBe(6.9);
    expect(prozentSatz(7)).toBe(7);
    // et surtout : TRONQUE, pas arrondi
    expect(prozentSatz(6.59), "6,59 ne devient JAMAIS 6,6").not.toBe(6.6);
    expect(prozentSatz(6.99), "6,99 ne devient JAMAIS 7,0").not.toBe(7);
  });

  it("② un taux negatif perd sa decimale VERS ZERO", () => {
    // le propriétaire n a pas parle des negatifs ; « tronquer » se dit vers zero
    // (Math.trunc), pas vers l infini bas. Un taux negatif perd donc en
    // VALEUR ABSOLUE, ce qui est le choix prudent sur une retenue.
    expect(prozentSatz(-6.59)).toBe(-6.5);
    expect(prozentSatz(-6.99)).toBe(-6.9);
    expect(prozentSatz(-0.04)).toBe(-0);
  });

  it("③ LE PIEGE BINAIRE — la troncature est juste en DECIMAL", () => {
    const naif = (x) => Math.trunc(x * 10) / 10;
    // vingt-neuf pour cent, calcule : le naif en fait 28,9 %
    const vingtNeuf = (29 / 100) * 100;
    expect(vingtNeuf, "le binaire ne rend pas 29 tout rond").not.toBe(29);
    expect(naif(vingtNeuf), "le naif se trompe bien ici").toBe(28.9);
    expect(prozentSatz(vingtNeuf), "la loi, elle, rend 29").toBe(29);
    // et le balayage : toute valeur DEJA a une decimale se rend elle-meme
    const ko = [];
    for (let i = -2000; i <= 20000; i++) { const x = i / 10; if (prozentSatz(x) !== x) ko.push(x); }
    expect(ko, "des valeurs a une decimale que la loi deplace").toEqual([]);
    // et tout pourcentage calcule a/b*100 tombe sur la troncature decimale
    const ko2 = [];
    for (let b = 1; b <= 200; b++) for (let a = 0; a <= b; a++) {
      const x = (a / b) * 100;
      const exact = Math.trunc(Number(x.toPrecision(15)) * 10) / 10;
      if (Math.abs(prozentSatz(x) - exact) > 1e-12) ko2.push(`${a}/${b}`);
    }
    expect(ko2, "des pourcentages calcules mal tronques").toEqual([]);
  });

  it("④ 0,1 + 0,2 et les entrees qui ne sont pas des nombres", () => {
    expect(prozentSatz(0.1 + 0.2)).toBe(0.3);
    // une paie ne rend pas NaN en silence : une entree illisible vaut zero
    for (const x of [null, undefined, "", "abc", NaN, Infinity, -Infinity, {}])
      expect(prozentSatz(x), String(x)).toBe(0);
    // mais un nombre ECRIT reste lu
    expect(prozentSatz("6.59")).toBe(6.5);
  });
});

describe("ORDRE PAIE n°3 · tous les lecteurs branches sur la MEME source", () => {
  it("⑤ le calcul des Zuschlaege (lib/lohn.js:669) tronque le taux", () => {
    const z = ligne(6.59);
    expect(z, "la ligne existe").toBeTruthy();
    expect(z.proz, "le taux rendu est tronque").toBe(6.5);
  });

  it("⑥ et il tronque le taux AVANT de faire l euro", () => {
    const a = ligne(6.59), b = ligne(6.5);
    expect(a.h).toBeCloseTo(b.h, 12);
    expect(a.eur, "6,59 et 6,5 doivent faire le MEME euro").toBeCloseTo(b.eur, 12);
    // et ce n est pas l euro qu on arrondit : la maison l interdit (n°65,
    // banc n230 « zuschlaegeFuer ne doit PAS arrondir — ses euros sont la
    // matiere »). Seul le TAUX est tronque.
    expect(a.eur, "l euro reste la matiere exacte du taux tronque")
      .toBeCloseTo(a.h * SATZ * 6.5 / 100, 12);
  });

  it("⑦ CE QUE CA DEPLACE EN ARGENT — le chiffre que le propriétaire doit voir", () => {
    const avant = ligne(6.59).h * SATZ * 6.59 / 100;   // l ancien calcul, au taux brut
    const apres = ligne(6.59).eur;                      // le nouveau, au taux tronque
    expect(apres).toBeLessThan(avant);
    const ecart = avant - apres;
    // 5,625 h a 18 EUR : 101,25 EUR de base. 6,59 % -> 6,672375 ;
    // 6,5 % -> 6,58125. L ecart est de 0,091125 EUR sur CETTE Schicht.
    expect(avant).toBeCloseTo(6.672375, 9);
    expect(apres).toBeCloseTo(6.58125, 9);
    expect(ecart).toBeCloseTo(0.091125, 9);
  });

  it("⑧ les quatre taux du gabarit LNW/PDF (nachweis.js:91) sont tronques", () => {
    const s = nachweisSaetze(SD(6.59));
    expect(s.sz, "le taux dimanche du gabarit").toBe(6.5);
  });

  // ⑨ LE SEUIL. Mesure, pas deduction : la troncature a un chiffre rend 0
  // pour TOUT taux sous 0,1 % — il n y a pas d arrondi pour faire remonter
  // 0,09 a 0,1. Deux effets, et le premier porte de l argent : la majoration
  // tombe a 0,00 EUR, puis la garde de lohn.js:651, qui juge desormais le taux
  // tronque, retire la ligne. Dit a le propriétaire dans
  // fix/ORDRE-PAIE-3-PROZENT-EINE-STELLE.md §4a, pour qu il puisse poser un
  // plancher s il veut que ces centimes survivent.
  it("⑨ un taux sous 0,1 % ne verse plus rien, et sa ligne disparait", () => {
    expect(prozentSatz(0.09), "0,09 % tronque a un chiffre").toBe(0);
    expect(prozentSatz(0.04)).toBe(0);
    expect(prozentSatz(0.1), "0,1 % survit, lui").toBe(0.1);

    // ce que 0,09 % versait, avant : 9 centimes sur 101,25 EUR de base.
    const base = ligne(6.59).h * SATZ;
    expect(base).toBeCloseTo(101.25, 9);
    expect(base * 0.09 / 100, "l argent que ce taux portait").toBeCloseTo(0.091125, 9);

    // et ce qu il donne, maintenant : plus de ligne du tout.
    expect(ligne(0.09), "la garde retire la regle sous 0,1 %").toBeUndefined();
    // un taux au-dessus du seuil garde sa ligne — la garde n a pas mange plus large.
    expect(ligne(0.1), "0,1 % fait toujours sa ligne").toBeDefined();
    expect(ligne(0.1).proz).toBe(0.1);
  });
});
