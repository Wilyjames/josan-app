// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — CONSTRUCTION D.
//  « AVANT UN ACTE TRÈS IMPORTANT, ON DEMANDE SI LA PERSONNE EST SÛRE. »
//
//  Règle de le propriétaire du 04.09.2026 (13 h 30), audit
//  `docs/AUTOPILOT/V10/RUNDEN/audit-bestaetigung-kacheln-2026-09-04.md` :
//
//    A1-7  `DurchfuehrungBoard.jsx` — « ✓ Speichern & Mitarbeiter
//          informieren » (Nicht durchgeführt) : RIEN DU TOUT. Le label du
//          champ dit lui-même « die Schicht wird nicht vergütet », et le
//          geste partait sur un clic.
//    A1-8  `DurchfuehrungBoard.jsx` — « ↩ Feststellung zurücknehmen » :
//          RIEN DU TOUT. Défait un constat déjà tranché, donc une décision
//          de paie déjà prise. Motif obligatoire + `gefahr:true`.
//    A2-24 `PraesenzKontrolle.jsx` — « 🔒 Kontrolle abschließen » : la boîte
//          existait, la PHRASE manquait. Le commentaire du fichier dit
//          lui-même de ces heures qu'« elles portent l'argent ».
//
//  Et l'audit des champs du même jour :
//    · `DurchfuehrungBoard.jsx:487/507` — `rows={3}` à la main (le composant
//      `StabilesFeld` passe `rows` à sa textarea ; R2 donne la hauteur, le
//      `rows` reste son contrat).
//    · `PraesenzKontrolle.jsx:250/252` — « Ist von » / « Ist bis » : deux
//      champs voisins que seul un texte fantôme distinguait.
//
//  POURQUOI CE BANC LIT LE TEXTE DES SOURCES. Les deux écrans montent sur
//  `useQuery` (react-query) et sur quatre repositories : un rendu serveur
//  n'atteindrait ni le formulaire d'absence (ouvert par un clic) ni le
//  bouton de reprise (visible seulement sur une ligne déjà constatée). Ce
//  qu'il faut prouver — LA QUESTION EST POSÉE AVANT L'ACTE — se lit à
//  l'endroit exact où l'ordre des deux lignes se décide.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/durchfuehrung/components", rel), "utf8");

const BOARD = lies("DurchfuehrungBoard.jsx");
const PKX = lies("PraesenzKontrolle.jsx");

/** Le corps d'une fonction fléchée nommée, accolades équilibrées. */
function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

