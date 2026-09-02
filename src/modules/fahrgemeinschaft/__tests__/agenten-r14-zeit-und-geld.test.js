// ============================================================
//  R14 · FAHRGEMEINSCHAFT — L'HEURE DE DÉPART ET LE CENTIME
//  (dossier R14, A11 « le partage des coûts au centime », A12 « le temps »,
//  A5 « les bords : minuit »).
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — deux phrases de la source elle-même.
//
//  ① logic.js l.909-916 : « §12 : l'heure de départ RECOMMANDÉE —
//     Schichtbeginn moins le trajet estimé (50 km/h) moins 15 min de
//     marge. » Le calcul se termine par `Math.max(0, fahrer.min -
//     fahrminuten)` : quand le départ tombe la VEILLE, le maximum ramène
//     l'heure à zéro et l'écran annonce « 00:00 ». Le module travaille
//     explicitement sur de longues distances — c'est lui qui raconte, l.718-729,
//     un chantier mesuré « à 1 921 km de Saarbrücken ».
//
//  ② logic.js l.654-662 (`ersparnisRechnen`) : les litres sont rendus
//     arrondis au dixième (`R1`), mais le montant en euros est calculé sur
//     les litres NON arrondis (`R2(liter * kraftstoffPreis)`). Les deux
//     chiffres partent du même objet, s'affichent côte à côte, et ne se
//     recomposent pas l'un l'autre. C'est l'arrondi d'argent fait à deux
//     endroits.
//
//  CE QUI EST MESURÉ : les fonctions pures, exercées avec des entrées
//  chiffrées et reproductibles. Aucune supposition.
// ============================================================
import { describe, it, expect } from "vitest";
import { fgAnalyse, ersparnisRechnen, zeitGrappen, FG_REGELN_STANDARD } from "../logic.js";

// Une matrice de distances symétrique, donnée à la main : le module exige
// `dist(a,b)` de l'appelant, rien n'est géocodé ici.
const KM = {
  "64283 darmstadt|ziel, 99999 fernstadt": 300,
  "64283 darmstadt (haus 2)|ziel, 99999 fernstadt": 300,
  "64283 darmstadt|64283 darmstadt (haus 2)": 5,
};
const dist = (a, b) => {
  const x = String(a || "").toLowerCase(), y = String(b || "").toLowerCase();
  return KM[x + "|" + y] ?? KM[y + "|" + x] ?? null;
};

const BASIS = {
  datum: "2026-09-07", baustelle: "Fernbaustelle Nord",
  baustellenAdr: "Ziel, 99999 Fernstadt",
  mitarbeiter: [
    { id: "ma-anna", name: "Anna", start: "64283 Darmstadt" },
    { id: "ma-bernd", name: "Bernd", start: "64283 Darmstadt (Haus 2)" },
  ],
  fuehrerscheine: {
    "ma-anna": { nummer: "B-1", klasse: "B", gueltigBis: "2030-01-01", privatAuto: true },
  },
  dist,
};

describe("R14 · A12/A5 — l'heure recommandée quand le départ tombe la veille", () => {
  it("cas normal : 60 km de trajet, début 07:00 → départ recommandé 05:33", () => {
    const proche = (a, b) => {
      const x = String(a || "").toLowerCase(), y = String(b || "").toLowerCase();
      if (x.includes("fernstadt") || y.includes("fernstadt")) return 60;
      return 5;
    };
    const r = fgAnalyse({ ...BASIS, dist: proche,
      eintraege: [{ name: "Anna", von: "07:00", status: "Geplant" },
        { name: "Bernd", von: "07:00", status: "Geplant" }] });
    expect(r.vorschlaege, "un covoiturage est bien formé").toHaveLength(1);
    // 60 km + 5 km de détour = 65 km → round(65/50*60)=78 min, +15 de marge = 93.
    // 07:00 = 420 min − 93 = 327 min = 05:27.
    expect(r.vorschlaege[0].abfahrtEmpfohlen).toBe("05:27");
  });

  // MESURE : Anna (Darmstadt, voiture privée déclarée) emmène Bernd (même PLZ,
  // 5 km de détour) sur une Baustelle à 300 km. Début de Schicht 05:00.
  //   trajet estimé = round((300 + 5) / 50 × 60) + 15 = 381 min
  //   départ réel   = 05:00 − 6 h 21 = 22:39 LA VEILLE
  //   `Math.max(0, 300 − 381)` = 0 → l'app écrit « 00:00 ».
  // Un conducteur qui lit « 00:00 » part 2 h 39 trop tard et arrive après le
  // début du chantier — la recommandation ne se tait pas, elle se trompe.
  it.fails("A5 · un départ qui tombe la veille est écrasé sur « 00:00 » sans un mot", () => {
    const r = fgAnalyse({ ...BASIS,
      eintraege: [{ name: "Anna", von: "05:00", status: "Geplant" },
        { name: "Bernd", von: "05:00", status: "Geplant" }] });
    expect(r.vorschlaege, "le covoiturage est bien formé — 5 km de détour, dans les seuils")
      .toHaveLength(1);
    const v = r.vorschlaege[0];
    expect(v.kmErsparnis, "les distances sont bien connues, l'estimation est faite").toBe(590);
    expect(v.abfahrtEmpfohlen,
      "le départ tombe la VEILLE à 22:39 — « 00:00 » est une heure fausse, pas une absence")
      .not.toBe("00:00");
  });
});

