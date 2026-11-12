// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde des audits, territoire D).
//
//  RÈGLES DE LE PROPRIÉTAIRE, 04.09.2026 13 h 30 :
//    (1) avant un acte irréversible ou très important, la boîte demande
//        « Bist du sicher ? » ET DIT que c'est irréversible ;
//    (2) toute tuile qui résume un objet s'OUVRE ;
//    (4) tout texte tient dans son cadre (on tronque, donc on donne le `title`).
//
//  CE QUI ÉTAIT MESURÉ, dans CE fichier (audit-bestaetigung-kacheln) :
//    · A2-11 `delLn` — `frage({ titel })` réduit au titre seul, alors que
//      `delFoto`, 50 lignes plus haut dans le MÊME fichier, montre le modèle
//      complet (motif + Papierkorb nommé) ;
//    · A2-12 `delRechnung` — idem, sur de L'ARGENT : `rechnungRepository`
//      n'a aucune corbeille (audit §0.3) ;
//    · A2-13 `delTankbeleg` — idem, alors que la branche `direkt` DÉTRUIT le
//      fichier et l'autre se contente de détacher : une seule phrase pour
//      deux gestes opposés ;
//    · C-11 la ligne 🧾 Rechnung, seule ligne muette d'un bloc où LN et
//      Tankbeleg ont chacun leur « 📎 öffnen » ;
//    · C-12 la ligne 🏠 Unterkunft, pur résumé sans lien.
//  Et (audit-felder) le « Betrag (€) » du Tankbeleg en `width:110` avec les
//  chiffres calés à gauche ; (audit-textrahmen) la note de photo tronquée
//  sans `title`.
//
//  Ce banc LIT LE CODE : le Postfach exige des hooks (react-query, sidecars,
//  fichiers) qu'un rendu serveur ne peut pas honorer pour ces branches.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";

const src = fs.readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");

/** Le corps d'une fonction `const nom = async (…) => { … }` jusqu'au `const`
 *  suivant : on mesure la boîte de CE geste, pas celle du voisin. */
function corps(nom) {
  const i = src.indexOf(`const ${nom} = async`);
  expect(i, `la fonction \`${nom}\` existe toujours`).toBeGreaterThan(0);
  const j = src.indexOf("\n  const ", i + 10);
  return src.slice(i, j > 0 ? j : i + 2600);
}

/** Les trois phrases qui valent « irréversible » (audit §0.2). */
const UNWIDERRUFLICH = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/;

