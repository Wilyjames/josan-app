// ============================================================
//  SIM5 · PlanSendenKnopf — « METTRE LE BOUTON LÀ LÀ-BAS EST TOUT SAUF
//  ESTHÉTIQUE ET PREMIUM, CHANGE ÇA » (capture de production, Wilfrid, 24.10).
//
//  CE QUI ÉTAIT MESURÉ. Le bouton « 📨 Plan an alle senden (39) » est bien
//  MONTÉ au bon endroit — src/legacy/App.jsx l.5566, juste après le
//  <WeekPicker/>, dans le <header className="mainbar">. Le défaut n'est donc
//  pas le point de montage, c'est le GABARIT et la cascade :
//
//   ① src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx l.23 — le
//     bouton est un `.btn-dark` nu, c'est-à-dire LA GRANDE ACTION SOMBRE de la
//     maison (src/styles.js:111 puis :1243 — fond navy, 11px 16px de marge
//     intérieure, rayon 13, var(--fs-md), graisse 800, ombre portée
//     `0 6px 18px rgba(16,23,34,.28)`). Ce gabarit est celui d'un appel à
//     l'action de PAGE. Ses voisins dans cette barre sont `.wp button`
//     (34×36 px, styles.js:294) et `.mbt` (38×38 px, styles.js:1748) : il est
//     visiblement hors d'échelle avec CHACUN d'eux.
//   ② il ne porte AUCUN dimensionnement souple (`flex`), alors que `.mainbar`
//     enveloppe (styles.js:1148 et :1807, `flex-wrap:wrap`) et que le titre
//     prend `min-width:min(100%,18ch)` sous 560 px (styles.js:1825, :5478).
//     Au téléphone il part donc sur sa propre rangée, SOUS le sélecteur de
//     semaine : la « pilule sombre flottante en bas, détachée de tout ».
//   ③ le compteur est cuit dans le LIBELLÉ BRUT :
//     `{tt("Plan an alle senden")} ({names.length})`. Un nombre dans la
//     phrase, ce qui élargit encore la pilule et interdit tout rythme.
//
//  CE BANC MESURE LA SOURCE ET LA FEUILLE, jamais des pixels. Il ne touche pas
//  au comportement : même fabricant, même compteur, même clé i18n.
//
//  POURQUOI PAS DE CONTENEUR COMMUN (la leçon de T10 ne s'applique pas ici) :
//  un banc existant, sim5-x16-lang-19-23, asserte la chaîne
//  `header.mainbar.no-print > div.wp > div.jw > button.jw-knopf` en ENFANTS
//  DIRECTS. Envelopper le sélecteur et le bouton dans une boîte commune la
//  casserait. L'alignement passe donc par la feuille, et App.jsx n'est pas
//  touché du tout.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FEUILLE = readFileSync(fileURLToPath(new URL("../styles.js", import.meta.url)), "utf8");
const KNOPF = readFileSync(fileURLToPath(
  new URL("../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", import.meta.url)), "utf8");
const APP = readFileSync(fileURLToPath(new URL("../legacy/App.jsx", import.meta.url)), "utf8");

// Le bloc d'une règle, lu par accolades — la feuille est un gabarit de chaîne
// où une interpolation `${C.ink}` porte sa propre accolade fermante, et où
// plusieurs règles partagent une ligne.
//
// ET L'UNION DE TOUS SES BLOCS, PAS LE PREMIER. Un même sélecteur vit
// légitimement à plusieurs endroits : la règle de base, puis sa surcharge dans
// un bloc média. Rendre la PREMIÈRE occurrence rencontrée dans le fichier fait
// dépendre la mesure de l'ordre des lignes — et `@media(max-width:820px)`
// (l.6519) précède le bloc premium de la barre (l.7036). On rend donc ce que la
// feuille dit de ce sélecteur, en entier.
function regel(selecteur) {
  const blocs = [];
  for (let i = FEUILLE.indexOf(selecteur + "{"); i >= 0;
    i = FEUILLE.indexOf(selecteur + "{", i + 1)) {
    // Un sélecteur n'en est un que s'il commence là : sinon `.plansend` se
    // trouverait AUSSI dans `.mainbar .plansend`, et la mesure serait fausse.
    const avant = FEUILLE[i - 1];
    if (avant && !"{}; \n".includes(avant)) continue;
    let k = i + selecteur.length + 1;
    for (; k < FEUILLE.length; k++) {
      if (FEUILLE[k] === "$" && FEUILLE[k + 1] === "{") { k = FEUILLE.indexOf("}", k); continue; }
      if (FEUILLE[k] === "}") break;
    }
    blocs.push(FEUILLE.slice(i + selecteur.length + 1, k));
  }
  return blocs.length ? blocs.join(";") : null;
}

