// Ordre du Chef (24.12.2026) : « tu me les remets dans tous les modules ». La Lage garde son haut (19:40) ; tout le reste est de nouveau visible dessous, sans clic.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { neuUntenCss } from "../../lib/neuUnten1221.jsx"; import { DESKTOP_CSS, ORDRE_CSS, ORDRE_MOBIL_CSS } from "../../modules/v2/ansicht/lage/desktop1221.jsx";
const lies = (p) => readFileSync(p, "utf8");
describe("rien de replié dans la Lage", () => {
  it("toutes les vues de la Lage se posent seules, juste sous le haut ; le neuf (« Mehr zur Lage »), qui n'est qu'information, est tout en bas et fermé", () => {
    const s = lies("src/modules/smart/components/LageNeu.jsx");
    expect(s).toMatch(/setTimeout\(\(\) => setZahlen\(true\), ALLES_MS\)/); expect(s).toContain("return () => clearTimeout(t); }, []);");
    const ort = ['alt("oben")', 'anker="lage.liegt"', 'alt("rest")', 'anker="lage.mehr"'].map((x) => s.indexOf(x));
    expect(ort.every((x) => x > 0)).toBe(true); expect([...ort].sort((x, y) => x - y)).toEqual(ort);
    expect(s).not.toContain("Alle Zahlen und Ansichten");   // plus de clic en trop
  });
  it("une Frist montre ses Ketten sans clic ; plusieurs réunies tiennent sur une ligne", () => { expect(lies("src/modules/ketten/components/ErneuerungVorschlaege.jsx")).toContain("<details open={g.fristen.length === 1}>"); });
  it("l'ordre du 22.12. vaut aussi pour le bas de la page (lage.rest) : l'information tout en bas, « Mehr » en dernier, le travail du jour d'abord", () => {
    const rest = /lage\.rest/, css = neuUntenCss().split("\n"), info = css.find((z) => z.includes("v2.lage.voll"));
    expect(info).toMatch(rest); expect(info).toContain("{order:2}"); expect(css.find((z) => z.includes("start.mehr") && z.includes("order:3"))).toMatch(rest);
    expect(css.some((z) => /^(\[data-anker="lage\.rest"\])+>\.sx-raster\{order:-2\}$/.test(z))).toBe(true);
    for (const feuille of [ORDRE_CSS, ORDRE_MOBIL_CSS, DESKTOP_CSS]) expect(feuille).toMatch(rest);
  });
  it("« Heute zuerst » sans clic dans le bas de la page ; « Tagesplan öffnen » mène au Wochenplan", () => {
    const s = lies("src/modules/smart/components/Lage.jsx");
    expect(s).toContain("(ma && (teil || !l.profilWelt))"); expect(s).toContain('data-anker="start.heute.plan" onClick={onPlan}>'); expect(s).not.toContain('view: "cockpit"');
  });
});
