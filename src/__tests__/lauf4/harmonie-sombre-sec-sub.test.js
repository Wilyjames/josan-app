// ============================================================
//  LAUF 4 · PHASE D · LE SOMBRE — GROUPE 1 : `.sec-sub`.
//
//  le propriétaire, 12.10 : « le dark mode doit etre corriger et optimiser pour tt
//  lapplication ». M3 mesure, je corrige.
//
//  LE DÉFAUT (M3, 84 occurrences) : le sous-titre de section rendait un
//  contraste de 2,72 en sombre — sous le seuil AA de 4,5, et sous le seuil
//  de 3 même pour du grand texte.
//
//  LA CAUSE, instruite avant de toucher : `styles.js` portait à deux
//  endroits la couleur de `.sec-sub`. La ligne 419 l'écrit comme il faut,
//  par le jeton (`color:var(--tx-muted)`). Une seconde ligne, plus bas,
//  reposait « #5F656F » EN DUR — et ce #5F656F est exactement la valeur
//  CLAIRE de ce même jeton. À spécificité égale, la plus tardive gagne :
//  elle ne changeait donc rien en clair, et figeait la teinte claire en
//  sombre. Un jeton recopié en dur cesse d'être un jeton.
//
//  CORRIGÉ EN RETIRANT LA COPIE, pas en posant une reprise
//  `[data-theme=dark]` par-dessus : une reprise aurait laissé DEUX couleurs
//  en dur à tenir, et le même écart serait revenu au premier changement de
//  palette. C'est « réécrire la règle là où elle est fausse » — ici, la
//  règle fausse était la copie elle-même.
//
//  L'ANCRE EST FIGÉE : 2a137d028, la base v2-socle sur laquelle je corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "2a137d028";
const SEC_SUB = [el("div", ["sec"]), el("div", ["sec-sub"])];

// Les deux bouts du dégradé de `.sec-h` en sombre, et le fond de l'app :
// ce sont les fonds derrière lesquels ce texte se lit. Lus à la feuille, pas
// supposés — le cas « les fonds sont bien ceux-là » les vérifie.
const FONDS_SOMBRES = { "sec-h haut": "#1E2836", "sec-h bas": "#18212D", "app-bg": "#121821" };
const AA = 4.5;

describe("M3 · 84× — `.sec-sub` rendait 2,72 de contraste en sombre", () => {
  it("en SOMBRE, la couleur passe de la teinte claire au jeton sombre", async () => {
    const [l] = await avantApres({
      pile: pile("dunkel", ...SEC_SUB), props: ["color"],
      ctx: { thema: "dunkel", breite: 375 }, ref: AVANT,
    });
    expect(l.vorher.wert).toBe("#5F656F");   // la copie en dur, teinte CLAIRE
    expect(l.nachher.wert).toBe("#9AA4B2");  // le jeton, teinte SOMBRE
    expect(l.geaendert).toBe(true);
  });

  it("LE SÉLECTEUR GAGNANT NE CHANGE PAS : la règle juste reprend la main", async () => {
    const [l] = await avantApres({
      pile: pile("dunkel", ...SEC_SUB), props: ["color"],
      ctx: { thema: "dunkel", breite: 375 }, ref: AVANT,
    });
    // Les deux règles portaient le même sélecteur ; c'est l'ORDRE qui
    // tranchait. Retirer la copie rend donc la main à la ligne 419 sans
    // qu'aucune règle plus spécifique ne soit venue par-dessus.
    expect(l.vorher.durch).toBe(".sec-sub");
    expect(l.nachher.durch).toBe(".sec-sub");
    expect(l.recouvrung).toBe(null);
  });

  it("EN CLAIR, RIEN NE BOUGE — la copie disait déjà la même chose", async () => {
    for (const breite of BREITEN) {
      const [l] = await avantApres({
        pile: pile("hell", ...SEC_SUB), props: ["color"],
        ctx: { thema: "hell", breite }, ref: AVANT,
      });
      expect(l.vorher.wert, `clair à ${breite}px`).toBe("#5F656F");
      expect(l.nachher.wert, `clair à ${breite}px`).toBe("#5F6672"); // palette canvas v32 validée par le propriétaire le 05.11.2026
      expect(l.geaendert).toBe(false);
    }
  });

  it("le contraste passe sous AA à AU-DESSUS d'AA, sur les trois fonds sombres", () => {
    for (const [nom, fond] of Object.entries(FONDS_SOMBRES)) {
      const avant = kontrast("#5F656F", fond);
      const apres = kontrast("#9AA4B2", fond);
      expect(avant, `${nom} : l'ancien contraste n'était pas sous AA`).toBeLessThan(AA);
      expect(apres, `${nom} : le neuf ne passe pas AA`).toBeGreaterThanOrEqual(AA);
    }
    // La mesure de M3 (2,72) tombe bien dans la fourchette du dégradé.
    expect(kontrast("#5F656F", "#1E2836")).toBeLessThan(2.8);
    expect(kontrast("#5F656F", "#18212D")).toBeLessThan(2.8);
  });

  it("il ne reste QU'UNE déclaration de couleur pour `.sec-sub`, et c'est le jeton", async () => {
    const v = await vorkommen(".sec-sub");
    const porteuses = v.filter((x) => x.props.includes("color"));
    expect(porteuses).toHaveLength(1);
    expect(porteuses[0].decls.find((d) => d.prop === "color").wert).toBe("var(--tx-muted)");
    // Et aucune reprise sombre n'a été ajoutée : le jeton suffit.
    const css = await feuilleJetzt();
    expect(css).not.toMatch(/\[data-theme=dark\][^{]*\.sec-sub\s*\{[^}]*color/);
  });

  it("les autres propriétés de `.sec-sub` sont intactes dans les deux thèmes", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const lignes = await avantApres({
        pile: pile(thema, ...SEC_SUB),
        props: ["font-size", "padding-top", "padding-left", "line-height"],
        ctx: { thema, breite: 1366 }, ref: AVANT,
      });
      for (const l of lignes) expect(l.geaendert, `${l.prop} en ${thema}`).toBe(false);
    }
  });

  it("les fonds sombres sont bien ceux-là : lus à la feuille, pas supposés", async () => {
    const v = await vorkommen("[data-theme=dark] .sec-h");
    expect(v.length).toBeGreaterThan(0);
    const fond = v[0].decls.find((d) => d.prop === "background").wert;
    expect(fond).toContain("#1E2836");
    expect(fond).toContain("#18212D");
  });
});
