// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — « ZUSCHLAGSSÄTZE AB DATUM »
//  (components/ZuschlagSaetze.jsx), par analogie avec P068-F2.
//
//   Z-1  Une frappe illisible (« 2:5 », « 25 % ») : ZahlFeld crie mais garde le
//        dernier préfixe lisible ; « Übernehmen » enregistrait CE préfixe comme
//        taux de Zuschlag, daté, au Verlauf. → grisé avec motif.
//   Z-2  Les mois clos se lisent en arrière-plan ; une lecture tombée
//        (`.catch(() => {})`) ou pas encore finie laissait `geschlossen = []` :
//        un « gültig ab » dans un mois clos passait la garde (abDatumFehler).
//        → grisé avec motif tant que les mois clos ne sont pas LUS.
//   Z-3  Double clic : deux écritures du même satz. → une seule à la fois.
//  Aucun calcul de paie changé (seules des écritures fausses sont empêchées) :
//  pas d'interrupteur. Données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ZuschlagSaetze from "../components/ZuschlagSaetze.jsx";
import { zsSperre, ZS_SPERRE } from "../components/zuschlagSaetzeSchirm.js";

const QUELLE = readFileSync("src/modules/lohn/components/ZuschlagSaetze.jsx", "utf8");

describe("lohn2 · Z-1..Z-3 — Zuschlagssätze : rien ne s'écrit sur une base fausse", () => {
  it("la règle, dans l'ordre des motifs", () => {
    const ok = { gewaehlt: true, lesbar: true, geschlossen: [], laeuft: false };
    expect(zsSperre(ok)).toBe("");
    expect(zsSperre({ ...ok, gewaehlt: false })).toBe(ZS_SPERRE.art);
    expect(zsSperre({ ...ok, lesbar: false })).toBe(ZS_SPERRE.unlesbar);
    expect(zsSperre({ ...ok, geschlossen: null })).toBe(ZS_SPERRE.liest);
    expect(zsSperre({ ...ok, geschlossen: "fehler" })).toBe(ZS_SPERRE.fehler);
    expect(zsSperre({ ...ok, laeuft: true })).toBe(ZS_SPERRE.laeuft);
  });
  it("Z-1 : les trois ZahlFeld disent s'ils sont lisibles", () => {
    expect((QUELLE.match(/<ZahlFeld[^>]*onGueltig=\{/g) || []).length).toBe(3);
  });
  it("Z-2 : une lecture tombée des mois clos se garde, elle ne retombe plus sur []", () => {
    expect(QUELLE).not.toContain(".catch(() => {});");
    expect(QUELLE).toContain('setGeschlossen("fehler")');
    expect(QUELLE).toContain("useState(null)");
  });
  it("Z-1..Z-3 : le bouton et `uebernehmen` lisent la même règle", () => {
    // l'épingle k3 ⑦ garde `disabled={!gewaehlt} title={…}` mot pour mot ; les autres motifs le surchargent
    expect(QUELLE).toContain("{...(gewaehlt && sperre ? { disabled: true, title: tt(sperre) } : {})}>");
    const u = QUELLE.slice(QUELLE.indexOf("const uebernehmen = async"), QUELLE.indexOf("return (", QUELLE.indexOf("const uebernehmen = async")));
    expect(u).toContain("if (sperre) return;");
    expect(u).toContain("finally { setLaeuft(false); }");
  });
  it("témoin : écran rendu (droit d'édition) — bouton grisé avant le choix d'une Art", () => {
    const m = renderToStaticMarkup(createElement(ZuschlagSaetze, { sd: { zuschlaege: {} }, setStammdaten: () => {}, drole: "chefin", geschlossen: [] }));
    expect(m).toMatch(/data-testid="zs-uebernehmen"[^>]*disabled/);
  });
});

describe("lohn2 · Z-5 — « ÜZ umwandeln » (ZuschlagRegelZusatz.jsx) : même garde des mois clos", () => {
  const Q = readFileSync("src/modules/lohn/components/ZuschlagRegelZusatz.jsx", "utf8");
  const U = Q.slice(Q.indexOf("export function UezHinweis"));
  it("lecture tombée → \"fehler\", pas [] ; pas encore lue → null", () => {
    expect(U).not.toContain(".catch(() => {});");
    expect(U).toContain('setGeschlossen("fehler")');
    expect(U).toContain("const [geschlossen, setGeschlossen] = useState(null);");
  });
  it("le vorschlag ne se calcule que sur des mois clos LUS ; le bouton et `umwandeln` lisent la règle", () => {
    expect(U).toContain("uezVorschlagAb(heuteIso(), Array.isArray(geschlossen) ? geschlossen : [])");
    expect(U).toContain("const sperre = zsSperre({ gewaehlt: true, lesbar: true, geschlossen, laeuft });");
    expect(U.slice(U.indexOf("const umwandeln = async"), U.indexOf("const umwandeln = async") + 60)).toContain("if (sperre) return;");
    expect(U).toMatch(/data-testid="uez-umwandeln-ok" onClick=\{umwandeln\} disabled=\{!!sperre\} title=\{sperre \? tt\(sperre\) : ""\}/);
  });
});
