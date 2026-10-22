// ============================================================
//  ABW-X16-LANG-18 / -22, part routee vers O5 : les deux en-tetes
//  « Mitarbeiter » et « Einsätze » de l ecran bilanz.
//
//  CE QUE CE SCRIPT PROUVE, hors ligne et sans dependance neuve : a
//  375 px, le `thead` du tableau mesure est l EN-TETE MASQUE FACON
//  LECTEUR D ECRAN de la maison (position:absolute, 1 px, overflow
//  cache, clip-path). Les `th` que l instrument a releves sont ses
//  enfants : eux restent `static`, donc l instrument les compte « dans
//  le flux », mais leur boite est clippee par l ancetre et rien n est
//  peint. C est pourquoi la mesure elle-meme ecrit sort_de_l_ecran:false.
//
//  Il montre aussi le precedent de la maison : le MEME phenomene a deja
//  ete juge et corrige pour le tableau de paie (styles.js:8089-8096),
//  en rendant au th masque une largeur max-content. Le tableau de bilanz
//  n a pas ce complement.
//
//  Lancement : node <ce fichier>   (ecrit kaskade-375-1440.json a cote)
// ============================================================
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveur } from "../../../../../../src/__tests__/_kaskade.js";
import { css } from "../../../../../../src/styles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const R = resolveur(css);

// La pile d ancetres telle que la mesure l a ecrite :
// div.table-scroll.ts-karten > table.tbl.tbl-karten > thead > tr > th
const cadre = { tag: "div", classes: ["table-scroll", "ts-karten"], attrs: {} };
const table = { tag: "table", classes: ["tbl", "tbl-karten"], attrs: {} };
const tableLohn = { tag: "table", classes: ["tbl", "tbl-karten", "lohn-tbl"], attrs: {} };
const thead = { tag: "thead", classes: [], attrs: {} };
const tr = { tag: "tr", classes: [], attrs: {} };
const thMitarbeiter = { tag: "th", classes: [], attrs: {} };
const thEinsaetze = { tag: "th", classes: ["r"], attrs: {} };

const PROPS = ["position", "width", "height", "overflow-x", "overflow-y",
  "clip-path", "clip", "white-space", "display", "max-width"];

function lire(nom, pile, breite) {
  const m = R.rechnen(pile, { breite, thema: "hell" });
  const out = {};
  for (const p of PROPS) {
    const v = R.wert(m, p);
    if (v !== null) out[p] = { valeur: v, par: R.durch(m, p) };
  }
  return { nom, largeur_px: breite, gagnants: out };
}

const releves = [];
for (const breite of [375, 1440]) {
  releves.push(lire("bilanz · thead (l ancetre des deux th releves)", [cadre, table, thead], breite));
  releves.push(lire("bilanz · thead > tr", [cadre, table, thead, tr], breite));
  releves.push(lire("bilanz · thead > tr > th « Mitarbeiter »", [cadre, table, thead, tr, thMitarbeiter], breite));
  releves.push(lire("bilanz · thead > tr > th.r « Einsätze »", [cadre, table, thead, tr, thEinsaetze], breite));
  releves.push(lire("PRECEDENT paie · tbl-karten.lohn-tbl thead > tr > th", [cadre, tableLohn, thead, tr, thMitarbeiter], breite));
}

const rapport = {
  ecart: "ABW-X16-LANG-18 / ABW-X16-LANG-22, part « vers O5 » du ROUTAGE d O6",
  chemin_mesure: "div.table-scroll.ts-karten>table.tbl.tbl-karten>thead>tr>th (« Mitarbeiter ») et >th.r (« Einsätze »)",
  ecran: "bilanz",
  rendu_par: "src/legacy/App.jsx:12394-12398 (composant Bilanz, section 03), hors du perimetre O5",
  niveau_preuve: "STATIC (resolveur de cascade de la maison, src/__tests__/_kaskade.js)",
  ce_que_ca_ne_prouve_pas: "le resolveur ne sait pas la largeur d un glyphe : il dit quelle regle gagne, pas si un texte tient. La preuve d ecran reste celle d O6 (evidence/s5-formes-base-brut.json).",
  releves,
};
writeFileSync(join(ICI, "kaskade-375-1440.json"), JSON.stringify(rapport, null, 1) + "\n");
console.log(JSON.stringify(releves, null, 1));
