// ============================================================
//  LAUF 4 · PHASE D — DEUX DERNIÈRES CORRECTIONS MÉCANIQUES.
//
//  Instruites par `scripts/lauf4-m6/instruire-groupes.mjs` sur la tête du
//  soir, fond PEINT remonté :
//    · `.pet`       22x   2,87 et 2,75 en CLAIR  (l'or sur les beiges)
//    · `.ef-offen`    8x   2,46 en SOMBRE        (l'ambre sur le bleu nuit)
//
//  `.pet` est la TROISIÈME fois aujourd'hui qu'un jeton d'ACCENT porte du
//  texte, après `.linkbtn` et la mobbar : `C.prim` est l'or des fonds, pas
//  celui des encres. `--akzent-tx` est le même or en encre.
//  `.ef-offen` est la famille du groupe 1 : une teinte claire posée sans
//  reprise, quand le jeton `--st-warn` porte déjà les deux.
//
//  CE QUI RESTE APRÈS CE LOT, et je le nomme au lieu de le laisser filer :
//   · `.td-cal-d.aus .td-cal-n` (24x, 2,52 en clair) : DEUX facteurs, une
//     teinte pâle ET un `opacity:.6`. Mon résolveur ne compose pas
//     l'opacité, donc je ne peux pas prouver le résultat ici — la mesure
//     doit venir de l'écran. Et `.aus` n'est PAS un contrôle désactivé (que
//     WCAG exempterait) : c'est un jour hors du mois affiché, et son bouton
//     reste cliquable. Vérifié au JSX avant de le croire.
//   · `.td-cal-h b` (4x, 2,18 en clair) : la barre du calendrier est SOMBRE
//     dans les deux thèmes (#0C1826 en clair, #1B222D en sombre) et son
//     texte ne l'est qu'en sombre. Il y faut une encre claire dans les deux,
//     donc un jeton « encre sur la coque » qui n'existe pas encore : même
//     geste que `--auf-akzent`, à poser avec son motif plutôt qu'à l'arrache.
//   · `td.r.pet` en sombre (3x, 1,25) : un `td` resté CLAIR en mode sombre.
//     Défaut de FOND, comme les `.lnp-*`, pas de texte.
//
//  L'ANCRE EST FIGÉE : 6195ae73e, la tête du soir.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN } from "./_harmonie.js";

const AVANT = "6195ae73e";
const AA = 4.5;

const CAS = {
  ".pet": {
    els: [el("td", ["r", "pet"])],
    fond: { hell: "#F7F1E3", dunkel: "#1B222D" }, fautif: "hell", ratioM3: 2.87,
    jeton: "var(--akzent-tx)",
  },
  ".ef-offen": {
    els: [el("span", ["ef-offen"])],
    fond: { hell: "#F8EFE3", dunkel: "#13233A" }, fautif: "dunkel", ratioM3: 2.46,
    jeton: "var(--st-warn)",
  },
};

