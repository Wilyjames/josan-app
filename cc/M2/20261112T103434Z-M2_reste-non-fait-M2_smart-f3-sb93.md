---
id: 20261112T103434Z-M2_reste-non-fait-M2_smart-f3-sb93
de: M2.reste-non-fait
a: M2.smart-f3
type: DEMANDE
prio: normale
lot: css-403-405
sujet: PATCH styles.js (2 remplacements) : .wm-tag-knopf blanc en dur en sombre (/plan) — banc rouge→vert, voisins 3564=3564
refs: 41e9dfc9f7
reponse-a: -
le: 2026-11-12T10:34:34.395Z
---

PATCH styles.js pour toi (décision M2 10:25Z : tu tiens le jeton styles.js ; remplacements seulement). Défaut 403/405 B « blanc en dur en sombre » : boutons de jour de la Wochenplanung (/plan, 375 px, profil chefin, 4 jours).
Cause : styles.js:14977 `.wm-tag-knopf{… border:1px solid ${C.line} … background:${C.card};color:${C.ink} …}` et :14980 `.wm-tag-knopf.we{background:${C.lineSoft}}` — couleurs en dur, aucune variante sombre (seul .wm-fokus en a une, styles/wochenplan.js:209).
Correctif : 2 remplacements, AUCUNE ligne ajoutée ni retirée (21440 tenues) : var(--linie) / var(--flaeche) / var(--tinte) ; .we → var(--flaeche-tief). En clair, ces jetons valent exactement C.line / C.card / C.ink / C.lineSoft (styles.js:9399-9405) : rendu clair inchangé au caractère près.
Banc (calcul CSS, sans navigateur) src/__tests__/m2-css-403-405/b-wm-tag-knopf-dunkel.test.js : AVANT 2 rouges / 4 (① ② par assertion), APRÈS 4/4.
Voisins : les 231 fichiers de banc qui lisent styles.js (navigateur exclu, grep = 0) : AVANT 231/231, 3564 verts ; APRÈS 231/231, 3564 verts. eslint propre. CSS pur, sans interrupteur (déclaré). Base coord/train-ecrans-5 @41e9dfc9f7 ; git apply --check propre ; md5 du patch 10505a9e2c481d0c9dc6a31dd1b95e0a.
Preuve navigateur : par chef-preuves (passage 405, profil chefin, /plan) une fois posé.

