// ============================================================
//  05.09.2026 (20 h 30) · URGENCE DE LE PROPRIÉTAIRE — « dans Koordination, corrige
//  maintenant Eskalation et Radar : les « Öffnen » ne sont pas alignés ».
//
//  LA CAUSE, lue dans la feuille : la liste « ESKALATIONEN & RADAR » du
//  Koordination-Cockpit partage `.kf-item-h`, qui est `flex-wrap:wrap`. Un
//  titre long — et les alarmes du radar en ont (S74 : elles nomment leurs
//  objets) — renvoyait le bouton à la ligne : tantôt à droite du titre,
//  tantôt en dessous, tantôt à gauche. Une colonne de boutons qui zigzague.
//
//  LA RÉPARATION : la liste porte `esk-liste`, et sous ce nom l'en-tête ne se
//  plie plus — le titre se plie DANS sa colonne (`min-width:0`,
//  `overflow-wrap:anywhere`, déjà là), le bouton reste dans la sienne, à
//  droite, à la même largeur minimale sur chaque ligne. Rien n'est changé pour
//  les autres listes qui portent `.kf-item-h`.
// ============================================================
//  ────────────────────────────────────────────────────────────────────
//  29.09.2026 · D4 — CE BANC SUIT LE CODE LÀ OÙ IL A BOUGÉ, SANS RIEN LÂCHER.
//
//  Le radar n'est plus une liste écrite dans `TeamleiterBereich.jsx` : il rend
//  la file unique (F5) par `EntscheidungsSicht`, le composant que le radar, le
//  Morgen-Digest et le filtre par Abteilung partagent. Les deux littéraux que
//  ce banc cherchait dans le TEXTE SOURCE de l'écran vivent donc désormais
//  dans le composant.
//
//  On ne baisse pas la garde pour autant — on la RESSERRE : au lieu de
//  chercher deux chaînes dans un fichier, on REND le composant et on lit son
//  balisage. Un banc qui lit du texte source passe encore quand le code ne
//  s'exécute pas ; un banc qui lit le balisage rendu, non. Les trois
//  exigences d'origine sont toutes vérifiées, et deux fois plutôt qu'une :
//  dans le rendu, ET dans le montage de l'écran.
//  Les quatre règles de feuille, elles, ne bougent pas d'une lettre.
// ============================================================
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import EntscheidungsSicht from "../components/EntscheidungsSicht.jsx";

const ici = dirname(fileURLToPath(import.meta.url));
const JSX = readFileSync(join(ici, "..", "components", "TeamleiterBereich.jsx"), "utf8");
const CSS = readFileSync(join(ici, "..", "..", "..", "styles.js"), "utf8");

/** UN FAIT INVENTÉ, avec un titre long — c'est le cas qui faisait zigzaguer
 *  la colonne des boutons (S74 : les alarmes nomment leurs objets). */
const FAKT = {
  id: "einweisung_fehlt:erfunden-1", regel: "einweisung_fehlt", schwere: "rot",
  ic: "🧯", impakt: "sicherheit", text: "Einweisung fehlt vor Schicht",
  ursache: "Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt.",
  besitzer: "einsatzleiter", baustelle: "Flapo (erfunden)", sid: "s1-erfunden",
  tag: "2026-09-21", beginn: null, frist: "2026-09-21",
  beleg: { schicht: "plan", quelle: "einweisungFehlt", autor: null, zeit: null },
  ziel: "plan", anker: null, anzahl: 1, objekte: ["Flapo (erfunden)"],
  person: null, grund: null, nichtGemessen: false,
};

const rendu = renderToStaticMarkup(createElement(EntscheidungsSicht, {
  gelesen: true, fakten: [FAKT], stumm: [], profil: "teamleiter",
  istErreichbar: () => true, onOeffnen: () => {},
  listenKlasse: "kf-liste esk-liste",
}));

describe("la liste Eskalationen & Radar porte son nom", () => {
  it("la liste des alarmes est RENDUE sous `kf-liste esk-liste`", () => {
    expect(rendu, "la liste des alarmes ne porte pas esk-liste")
      .toContain('class="kf-liste esk-liste"');
  });

  it("et c'est bien cette liste qui porte les boutons « Öffnen »", () => {
    const i = rendu.indexOf('class="kf-liste esk-liste"');
    expect(i).toBeGreaterThan(-1);
    expect(rendu.slice(i)).toContain("Öffnen");
    // le bouton garde la classe que la feuille peint (`.btn-ghost.sm`)
    expect(rendu.slice(i)).toContain('class="btn-ghost sm no-print"');
  });

  it("le bloc ESKALATIONEN & RADAR monte bien cette liste sous ce nom", () => {
    const i = JSX.indexOf('tt("ESKALATIONEN & RADAR")');
    expect(i, "le bloc ESKALATIONEN & RADAR a disparu").toBeGreaterThan(0);
    const bloc = JSX.slice(i, JSX.indexOf("/>", JSX.indexOf("<EntscheidungsSicht", i)) + 2);
    expect(bloc, "le radar ne monte plus la file unique").toContain("<EntscheidungsSicht");
    expect(bloc, "la liste des alarmes ne porte pas esk-liste")
      .toMatch(/listenKlasse="kf-liste esk-liste"/);
  });
});

describe("sous ce nom, l'en-tête ne se plie plus et le bouton garde sa colonne", () => {
  const regle = (sel) => {
    const m = CSS.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
    expect(m, `règle ${sel} absente de src/styles.js`).toBeTruthy();
    return m[1];
  };

  it("l'en-tête d'une alarme est `flex-wrap:nowrap` — le bouton ne descend plus", () => {
    expect(regle(".esk-liste .kf-item-h")).toContain("flex-wrap:nowrap");
  });

  it("le titre prend la place qui reste et se plie dans SA colonne", () => {
    const t = regle(".esk-liste .kf-item-t");
    expect(t).toContain("flex:1 1 auto");
    expect(t).toContain("min-width:0");
  });

  it("le bouton a une largeur minimale commune — la colonne est droite dans les six langues", () => {
    const b = regle(".esk-liste .kf-item-h .btn-ghost.sm");
    expect(b).toContain("flex:0 0 auto");
    expect(b).toMatch(/min-width:\d+(\.\d+)?em/);
    expect(b).toContain("white-space:nowrap");
  });

  it("la règle générale `.kf-item-h` n'a pas bougé pour les autres listes", () => {
    expect(regle(".kf-item-h")).toContain("flex-wrap:wrap");
  });
});
