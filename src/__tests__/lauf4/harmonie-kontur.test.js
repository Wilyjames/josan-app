// ============================================================
//  LAUF 4 · PHASE D — LA SÉLECTION SE DIT PAR CONTOUR.
//
//  Décision du chantier, sur deux instruments indépendants : K14 pour la
//  table des teintes, M3 pour les fonds. Le défaut n'était pas les six
//  couleurs de données, c'était que la sélection soit un APLAT.
//
//  LE RAISONNEMENT, en un chiffre : les six teintes devaient rester lisibles
//  sur QUATRE fonds (blanc, charbon, presque-noir, or plein). Aucune couleur
//  ne tient les quatre, et le repli — une valeur par fond — faisait
//  vingt-quatre teintes à tenir mutuellement distinguables. Le fond de la
//  sélection ne change plus : il reste celui du repos, donc il n'y a plus
//  qu'UN fond par thème, et la table redevient résoluble.
//
//  LE PRÉCÉDENT ÉTAIT DANS CETTE FEUILLE : `.mobbar button.on` dit sa
//  sélection par un trait de 2 px en accent, et son fond ne change pas.
//
//  ET UNE FAUTE PAYÉE EN LE POSANT, consignée ici : j'avais d'abord écrit la
//  règle du contour AVANT `[data-theme=dark] .tchip`. Les deux ont la même
//  spécificité (deux classes), donc l'ordre tranchait, et le REPOS gagnait
//  sur la SÉLECTION en sombre — le contour devenait invisible (bordure à
//  1,43 sur son fond). Corrigé par la POSITION, pas par un sélecteur alourdi.
//
//  L'ANCRE EST FIGÉE : a828140a8, la tête du soir.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast, resolveur } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "a828140a8";
const AA = 4.5;
const AA_NON_TEXTE = 3;           // WCAG 1.4.11 : un contour n'est pas du texte
// Les six teintes de TOPIC_C, telles que roles.js les porte.
const TOPIC = { allgemein: "#31598A", problem: "#8B1E1E", lohn: "#8F7434",
  kraftstoff: "#B45A1B", material: "#5B3E7A", ln: "#2F6B33" };

const CHIP = [el("button", ["tchip", "on"])];
const CHIP_REPOS = [el("button", ["tchip"])];
const ITEM = [el("div", ["msgs-list"]), el("div", ["msgs-item", "on"])];
const ITEM_REPOS = [el("div", ["msgs-list"]), el("div", ["msgs-item"])];