describe("PlanSendenKnopf ① — le bouton quitte le gabarit de la grande action sombre", () => {
  it("LE DÉFAUT est parti : plus de `.btn-dark` nu dans ce bouton", () => {
    expect(KNOPF, "le gabarit d'appel à l'action de page n'a rien à faire dans la barre")
      .not.toMatch(/className="btn-dark/);
  });

  it("il porte la classe de la barre, et elle vit dans la feuille", () => {
    expect(KNOPF, "une classe nommée pour ce geste").toContain("plansend");
    expect(regel(".mainbar .plansend"), "la règle de la barre existe").toBeTruthy();
  });

  it("il NE PEUT PLUS flotter : il ne s'étire pas et ne se laisse pas comprimer", () => {
    const r = regel(".mainbar .plansend");
    expect(r, "ni étiré ni rétréci par l'enveloppement de la barre").toContain("flex:0 0 auto");
  });
});

describe("PlanSendenKnopf ② — même gabarit que ses voisins de barre", () => {
  it("la hauteur et le rayon sont ceux des commandes voisines, par les JETONS", () => {
    const r = regel(".mainbar .plansend");
    expect(r, "le rayon est le jeton de la maison, comme `.wp button`").toContain("border-radius:var(--r-m)");
    expect(r, "la bordure est le jeton de la maison").toContain("border:var(--bd)");
    expect(r, "l'ombre au repos est celle des voisins").toContain("box-shadow:var(--sh-1)");
    expect(r, "une hauteur, pour s'aligner sur la rangée").toMatch(/height:\d+px/);
  });

  it("au doigt, il prend le plancher de la maison — là où ses voisins le prennent", () => {
    // styles.js:6520 — `@media(max-width:820px){ .mainbar .wp button{width:44px…} }`
    const i = FEUILLE.indexOf("@media(max-width:820px){\n .mainbar .wp button");
    expect(i, "le bloc du doigt de la barre existe").toBeGreaterThan(0);
    const bloc = FEUILLE.slice(i, FEUILLE.indexOf("\n}", i));
    expect(bloc, "le bouton y prend `--tap`, comme les chevrons").toMatch(/\.mainbar \.plansend\{[^}]*var\(--tap\)/);
  });

  it("les six états sont là — un bouton muet au clavier est invisible", () => {
    expect(regel(".mainbar .plansend:hover:not(:disabled)"), "survol").toBeTruthy();
    expect(regel(".mainbar .plansend:active:not(:disabled)"), "écrasement").toBeTruthy();
    expect(regel(".mainbar .plansend:disabled"), "inactif").toBeTruthy();
    expect(regel(".mainbar .plansend:focus-visible"), "anneau de focus").toBeTruthy();
    const encours = regel('.mainbar .plansend[aria-busy="true"]');
    expect(encours, "en cours").toBeTruthy();
  });
});

describe("PlanSendenKnopf ③ — le compteur est un badge, plus un nombre dans la phrase", () => {
  it("LE DÉFAUT est parti : le nombre ne se lit plus dans le libellé brut", () => {
    expect(KNOPF, "« (39) » collé au libellé")
      .not.toMatch(/tt\("Plan an alle senden"\)\}\s*\(\{/);
  });

  it("le nombre vit dans son propre élément, et la feuille le tient", () => {
    expect(KNOPF, "le badge est rendu").toContain("plansend-n");
    const r = regel(".plansend-n");
    expect(r, "la règle du badge existe").toBeTruthy();
    expect(r, "les chiffres ne dansent pas").toContain("font-variant-numeric:tabular-nums");
    expect(r, "la graisse du nombre passe par le jeton, jamais par un 900 littéral")
      .toContain("font-weight:var(--fw-zahl)");
  });
});

describe("PlanSendenKnopf ④ — le comportement et les mots n'ont pas bougé", () => {
  it("même fabricant, même compteur, même clé i18n", () => {
    expect(KNOPF, "le fabricant unique de l'envoi").toContain("planAnAlleSenden({");
    expect(KNOPF, "le compteur est toujours celui des destinataires").toContain("planEmpfaenger(eins)");
    // HOTFIX du 24.10 (plan-senden-ux) : le badge montre en plus CEUX QUI
    // ATTENDENT ENCORE. Les deux comptes coexistent, et ils ne disent pas la
    // meme chose : `alle` est la consequence du clic, `offen` est ce que
    // l'homme lit avant de cliquer.
    expect(KNOPF, "et le badge compte ceux qui attendent").toContain("offeneEmpfaenger(");
    expect(KNOPF, "la clé i18n du libellé est intacte").toContain('tt("Plan an alle senden")');
    expect(KNOPF, "la phrase d'aide est intacte")
      .toContain('tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")');
    expect(KNOPF, "le droit n'a pas bougé").toContain('["master", "chefin", "einsatzleiter"]');
    expect(KNOPF, "le silence quand il ne peut rien").toContain("if (!darf || !week || !names.length) return null;");
  });

  it("App.jsx n'est pas touché : le montage reste à côté du WeekPicker", () => {
    expect(APP, "le bouton est monté juste après le sélecteur de semaine")
      .toMatch(/<WeekPicker data=\{data\} wi=\{wi\} setWi=\{setWi\}\/>\}\{view==="plan"&&week&&<PlanSendenKnopf/);
  });
});

describe("PlanSendenKnopf ⑤ — la digue wortlaut-444 tient", () => {
  it("aucune couleur en dur dans les règles neuves, et pas un 900 littéral de plus", () => {
    for (const sel of [".mainbar .plansend", ".plansend-n",
      ".mainbar .plansend:hover:not(:disabled)", ".mainbar .plansend:disabled"]) {
      const r = regel(sel);
      expect(r, `${sel} : la règle existe`).toBeTruthy();
      expect(r, `${sel} : pas un hexadécimal`).not.toMatch(/#[0-9a-fA-F]{3}/);
      expect(r, `${sel} : pas un rgb()`).not.toMatch(/\brgba?\(/);
      expect(r, `${sel} : pas une teinte de palette en dur`).not.toContain("${C.");
    }
    expect((FEUILLE.match(/font-weight:900/g) || []).length,
      "le plafond des 135 littéraux").toBeLessThanOrEqual(135);
  });

  it("la couleur vient des jetons d'état, qui portent LEUR version sombre", () => {
    const r = regel(".mainbar .plansend");
    expect(r, "la teinte du geste est un jeton d'état").toMatch(/var\(--st-[a-z]+\)/);
    expect(r, "et son fond aussi").toMatch(/var\(--st-[a-z]+-fl\)/);
  });
});