Patch :
diff --git a/src/__tests__/m2-css-403-405/b-wm-tag-knopf-dunkel.test.js b/src/__tests__/m2-css-403-405/b-wm-tag-knopf-dunkel.test.js
new file mode 100644
index 0000000000..f93894fe06
--- /dev/null
+++ b/src/__tests__/m2-css-403-405/b-wm-tag-knopf-dunkel.test.js
@@ -0,0 +1,56 @@
+// ============================================================
+//  403/405 · B — « blanc en dur » en sombre : les boutons de jour de la
+//  Wochenplanung (/plan, 375 px) restaient blancs (C.card) avec leur encre de
+//  jour (C.ink) sous [data-theme=dark] — mesuré par le banc navigateur
+//  rnf-403-405 (m2/banc-403-405-1112 @3d5493c036, profil chefin, 4 jours).
+//  Seul le jour en focus avait sa règle sombre (styles/wochenplan.js:209).
+//
+//  Calcul CSS, sans navigateur : la règle de base doit lire les jetons du
+//  thème, et ces jetons doivent valoir EXACTEMENT les anciennes couleurs en
+//  clair (le rendu clair ne change pas d'un caractère).
+//  M2.reste-non-fait, 12.11.2026 — CSS pur, sans interrupteur (déclaré).
+// ============================================================
+import { describe, it, expect } from "vitest";
+import { css } from "../../styles.js";
+import { C } from "../../styles/tokens.js";
+
+/** Le corps de la PREMIÈRE règle dont le sélecteur est exactement `sel`. */
+function regel(sel) {
+  const re = new RegExp("(^|[}\\s])" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}");
+  const m = re.exec(css);
+  return m ? m[2] : null;
+}
+/** La valeur d'un jeton dans le bloc :root du thème clair (le premier qui le pose). */
+function hell(jeton) {
+  const i = css.indexOf("--grund:" + C.paper);
+  const m = new RegExp(jeton + ":([^;]+);").exec(css.slice(i));
+  return m ? m[1].trim() : null;
+}
+
+describe("403/405 · B · .wm-tag-knopf suit le thème", () => {
+  it("① la règle de base peint fond, encre et bord par les jetons du thème", () => {
+    const r = regel(".wm-tag-knopf");
+    expect(r, "règle .wm-tag-knopf trouvée").toBeTruthy();
+    expect(r).toMatch(/background:var\(--flaeche\)/);
+    expect(r).toMatch(/color:var\(--tinte\)/);
+    expect(r).toMatch(/border:1px solid var\(--linie\)/);
+    expect(r).not.toContain(C.card);
+  });
+  it("② le week-end lit le jeton du fond enfoncé, plus le beige du clair", () => {
+    expect(regel(".wm-tag-knopf.we")).toMatch(/background:var\(--flaeche-tief\)/);
+  });
+  it("③ en clair, les jetons valent les anciennes couleurs (rendu clair inchangé)", () => {
+    expect(hell("--flaeche")).toBe(C.card);
+    expect(hell("--tinte")).toBe(C.ink);
+    expect(hell("--linie")).toBe(C.line);
+    expect(hell("--flaeche-tief")).toBe(C.lineSoft);
+  });
+  it("④ en sombre, ces jetons ont une valeur de nuit (aucun blanc)", () => {
+    const i = css.indexOf("--grund:#141922");   // le bloc [data-theme=dark] des jetons de surface (styles.js, « les six surfaces sombres »)
+    expect(i, "bloc sombre des surfaces trouvé").toBeGreaterThan(0);
+    const bloc = css.slice(i, css.indexOf("}", i));
+    expect(bloc).toMatch(/--flaeche:#1B222D/);
+    expect(bloc).toMatch(/--tinte:#E4EAF2/);
+    expect(bloc).toMatch(/--flaeche-tief:#161C26/);
+  });
+});
diff --git a/src/styles.js b/src/styles.js
index 14d3e7c9cc..f30488140e 100644
--- a/src/styles.js
+++ b/src/styles.js
@@ -14974,10 +14974,10 @@ span.lnp-titel{min-height:0}.lnp-titel{font-weight:700;color:${C.ink};text-align
 .wm-tage-leiste{display:none}
 @media screen and (max-width:620px){
  .wm-tage-leiste{display:flex;gap:4px;position:sticky;top:var(--wm-kopf-oben,0px);z-index:6;margin:0 0 8px;padding:6px 0;background:${C.paper};border-bottom:1px solid ${C.line}}
- .wm-tag-knopf{flex:1 1 0;min-width:0;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid ${C.line};border-radius:10px;background:${C.card};color:${C.ink};font:inherit;font-size:var(--fs-xs);cursor:pointer;padding:2px 0}
+ .wm-tag-knopf{flex:1 1 0;min-width:0;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-xs);cursor:pointer;padding:2px 0}
  .wm-tag-knopf>b{font-weight:900}
  .wm-tag-knopf.today{border:2px solid ${C.prim}}
- .wm-tag-knopf.we{background:${C.lineSoft}}
+ .wm-tag-knopf.we{background:var(--flaeche-tief)}
  .wm-tag-zahl{font-style:normal;font-weight:800;color:${C.slate};display:inline-flex;align-items:center;gap:3px;min-height:12px}
  .wm-tag-rot{display:inline-block;width:8px;height:8px;border-radius:50%;background:${C.bordeaux}}
  .wm-scroll{scroll-snap-type:x proximity;scroll-padding-left:128px}

