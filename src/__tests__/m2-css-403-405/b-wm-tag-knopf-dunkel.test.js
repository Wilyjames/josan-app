// ============================================================
//  403/405 · B — « blanc en dur » en sombre : les boutons de jour de la
//  Wochenplanung (/plan, 375 px) restaient blancs (C.card) avec leur encre de
//  jour (C.ink) sous [data-theme=dark] — mesuré par le banc navigateur
//  rnf-403-405 (m2/banc-403-405-1112 @3d5493c036, profil chefin, 4 jours).
//  Seul le jour en focus avait sa règle sombre (styles/wochenplan.js:209).
//
//  Calcul CSS, sans navigateur : la règle de base doit lire les jetons du
//  thème, et ces jetons doivent valoir EXACTEMENT les anciennes couleurs en
//  clair (le rendu clair ne change pas d'un caractère).
//  M2.reste-non-fait, 12.11.2026 — CSS pur, sans interrupteur (déclaré).
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { C } from "../../styles/tokens.js";

/** Le corps de la PREMIÈRE règle dont le sélecteur est exactement `sel`. */
function regel(sel) {
  const re = new RegExp("(^|[}\\s])" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}");
  const m = re.exec(css);
  return m ? m[2] : null;
}
/** La valeur d'un jeton dans le bloc :root du thème clair (le premier qui le pose). */
function hell(jeton) {
  const i = css.indexOf("--grund:" + C.paper);
  const m = new RegExp(jeton + ":([^;]+);").exec(css.slice(i));
  return m ? m[1].trim() : null;
}

describe("403/405 · B · .wm-tag-knopf suit le thème", () => {
  it("① la règle de base peint fond, encre et bord par les jetons du thème", () => {
    const r = regel(".wm-tag-knopf");
    expect(r, "règle .wm-tag-knopf trouvée").toBeTruthy();
    expect(r).toMatch(/background:var\(--flaeche\)/);
    expect(r).toMatch(/color:var\(--tinte\)/);
    expect(r).toMatch(/border:1px solid var\(--linie\)/);
    expect(r).not.toContain(C.card);
  });
  it("② le week-end lit le jeton du fond enfoncé, plus le beige du clair", () => {
    expect(regel(".wm-tag-knopf.we")).toMatch(/background:var\(--flaeche-tief\)/);
  });
  it("③ en clair, les jetons valent les anciennes couleurs (rendu clair inchangé)", () => {
    expect(hell("--flaeche")).toBe(C.card);
    expect(hell("--tinte")).toBe(C.ink);
    expect(hell("--linie")).toBe(C.line);
    expect(hell("--flaeche-tief")).toBe(C.lineSoft);
  });
  it("④ en sombre, ces jetons ont une valeur de nuit (aucun blanc)", () => {
    const i = css.indexOf("--grund:#141922");   // le bloc [data-theme=dark] des jetons de surface (styles.js, « les six surfaces sombres »)
    expect(i, "bloc sombre des surfaces trouvé").toBeGreaterThan(0);
    const bloc = css.slice(i, css.indexOf("}", i));
    expect(bloc).toMatch(/--flaeche:#1B222D/);
    expect(bloc).toMatch(/--tinte:#E4EAF2/);
    expect(bloc).toMatch(/--flaeche-tief:#161C26/);
  });
});
