// ============================================================
//  14.08 · DÉFAUT n°143 — LE TRANSFERT ÉTAIT ENFERMÉ DANS UN RAPPORT.
//
//  Relevé par le propriétaire après le TEST 42 : « c'est une faute, pourquoi c'est à
//  Bericht ? »
//
//  Le seul geste qui déplace physiquement du matériel d'un chantier à l'autre
//  vivait sous « Bericht je Baustelle (für Teamleitung & Geschäftsführung) » —
//  un écran de LECTURE destiné à la direction — sous un « ⇄ » de deux pixels,
//  sans libellé, collé à une puce de comptage (`P-TEST40-KEGEL: 4⇄`).
//
//  LA PREUVE QUE C'ÉTAIT UNE FAUTE : le propriétaire lui-même, qui a conçu l'app,
//  cherchait l'Umbuchung dans « Bedarf aus der Historie ». Et moi, avec le
//  code sous les yeux, j'ai d'abord conclu qu'aucun bouton n'existait —
//  `grep umbuch` ne rend rien, la fonction s'appelle `transferBuchen`. Quand
//  le propriétaire ET le lecteur du code ne trouvent pas la fonction, elle est
//  au mauvais endroit.
//
//  Le formulaire est donc extrait dans `transferFormular(baustelle, artikelId)`
//  et rendu AUX DEUX endroits : le rapport (on ne casse pas l'habitude de qui
//  l'y trouvait) et surtout la liste opérationnelle « Material draußen », avec
//  un vrai libellé, à côté de « ↩ Zurücknehmen » et « ✕ Ausgabe stornieren ».
//  C'est là qu'on cherche : après « le faire revenir » et « annuler la
//  sortie », la troisième option d'un matériel dehors est « l'envoyer
//  ailleurs ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VUE = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

describe("n°143 · le formulaire est extrait, pas dupliqué", () => {
  it("① `transferFormular` existe et filtre sur la Baustelle", () => {
    expect(VUE).toMatch(/const transferFormular = \(baustelle, artikelId = null\) => \{/);
    expect(VUE).toMatch(/if \(!transfer \|\| transfer\.von !== baustelle\) return null/);
  });

  it("② …et sur l'article quand on le lui donne", () => {
    // Le rapport groupe par Baustelle (un seul formulaire) ; la liste
    // opérationnelle a une ligne par article : il faut pouvoir distinguer.
    expect(VUE).toMatch(/if \(artikelId != null && transfer\.artikelId !== artikelId\) return null/);
  });

  it("③ le corps du formulaire n'apparaît QU'UNE FOIS dans le fichier", () => {
    // Dupliquer 50 lignes de JSX, c'est garantir que les deux copies
    // divergeront. On extrait, on n'copie pas.
    const n = (VUE.match(/placeholder=\{tt\("Ziel-Baustelle"\)\}/g) || []).length;
    expect(n, "un seul champ Ziel-Baustelle dans tout le fichier").toBe(1);
    const m = (VUE.match(/\}\}>\{tt\("Transferieren"\)\}<\/button>/g) || []).length;
    expect(m, "un seul bouton de soumission").toBe(1);
  });
});

describe("n°143 · il est rendu AUX DEUX endroits", () => {
  it("④ dans le rapport — l'habitude de qui l'y trouvait est préservée", () => {
    expect(VUE).toMatch(/\{transferFormular\(g\.baustelle\)\}/);
  });

  it("⑤ et dans la liste opérationnelle, sous la ligne concernée", () => {
    expect(VUE).toMatch(/\{transferFormular\(o\.baustelle, o\.artikelId\)\}/);
  });

  it("⑥ exactement deux points de rendu — ni plus, ni moins", () => {
    const n = (VUE.match(/\{transferFormular\(/g) || []).length;
    expect(n).toBe(2);
  });
});

describe("n°143 · le bouton se voit et se lit", () => {
  it("⑦ il porte un LIBELLÉ, plus seulement un symbole", () => {
    expect(VUE).toMatch(/⇄ \{tt\("Transferieren"\)\}<\/button>/);
  });

  it("⑧ il est dans la rangée d'actions du matériel dehors", () => {
    // Juste après le storno de la position — depuis le n°261 il porte sa
    // portée dans son nom, « ✕ Ganze Position stornieren » : les trois gestes
    // possibles d'un matériel sorti se suivent.
    const i = VUE.indexOf('✕ {tt("Ganze Position stornieren")}');
    const j = VUE.indexOf('⇄ {tt("Transferieren")}', i);
    expect(i, "le bouton stornieren existe").toBeGreaterThan(0);
    expect(j, "et le transfert le suit").toBeGreaterThan(i);
    expect(j - i, "les deux sont voisins, pas à des écrans d'écart").toBeLessThan(900);
  });

  it("⑨ il pré-remplit l'article, la Baustelle et la quantité disponible", () => {
    // On ne resaisit pas ce que l'écran sait déjà.
    expect(VUE).toMatch(/setTransfer\(\{ artikelId: o\.artikelId, artikel: o\.name,\s*\n\s*von: o\.baustelle, max: o\.menge, menge: o\.menge/);
  });

  it("⑩ le bouton du rapport a reçu le même libellé — les deux écrans parlent pareil", () => {
    // On ne RETIRE pas le point d'entrée du rapport : qui l'y connaissait le
    // garde. Mais un « ⇄ » nu de deux pixels ne dit rien à qui ne le connaît
    // pas — il porte désormais le même mot que l'autre.
    expect(VUE, "plus aucun ⇄ sans libellé").not.toMatch(/>⇄<\/button>/);
    const n = (VUE.match(/⇄ \{tt\("Transferieren"\)\}<\/button>/g) || []).length;
    expect(n, "les deux points d'entrée, tous deux nommés").toBe(2);
  });
});
