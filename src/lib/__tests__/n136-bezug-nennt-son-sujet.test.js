// ============================================================
//  14.08 · DÉFAUT n°136 — LE JOURNAL DISAIT « b5df3f5b-b1f3-4ab9… ».
//
//  Mesuré au TEST 30, après avoir déroulé le circuit complet de Klärung
//  (Fall → Frage → Antwort → geklärt → für Lohn freigegeben). Le Verlauf
//  portait les trois transitions, avec acteur et vorher → nachher. Et pour
//  dire DE QUOI il s'agissait :
//
//      💶 Lohn · lohnklaerung freigegeben · Master · geklärt → freigegeben
//         b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa
//
//  Le sujet vivait dans `details: { name, monat, schicht }` — que l'afficheur
//  ne rend pas. `ref` ne portait que l'UUID.
//
//  TROISIÈME FOIS DANS CE PROJET : n°129 (la suppression ne nommait pas son
//  objet), n°134 première version (mon propre `details`), et celui-ci. Relevé
//  au moment de la correction : 38 émissions dans 7 fichiers passent un
//  identifiant nu — unterkunft (17), fahrgemeinschaft (12), entscheidungen,
//  material, verwaltung, klaerung, kraftstoff.
//
//  CORRIGÉ À LA LECTURE, pas aux 38 émissions. Le journal est append-only :
//  les 158 entrées déjà écrites portent cette forme, et aucune correction
//  d'émetteur ne les réparera. Une règle lue en un seul endroit ne peut pas
//  non plus être oubliée au trente-neuvième appel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bezugText, refText } from "../konsequenzen.js";

const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");

describe("n°136 · un UUID seul ne dit rien — on va chercher le sujet", () => {
  it("① le cas mesuré au TEST 30, tel qu'il s'affichera", () => {
    expect(bezugText({
      ref: "b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa",
      details: { name: "T4-MA-STORNO", monat: "2026-08", schicht: "T11-BAU-NACHTRAG" },
    })).toBe("Name: T4-MA-STORNO · Monat: 2026-08 · Schicht: T11-BAU-NACHTRAG · #b5df3f5b");
  });

  it("② l'identifiant reste — raccourci, pour retrouver le dossier", () => {
    expect(bezugText({ ref: "b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa", details: { name: "X" } }))
      .toMatch(/#b5df3f5b$/);
  });

  it("③ les identifiants courts de l'app comptent aussi (`5ohgwtc`)", () => {
    expect(bezugText({ ref: "5ohgwtc", details: { typ: "urlaub", name: "T14-MA-B" } }))
      .toBe("Art: urlaub · Name: T14-MA-B · #5ohgwtc");
  });
});

describe("n°136 · ce qui marchait déjà n'est pas cassé", () => {
  it("④ un `ref` objet : les noms du champ en allemand à l'écran, ceux d'origine pour la recherche", () => {
    const ref = { tag: "10.08-16.08.26", name: "Danel", schichtKey: "k1" };
    expect(refText(ref)).toBe("tag: 10.08-16.08.26 · name: Danel · schichtKey: k1");
    expect(bezugText({ ref })).toBe("Tag: 10.08-16.08.26 · Name: Danel · Schicht-Schlüssel: k1");
  });

  it("⑤ un `ref` en texte libre reste lisible tel quel", () => {
    expect(bezugText({ ref: "Baustelle Nord · KW 33" })).toBe("Baustelle Nord · KW 33");
  });

  it("⑥ sans `ref` ni `details`, rien — pas de ligne vide", () => {
    expect(bezugText({})).toBe("");
    expect(bezugText(null)).toBe("");
    expect(bezugText({ ref: null, details: null })).toBe("");
  });

  it("⑦ un UUID sans `details` exploitable rend l'identifiant, pas du vide", () => {
    expect(bezugText({ ref: "b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa" }))
      .toBe("b5df3f5b-b1f3-4ab9-8a80-6fb565d53daa");
  });
});

describe("n°136 · ce que `details` ne doit PAS déverser à l'écran", () => {
  it("⑧ `wirkung` reste au bloc « ➜ » qui sait le lire — pas ici", () => {
    const t = bezugText({ ref: "abc123", details: { name: "Y", wirkung: { betroffene: ["a", "b"] } } });
    expect(t).toBe("Name: Y · #abc123");
  });

  it("⑨ aucun objet n'est jeté en JSON dans la ligne du sujet", () => {
    const t = bezugText({ ref: "abc123", details: { name: "Y", tiefe: { x: 1 }, liste: [1, 2] } });
    expect(t).not.toMatch(/[{[]/);
    expect(t).toBe("Name: Y · #abc123");
  });

  it("⑩ les champs vides ne laissent pas de « clé:  » orphelin", () => {
    expect(bezugText({ ref: "abc123", details: { name: "Y", schicht: "", monat: null } }))
      .toBe("Name: Y · #abc123");
  });
});

describe("n°136 · l'écran ET l'export lisent la même règle", () => {
  it("⑪ la ligne du sujet passe par `bezugText`", () => {
    expect(VUE).toMatch(/\{bezugText\(e\) && <div className="fns vlf-ref">\{bezugText\(e\)\}<\/div>\}/);
  });

  it("⑫ la colonne « Bezug » du CSV aussi — elle sortait le même UUID", () => {
    // 05.09.2026 (verificateur) — BANC ADAPTE SUR SON MOTIF, JAMAIS SUR SA
    // REGLE. La regle est « la colonne Bezug du CSV passe par `bezugText(e)`,
    // plus jamais l'UUID nu » : elle est mesuree entiere, a sa place exacte,
    // juste apres `e.grund` et sous son commentaire n°136. Seule la FIN du
    // motif change : le scenario S18 a ajoute une colonne derriere elle (la
    // marque de la richtigstellung), donc `bezugText(e)` est desormais suivi
    // d'une virgule et non du crochet fermant.
    expect(VUE).toMatch(/personText\(e\.grund\),\n\s*\/\/ n°136[^\n]*\n\s*bezugText\(e\)[,\]]/);   // mod-verlauf 11.11 : même place, même règle ; le motif passe par personText (il ne sort plus « [object Object] »)
  });
});
