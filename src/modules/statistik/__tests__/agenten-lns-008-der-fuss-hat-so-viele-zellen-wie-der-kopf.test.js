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
//  06.09.2026 (ordre de le propriétaire, 03 h 35 · « le tableau des Kosten ») — IL EN
//  MANQUAIT UN SIXIÈME : L'ÉCRAN. Le banc tenait les deux exports et laissait
//  le HTML libre de se décaler, alors que c'est l'écran qu'on regarde pour
//  vérifier les exports. Les tests ⑦ et ⑧ le comptent à leur tour, et ⑧
//  vérifie que le pied nomme les mêmes colonnes que le corps, dans l'ordre.
//
//  Le composant n'a pas de DOM ici : la donnée produite se lit à sa source,
//  comme le fait le banc VT-LNS.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rentabilitaetJeBaustelle } from "../logic.js";

/** Le corps de la vue Rentabilität — c'est elle qui compose PDF et Excel.
 *
 *  ============================================================
 *  BUGS-947 — CETTE FENETRE FAISAIT 9 000 CARACTERES, EN DUR.
 *
 *  Elle a rougi sur une correction REUSSIE : un bloc de commentaire ajoute
 *  au-dessus des exports (la raison mesuree du correctif n 437) a pousse
 *  `format: [` a +9 148 et `breiten: [` a +9 256 du debut de la vue —
 *  hors fenetre. Les ancres existaient toujours, a leur place, avec le bon
 *  contenu : seule la DISTANCE avait change. Les cas ② et ⑤ ont donc
 *  annonce « un pied au lieu de deux » et « ancre introuvable » pour du
 *  texte explicatif.
 *
 *  C'est la troisieme forme de la meme erreur rencontree dans la journee,
 *  et la plus discrete : un temoin qui ancre un NUMERO DE LIGNE rougit
 *  quand une correction deplace ; un temoin qui ancre une ORTHOGRAPHE se
 *  tait quand une correction soigne ; un temoin qui ancre une FENETRE
 *  D'OCTETS rougit quand une correction EXPLIQUE. Les trois mesurent
 *  l'adresse d'une preuve au lieu de la preuve.
 *
 *  La fenetre va donc desormais jusqu'au bout de la vue (il n'y a pas
 *  d'`export function` apres elle dans ce fichier). Rien ne s'y perd, et
 *  rien ne s'y ajoute en trop : les cas de ce banc le verifient
 *  eux-memes — ② compte EXACTEMENT deux pieds, et ③ leur impose la
 *  longueur de l'en-tete. Une fenetre trop large se verrait la.
 *  ============================================================ */
const quelle = () => {
  const src = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");
  const i = src.indexOf("export function RentabilitaetTab");
  expect(i, "la vue doit exister").toBeGreaterThan(0);
  const j = src.indexOf("\nexport function ", i + 1);
  return src.slice(i, j > 0 ? j : src.length);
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
  it("① l'en-tête compte ses colonnes, et il en a douze (R3.4 S2 : + Unterkunft)", () => {
    expect(felder(quelle(), quelle().indexOf("const kopf = ["))).toBe(12);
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

  // ============================================================
  //  06.09.2026 · ORDRE DE LE PROPRIÉTAIRE (03 h 35) — « le tableau des Kosten ».
  //  LE BANC SE RESSERRE : il ne mesurait que les DEUX EXPORTS. Le troisième
  //  lecteur du même tableau — l'ÉCRAN — n'était compté nulle part, alors que
  //  c'est lui qu'on regarde pour vérifier les deux autres. Le décalage
  //  réparé au PDF pouvait donc se rouvrir en HTML sans un seul rouge.
  //
  //  L'écran porte UNE colonne de plus que les exports : celle des gestes
  //  (« Analysieren / Details »), qui ne s'imprime pas et n'a rien à
  //  totaliser. Le banc la nomme au lieu de la subir.
  // ============================================================
  /** Le tableau HTML de la Rentabilität, du <thead> au </table>. */
  const tabelle = () => {
    const src = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf("export function RentabilitaetTab");
    const a = src.indexOf("<thead>", i);
    const z = src.indexOf("</table>", a);
    expect(a, "le tableau de l'écran doit exister").toBeGreaterThan(i);
    // Les commentaires JSX de la maison sont longs et contiennent des
    // exemples de balisage : ils ne comptent pas comme des cellules.
    return src.slice(a, z).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  };
  const zellen = (frag, marque) => (frag.match(new RegExp(`<${marque}\\b`, "g")) || []).length;
  const KOPF = 12;   // Baustelle · Kunde · Erlös · Lohn · Kraftstoff · Material
                     // · Unterkunft (R3.4 S2) · Sonstige · Pauschal · Kosten · Gewinn · Marge
  const GESTE = 1;   // la colonne des boutons — no-print, rien à additionner

  it("⑦ l'ÉCRAN : en-tête, corps et pied portent les mêmes onze cellules (+ celle des gestes)", () => {
    const t = tabelle();
    const part = (o, f) => t.slice(t.indexOf(o), t.indexOf(f));
    expect(zellen(part("<thead>", "</thead>"), "th"), "en-tête").toBe(KOPF + GESTE);
    expect(zellen(part("<tbody>", "</tbody>"), "td"), "ligne de données").toBe(KOPF + GESTE);
    expect(zellen(part("<tfoot>", "</tfoot>"), "td"), "pied Summe").toBe(KOPF + GESTE);
  });

  it("⑧ colonne par colonne : le pied nomme les mêmes étiquettes que le corps", () => {
    const t = tabelle();
    const lbl = (o, f) => [...t.slice(t.indexOf(o), t.indexOf(f))
      .matchAll(/data-lbl=\{tt\("([^"]+)"\)\}/g)].map((m) => m[1]);
    const corps = lbl("<tbody>", "</tbody>");
    const fuss = lbl("<tfoot>", "</tfoot>");
    // Le pied ouvre par « Summe » là où le corps ouvre par « Baustelle », et
    // laisse « Kunde » vide : les neuf suivantes doivent coïncider, dans
    // l'ordre. C'est exactement le décalage d'un cran qu'a montré LNS-008.
    expect(corps[0]).toBe("Baustelle");
    expect(fuss[0]).toBe("Summe");
    expect(corps.slice(2)).toEqual(fuss.slice(1));
  });
});