describe("A2-11 · « LN entfernen » dit ce qu'on perd et ce qui revient", () => {
  const c = corps("delLn");

  it("① la boîte porte un texte, un détail, un motif obligatoire et un okLabel", () => {
    expect(c, "la boîte ne peut plus se réduire à son titre").toMatch(/details:\s*tt\(/);
    expect(c).toMatch(/eingabe:\s*\{\s*label:.*pflicht:\s*true/);
    expect(c).toContain('okLabel: tt("Ja, LN entfernen")');
  });

  it("② elle NOMME l'objet et le nombre de pièces concernées", () => {
    expect(c).toContain("kasten.title");
    expect(c).toMatch(/zuLoeschen\.length/);
  });

  it("③ elle promet le Papierkorb, PAS l'irréversible — parce qu'il y en a un", () => {
    // `lnManagementRepository.dateiLoeschen` range au Papierkorb (audit §0.3) :
    // annoncer une destruction serait un mensonge, dans l'autre sens.
    expect(c).toContain("Papierkorb");
    const details = c.slice(c.indexOf("details:"), c.indexOf("eingabe:"));
    expect(details, "aucune promesse d'irréversible sur une corbeille")
      .not.toMatch(UNWIDERRUFLICH);
  });

  it("④ la question précède l'acte, et le motif voyage jusqu'à la porte", () => {
    expect(c.indexOf("await frage({")).toBeLessThan(c.indexOf("dateiLoeschen"));
    expect(c).toMatch(/if \(!a \|\| !a\.ok\) return;/);
    expect(c, "un motif obligatoire qui n'atteint pas la porte est un péage")
      .toMatch(/grund:\s*\(a\.text \|\| ""\)\.trim\(\)/);
  });
});

describe("A2-12 · la Rechnung : de l'argent, donc la phrase entière", () => {
  const c = corps("delRechnung");

  it("⑤ « Bist du sicher ? » ET le mot d'irréversible", () => {
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c, "aucune corbeille derrière `rechnungRepository.aufheben`").toMatch(UNWIDERRUFLICH);
    expect(c).toContain('okLabel: tt("Ja, Zuordnung entfernen")');
  });

  it("⑥ elle nomme la Baustelle, le numéro ET le montant", () => {
    expect(c).toContain("kasten.title");
    expect(c).toMatch(/const nrn =/);
    expect(c).toMatch(/const summe = rechnungen\.reduce/);
    expect(c, "le montant doit atteindre le texte de la boîte").toMatch(/eurG\(summe\)/);   // décision le propriétaire 10.11 (écrans M6) : par le formateur du profil
  });

  it("⑦ la boîte précède l'appel à la porte", () => {
    expect(c.indexOf("await frage({")).toBeLessThan(c.indexOf("rechnungRepository.aufheben"));
  });
});

describe("A2-13 · le Tankbeleg : deux gestes, deux phrases", () => {
  const c = corps("delTankbeleg");

  it("⑧ la boîte distingue le Beleg détruit du Beleg simplement détaché", () => {
    expect(c).toMatch(/const direkt = !!\(belegVor && belegVor\.direkt\)/);
    expect(c, "les deux branches doivent avoir chacune leur détail").toMatch(/details:\s*direkt\s*\n?\s*\?/);
    expect(c).toContain('okLabel: direkt ? tt("Ja, Beleg löschen") : tt("Ja, Zuordnung aufheben")');
  });

  // ------------------------------------------------------------
  //  n°436 (11.09.2026) — CETTE MESURE A FIGÉ UNE PRÉMISSE QUE LE CODE AVAIT
  //  DÉMENTIE LE JOUR MÊME.
  //
  //  Écrite le 04.09 au matin, elle EXIGEAIT le mot « unwiderruflich » sur la
  //  branche `direkt`, parce qu'à cette heure-là `tankbelegDirektLoeschen`
  //  était un `filter` sec. Le même 04.09, la corbeille du Tankbeleg est
  //  entrée dans cette porte (kraftstoff/repository.js : `geloescht` +
  //  `deletedAt` + `tankbelegPapierkorb` + `tankbelegWiederherstellen`). Le
  //  banc a donc continué d'EXIGER une phrase devenue fausse — et il aurait
  //  rougi contre la correction, ce qui est le contraire de son métier.
  //
  //  Ce qui reste vrai, et ce qu'il mesure maintenant : aucune des deux
  //  branches ne prononce l'irréversible, puisque AUCUNE des deux ne détruit
  //  quoi que ce soit (n°430) ; et la branche `direkt` nomme la corbeille où
  //  la pièce se retrouve, l'autre nomme ce qu'elle laisse intact.
  // ------------------------------------------------------------
  it("⑨ aucune branche ne promet l'irréversible — aucune des deux ne détruit", () => {
    const d = c.slice(c.indexOf("details:"), c.indexOf("okLabel:"));
    const [branche1, branche2] = d.split(/\n\s*:\s*tt\(/);
    expect(branche1, "le Beleg direkt va au Papierkorb, il n'est pas détruit").not.toMatch(UNWIDERRUFLICH);
    expect(branche1, "la branche `direkt` doit nommer la corbeille").toMatch(/Papierkorb/);
    expect(branche2, "détacher n'est pas détruire — ne pas surpromettre").not.toMatch(UNWIDERRUFLICH);
  });

  it("⑩ elle nomme la personne et le montant du Beleg", () => {
    expect(c).toContain("b.maName");
    expect(c).toContain("eurG(b.belegBetrag)");   // décision le propriétaire 10.11 (écrans M6) : par le formateur du profil
    expect(c.indexOf("await frage({")).toBeLessThan(c.indexOf("tankbelegAufheben"));
  });
});

describe("C-11 / C-12 · les deux tuiles muettes s'ouvrent", () => {
  it("⑪ la ligne 🧾 Rechnung s'ouvre — au clic ET au clavier", () => {
    // `klickbar` (koordination/logic.js) porte role=button, tabIndex, Enter
    // et Espace : une porte à la souris seule n'est pas une porte.
    expect(src).toContain('import { klickbar } from "../../koordination/logic.js"');
    expect(src).toMatch(/className="drow klickbar" title=\{tt\("Rechnung öffnen"\)\}/);
    expect(src, "les DEUX listes de factures — registre et « manuell erfasst »")
      .toMatch(/klickbar\(\(\) => reLesen\(r, hk, dmit, false\)\)/);
    expect(src).toMatch(/klickbar\(\(\) => reLesen\(r, hk, \[\], true\)\)/);
  });

  it("⑫ la boîte de lecture est une lecture : « Schließen » des deux côtés", () => {
    const c = src.slice(src.indexOf("const reLesen ="), src.indexOf("const ukOeffnen ="));
    expect(c).toMatch(/gefahr:\s*false/);
    expect(c).toContain('okLabel: tt("Schließen"), abbrechenLabel: tt("Schließen")');
    for (const feld of ["Rechnungs-Nr.", "A-Nr.", "Kunde", "Betrag", "Status"])
      expect(c, `la boîte doit dire ${feld}`).toContain(feld);
  });

  it("⑬ la ligne 🏠 Unterkunft mène à l'écran où l'objet vit, sinon à sa fiche", () => {
    const c = src.slice(src.indexOf("const ukOeffnen ="), src.indexOf("// ---- Suppression"));
    expect(c, "quand le montage donne une navigation, on y va")
      .toContain('props.goto("unterkunft", { haus: u.id })');
    expect(c, "et sinon la tuile répond quand même").toContain('okLabel: tt("Schließen")');
    expect(src).toMatch(/className="drow klickbar" title=\{tt\("Unterkunft öffnen"\)\}/);
  });
});

describe("audit des champs et des cadres", () => {
  it("⑭ le « Betrag (€) » du Tankbeleg porte les classes de la maison", () => {
    expect(src).toContain('<input className="inp num w-betrag" inputMode="decimal"');
    expect(src, "plus de largeur en px réinventée sur ce champ").not.toContain("style={{ width: 110 }}");
  });

  it("⑮ la note de photo tronquée donne son texte entier au survol", () => {
    // 04.09.2026, ronde RESPONSIVE — la vignette portait sa taille en px DANS
    // le JSX (120x84, trois `maxWidth: 120`). Elle vit maintenant dans
    // `.pf-foto` / `.pf-foto-n` ; le FAIT jugé ici n'a pas bougé : la note
    // reste tronquée à l'écran, et son texte entier reste au survol.
    const i = src.indexOf("{note && <span className=\"fns pf-foto-n\"");
    expect(i, "la note de photo est toujours rendue").toBeGreaterThan(0);
    expect(bisElementende(src, i)).toContain("title={note}");
    expect(src, "plus une seule largeur de vignette en px dans le JSX")
      .not.toMatch(/style=\{\{ maxWidth: 120/);
  });
});
