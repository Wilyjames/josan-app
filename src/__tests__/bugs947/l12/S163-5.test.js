// ============================================================
//  BUGS-947 / L12 · S163-5 (MEDIUM) — « LE MOIS QUI NE PORTE QUE DE LA
//  RETENUE N'AVAIT PAS DE PAGE DE NACHWEIS ».
//
//  La serie PDF du Verlauf d'un Mitarbeiter est faite d'UNE PAGE PAR MOIS
//  (Bloc 29 / Wortlaut 50). Elle composait sa liste de mois de deux sources :
//  les mois des Einsaetze, et les mois des jours Buero valides (n°277). Jamais
//  des mois ou de l'ARGENT a ete COUPE.
//
//  Un homme absent tout septembre pendant qu'une tranche de Vorschuss se
//  coupait n'avait donc AUCUNE page pour septembre — et c'est le document
//  officiel, celui qu'on lui remet et qu'on archive. La retenue existe, elle
//  est au magasin, elle est sur sa fiche, et le seul papier qui la lui
//  explique ne la mentionne pas.
//
//  C'EST LA MEME PANNE QUE L'ECRAN A DEJA PAYEE, le 03.09 : « un mois qui ne
//  porte QUE de la retenue n'avait aucune ligne ou se poser » — 0,00 EUR
//  retenu au MOIS contre 300,00 EUR a l'ANNEE, le meme ecran repondant deux
//  fois, differemment. Le correctif de ce jour-la a introduit `abzugMonate`
//  pour l'ecran ; la serie PDF, voisine de vingt lignes, ne l'a pas recue.
//
//  CE BANC TIENT LES DEUX MOITIES :
//   · ①②③ — la MESURE du fait, par `maVerlauf` : sans `abzugMonate`, un mois
//     sans un seul Einsatz n'a pas de rangee ; avec, il en a une, et elle
//     porte le montant coupe. C'est pour cela que la liste des mois ne se
//     deduit PAS des Einsaetze.
//   · ④⑤ — la serie PDF nomme desormais la meme source. C'est un ecran, et la
//     maison ne monte ni jsdom ni testing-library (n°303) : la mesure se
//     prend a la source, sur la fonction `pdf` seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maVerlauf } from "../../../modules/lohn/logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

const NAME = "Anna Krause";
const SD = {
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } },
  zuschlaege: { regeln: [], feiertage: [] },
};
// Aout porte une Schicht, septembre RIEN — et c'est en septembre que la
// tranche de Vorschuss est coupee. Meme forme d'Einsatz que les bancs du
// module (`date` est une Date, `wirk` vient de `statusWirkung`).
const EINSAETZE = [{ id: "s-1", date: new Date(2026, 7, 10), name: NAME,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 480,
  uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") }];
const ABZUEGE = { "2026-09": 300 };
const abzuegeJeKey = (key) => ABZUEGE[String(key || "")] || 0;

const verlauf = (abzugMonate) => maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: {},
  name: NAME, periode: "monat", abzuegeJeKey, abzugMonate });

describe("S163-5 · un mois de pure retenue EXISTE, et les Einsaetze ne le disent pas", () => {
  it("① sans la liste des mois coupes, septembre n'a aucune rangee", () => {
    const v = verlauf(null);
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08"]);
  });

  it("② avec elle, septembre a sa rangee — et elle porte les 300 EUR", () => {
    const v = verlauf(["2026-09"]);
    const keys = v.rows.map((g) => g.key);
    expect(keys).toContain("2026-09");
    const sep = v.rows.find((g) => g.key === "2026-09");
    expect(sep.abzuege).toBe(300);
    expect(sep.n, "aucun Einsatz : c'est bien un mois de pure retenue").toBe(0);
    expect(sep.auszahlung, "trois cents euros DUS, pas verses").toBe(-300);
  });

  it("③ le mois qui porte DEJA des Einsaetze ne se duplique pas", () => {
    const v = verlauf(["2026-08", "2026-09"]);
    expect(v.rows.filter((g) => g.key === "2026-08")).toHaveLength(1);
  });
});

describe("S163-5 · la serie PDF puise a la meme source que l'ecran", () => {
  const ohneKommentar = (t) => t
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
  const LB = ohneKommentar(readFileSync(
    new URL("../../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8"));
  // La fonction `pdf` du Verlauf-MA : celle qui suit `const csv = () => {` du
  // MEME composant. La borne est la declaration SUIVANTE, pas une longueur.
  const fn = (() => {
    const csvVon = LB.lastIndexOf("const csv = () => {");
    const von = LB.indexOf("const pdf = async () => {", csvVon);
    expect(von, "la serie PDF du Verlauf-MA existe toujours").toBeGreaterThan(-1);
    const bis = LB.indexOf("\n  const ", von + 1);
    return LB.slice(von, bis > von ? bis : LB.length);
  })();

  it("④ `alleMonate` nomme les mois coupes", () => {
    const zeile = fn.slice(fn.indexOf("const alleMonate ="), fn.indexOf("const alleMonate =") + 220);
    expect(zeile, "la ligne existe").toContain("new Set");
    expect(zeile, "les trois sources : Einsaetze, Buero, et les mois coupes")
      .toMatch(/\.\.\.abzugMonate/);
    expect(zeile).toMatch(/\.\.\.bueroMonate/);
  });

  it("⑤ et c'est bien la liste du composant, pas une seconde fabrication", () => {
    // `abzugMonate` est construite une seule fois, au-dessus, a partir de
    // `abzugProMonat` — la carte que l'ecran du Verlauf lit deja.
    expect(LB).toMatch(/const abzugMonate = useMemo\(\(\) => \[\.\.\.abzugProMonat\.keys\(\)\]/);
    // Et aucune autre liste de mois coupes n'a ete inventee pour le PDF.
    expect((LB.match(/const abzugMonate\b/g) || []).length).toBe(1);
  });
});