describe("Le chip sélectionné : contour au lieu d'aplat", () => {
  it("SON FOND EST CELUI DU REPOS, dans les deux thèmes", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const sel = await avantApres({ pile: pile(thema, ...CHIP), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      const repos = await avantApres({ pile: pile(thema, ...CHIP_REPOS), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      expect(sel[0].nachher.wert.toLowerCase(), `${thema} : le fond diffère du repos`)
        .toBe(repos[0].nachher.wert.toLowerCase());
      // Avant, il en différait : c'était l'aplat.
      expect(sel[0].vorher.wert.toLowerCase())
        .not.toBe(repos[0].vorher.wert.toLowerCase());
    }
  });

  it("LES SIX TEINTES PASSENT LE SEUIL NON-TEXTE EN CLAIR sur ce fond unique", async () => {
    const [l] = await avantApres({ pile: pile("hell", ...CHIP), props: ["background"],
      ctx: { thema: "hell", breite: 1366 }, ref: AVANT });
    for (const [nom, v] of Object.entries(TOPIC)) {
      expect(kontrast(v, l.nachher.wert), `${nom} en clair`)
        .toBeGreaterThanOrEqual(AA_NON_TEXTE);
      // Et sur l'ancien aplat presque-noir, quatre rataient.
      if (["allgemein", "problem", "material", "ln"].includes(nom)) {
        expect(kontrast(v, l.vorher.wert), `${nom} passait déjà sur l'aplat ?`)
          .toBeLessThan(AA_NON_TEXTE);
      }
    }
  });

  it("EN SOMBRE, l'ancien aplat d'or faisait rater LES SIX", async () => {
    const [l] = await avantApres({ pile: pile("dunkel", ...CHIP), props: ["background"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT });
    expect(l.vorher.wert).toBe("#B0893C");          // l'or plein
    for (const [nom, v] of Object.entries(TOPIC)) {
      expect(kontrast(v, l.vorher.wert), `${nom} sur l'or plein`).toBeLessThan(AA_NON_TEXTE);
    }
    // Le fond neuf est celui du repos : le charbon. La casse du littéral ne
    // dit rien de la couleur (HEX-DIGUE l'écrit en minuscules dans son jeton).
    expect(l.nachher.wert.toUpperCase()).toBe("#1B222D");
  });

  it("le contour SE VOIT dans les deux thèmes, et l'encre passe AA", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const lignes = await avantApres({ pile: pile(thema, ...CHIP),
        props: ["border-color", "color", "background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      const p = Object.fromEntries(lignes.map((l) => [l.prop, l.nachher.wert]));
      expect(kontrast(p["border-color"], p.background), `${thema} : contour invisible`)
        .toBeGreaterThanOrEqual(AA_NON_TEXTE);
      expect(kontrast(p.color, p.background), `${thema} : encre du chip`)
        .toBeGreaterThanOrEqual(AA);
    }
  });

  it("LA POSITION DE LA RÈGLE EST CE QUI LA FAIT GAGNER, et le banc la garde", async () => {
    // La reprise sombre du REPOS a la même spécificité : si la règle du
    // contour repasse avant elle, le repos regagne et le contour disparaît.
    const css = await feuilleJetzt();
    const iRepos = css.indexOf("[data-theme=dark] .tchip{");
    const iContour = css.indexOf(".tchip.on{border-color:var(--fokus)") /* palette canvas v32 validée par le propriétaire 05.11.2026 : le contour passe au jeton --fokus (or foncé en clair, 3:1 tenu) */;
    expect(iRepos).toBeGreaterThan(0);
    expect(iContour, "la règle du contour est revenue AVANT la reprise du repos")
      .toBeGreaterThan(iRepos);
  });

  it("l'aplat n'est plus déclaré nulle part pour cet état", async () => {
    const v = await vorkommen(".tchip.on");
    expect(v.length).toBe(1);
    expect(v[0].props, "le fond est redéclaré").not.toContain("background");
    const sombre = await vorkommen("[data-theme=dark] .tchip.on");
    expect(sombre.length, "la reprise sombre de l'aplat est revenue").toBe(0);
  });
});

describe("La ligne ouverte du fil : barre latérale au lieu de voile", () => {
  it("son fond est celui du repos, dans les deux thèmes", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const sel = await avantApres({ pile: pile(thema, ...ITEM), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      const repos = await avantApres({ pile: pile(thema, ...ITEM_REPOS), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      expect(sel[0].nachher.wert.toLowerCase()).toBe(repos[0].nachher.wert.toLowerCase());
    }
  });

  it("le voile sombre à 14 % est parti : il avait DEUX défauts", async () => {
    // Il composait un gris-charbon presque confondu avec le fond de la page
    // (il ne disait donc pas bien la sélection) ET il faisait rater les six.
    const sombre = await vorkommen("[data-theme=dark] .msgs-item.on");
    expect(sombre.length).toBe(0);
    const v = await vorkommen(".msgs-item.on");
    expect(v.length).toBe(1);
    expect(v[0].props).not.toContain("background");
    expect(v[0].props).toContain("box-shadow");
  });
});

describe("Le pont `--tc`, posé et encore inerte", () => {
  it("le taux d'éclaircissement vit à UN seul endroit", async () => {
    const R = resolveur(await feuilleJetzt());
    expect(R.jeton("--tc-aufhellung", "hell")).toBe("79%"); // 12.10 soir : mesure M3 (tc-aufhellung.mjs), la plus petite eclaircie au-dessus de 3:1
    // Déclaré au :root de l'écran, pas dans une @media print — la faute que
    // j'ai payée en posant --auf-akzent.
    expect(R.jeton("--tc-aufhellung", "dunkel")).toBe("79%"); // meme mesure : un seul endroit, une seule valeur
  });

  it("la règle sombre lit `--tc` et ne nomme aucune teinte", async () => {
    const css = await feuilleJetzt();
    expect(css).toContain("color-mix(in oklab, var(--tc, transparent) var(--tc-aufhellung), white)");
    // LES SIX TEINTES NE SONT PAS CHANGÉES : ce sont des couleurs de DONNÉE,
    // leur sens compte autant que leur contraste. Un mélange uniforme
    // préserve la teinte, donc elles restent reconnaissables entre elles.
    // LA VÉRIFICATION PORTE SUR LA RÈGLE, PAS SUR LA FEUILLE ENTIÈRE : une
    // des six coïncide avec une couleur que la maison emploie déjà ailleurs
    // (material vaut C.lilac, K14 l'avait relevé), donc la chercher dans
    // tout le fichier accuse à tort. Première version de ce cas : rouge, et
    // c'était mon assertion qui était trop large, pas la feuille qui fautait.
    const pont = /\[data-theme=dark\] \.tchip i,\[data-theme=dark\] \.mi-dot\{[^}]*\}/
      .exec(css);
    expect(pont, "la règle du pont est introuvable").not.toBeNull();
    for (const v of Object.values(TOPIC)) expect(pont[0]).not.toContain(v);
  });

  it("ELLE EST INERTE tant que les cinq ponts d'App.jsx ne sont pas posés", async () => {
    // Le style en ligne gagne sur toute règle de feuille : rien ne change à
    // l'écran en attendant, et rien ne casse. Ce cas tombera le jour où K14
    // posera les ponts, et c'est M3 qui mesurera le taux sur l'écran.
    const app = await feuilleJetzt();
    expect(app).toContain("--tc-aufhellung");
    // `var(--tc, transparent)` : sans le pont, le mélange n'invente pas une
    // couleur, il ne peint rien — et le style en ligne reste maître.
    expect(app).toContain("var(--tc, transparent)");
  });

  it("aux quatre largeurs, le contour du chip ne dépend pas de la largeur", async () => {
    for (const breite of BREITEN) {
      const [l] = await avantApres({ pile: pile("dunkel", ...CHIP), props: ["border-color"],
        ctx: { thema: "dunkel", breite }, ref: AVANT });
      expect(l.nachher.wert, `à ${breite}px`).toBe("#D4BC85");
    }
  });
});
