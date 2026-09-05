// ============================================================
//  05.09.2026 · BEFUND LNS-008 — LA LIGNE SUMME DU PDF ET DE L'EXCEL AVAIT
//  UNE COLONNE DE MOINS QUE L'EN-TÊTE.
//
//  Mesuré au banc VT-LNS (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, LNS-008) :
//
//      en-tête ... 11 · lignes ... 11 · pied ... 10   (PDF et Excel)
//
//  Material manquait au pied. À partir de cette colonne tout se décalait d'un
//  cran : sous Material s'affichait le total des Sonstige (2.700,00 € là où
//  1.600,00 € étaient dus), sous « davon Pauschal » les Kosten, sous Kosten le
//  Gewinn, et la colonne de marge du pied restait vide. Les LIGNES de données,
//  elles, étaient complètes : le décalage ne touchait que le total — donc
//  précisément la ligne qu'on lit pour VÉRIFIER le tableau. Le CSV, lui, était
//  juste : deux exports du même écran ne disaient pas le même total.
//
//  C'est le n°77 (« Material entrait dans le total et ne paraissait nulle
//  part ») réparé dans l'en-tête et dans les lignes, jamais dans le pied. Trois
//  voisines du même oubli : l'alignement du PDF, le format et les largeurs de
//  l'Excel comptaient eux aussi dix colonnes pour onze.
//
//  CE QUE CE BANC TIENT : les CINQ listes de ce tableau ont la même longueur.
//  C'est en n'en comptant qu'une qu'on laisse le trou se rouvrir — et il s'est
//  rouvert une fois déjà.
//
//  Le composant n'a pas de DOM ici : la donnée produite se lit à sa source,
//  comme le fait le banc VT-LNS.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rentabilitaetJeBaustelle } from "../logic.js";

/** Le corps de la vue Rentabilität — c'est elle qui compose PDF et Excel. */
const quelle = () => {
  const src = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");
  const i = src.indexOf("export function RentabilitaetTab");
  expect(i, "la vue doit exister").toBeGreaterThan(0);
  return src.slice(i, i + 9000);
};

/** Le nombre d'éléments de premier niveau d'un littéral de tableau. */
const felder = (src, start) => {
  expect(start, "l'ancre doit être trouvée").toBeGreaterThanOrEqual(0);
  let d = 0, n = 0, q = null, gesehen = false;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; gesehen = true; continue; }
    if (c === "[" || c === "(" || c === "{") { d++; if (d === 1) { n = 0; gesehen = false; } continue; }
    if (c === "]" || c === ")" || c === "}") { d--; if (d === 0) return gesehen || n ? n + 1 : 0; continue; }
    if (c === "," && d === 1) { n++; continue; }
    if (d === 1 && !/\s/.test(c)) gesehen = true;
  }
  return -1;
};

const pieds = (seg) => {
  let p = -1;
  const out = [];
  while ((p = seg.indexOf('summe: [tt("Summe")', p + 1)) !== -1) out.push(felder(seg, p));
  return out;
};

describe("LNS-008 · les cinq listes du tableau de rentabilité ont la même longueur", () => {
  it("① l'en-tête compte ses colonnes, et il en a onze", () => {
    expect(felder(quelle(), quelle().indexOf("const kopf = ["))).toBe(11);
  });

  it("② les DEUX exports premium composent chacun un pied — PDF et Excel", () => {
    expect(pieds(quelle())).toHaveLength(2);
  });

  it("③ chaque pied a exactement autant de cellules que l'en-tête", () => {
    const seg = quelle();
    const kopf = felder(seg, seg.indexOf("const kopf = ["));
    for (const p of pieds(seg)) expect(p).toBe(kopf);
  });

  it("④ les lignes de données aussi — elles l'étaient déjà, elles doivent le rester", () => {
    const seg = quelle();
    const kopf = felder(seg, seg.indexOf("const kopf = ["));
    const anker = seg.indexOf("zeilen: res.zeilen.map((r) => [");
    expect(felder(seg, anker + "zeilen: res.zeilen.map((r) => ".length)).toBe(kopf);
  });

  it("⑤ les trois voisines du même oubli : alignement PDF, format et largeurs Excel", () => {
    const seg = quelle();
    const kopf = felder(seg, seg.indexOf("const kopf = ["));
    expect(felder(seg, seg.indexOf("ausrichtung: [")), "alignement PDF").toBe(kopf);
    expect(felder(seg, seg.indexOf("format: [")), "format Excel").toBe(kopf);
    expect(felder(seg, seg.indexOf("breiten: [")), "largeurs Excel").toBe(kopf);
  });

  it("⑥ le pied porte bien un total par colonne du moteur — et Material n'est plus sauté", () => {
    // Ce que le pied doit pouvoir dire : le moteur produit un total pour chacune
    // des colonnes chiffrées, Material compris. Le défaut ne venait pas du
    // moteur — il venait du fait que la vue en oubliait un en chemin.
    const r = rentabilitaetJeBaustelle({
      einsaetze: [{ id: "e1", baustelle: "B01", kunde: "", anr: "",
        date: new Date("2026-03-02T12:00:00"), wi: 0, tag: 2, wirk: { zaehlt: true } }],
      lohnBy: {}, fuelBy: {}, erloes: { e1: 5000 },
      kostenPositionen: [
        { id: "k1", kategorie: "material", betrag: 1600, datum: "2026-03-10",
          baustelle: "B01", wirkung: "direkt", rhythmus: "einmalig", satzModus: "betrag" },
        { id: "k2", kategorie: "fremdleistung", betrag: 2700, datum: "2026-03-10",
          baustelle: "B01", wirkung: "direkt", rhythmus: "einmalig", satzModus: "betrag" },
      ],
      decisions: {}, periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00") });
    for (const champ of ["erloes", "lohn", "kraftstoff", "material", "sonstige",
      "pauschalUmlage", "kosten", "gewinn"])
      expect(typeof r.summe[champ], champ).toBe("number");
    expect(r.summe.material, "1.600,00 € dus sous Material").toBe(1600);
    expect(r.summe.sonstige, "…et 2.700,00 € sous Sonstige, pas sous Material").toBe(2700);
  });
});
