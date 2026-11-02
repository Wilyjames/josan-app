// ============================================================
//  EXT-02b · M1 · 28.10.2026 — DES CODES D'ARTICLE EN DOUBLE (M-MAGNET,
//  M-SIGNAL), VUS AU TEST D'ÉCRAN 3.4.
//
//  Le code court (`matArtikelCode`, 6 derniers caractères de l'id) n'est pas
//  unique : `std-fa-magnet` et `std-gleismagnet` donnent tous deux M-MAGNET
//  (n°287). Le lecteur refuse un code ambigu en le nommant, l'étiquette QR le
//  signale — mais la liste INVENTAR du Lager, là où l'on gère les articles,
//  ne disait rien. Elle les NOMME désormais : code, puis les articles.
//  RÈGLE DU PROPRIÉTAIRE : on montre, on ne fusionne pas, on n'efface rien —
//  aucun bouton d'action, aucune écriture. Pas de migration ici (celle de D,
//  20261029180200_r35_material_code_eindeutig, est à part).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MATERIAL_STAMMDATEN } from "../logic.js";
import MatCodeWarnung from "../components/MatCodeWarnung.jsx";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const INVENTAR_SEC = APP.slice(APP.indexOf('<Sec anker="mat.inventar"'), APP.indexOf('<Sec anker="mat.inventar"') + 2500);
const SIGNAL = [{ id: "a-hornsignal", name: "Horn-Signal" }, { id: "a-lichtsignal", name: "Licht-Signal" }];

describe("EXT-02b · M1 — les codes en double se lisent dans l'inventaire", () => {
  it("M-MAGNET (Stammdaten) et M-SIGNAL : le code, puis les articles", () => {
    const html = renderToStaticMarkup(<MatCodeWarnung inventar={[...MATERIAL_STAMMDATEN, ...SIGNAL]} />);
    expect(html).toContain('data-anker="mat.inventar.code-doppelt"');
    expect(html).toContain("M-MAGNET");
    expect(html).toContain("FA Magnet");
    expect(html).toContain("Gleismagnet bis 1000 Hz");
    expect(html).toContain("M-SIGNAL");
    expect(html).toContain("Horn-Signal");
  });

  it("rien à dire quand tout est unique", () => {
    expect(renderToStaticMarkup(<MatCodeWarnung inventar={SIGNAL.slice(0, 1)} />)).toBe("");
  });

  it("on montre, on ne fusionne pas : aucun bouton, aucune action", () => {
    const html = renderToStaticMarkup(<MatCodeWarnung inventar={[...MATERIAL_STAMMDATEN, ...SIGNAL]} />);
    expect(html).not.toContain("<button");
    const src = readFileSync(new URL("../components/MatCodeWarnung.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/Repository|sSet|onClick|zusammenf|loesch|löschen/i);
  });

  it("la liste INVENTAR du Lager la monte", () => {
    expect(INVENTAR_SEC).toContain("<MatCodeWarnung inventar={inventar}/>");
  });
});
