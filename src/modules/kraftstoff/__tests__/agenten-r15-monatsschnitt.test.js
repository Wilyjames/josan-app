// ============================================================
//  R15 · KRAFTSTOFF — LE MOIS SE COUPE A DEUX ENDROITS DIFFERENTS.
//
//  CE QUI L A FAIT NAITRE. `logic.js` l. 697-701 ecrit une PROMESSE, en
//  toutes lettres, au-dessus de `genehmigteDesMonats` :
//
//     « `monat` = "YYYY-MM" ; la cle du mois est le `createdAt` — la meme
//       que `berichtAggregat`, pour que les deux surfaces du module
//       decoupent le mois au meme endroit. »
//
//  Les deux surfaces existent bien : `LeitstandAnfragen.jsx` l. 259-260
//  nourrit la prevision du mois (« bisher diesen Monat », §4.3) avec
//  `genehmigteDesMonats`, et `LeitstandBericht.jsx` nourrit le Bericht
//  Tag/Woche/Monat/Jahr avec `berichtAggregat`. Mais elles ne posent pas
//  la meme question au meme `createdAt` :
//
//    · `genehmigteDesMonats` (l. 706) : `String(a.createdAt).slice(0, 7)`
//      — le mois du TEXTE, donc le mois UTC de l horodatage.
//    · `berichtAggregat` (l. 640) -> `periodenKey(iso, "monat")` (l. 598)
//      : `new Date(iso).getMonth()` — le mois LOCAL, donc Berlin.
//
//  A Berlin l heure locale est en avance sur UTC (+1 h l hiver, +2 h
//  l ete) : la derniere soiree d un mois tombe, pour l une des deux
//  lectures, dans le mois SUIVANT. Le n267 avait deja paye pour un ecart
//  de cette famille — « le mois maigrissait quand les justificatifs
//  rentraient ».
//
//  CE QUI EST MESURE ICI. Une seule Anfrage genehmigte, un seul montant,
//  un seul `createdAt` — et les deux surfaces du module qui le rangent
//  dans deux mois differents. L instant de bord n est pas suppose : il
//  est CONSTRUIT a partir du decalage reel de la machine qui joue le
//  test (00h30 locales du 1er septembre a l est de Greenwich), et ce
//  decalage est verifie avant de juger quoi que ce soit.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { berichtAggregat, genehmigteDesMonats, periodenKey } from "../logic.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");

// Decalage local (minutes) a la charniere aout/septembre 2026 : +120 a Berlin.
const OFFSET_MIN = -new Date(2026, 8, 1, 0, 30).getTimezoneOffset();

// L instant de bord : minuit passe LOCAL du 1er septembre a l est de
// Greenwich (l horodatage UTC porte alors encore aout), le miroir a l ouest.
const AM_RAND = (OFFSET_MIN >= 0
  ? new Date(2026, 8, 1, 0, 30)     // 01.09. 00h30 local  -> "…08-31T…Z" a Berlin
  : new Date(2026, 7, 31, 23, 30)   // 31.08. 23h30 local  -> "…09-01T…Z" a l ouest
).toISOString();

const MOIS_TEXTE = AM_RAND.slice(0, 7);              // ce que lit genehmigteDesMonats
const MOIS_LOCAL = periodenKey(AM_RAND, "monat");    // ce que lit berichtAggregat

const nAnfrage = (o = {}) => ({
  id: "a1", maId: "P-1", name: "Teddy", status: "angenommen",
  createdAt: AM_RAND, betragVorschlag: 61.63, betragFreigegeben: 61.63, ...o,
});

