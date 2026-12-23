// ============================================================
//  BAU-E · 04.09.2026 — LES TROIS GESTES DU CIRCUIT LN SE DEMANDENT.
//
//  RÈGLE DE PROPRIETAIRE (04.09) : avant un acte TRÈS IMPORTANT, la boîte de la
//  maison demande « Bist du sicher ? » ; avant un acte IRRÉVERSIBLE elle dit
//  EN PLUS que c'est irréversible.
//
//  LA LIGNE DE PARTAGE, ET C'EST TOUT LE BANC :
//
//  · §F de l'audit du 04.09 — accepter / refuser un Leistungsnachweis est une
//    décision d'ARGENT prise d'un clic (le haken posé met une journée de
//    travail en paiement). Elle reçoit la question SANS le mot
//    d'irréversibilité : la porte de retour existe dans le MÊME fichier
//    (`mgmt.akzeptanzZurueck`), et pour le refus le Sakra corrige et redépose.
//
//  · `SakraLnBereich` — « entfernen » d'un upload est d'une AUTRE nature.
//    `lnRepository.entfernen` fait `delete neu[key]` puis `sSet`
//    (repository.js l. 162-164) : AUCUNE corbeille. Ce n'est pas le 🗑 du
//    LN-Management, qui met le fichier au Papierkorb et le rend. Une pièce
//    justificative de paie disparaît — le mot d'irréversibilité est dû, et le
//    mot à TAPER avec lui.
//
//  Lecture du TEXTE des composants (KETTE) : les deux écrans vivent derrière
//  `useState`/`useQuery` et ne se rendent pas hors de leur hôte. Ce qui est
//  tenu ici est l'ORDRE (question AVANT l'acte), le VOCABULAIRE (okLabel qui
//  nomme, mot d'irréversible présent ou absent selon le cas) et l'ABSENCE de
//  tout chemin direct restant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const KOMP = join(dirname(fileURLToPath(import.meta.url)), "..", "components");
const MGMT = lmvQuelle();
const SAKRA = readFileSync(join(KOMP, "SakraLnBereich.jsx"), "utf8");

const IRREVERSIBLE = /unwiderruflich|endgültig|nicht rückgängig/i;

/** Le corps d'une décision, de sa déclaration à son acte. */
const bloc = (src, decl, acte) => {
  const i = src.indexOf(decl);
  expect(i, `${decl} existe toujours`).toBeGreaterThan(0);
  const j = src.indexOf(acte, i);
  expect(j, `l'acte ${acte} suit toujours`).toBeGreaterThan(i);
  return src.slice(i, j);
};

// ============================================================
//  A · LN-Management — accepter
// ============================================================
describe("§F · « ✓ Akzeptieren » — la question avant le haken", () => {
  const b = () => bloc(MGMT, "const akzeptieren = async (e) => {", "await lauf(e, () => mgmt.akzeptieren(e));");

  it("`frage` est importée dans l'écran", () => {
    expect(MGMT).toContain('import { frage } from "../../../lib/frage.js";');
  });

  it("① la boîte NOMME l'objet : Baustelle · période · Sakra", () => {
    expect(b()).toContain('titel: tt("Nachweis akzeptieren?")');
    expect(b()).toContain("text: lnGegenstand(e)");
    const g = bloc(MGMT, "const lnGegenstand = (e) => {", "const akzeptieren =");
    expect(g, "la période du Nachweis, pas le seul jour de la carte (n°61)")
      .toContain("e.rec && e.rec.zeitraum");
    expect(g).toContain("return [e.title, periode, e.sakra");
  });

  it("② la garde « ouvrir avant de juger » passe AVANT la boîte", () => {
    const t = b();
    const garde = t.indexOf("if (mussOeffnen(e))");
    const boite = t.indexOf("await frage({");
    expect(garde).toBeGreaterThan(-1);
    expect(garde, "on ne demande pas de confirmer un acte déjà bloqué")
      .toBeLessThan(boite);
  });

  it("③ un « non » arrête tout — la boîte précède `mgmt.akzeptieren`", () => {
    expect(b()).toMatch(/if \(!await frage\(\{[\s\S]*?\}\)\) return;/);
    const i = MGMT.indexOf("const akzeptieren = async (e) => {");
    expect(MGMT.indexOf("await frage({", i)).toBeLessThan(MGMT.indexOf("await lauf(e, () => mgmt.akzeptieren(e));", i));
  });

  it("④ l'okLabel nomme l'acte (n°145), et la boîte porte la gravité", () => {
    expect(b()).toContain('okLabel: tt("Ja, akzeptieren")');
    expect(b()).toContain("gefahr: true");
  });

  it("⑤ PAS de mot d'irréversibilité — et la porte de retour existe", () => {
    expect(b(), "un LN accepté redevient examinable : le dire faux userait le mot vrai")
      .not.toMatch(IRREVERSIBLE);
    expect(b()).toContain('tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden.")');
    expect(MGMT, "`akzeptanzZurueck` justifie la phrase ci-dessus")
      .toContain("await lauf(e, () => mgmt.akzeptanzZurueck(e, zurueckGrund");
  });
});

