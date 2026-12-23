// ============================================================
//  04.09.2026 · RONDE DES AUDITS — BANC DE CONSTRUCTION · PROJEKTE
//
//  ① LE « × » QUI DÉPLAÇAIT UN BUDGET SANS UN MOT (audit A1-13,
//     ProjekteBereich.jsx:503 et :506). Les deux croix de « BAUSTELLEN DES
//     PROJEKTS » appelaient `sollSetzen` EN DIRECT. Ce n'est pas un
//     affichage : `projektIst` et `budgetStand` lisent CETTE liste — les
//     Erlöse et les coûts de la Zuordnung retirée cessent aussitôt de
//     compter. La doctrine du 04.09 nomme « Zuordnung » mot pour mot.
//     Question due, mot d'irréversibilité NON (on ré-attache juste en
//     dessous — leçon n°125 : on ne promet pas une perte qui n'a pas lieu).
//
//  ② DÉCISION DE LA SESSION (audit §F) — les décisions non destructrices
//     mais IMPORTANTES, prises d'un clic direct avec motif, reçoivent aussi
//     « Bist du sicher ? ». Trois `.btn-ghost sm` alignés décident ici des
//     milliers d'euros : « genehmigt » fait entrer le Nachtrag dans l'Erlös
//     du projet (§9.3), « abgelehnt » l'en retire, « abgerechnet » ferme la
//     ligne. L'objet ET le montant sont nommés. Le mot d'irréversibilité
//     n'est dû qu'à « abgerechnet » : c'est le seul statut d'où
//     `NACHTRAG_UEBERGANG` (nachtrag.js:145) ne repart nulle part.
//
//  ③ A2-37 — la boîte de suppression du Projekt était « la plus proche de
//     la conformité de toute l'app : il manque littéralement une phrase ».
//
//  ④ Le champ « Grund der Entscheidung » n'avait AUCUNE className (audit
//     des champs, « le plus grave du territoire »), et la jauge de budget
//     tronquait son chiffre sans `title` (audit des cadres, point 7).
//
//  Le rendu de l'écran demande des hooks et un QueryClient : l'ordre « la
//  boîte AVANT l'acte » se lit donc dans le TEXTE de la source, comme le
//  font déjà n°145 et n°158. La jauge, elle, est un composant pur : elle
//  se rend vraiment.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const FICHIER = path.resolve(process.cwd(),
  "src/modules/projekte/components/ProjekteBereich.jsx");
const SRC = fs.readFileSync(FICHIER, "utf8");

/** Les trois phrases qui valent « irréversible » (audit §0.2). */
const UNWIDERRUFLICH = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

/** Le corps d'une fonction déclarée `const <nom> = async (…) => {`, jusqu'au
 *  prochain `const … = async` — assez pour lire un ordre d'appels. */
function bloc(depuis, jusqu) {
  const i = SRC.indexOf(depuis);
  expect(i, `le bloc « ${depuis} » a disparu`).toBeGreaterThan(0);
  const j = SRC.indexOf(jusqu, i);
  return SRC.slice(i, j > i ? j : i + 4000);
}