describe("R15 · le socle de la mesure (le bord existe vraiment)", () => {
  it("la machine n est pas a l heure de Greenwich : un bord de mois existe", () => {
    expect(OFFSET_MIN, "decalage local en minutes a la charniere 08/09-2026").not.toBe(0);
    expect(MOIS_TEXTE, "le mois de l horodatage UTC").toMatch(/^2026-0[89]$/);
    expect(MOIS_LOCAL, "le mois de la date locale").toMatch(/^2026-0[89]$/);
  });

  it("KETTE — la promesse est ecrite dans la source, elle n est pas de moi", () => {
    const src = lies("src", "modules", "kraftstoff", "logic.js");
    expect(src, "la phrase qui engage les deux surfaces")
      .toMatch(/la m[eê]me que `?berichtAggregat`?/);
    expect(src, "et le mot qui dit ce qu elle promet")
      .toMatch(/d[ée]coupent le mois au m[eê]me endroit/);
    // 02.09.2026, agents — la promesse est tenue depuis la reparation : la
    // coupe sur le TEXTE (`slice(0, 7)`, donc UTC) a disparu, les deux
    // surfaces demandent leur mois a la MEME fonction.
    expect(src, "la coupe sur le TEXTE de l horodatage n existe plus")
      .not.toMatch(/String\(a\.createdAt \|\| ""\)\.slice\(0, 7\) === m/);
    expect(src, "genehmigteDesMonats passe par la cle de berichtAggregat")
      .toMatch(/periodenKey\(a\.createdAt, "monat"\) === m/);
    expect(src, "periodenKey coupe sur la date LOCALE")
      .toMatch(/periode === "monat"\) return `\$\{d\.getFullYear\(\)\}-\$\{p2\(d\.getMonth\(\) \+ 1\)\}`/);
  });
});

describe("R15 · DEFAUT — les deux surfaces du mois ne coupent pas au meme endroit", () => {
  it("periodenKey('monat') et la coupe texte de genehmigteDesMonats disent le meme mois", () => {
    // 02.09.2026, agents — la « coupe texte » n existe plus : genehmigteDesMonats
    // demande son mois a periodenKey. On mesure donc le MODULE (dans quel mois
    // il range l Anfrage de bord) et non plus deux calculs faits dans le test.
    const a = nAnfrage();
    const rangeDans = (m) => genehmigteDesMonats([a], m).length > 0;
    expect(rangeDans(MOIS_LOCAL), "un seul horodatage, une seule reponse").toBe(true);
    expect(rangeDans(MOIS_TEXTE), "et jamais le mois UTC du texte, sauf s ils coincident")
      .toBe(MOIS_TEXTE === MOIS_LOCAL);
  });

  it("la MEME Anfrage tombe dans le meme mois pour la prevision et pour le Bericht", () => {
    const a = nAnfrage();
    // Surface 1 — la prevision du mois (LeitstandAnfragen.jsx l. 259).
    const trouve = (m) => genehmigteDesMonats([a], m).map((x) => x.id);
    const moisPrevision = trouve("2026-08").length ? "2026-08"
      : trouve("2026-09").length ? "2026-09" : null;
    // Surface 2 — le Bericht par mois (LeitstandBericht.jsx).
    const moisBericht = berichtAggregat([a], "monat").zeilen[0].key;
    expect(moisPrevision, "le mois ou chacune range les 61,63 €").toBe(moisBericht);
  });

  it("l argent du mois se lit pareil des deux cotes de la charniere", () => {
    const a = nAnfrage();
    const sommePrevision = (m) => genehmigteDesMonats([a], m)
      .reduce((s, x) => s + (x.betragFreigegeben || 0), 0);
    const sommeBericht = (m) => {
      const z = berichtAggregat([a], "monat").zeilen.find((x) => x.key === m);
      return z ? z.gesamtFreigegeben : 0;
    };
    expect(sommePrevision("2026-08"), "aout").toBe(sommeBericht("2026-08"));
    expect(sommePrevision("2026-09"), "septembre").toBe(sommeBericht("2026-09"));
  });
});

describe("R15 · SAIN — ce que la coupe du mois tient deja", () => {
  it("en plein milieu du mois les deux surfaces s accordent", () => {
    const a = nAnfrage({ createdAt: "2026-08-15T09:00:00.000Z" });
    expect(genehmigteDesMonats([a], "2026-08").map((x) => x.id)).toEqual(["a1"]);
    expect(berichtAggregat([a], "monat").zeilen[0].key).toBe("2026-08");
  });

  it("une date illisible ne fait crasher aucune des deux surfaces", () => {
    const a = nAnfrage({ createdAt: "pas une date" });
    expect(() => genehmigteDesMonats([a], "2026-08")).not.toThrow();
    expect(berichtAggregat([a], "monat").zeilen, "ligne ignoree, pas de cle inventee").toEqual([]);
  });

  it("le Bericht somme au centime, sans derive flottante", () => {
    const liste = [
      nAnfrage({ id: "x", createdAt: "2026-08-10T08:00:00.000Z", betragFreigegeben: 0.1 }),
      nAnfrage({ id: "y", createdAt: "2026-08-11T08:00:00.000Z", betragFreigegeben: 0.2 }),
    ];
    expect(berichtAggregat(liste, "monat").summe.gesamtFreigegeben).toBe(0.3);
  });
});
