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
  it("« Josan denkt mit » (ce qui vient, les sept dimensions, les ordres, la mesure) se lit sans clic, tout en bas, jamais dans le bloc fermé", () => {
    const s = lies("src/modules/smart/components/LageNeu.jsx"), denkt = s.indexOf('data-anker="lage.denkt"'), zu = s.indexOf("</Block>", s.indexOf('anker="lage.mehr"'));
    expect(denkt).toBeGreaterThan(zu); expect(s).toContain("{zahlen || mehr ? <div");   // après le premier dessin
    for (const x of ["<Horizonte liste", "<Dimensionen dimensionen", "<Auftraege auftraege", "{messung}"]) { expect(s.indexOf(x), x).toBeGreaterThan(denkt); expect(s.indexOf(x, s.indexOf(x) + 1), x).toBe(-1); }
  });
  it("une Frist montre ses Ketten sans clic ; plusieurs réunies tiennent sur une ligne", () => { expect(lies("src/modules/ketten/components/ErneuerungVorschlaege.jsx")).toContain("<details open={g.fristen.length === 1}>"); });
  it("l'ordre du 22.12. vaut aussi pour le bas de la page (lage.rest) : l'information tout en bas, « Mehr » en dernier, « Heute im Einsatz » et « Jetzt erledigen » après le Leitstand", () => {
    const rest = /lage\.rest/, css = neuUntenCss().split("\n"), info = css.find((z) => z.includes("v2.lage.voll"));
    expect(info).toMatch(rest); expect(info).toContain("{order:2}"); expect(css.find((z) => z.includes("start.mehr") && z.includes("order:3"))).toMatch(rest);
    expect(css.some((z) => />\.sx-raster\{order/.test(z))).toBe(false); const lage = lies("src/modules/smart/components/Lage.jsx"); expect(lage.indexOf("{obenSchon ? null : raster}")).toBeGreaterThan(lage.indexOf('<Leitstand teil="rest"'));
    for (const feuille of [ORDRE_CSS, ORDRE_MOBIL_CSS, DESKTOP_CSS]) expect(feuille).toMatch(rest);
  });
  it("« Heute zuerst » sans clic dans le bas de la page ; « Tagesplan öffnen » mène au Wochenplan", () => {
    const s = lies("src/modules/smart/components/Lage.jsx");
    expect(s).toContain("(ma && (teil || !l.profilWelt))"); expect(s).toContain('data-anker="start.heute.plan" onClick={onPlan}>'); expect(s).not.toContain('view: "cockpit"');
  });
});