// ============================================================
//  B · LN-Management — refuser
// ============================================================
describe("§F · « ✕ Ablehnen & benachrichtigen » — la question avant le refus", () => {
  const b = () => bloc(MGMT, "const ablehnenSenden = async (e) => {", "await lauf(e, () => mgmt.ablehnen(e,");

  it("① la boîte NOMME l'objet et le motif standardisé choisi", () => {
    expect(b()).toContain('titel: tt("Nachweis ablehnen?")');
    expect(b()).toContain("text: lnGegenstand(e)");
    expect(b()).toContain('`${tt("Ablehnungsgrund")}: ${tt(grundLabel(grundId))}`');
  });

  it("② la garde « ouvrir avant de juger » passe AVANT la boîte", () => {
    const t = b();
    expect(t.indexOf("if (mussOeffnen(e)")).toBeGreaterThan(-1);
    expect(t.indexOf("if (mussOeffnen(e)")).toBeLessThan(t.indexOf("await frage({"));
  });

  it("③ la note DÉJÀ écrite est rappelée ; sinon la boîte la demande (Pflicht)", () => {
    const t = b();
    expect(t).toContain("const schon = note.trim();");
    expect(t).toContain('schon ? `${tt("Notiz")}: „${schon}“` : ""');
    expect(t, "sans note à l'écran, le motif se saisit dans la boîte")
      .toContain("...(schon ? {} : { eingabe: {");
    expect(t).toContain("pflicht: true");
  });

  it("③bis la FORME de la réponse est lue selon `eingabe` (lib/frage.js l. 43)", () => {
    // Sans `eingabe`, `frage` rend un booléen ; avec, un `{ok,text}`. Lire la
    // mauvaise forme prendrait une annulation pour un « oui ».
    expect(b()).toContain("if (schon ? !antwort : !(antwort && antwort.ok)) return;");
    expect(MGMT).toContain('await lauf(e, () => mgmt.ablehnen(e, grundId, schon || String((antwort && antwort.text) || "").trim()));');   // REV-LN 1111 · P062-4 : l'acte passe par la marque « läuft » (réécrit aussi strict)
  });

  it("④ l'okLabel nomme l'acte (n°145)", () => {
    expect(b()).toContain('okLabel: tt("Ja, ablehnen")');
    expect(b()).toContain("gefahr: true");
  });

  it("⑤ PAS de mot d'irréversibilité — le Sakra corrige et redépose", () => {
    expect(b()).not.toMatch(IRREVERSIBLE);
    expect(b()).toContain('tt("Wer den Nachweis geschickt hat, wird benachrichtigt und kann ihn korrigiert neu hochladen.")');
  });
});