describe("Phase D · les deux dernières corrections mécaniques", () => {
  it("chacune passe AA dans le thème où elle était fautive", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile(c.fautif, ...c.els), props: ["color"],
        ctx: { thema: c.fautif, breite: 1366 }, ref: AVANT,
      });
      const avant = kontrast(l.vorher.wert, c.fond[c.fautif]);
      const apres = kontrast(l.nachher.wert, c.fond[c.fautif]);
      expect(Math.abs(avant - c.ratioM3), `${nom} : mon ratio (${avant.toFixed(2)}) `
        + `et celui de M3 (${c.ratioM3})`).toBeLessThan(0.3);
      expect(avant, `${nom} : l'ancien passait AA`).toBeLessThan(AA);
      expect(apres, `${nom} : le neuf ne passe pas AA`).toBeGreaterThanOrEqual(AA);
    }
  });

  it("L'AUTRE THÈME NE RÉGRESSE PAS : il passait, il passe encore", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const autre = c.fautif === "hell" ? "dunkel" : "hell";
      const [l] = await avantApres({
        pile: pile(autre, ...c.els), props: ["color"],
        ctx: { thema: autre, breite: 1366 }, ref: AVANT,
      });
      expect(kontrast(l.nachher.wert, c.fond[autre]), `${nom} en ${autre}`)
        .toBeGreaterThanOrEqual(AA);
    }
  });

  it("LE SÉLECTEUR GAGNANT NE CHANGE PAS : réécrit, pas recouvert", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile(c.fautif, ...c.els), props: ["color"],
        ctx: { thema: c.fautif, breite: 1366 }, ref: AVANT,
      });
      expect(l.vorher.durch, nom).toBe(l.nachher.durch);
      expect(l.recouvrung, `${nom} : une règle plus spécifique est venue`).toBe(null);
    }
  });

  it("chacune cite son JETON, et une seule déclaration porte la couleur", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const v = await vorkommen(nom);
      const porteuses = v.filter((x) => x.props.includes("color"));
      expect(porteuses.length, `${nom} porte ${porteuses.length} couleurs`).toBe(1);
      expect(porteuses[0].decls.find((d) => d.prop === "color").wert).toBe(c.jeton);
    }
  });

  it("aux quatre largeurs, rien ne dépend de la largeur", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      for (const breite of BREITEN) {
        const [l] = await avantApres({
          pile: pile(c.fautif, ...c.els), props: ["color"],
          ctx: { thema: c.fautif, breite }, ref: AVANT,
        });
        expect(kontrast(l.nachher.wert, c.fond[c.fautif]), `${nom} à ${breite}px`)
          .toBeGreaterThanOrEqual(AA);
      }
    }
  });
});

describe("ce qui reste, mesuré et nommé", () => {
  it("`.aus` du calendrier n'est PAS un contrôle désactivé", async () => {
    // WCAG 1.4.3 exempte les composants d'interface INACTIFS. Il était tentant
    // de ranger ce groupe là-dedans et de n'avoir rien à faire. Le JSX dit
    // l'inverse : `.aus` vient de `!z.imMonat` (un jour hors du mois affiché)
    // et le bouton garde son `onClick`, sans `disabled`. Le seuil reste 4,5,
    // et ce groupe reste à corriger.
    const v = await vorkommen(".td-cal-d.aus .td-cal-n");
    expect(v.length).toBe(1);
    const d = Object.fromEntries(v[0].decls.map((x) => [x.prop, x.wert]));
    // CE CAS A ÉTÉ RÉÉCRIT LE MÊME JOUR, et la raison vaut d'être gardée : il
    // épinglait l'`opacity:.6` comme un reste-à-faire, et le lot suivant l'a
    // retirée. Un cas qui décrit ce qu'il reste à faire se périme par son
    // propre achèvement. Ce qui reste vrai, et qui est la leçon durable :
    // `.aus` n'est PAS un contrôle désactivé que WCAG 1.4.3 exempterait, donc
    // son seuil est bien 4,5 et non zéro. Vérifié au JSX (`!z.imMonat`, un
    // jour hors du mois, dont le bouton garde son onClick).
    expect(d.opacity, "l'opacité est revenue : elle rendait le vrai ratio 1,68")
      .toBeUndefined();
    expect(d.color).toBe("var(--tx-muted)");
  });

  it("la barre du calendrier est sombre dans LES DEUX thèmes", async () => {
    // D'où son texte à 2,18 en clair : il n'est clair qu'en sombre. La
    // correction demande une encre claire des deux côtés, donc un jeton
    // « encre sur la coque » qui n'existe pas encore.
    for (const thema of ["hell", "dunkel"]) {
      const [l] = await avantApres({
        pile: pile(thema, el("div", ["td-cal"]), el("div", ["td-cal-h"])),
        props: ["background"], ctx: { thema, breite: 1366 }, ref: AVANT,
      });
      const clair = kontrast(l.nachher.wert, "#FFFFFF");
      expect(clair, `${thema} : cette barre devrait être sombre`).toBeGreaterThan(3);
    }
  });
});
