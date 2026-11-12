// 08.11.2026 · LAUF 4 · B1-r5 — team-b1.css SANS px brut, cibles tactiles 44 px, styles en ligne = données seulement.
//  ① aucun « Npx » (hors commentaires, hors 0) dans les règles : tout passe par --sp-*, --mx-*, --mx-fs-*, --mx-team-*, calc() de ces jetons ;
//  ② les 4 styles en ligne qui ne portaient pas une donnée (DispoFaden:41, TeamGesendet:29, TeamFil:85 et :114) sont des classes mx-team-* / hidden ;
//     seuls restent --c: g.farbe / r.farbe et tic(…), qui portent une donnée ;
//  ③ zurueck, bouton du bandeau push et .mx-ib0 du bandeau ont une zone de touche ≥ 44 px (--tap) sans changer leur taille visuelle
//     (::after transparent, position:relative) — la preuve au vrai tap : werkzeug/tap-team.cjs, boucle « zone ».
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
/** L'expression d'un attribut style= : « {{ "--c": … }} » (objet entier) ou « tic(…) », sans ce qui suit la balise. */
export function styleAusdruck(zeile) {
  const i = zeile.indexOf("style=") + 6; let tief = 0, j = i;
  for (; j < zeile.length; j++) { const c = zeile[j]; if (c === "{") tief++; else if (c === "}") { tief--; if (tief === 0) { j++; break; } } }
  const a = zeile.slice(i, j);
  return a.startsWith("{") && !a.startsWith("{{") ? a.slice(1, -1).trim() : a.replace(/^\{\{\s*/, "{{ ").replace(/\s*\}\}$/, " }}");
}
export const rohePx = (css) => ohneKommentar(css).match(/(?<![\w.-])-?[1-9]\d*(?:\.\d+)?px/g) || [];
describe("Team MA · team-b1.css : jetons, cibles, styles en ligne", () => {
  it("① plus un seul px brut dans les règles", () => { expect(rohePx(lies("team-b1.css"))).toEqual([]); });
  it("② styles en ligne : seulement l'objet ENTIER { \"--c\": <teinte> } ou tic(…), dans TOUS les .jsx du module", () => {
    // MA-13 09.11 (le propriétaire : « multicolore j'ai dit », puis « crée un dégradé ultra premium et translucide ») :
    // une ligne porte SES DEUX teintes, c et c2 (fadenFarben(r, AB)) — le voile voyage de l'une à l'autre ;
    // la racine d'un fil porte g.farbe, et sa seconde teinte se calcule en CSS.
    const erlaubt = [/^\{\{ "--c": (g\.farbe|r\.farbe) \}\}$/, /^\{\{ "--c": c, "--c2": c2 \}\}$/, /^\{\{ "--c": (g\.farbe|soft \? r\.farbe : AB\[r\.art\] \|\| AB\.gruppe), "--av-bg": (g\.bg|soft \? r\.bg : undefined) \}\}$/, /^tic\([^()]*(\([^()]*\)[^()]*)*\)$/];
    const dateien = readdirSync(M).filter((f) => f.endsWith(".jsx"));
    expect(dateien.length).toBeGreaterThan(8);
    const fautifs = [];
    for (const f of dateien) for (const zeile of lies(f).split("\n")) {
      if (!zeile.includes("style=")) continue;
      const e = styleAusdruck(zeile.slice(zeile.indexOf("style=")));
      if (!erlaubt.some((r) => r.test(e))) fautifs.push(f + " : " + e);
    }
    expect(fautifs).toEqual([]);
    expect(lies("TeamFil.jsx")).toMatch(/type="file"[^>]*\bhidden\b/);
    // FIX-TEAM 09.11 (ordre de le propriétaire : chaque Abteilung a son emoticone) : l en-tete du fil prend la couleur de la table partagee (donnee g.farbe), plus la classe pale mx-team-c-info
    expect(lies("TeamFil.jsx")).toMatch(/abteilungIkone\(/);
    expect(lies("TeamFil.jsx")).toMatch(/style=\{\{ "--c": g\.farbe \}\}/);
  });
  it("③ zone de touche 44 px sans changer le visuel", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    for (const sel of ["mx-team-zurueck", "mx-team-push .mx-btn", "mx-team-push .mx-ib0"]) {
      expect(c, sel).toMatch(new RegExp(sel.replace(/[.]/g, "\\.") + "::after[,{]"));
    }
    expect(c).toMatch(/::after\{content:"";position:absolute/);
    expect(c).toMatch(/width:max\(100%,var\(--tap\)\);height:max\(100%,var\(--tap\)\)/);
    // B1-r7 : position:relative est posé dans la règle propre de chacun des trois (la règle commune a été fusionnée : borne < 80 règles)
    for (const sel of ["mx-team-zurueck", "mx-team-push .mx-btn", "mx-team-push .mx-ib0"]) {
      const r = [...c.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => !m[1].includes("::after") && m[1].split(",").some((x) => x.trim().endsWith(sel)));
      expect(r.some((m) => /(^|;)position:relative(;|$)/.test(m[2])), sel).toBe(true);
    }
  });
  it("④ héros : pilules compactes à gauche (flex:none, largeur du contenu), « Ich bin da » blanche, « Chat » en contour, une rangée", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    expect(c).toMatch(/\.mx-team \.mx-team-held \.mx-acts\{flex-wrap:nowrap;justify-content:flex-start[;}]/);
    expect(c).toMatch(/\.mx-acts>\.mx-btn\{[^}]*flex:none;width:auto;/);
    expect(c).toMatch(/\.mx-acts>\.mx-btn:first-child\{background:var\(--mx-auf-nacht\)/);
    expect(c).toMatch(/\.mx-acts>\.mx-btn:last-child\{background:color-mix\(in srgb,var\(--mx-auf-nacht\) 12%,transparent\);/);
  });
  it("⑤ héros (B1-r6, team.png) : surtitre en casse normale, pilules de 37 px, dégradé foncé→clair, compteur du pied en disque blanc, pastille « Wähle einen Chat » de 56 px", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    expect(c).toMatch(/\.mx-team-held \.mx-k\{[^}]*text-transform:none/);
    expect(c).toMatch(/\.mx-acts>\.mx-btn\{height:calc\(var\(--sp-6\) \+ var\(--sp-1\) \+ calc\(var\(--sp-1\)\/4\)\);/);
    expect(c).toMatch(/\.mx-team-held::after\{content:"";position:absolute;[^}]*d='M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3Z'/);   // filigrane maison
    expect(c).not.toMatch(/linear-gradient\(110deg/);   // plus de surcharge du dégradé : celui de la coque (a→b)
    expect(c).toMatch(/\.mx-team-held-fuss \.mx-ub\{[^}]*background:var\(--mx-auf-nacht\);color:var\(--mx-team-held-a\)/);
    expect(c).toMatch(/\.mx-tc \.mx-tempty svg\{box-sizing:content-box;width:calc\(var\(--sp-4\) \+ var\(--sp-1\)\);[^}]*padding:calc\(var\(--sp-4\) \+ calc\(var\(--sp-1\)\/2\)\)/);
  });
  it("⑥ B1-r6 (B 09:10Z) : cloche du bandeau absente au téléphone, onglets à icônes au bureau, colonne liste étroite, texte de « Einschalten » sombre en thème sombre", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    expect(c).toMatch(/@media \(max-width:63\.9375em\)\{[^@]*\.mx-team-push-ic,\.maapp \.mx-team \.mx-team-tabik\{display:none\}/);
    expect(c).toMatch(/@media \(min-width:64em\)\{[^@]*\.mx-tseg \.mx-team-tabik\{display:inline-flex/);
    expect(c).not.toMatch(/\.mx-team-dk\{[^}]*grid-template-columns/);   // une seule arête de colonne : celle de la coque (en-tête et liste à 450)
    expect(c).toMatch(/\[data-theme="dark"\] \.maapp \.mx-team-push \.mx-btn,\[data-theme="dark"\] \.maapp \.mx-team \.mx-ub\.mx-team-dringend\{color:var\(--auf-akzent\)\}/);
    for (const f of ["TeamChats.jsx", "TeamKopf.jsx"]) expect(lies(f)).toMatch(/className="mx-team-tabik"><I d=\{IK\[v\]\} \/>/);
  });
  it("⑦ B1-r6 (A xdjr) : réserve propre ≈ 0 sous la liste, tête du bureau (titre et onglets plus hauts), libellés d'onglets à 14 px et pilules larges", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    expect(c).toMatch(/\.mx-team\{position:relative;padding-bottom:calc\(var\(--sp-7\)\*2\);/);
    expect(c).toMatch(/\.mx-tseg button\{font-size:clamp\(var\(--mx-fs-13\),4\.2vw,var\(--mx-fs-md\)\);padding-inline:clamp\(var\(--sp-2\),3vw,var\(--sp-3\)\);flex:0 1 auto;min-width:0;justify-content:center;white-space:nowrap\}/);   // 320 à 430 : jamais coupées
    // FIX-TEAM (porte bureau, dk-team.png à 1285 × 1373/1285) : même haut et même bas ; les côtés passent à 22 / 12 px (l'image).
    // 09.11 (le propriétaire, capture iPhone : l'heure du téléphone sur la date) : le même pas, mais jamais sous l'encoche
    expect(c).toMatch(/\.mx-top\[data-tab="chat"\]\{padding-top:max\(calc\(var\(--sp-3\) \+ calc\(var\(--sp-1\)\/2\)\),env\(safe-area-inset-top,0px\)\);padding-bottom:calc\(var\(--sp-1\)\/2\);padding-left:calc\(var\(--sp-4\) \+ var\(--sp-1\)\*1\.5\);padding-right:var\(--sp-3\)\}/);
  });
  it("⑧ bureau (A sn0b) : la coque est bornée à la fenêtre, la zone de contenu ne défile pas, la liste de la palette (.mx-tl) défile ; plus de pile sticky ni de hauteur auto — preuve au vrai défilement : werkzeug/scroll-bureau.cjs", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    expect(c).toMatch(/\.maapp:has\(\.mx-team-dk\)\{height:100vh;height:100dvh;overflow:hidden\}/);   // HOTFIX-ECRANS-MA 11.11 : dvh après le repli vh (barre de Safari, iPad)
    expect(c).toMatch(/\.macontent:has\(\.mx-team-dk\)\{flex:1;min-height:0;overflow:hidden;padding-bottom:0\}/);
    expect(c).not.toMatch(/\.mx-team-dk>\.mx-tl\{[^}]*overflow:visible/);
    expect(c).not.toMatch(/\.mx-team-dk>\.mx-tc\{position:sticky/);
  });
});