// ============================================================
//  C · LN-Management — aucun chemin direct, et rien de désarmé
// ============================================================
describe("§F · LN-Management — aucun chemin direct ne reste ouvert", () => {
  it("`mgmt.akzeptieren` et `mgmt.ablehnen` ne s'appellent QU'une fois chacun", () => {
    expect((MGMT.match(/mgmt\.akzeptieren\(/g) || []).length).toBe(1);
    expect((MGMT.match(/mgmt\.ablehnen\(/g) || []).length).toBe(1);
  });

  it("les deux boutons passent par les fonctions gardées", () => {
    expect(MGMT).toContain("onClick={() => akzeptieren(e)}");
    expect(MGMT).toContain("onClick={() => ablehnenSenden(e)}");
    expect(MGMT).not.toMatch(/onClick=\{\(\) => mgmt\.(akzeptieren|ablehnen)\(/);
  });

  it("le 🗑 « Datei löschen » garde SA question et SON Papierkorb", () => {
    // Poser une boîte à côté d'une autre ne doit pas désarmer la voisine.
    expect(MGMT).toContain("const dateiLoeschenFragen = async (e) => {");
    expect(MGMT).toContain('titel: tt("Datei löschen?")');
    expect(MGMT).toContain("onClick={() => dateiLoeschenFragen(e)}");
  });

  // 11.09.2026 (S38) — le cas épinglait la LIGNE, pas la RÈGLE : ajouter le
  // `title` du refus le faisait rougir alors que le verrou n'avait pas bougé
  // d'un signe. Il mesure désormais le couple `disabled` / `onClick` quelle
  // que soit la coupure de ligne, et exige EN PLUS le motif.
  it("le verrou « zuerst öffnen » n'est pas retiré des boutons", () => {
    // REV-LN 1111 · P062-4 : le verrou reste EN TÊTE de `disabled` ; s'y ajoute seulement la marque « läuft » (réécrit aussi strict)
    expect(MGMT).toMatch(/<button className="btn-mini green" disabled=\{mussOeffnen\(e\) \|\| entschLaeuft === e\.key\}[\s\S]{0,220}?onClick=\{\(\) => akzeptieren\(e\)\}>/);
    // A2-TERRAIN 23.12 : une pièce qui ne s'ouvre pas laisse ablehnen, jamais annehmen (a2-terrain-1223-ln-ziel)
    expect(MGMT).toMatch(/<button className="btn-mini red" disabled=\{\(mussOeffnen\(e\) && !nichtLesbar\(e\)\) \|\| entschLaeuft === e\.key\}[\s\S]{0,220}?onClick=\{\(\) => ablehnenStart\(e\)\}>/);
  });

  it("et les deux boutons disent le motif du verrou", () => {
    expect(MGMT.split(/title=\{mussOeffnen\(e\)(?: && !nichtLesbar\(e\))? \? tt\("zuerst öffnen"\) : ""\}/).length - 1).toBe(2);
  });
});

// ============================================================
//  D · Sakra — retirer un Nachweis : l'autre moitié de la règle
// ============================================================
describe("règle du 04.09 · « entfernen » — l'acte IRRÉVERSIBLE le DIT", () => {
  // 17.09.2026 — l'appel porte désormais le MOTIF saisi dans la boîte
  // (Gate Sweep ⑤ : un retrait de preuve dit pourquoi). Le bloc que ce banc
  // lit est le même, sa dernière ligne a juste un second argument.
  const b = () => bloc(SAKRA, "const zuruecknehmen = async (eintrag) => {", "await entfernen(eintrag,");

  it("`frage` est importée dans l'écran du Sakra", () => {
    expect(SAKRA).toContain('import { frage } from "../../../lib/frage.js";');
  });

  it("① la boîte NOMME le fichier qui part et la période qu'il couvre", () => {
    const t = b();
    expect(t).toContain('titel: tt("Nachweis-Datei wirklich entfernen?")');
    expect(t, "les noms des fichiers déposés").toContain("(eintrag.dateien || []).map((d) => d.fname)");
    expect(t, "la période du Nachweis").toContain("eintrag.rec && eintrag.rec.zeitraum");
  });

  it("② le verrou `nurLesen` (n°303) passe AVANT la boîte", () => {
    const t = b();
    expect(t.indexOf("if (nurLesen) return toast")).toBeGreaterThan(-1);
    expect(t.indexOf("if (nurLesen) return toast")).toBeLessThan(t.indexOf("await frage({"));
  });

  it("③ un « non » arrête tout — la boîte précède `entfernen`", () => {
    // 17.09.2026 — la boîte capture aussi le MOTIF (Gate Sweep ⑤). Elle rend
    // alors `{ ok, text }` et non plus un booléen : le « non » se lit sur
    // `ok`, et c'est toujours lui qui arrête tout avant `entfernen`.
    expect(b()).toMatch(/if \(!antwort \|\| !antwort\.ok\) return;/);
    // et la boîte vient bien AVANT ce refus : le bloc lu commence à la
    // déclaration et s'arrête à l'appel, la question est donc dedans.
    expect(b().indexOf("await frage({")).toBeGreaterThan(-1);
  });

  it("④ le mot d'irréversibilité EST là — le rec ne va dans aucune corbeille", () => {
    expect(b()).toContain('details: tt("Dieser Schritt ist unwiderruflich.")');
    expect(b(), "gravité : c'est une pièce de paie").toContain("gefahr: true");
  });

  it("⑤ un mot à TAPER — un doigt distrait sur un téléphone ne suffit pas", () => {
    expect(b()).toContain('wort: tt("LÖSCHEN")');
  });

  it("⑥ l'okLabel nomme l'acte (n°145)", () => {
    expect(b()).toContain('okLabel: tt("Ja, entfernen")');
  });

  it("⑦ aucun chemin direct : `entfernen` ne s'appelle QU'une fois", () => {
    expect((SAKRA.match(/await entfernen\(/g) || []).length).toBe(1);
    expect(SAKRA).toContain("onClick={() => zuruecknehmen(e)}");
    expect(SAKRA).not.toMatch(/onClick=\{\(\) => entfernen\(/);
  });
});