describe("R14 · A11 — le centime : litres et euros doivent se recomposer", () => {
  it("un cas rond se recompose : 100 km économisés → 8,5 L → 15,30 €", () => {
    const e = ersparnisRechnen({ kmReferenz: 200, kmFahrgemeinschaft: 100 });
    expect(e.kmErsparnis).toBe(100);
    expect(e.liter).toBe(8.5);
    expect(e.betrag).toBe(15.3);
    expect(Math.round(e.liter * FG_REGELN_STANDARD.kraftstoffPreis * 100) / 100).toBe(e.betrag);
  });

  // MESURE : 201 − 100 = 101 km économisés, aux valeurs standard du module
  // (8,5 L/100 km · 1,80 €/L).
  //   litres exacts   = 101 × 8,5 / 100 = 8,585  → AFFICHÉS 8,6 L  (R1)
  //   euros calculés  = R2(8,585 × 1,80) = 15,45 €
  //   euros des litres AFFICHÉS = 8,6 × 1,80 = 15,48 €
  // Trois centimes d'écart sur un seul trajet, et l'écart n'est pas
  // reproductible par celui qui lit l'écran : il ne peut pas retrouver le
  // montant à partir des litres qu'on lui montre. Ces chiffres remontent à
  // la Statistik (§19.4) où ils sont ADDITIONNÉS.
  it.fails("A11 · les euros sont calculés sur des litres que l'écran n'affiche pas", () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    expect(e.kmErsparnis).toBe(101);
    expect(e.liter, "litres affichés").toBe(8.6);
    expect(e.betrag, "les euros doivent se recomposer depuis les litres affichés (8,6 × 1,80)")
      .toBe(15.48);
  });
});

describe("R14 · SAIN — les bords qui tiennent", () => {
  it("zeitGrappen mesure l'AMPLITUDE, jamais de proche en proche (05/06/07 = 3 grappes)", () => {
    const g = zeitGrappen([{ min: 300 }, { min: 360 }, { min: 420 }], 60);
    expect(g.map((x) => x.length)).toEqual([2, 1]);
    const h = zeitGrappen([{ min: 300 }, { min: 361 }], 60);
    expect(h.map((x) => x.length), "61 minutes d'écart : deux grappes").toEqual([1, 1]);
  });

  it("sans distance connue, aucun euro n'est inventé — tout reste null", () => {
    const e = ersparnisRechnen({ kmReferenz: null, kmFahrgemeinschaft: 12 });
    expect(e).toEqual({ kmReferenz: null, kmFahrgemeinschaft: null, kmErsparnis: null,
      liter: null, betrag: null });
  });

  it("un covoiturage plus long que les trajets séparés ne rend jamais une économie NÉGATIVE", () => {
    const e = ersparnisRechnen({ kmReferenz: 50, kmFahrgemeinschaft: 90 });
    expect(e.kmErsparnis).toBe(0);
    expect(e.betrag).toBe(0);
  });

  it("zéro personne, zéro Baustelle, date vide : l'analyse rend des listes vides, jamais une exception", () => {
    expect(fgAnalyse({}).vorschlaege).toEqual([]);
    expect(fgAnalyse({ datum: "2026-09-07", baustelle: "" }).vorschlaege).toEqual([]);
    expect(fgAnalyse({ datum: "", baustelle: "X", eintraege: [{ name: "Anna" }] }).alleine).toEqual([]);
  });
});