describe("DURCHFÜHRUNG · A1-7 — un « nicht durchgeführt » se demande avant de se faire", () => {
  const k = korpus(BOARD, "const ausfallSpeichern = async (z) => {");

  it("la fonction existe et porte bien les deux lignes qui nous intéressent", () => {
    expect(k, "ausfallSpeichern introuvable — le banc regarderait dans le vide").not.toBe("");
    expect(k).toContain('setze(z, "nicht_durchgefuehrt"');
  });

  it("LA QUESTION EST POSÉE AVANT L'ACTE, pas après", () => {
    const iFrage = k.indexOf("await frage({");
    const iAkt = k.indexOf('setze(z, "nicht_durchgefuehrt"');
    expect(iFrage, "aucune frage() dans ausfallSpeichern").toBeGreaterThan(-1);
    expect(iFrage, "une boîte posée APRÈS l'acte ne garde rien")
      .toBeLessThan(iAkt);
    expect(k, "sans `eingabe`, frage() rend un BOOLÉEN : `if (!await frage(…)) return;`")
      .toMatch(/if\s*\(!await frage\(\{[\s\S]*?\}\)\)\s*return;/);
  });

  it("la boîte est ROUGE, nomme son acte, et dit ce qui est perdu", () => {
    expect(k).toContain("gefahr: true");
    // n°145 : sans okLabel, la boîte propose « OK, löschen » — un acte
    // imaginaire. Ici elle nomme le sien.
    expect(k).toMatch(/okLabel:\s*tt\("Nicht durchgeführt festhalten"\)/);
    expect(k).toContain('tt("Die Schicht wird nicht vergütet. Der Mitarbeiter wird benachrichtigt.")');
  });

  it("elle NOMME l'objet : la personne, le jour, le chantier", () => {
    expect(k).toMatch(/text:\s*zeileText\(z\)/);
    expect(BOARD, "zeileText porte le nom, le jour et la Baustelle")
      .toMatch(/zeileText = \(z\) => `\$\{z\.name\}[\s\S]{0,200}z\.baustelle/);
  });

  it("elle NE PROMET PAS l'irréversible — « Feststellung zurücknehmen » existe", () => {
    // Surpromettre use le mot là où il compte vraiment (audit §0.2). On lit
    // l'ARGUMENT de la boîte, pas le commentaire qui explique pourquoi il n'y
    // est pas.
    const arg = k.slice(k.indexOf("await frage({"), k.indexOf("})) return;"));
    expect(arg).not.toMatch(/unwiderruflich|endgültig|kann nicht rückgängig/);
  });
});

describe("DURCHFÜHRUNG · A1-8 — reprendre un constat défait une décision de paie", () => {
  const k = korpus(BOARD, "const feststellungZuruecknehmen = async (z) => {");

  it("le bouton « ↩ Feststellung zurücknehmen » passe par la fonction gardée", () => {
    expect(k, "feststellungZuruecknehmen introuvable").not.toBe("");
    expect(BOARD, "le bouton n'appelle plus setze(z, \"offen\") en direct")
      .toMatch(/onClick=\{\(\) => feststellungZuruecknehmen\(z\)\}/);
    const bouton = BOARD.slice(BOARD.indexOf('↩ {tt("Feststellung zurücknehmen")}') - 400);
    expect(bouton.slice(0, 400)).not.toMatch(/onClick=\{\(\) => setze\(z, "offen"\)\}/);
  });

  it("LA QUESTION EST POSÉE AVANT L'ACTE, avec MOTIF OBLIGATOIRE", () => {
    const iFrage = k.indexOf("await frage({");
    const iAkt = k.indexOf('setze(z, "offen"');
    expect(iFrage).toBeGreaterThan(-1);
    expect(iFrage).toBeLessThan(iAkt);
    expect(k).toMatch(/eingabe:\s*\{[^}]*pflicht:\s*true/);
    expect(k).toContain("gefahr: true");
    expect(k).toMatch(/okLabel:\s*tt\("Feststellung zurücknehmen"\)/);
  });

  it("AVEC `eingabe`, la réponse est un OBJET : on lit `a.ok`, jamais le booléen", () => {
    // Piège documenté dans lib/frage.js : un texte facultatif laissé vide vaut
    // "", qui est faux — `if (!await frage(…))` lirait une annulation là où la
    // personne a dit oui.
    expect(k).toMatch(/if\s*\(!a\.ok\)\s*return;/);
    expect(k, "et le motif saisi part au Verlauf avec le geste")
      .toMatch(/setze\(z, "offen", \{ notiz: a\.text\.trim\(\) \}\)/);
  });
});

describe("PRÄSENZ-KONTROLLE · A2-24 — la clôture dit enfin ce qu'elle ferme", () => {
  const k = korpus(PKX, "const entscheiden = async (g, status) => {");

  it("« Kontrolle abschließen? » porte la phrase — et elle est honnête", () => {
    const i = k.indexOf('titel: tt("Kontrolle abschließen?")');
    expect(i, "la boîte de clôture existe toujours").toBeGreaterThan(-1);
    const boite = k.slice(i, k.indexOf("});", i) + 3);
    // L'un des trois mots de l'audit §0.2.
    expect(boite).toMatch(/endgültig/);
    // …mais sous condition : « ↩ wieder öffnen » existe dans le même écran.
    // Un texte qui mentirait sur la porte de retour serait le défaut A2-25
    // (Werksreset) à l'envers.
    expect(boite).toContain("Ohne ausdrückliches Wiederöffnen");
    expect(PKX, "et cette porte de retour est bien là")
      .toContain('tt("↩ wieder öffnen")');
  });

  it("elle dit CE QUI EST VERROUILLÉ : les Ist-Zeiten qui partent au Lohn", () => {
    const i = k.indexOf('titel: tt("Kontrolle abschließen?")');
    const boite = k.slice(i, k.indexOf("});", i) + 3);
    expect(boite).toContain("Ist-Zeiten");
    expect(boite).toContain("Lohn");
  });

  it("le `gefahr:false` explicite tombe — §0.1 : sur un acte qui ferme de l'argent, c'est un vrai manque", () => {
    const i = k.indexOf('titel: tt("Kontrolle abschließen?")');
    const boite = k.slice(i, k.indexOf("});", i) + 3);
    expect(boite).toContain("gefahr: true");
    expect(boite).not.toContain("gefahr: false");
  });

  it("et elle nomme son acte (n°145)", () => {
    const i = k.indexOf('titel: tt("Kontrolle abschließen?")');
    expect(k.slice(i, k.indexOf("});", i) + 3)).toMatch(/okLabel:\s*tt\("Kontrolle abschließen"\)/);
  });
});

describe("DURCHFÜHRUNG · les champs de l'audit du 04.09", () => {
  it("les deux motifs multilignes ont leurs TROIS lignes (audit des champs, B)", () => {
    expect(BOARD, "motif de correction d'un mois clos")
      .toMatch(/StabilesFeld mehrzeilig className="inp" rows=\{3\} value=\{korrGrund\}/);
    expect(BOARD, "note sur une absence")
      .toMatch(/StabilesFeld mehrzeilig className="inp" rows=\{3\} value=\{notiz\}/);
    expect(BOARD, "plus aucun rows={2} sur un StabilesFeld de cet écran")
      .not.toMatch(/StabilesFeld mehrzeilig[^/]*rows=\{2\}/);
  });

  it("« Ist von » et « Ist bis » portent leur étiquette, pas seulement un fantôme", () => {
    // Le placeholder disparaît à la frappe : deux champs voisins redeviennent
    // alors indistinguables, y compris pour un lecteur d'écran.
    expect(PKX).toMatch(/aria-label=\{tt\("Ist von"\)\}/);
    expect(PKX).toMatch(/aria-label=\{tt\("Ist bis"\)\}/);
    // Et la classe de la maison ne bouge pas : R4 leur rend leur hauteur.
    expect(PKX).toMatch(/className="inp mini" placeholder=\{tt\("Ist von"\)\}/);
  });
});
