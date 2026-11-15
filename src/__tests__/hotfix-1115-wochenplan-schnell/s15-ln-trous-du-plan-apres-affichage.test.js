// ============================================================
//  HOTFIX 15.11 · LENTEUR (LN-Management) — LE BANDEAU « BAUSTELLEN OHNE
//  LEISTUNGSNACHWEIS » NE BLOQUE PLUS L'OUVERTURE DE L'ÉCRAN.
//  Profil du banc : planLuecken = 333 ms dans le premier rendu (la fassung du
//  planFolger rejouée pour chaque grappe du plan). Le bandeau est un avis : il
//  se calcule au repos, après le premier affichage. Données de démonstration.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { demoData } from "../../lib/demoData.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import LnPlanLuecken from "../../modules/ln/components/LnPlanLuecken.jsx";

function mitLuecke() {
  const data = demoData();
  const kunden = (data.stammdaten && data.stammdaten.kundenStammdaten) || [];
  const gleich = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const ziel = checklisteGrappen({ weeks: data.weeks }).find((g) => g.kunde && kunden.some((x) => gleich(x.name, g.kunde)));
  kunden.find((x) => gleich(x.name, ziel.kunde)).lnwMitIstzeiten = true;
  return data;
}
const hatte = Object.prototype.hasOwnProperty.call(globalThis, "window");
const vorher = globalThis.window;
afterEach(() => { if (hatte) globalThis.window = vorher; else delete globalThis.window; });

describe("s15 · LN-Management : les trous du plan se calculent après l'affichage", () => {
  it("① au navigateur, le PREMIER rendu ne calcule rien (le bandeau vient au repos)", () => {
    const data = mitLuecke();
    globalThis.window = {};
    let gelesen = 0;
    const beobachtet = { stammdaten: data.stammdaten, get weeks() { gelesen += 1; return data.weeks; } };
    expect(renderToStaticMarkup(createElement(LnPlanLuecken, { data: beobachtet }))).toBe("");
    expect(gelesen).toBe(1);   // lu pour la dépendance, jamais parcouru
  });

  it("② hors navigateur (rendu statique), le bandeau est là tout de suite, comme avant", () => {
    const html = renderToStaticMarkup(createElement(LnPlanLuecken, { data: mitLuecke() }));
    expect(html).toContain('data-anker="ln-mgmt.plan-luecken"');
    expect(html).toContain("wartet auf Ist-Zeiten");
  });

  it("③ le calcul attend le repos par la porte de la maison, et reste mémorisé", () => {
    const q = readFileSync(new URL("../../modules/ln/components/LnPlanLuecken.jsx", import.meta.url), "utf8");
    expect(q).toContain("useEffect(() => (bereit ? undefined : imLeerlauf(() => setBereit(true))), [bereit]);");
    expect(q).toContain("useMemo(() => (bereit ? planLuecken({ weeks, stammdaten }) : null), [bereit, weeks, stammdaten]);");
  });
});
