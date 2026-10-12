// ============================================================
//  LAUF 4 · PHASE D — LE JOUR HORS DU MOIS : C'ÉTAIT L'OPACITÉ.
//
//  M3 relevait 2,52 sur `.td-cal-d.aus .td-cal-n` (24 occurrences), et
//  c'était le contraste de la TEINTE SEULE. Une `opacity:.6` se composait
//  par-dessus : le vrai chiffre est 1,68.
//
//  CE BANC CALCULE LA COMPOSITION, parce qu'elle est déterministe. Mon
//  résolveur ne la fait pas — il rend la valeur gagnante de `color` et celle
//  de `opacity` séparément — mais une couche à α sur un fond connu se compose
//  par une moyenne pondérée, et ça se vérifie sans navigateur. J'avais
//  d'abord dit que ce groupe me dépassait ; c'était faux, et il valait mieux
//  le calculer que le router.
//
//  AUCUNE COULEUR NE PASSAIT DERRIÈRE CETTE OPACITÉ : le meilleur candidat de
//  la maison (`--tx-body`) tombe à 2,93. C'est donc l'opacité qui part, et
//  l'atténuation se fait par la couleur seule.
//
//  LA HIÉRARCHIE EST CE QUI REND LE GESTE HONNÊTE : le jour DU mois reste le
//  plus affirmé (7,83) et celui qui n'en est pas s'adoucit (5,62). Les deux
//  passent AA, et on voit encore lequel est lequel. Atténuer en rendant
//  illisible n'est pas atténuer.
//
//  L'ANCRE EST FIGÉE : e8854f83e, la tête fondue du soir.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "e8854f83e";
const AA = 4.5;
const FOND = "#FAFAF8";          // le fond des cases du calendrier, en clair

const HORS = [el("div", ["td-cal"]), el("button", ["td-cal-d", "aus"]), el("span", ["td-cal-n"])];
const DANS = [el("div", ["td-cal"]), el("button", ["td-cal-d"]), el("span", ["td-cal-n"])];

/** Une couche de couleur à α sur un fond opaque : moyenne pondérée, canal par
 *  canal. C'est le calcul que le navigateur fait, et il est exact. */
function compose(couleur, fond, alpha) {
  const lire = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = lire(couleur);
  const [r2, g2, b2] = lire(fond);
  const m = (x, y) => Math.round(x * alpha + y * (1 - alpha));
  return `#${[m(r1, r2), m(g1, g2), m(b1, b2)]
    .map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

describe("M3 · le jour hors du mois rendait 1,68, pas 2,52", () => {
  it("LE VRAI CHIFFRE D'AVANT EST PIRE QUE CELUI MESURÉ, opacité composée", async () => {
    const lignes = await avantApres({
      pile: pile("hell", ...HORS), props: ["color", "opacity"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    const p = Object.fromEntries(lignes.map((l) => [l.prop, l]));
    expect(p.opacity.vorher.wert).toBe(".6");
    // La teinte seule : le chiffre que la recette de M3 rapportait.
    expect(kontrast(p.color.vorher.wert, FOND)).toBeCloseTo(2.52, 1);
    // La teinte COMPOSÉE : ce que l'œil voyait vraiment.
    const vu = compose(p.color.vorher.wert, FOND, 0.6);
    expect(kontrast(vu, FOND)).toBeLessThan(2);
    expect(kontrast(vu, FOND)).toBeCloseTo(1.68, 1);
  });

  it("l'opacité est PARTIE, et c'était elle le défaut", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...HORS), props: ["opacity"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    expect(l.vorher.wert).toBe(".6");
    expect(l.nachher.wert).toBe(null);
    // Et aucune couleur n'y passait : le meilleur candidat de la maison
    // tombe à 2,93 derrière ce voile. La retirer était la seule issue.
    expect(kontrast(compose("#45505F", FOND, 0.6), FOND)).toBeLessThan(AA);
  });

  it("le jour hors du mois passe AA", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...HORS), props: ["color"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
    });
    expect(kontrast(l.nachher.wert, FOND)).toBeGreaterThanOrEqual(AA);
  });

  it("LA HIÉRARCHIE EST GARDÉE : le jour du mois reste le plus affirmé", async () => {
    const hors = await avantApres({ pile: pile("hell", ...HORS), props: ["color"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT });
    const dans = await avantApres({ pile: pile("hell", ...DANS), props: ["color"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT });
    const cHors = kontrast(hors[0].nachher.wert, FOND);
    const cDans = kontrast(dans[0].nachher.wert, FOND);
    expect(cDans, "le jour du mois devrait rester le plus fort").toBeGreaterThan(cHors);
    expect(cHors, "mais le jour hors mois doit rester lisible").toBeGreaterThanOrEqual(AA);
    // Et le jour DU mois n'a pas bougé : je n'ai touché que l'autre.
    expect(dans[0].geaendert).toBe(false);
  });

  it("une seule déclaration, et elle cite le jeton", async () => {
    const v = await vorkommen(".td-cal-d.aus .td-cal-n");
    expect(v.length).toBe(1);
    const d = Object.fromEntries(v[0].decls.map((x) => [x.prop, x.wert]));
    expect(d.color).toBe("var(--tx-muted)");
    expect(d.opacity, "l'opacité est revenue").toBeUndefined();
  });

  it("aux quatre largeurs, rien ne dépend de la largeur", async () => {
    for (const breite of BREITEN) {
      const [l] = await avantApres({
        pile: pile("hell", ...HORS), props: ["color"],
        ctx: { thema: "hell", breite }, ref: AVANT,
      });
      expect(kontrast(l.nachher.wert, FOND), `à ${breite}px`).toBeGreaterThanOrEqual(AA);
    }
  });
});

describe("ce qui reste, et ce qui me manque pour le faire", () => {
  it("`.td-cal-h b` : la barre est sombre dans les DEUX thèmes", async () => {
    // Son texte ne l'est qu'en sombre, d'où 2,18 en clair. Il y faut une
    // encre claire des deux côtés, donc un jeton « encre sur la coque » qui
    // n'existe pas encore. Le créer coûte +1 au plafond, et la reprise sombre
    // ne peut pas être retirée en compensation : elle sert AUSSI `.td-cal-n`.
    // Ce groupe part donc avec le chantier des vingt-six `#221A08`, où une
    // conversion compensera. Nommé ici pour ne pas être oublié.
    for (const thema of ["hell", "dunkel"]) {
      const [l] = await avantApres({
        pile: pile(thema, el("div", ["td-cal"]), el("div", ["td-cal-h"])),
        props: ["background"], ctx: { thema, breite: 1366 }, ref: AVANT,
      });
      expect(kontrast(l.nachher.wert, "#FFFFFF"), `${thema}`).toBeGreaterThan(3);
    }
    // `vorkommen` compare un sélecteur à la fois, pas une liste groupée : la
    // règle en question vise `.td-cal-h b` ET `.td-cal-n`, donc on la demande
    // par l'un de ses deux sélecteurs. (Deuxième fois que je l'oublie
    // aujourd'hui ; c'est écrit dans l'outil maintenant.)
    const reprise = await vorkommen("[data-theme=dark] .td-cal-n");
    expect(reprise.length, "la reprise groupée sert aussi .td-cal-n").toBe(1);
  });
});