// ------------------------------------------------------------
//  ① LE RETRAIT D'UNE ZUORDNUNG
// ------------------------------------------------------------
describe("A1-13 · retirer une A-Nr / une Baustelle du Projekt se demande", () => {
  // La borne est le commentaire du n°123 : `projektLoeschen` vit juste
  // après, et SA boîte porte le mot d'irréversibilité — la lire ici
  // rendrait le dernier test vert pour la mauvaise raison.
  const fn = bloc("const zuordnungEntfernen = async", "/** n°123 — la porte de sortie");

  it("les deux croix passent par la boîte — plus aucune n'appelle `sollSetzen` en direct", () => {
    expect(SRC).toMatch(/onClick=\{\(\) => zuordnungEntfernen\("A-Nr", a,/);
    expect(SRC).toMatch(/onClick=\{\(\) => zuordnungEntfernen\("Baustelle", n,/);
    expect(SRC, "une croix appelle encore la porte sans rien demander")
      .not.toMatch(/onClick=\{\(\) => sollSetzen\(\{ anrs:/);
    expect(SRC).not.toMatch(/onClick=\{\(\) => sollSetzen\(\{ baustellen:/);
  });

  it("la boîte vient AVANT l'écriture", () => {
    const iFrage = fn.indexOf("await frage({");
    const iTuer = fn.indexOf("await sollSetzen(patch)");
    expect(iFrage).toBeGreaterThan(0);
    expect(iTuer, "l'écriture a disparu").toBeGreaterThan(0);
    expect(iFrage, "le budget bougerait avant la question").toBeLessThan(iTuer);
  });

  it("sans `eingabe`, `frage()` rend un BOOLÉEN — la garde est `if (!a) return`", () => {
    // `a.ok` sur un booléen est `undefined` : la garde laisserait tout passer.
    expect(fn).not.toMatch(/eingabe/);
    expect(fn).toMatch(/if \(!a\) return;/);
  });

  it("elle nomme l'objet, le projet, et l'effet sur le budget", () => {
    expect(fn, "l'objet retiré et le projet").toMatch(/text: `\$\{tt\(was\)\} \$\{name\}/);
    expect(fn).toMatch(/nicht mehr zum Projekt-Budget/);
    expect(fn, "la gravité — la doctrine nomme « Zuordnung »").toMatch(/gefahr: true/);
    expect(fn, "n°145 — la boîte nomme son acte").toMatch(/okLabel: tt\("Zuordnung entfernen"\)/);
  });

  it("elle NE promet PAS l'irréversible — on ré-attache juste en dessous", () => {
    expect(fn.replace(/Rückgängig[^"]*/g, "")).not.toMatch(UNWIDERRUFLICH);
    expect(SRC, "le ré-attachement existe toujours").toMatch(/<LinienIcon name="plus" size=\{16\} \/>\{tt\("zuordnen"\)\}/);   // 04.12 (M11, PROJEKT-FORMAT-1204, M3 : « pas d'emoji, icônes du design system ») : l'emoji devient l'icône au trait de la maison
  });
});

// ------------------------------------------------------------
//  ② LA DÉCISION SUR UN NACHTRAG
// ------------------------------------------------------------
describe("Décision de la session · « Bist du sicher ? » avant genehmigt / abgelehnt / abgerechnet", () => {
  const fn = bloc("const statusSetzen = async (n, status)", "const pdf = async (n)");

  it("les trois décisions d'argent sont couvertes — et elles seules", () => {
    expect(fn).toMatch(/status === "genehmigt" \|\| status === "abgelehnt" \|\| status === "abgerechnet"/);
    // Les pas d'instruction (pruefung, eingereicht, erfasst) restent d'un
    // clic : ils ne déplacent aucun euro et se défont par le même bouton.
    expect(fn).not.toMatch(/status === "eingereicht" \|\|/);
  });

  it("la boîte vient AVANT la commande qui écrit", () => {
    const iFrage = fn.indexOf("await frage({");
    const iTuer = fn.indexOf("await nachtragEinreichen(");
    expect(iFrage).toBeGreaterThan(0);
    expect(iTuer, "la commande a disparu").toBeGreaterThan(0);
    expect(iFrage, "le Nachtrag partirait avant la question").toBeLessThan(iTuer);
    expect(fn, "sans `eingabe`, la garde se lit sur un booléen").toMatch(/if \(!sicher\) return;/);
  });

  it("elle NOMME le Nachtrag et son MONTANT", () => {
    expect(fn).toMatch(/text: `\$\{n\.nr\}[\s\S]{0,110}\+n\.betrag > 0 \? euro\(n\.betrag\) : tt\("Betrag fehlt"\)\}`/);   // P1 (23.12.2026) : sans montant, la boîte le dit au lieu de « 0,00 € »
    expect(fn, "le titre exigé par la règle du 04.09").toMatch(/titel: tt\("Bist du sicher\?"\)/);
    expect(fn, "n°145 — l'acte est nommé").toMatch(/okLabel: tt\(AKTION_LABEL\[status\]/);
  });

  it("le motif déjà saisi se RELIT dans la boîte — on voit partir ce qu'on a écrit", () => {
    expect(fn).toMatch(/\$\{tt\("Grund der Entscheidung"\)\}: \$\{notiz\}/);
    expect(fn, "un motif absent doit se dire").toMatch(/Kein Grund eingetragen/);
  });

  it("le mot d'irréversibilité n'est dû qu'à « abgerechnet »", () => {
    const genehmigt = fn.slice(fn.indexOf('status === "genehmigt"\n'), fn.indexOf('status === "abgelehnt"\n'));
    expect(genehmigt, "un accord s'abrègne encore — rien n'est définitif")
      .not.toMatch(UNWIDERRUFLICH);
    expect(fn, "« abgerechnet » n'a plus aucun pas — il faut le dire")
      .toMatch(/Dieser Schritt ist endgültig: ein abgerechneter Nachtrag/);
  });

  it("« genehmigt » ne se peint pas en rouge — c'est un acte positif", () => {
    // Deux axes distincts (n°145) : `gefahr` dit la gravité, `okLabel`
    // dit l'acte. Modèle : DurchfuehrungBoard.jsx:212 `alleBestaetigen`.
    expect(fn).toMatch(/gefahr: status !== "genehmigt"/);
  });
});

// ------------------------------------------------------------
//  ③ ET ④
// ------------------------------------------------------------
describe("A2-37 · la suppression d'un Projekt dit enfin que rien ne revient", () => {
  const fn = bloc("const projektLoeschen = async", "const erfassen = async");

  // AUD-D14-006 (04.11.2026) : le projet et ses Nachträge passent désormais par le Papierkorb
  // (migration 20261104070000, retrait annoncé par repository.loeschen). La phrase due reste
  // celle qui dit si l'objet REVIENT — leçon n°125 : on ne promet pas une perte qui n'a pas lieu.
  it("la phrase manquante est là", () => {
    expect(fn).toMatch(/Papierkorb[^"]*wiederherstellen/);
    expect(fn, "une perte annoncée qui n'a plus lieu").not.toMatch(UNWIDERRUFLICH);
  });

  it("ce qui était déjà tenu ne se perd pas : rouge, mot, motif, acte nommé", () => {
    expect(fn).toMatch(/gefahr: true/);
    expect(fn).toMatch(/wort: tt\("LÖSCHEN"\)/);
    expect(fn).toMatch(/pflicht: true/);
    expect(fn).toMatch(/okLabel: tt\("OK, löschen"\)/);
    expect(fn, "n°121 — les Baustellen NE partent pas")
      .toMatch(/zugeordnete Baustelle\(n\) bleiben bestehen/);
  });
});

describe("Champs et cadres · le motif d'un refus et la jauge de budget", () => {
  it("« Grund der Entscheidung » porte enfin la classe de la maison", () => {
    expect(SRC).toMatch(/<input type="text" className="inp" value=\{entscheidGrund\[n\.id\]/);
  });

  it("la jauge tronquée porte son `title` — sinon l'ellipse cache le chiffre", () => {
    // `.pj-balken` : hauteur fixe 22 px + overflow:hidden. Modèle de la
    // maison : DateiVorschau.jsx:51, `<b title={titel}>{titel}</b>`.
    expect(SRC).toMatch(/<span className="pj-balken-t" title=\{`\$\{pct\} % · \$\{tt\("Rest"\)\}: \$\{euro\(stand\.rest\)\}`\}>/);
  });
});
