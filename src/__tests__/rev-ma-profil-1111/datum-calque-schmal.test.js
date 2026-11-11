// REVUE 1111 · ma-profil — au téléphone (360-412 px), le champ « Ablaufdatum » (deux colonnes, décision B.finitions-ma)
//   coupait son calque : « Datum wähl… », « Sa., 04.09.20… » (mesuré : 104 px de texte pour 89 px à 360, 121 pour 115 à 412),
//   et le Geburtstag à 320 px. Correction : la boîte .mx-prof-dat est un conteneur ; sous 170 px l'icône s'efface et le calque
//   passe à --fs-sm sur toute la largeur (mesuré après : 118/118 à 360, 144/144 à 412, Geburtstag 138/138 à 320).
//   Le dépôt n'a pas de moteur de mise en page : comme le banc P009-04, on applique la feuille INJECTÉE (postcss) et on lit la
//   cascade : hors condition, la grande taille reste (bureau, champ pleine largeur) ; sous la condition, petite taille, icône absente.
import { describe, it, expect } from "vitest";
import postcss from "postcss";
import { PROFIL_STIL } from "../../modules/ma-profil/profilStil.js";

const spez = (sel) => (sel.match(/\.[\w-]+/g) || []).length;
/** Les déclarations gagnantes (spécificité puis ordre) pour un élément qui porte `klassen`, dans ou hors d'un @container ≤ breite. */
function gewinner(css, klassen, breite) {
  const aus = {};
  postcss.parse(css).walkRules((r) => {
    const c = r.parent && r.parent.type === "atrule" && r.parent.name === "container" ? r.parent.params : null;
    if (c) { const m = /max-width:\s*(\d+)px/.exec(c); if (!m || breite == null || breite > Number(m[1])) return; }
    if (r.parent && r.parent.type === "atrule" && r.parent.name !== "container") return;
    for (const sel of r.selectors) {
      const teile = sel.trim().split(/\s+/); const letzt = teile[teile.length - 1];
      if (!(letzt.match(/\.[\w-]+/g) || []).every((k) => klassen.includes(k.slice(1)))) continue;
      if (!teile.slice(0, -1).every((t) => (t.match(/\.[\w-]+/g) || []).every((k) => ["maapp", "mx-prof-page", "mx-prof-dat", "mx-fld", "datum-feld"].includes(k.slice(1))))) continue;
      r.walkDecls((d) => { const s = spez(sel); if (!aus[d.prop] || s >= aus[d.prop].s) aus[d.prop] = { v: d.value, s }; });
    }
  });
  return Object.fromEntries(Object.entries(aus).map(([k, x]) => [k, x.v]));
}

describe("REVUE 1111 · le calque du champ date ne se coupe plus dans une boîte étroite", () => {
  it("la boîte du champ date est un conteneur de requête (largeur)", () => {
    expect(gewinner(PROFIL_STIL, ["mx-prof-dat"], null)["container-type"]).toBe("inline-size");
  });
  it("boîte de 134 px (Ablaufdatum à 360) : calque en --fs-sm, sur toute la largeur ; icône absente", () => {
    const a = gewinner(PROFIL_STIL, ["datum-anzeige"], 134);
    expect(a["font-size"]).toBe("var(--fs-sm)");
    expect(a.right).toBe("var(--sp-2)");
    expect(gewinner(PROFIL_STIL, ["datum-icon"], 134).display).toBe("none");
  });
  it("boîte large (bureau, Geburtstag à 412) : la grande taille et l'icône restent", () => {
    expect(gewinner(PROFIL_STIL, ["datum-anzeige"], 600)["font-size"]).toBe("var(--fs-lg)");
    expect(gewinner(PROFIL_STIL, ["datum-icon"], 600).display).toBeUndefined();
  });
});
