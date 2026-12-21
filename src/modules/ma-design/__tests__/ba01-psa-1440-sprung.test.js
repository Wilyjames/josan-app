// ba-01 · V-19 à 1440 (passe nav37, 14.11 04:11Z) : la section PSA s'ouvrait mais restait hors écran
// (top 1259 pour 900, scrollTop 0). À 1440 c'est la PAGE qui défile, et html porte scroll-behavior:smooth ;
// à 390 c'est la feuille (.mx-sheet), sans animation. Le saut doit être « instant » et venir après la mise en page.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lire = (r) => readFileSync(fileURLToPath(new URL(r, import.meta.url)), "utf8");
const plan = lire("../../maDesign2/plan/Plan.jsx");
const zeile = plan.split("\n").find((l) => l.includes("[psaZiel]);")) || "";
const maPlan = lire("../../ma/MaPlan.jsx");
const ziel = maPlan.split("\n").find((l) => l.includes("mcard-flash") && l.includes("scrollIntoView")) || "";

describe("V-19 · PSA à 1440 : un saut, après la mise en page", () => {
  it("① la page de la maison défile en douceur (la raison du défaut)", () => {
    expect(lire("../../../styles.js")).toMatch(/html\{scroll-behavior:smooth\}/);
  });
  it("② le saut vers la PSA est « instant », pas l'animation de la page", () => {
    expect(zeile).toMatch(/scrollIntoView\(\{ block: "start", behavior: "instant" \}\)/);
  });
  it("③ il vient après une image et une tâche (requestAnimationFrame puis setTimeout)", () => {
    expect(zeile).toMatch(/requestAnimationFrame\(\(\) => \{ t = setTimeout\(zeigen, 0\); \}\)/);
  });
  it("④ il est annulé au démontage (cancelAnimationFrame, clearTimeout)", () => {
    expect(zeile).toMatch(/cancelAnimationFrame\(f\); if \(t\) clearTimeout\(t\);/);
  });
  it("⑤ la section reste dépliée tout de suite (open = true avant le saut)", () => {
    expect(zeile.indexOf("el.open = true")).toBeGreaterThan(-1);
    expect(zeile.indexOf("el.open = true")).toBeLessThan(zeile.indexOf("requestAnimationFrame"));
  });
  // sonde nav37 (…v5ie) : le saut porte (t 97, page à 743), puis l'effet deep-link de MaPlan recentre la carte
  // en smooth (t 178) et la page revient à 0. Avec abschnitt « psa », la carte clignote mais ne recentre plus.
  it("⑥ MaPlan : pas de recentrage de la carte quand l'abschnitt est « psa »", () => {
    expect(ziel).toMatch(/if\(schichtZiel\.abschnitt!=="psa"\)el\.scrollIntoView\(\{behavior:"smooth",block:"center"\}\)/);
  });
  it("⑦ MaPlan : la carte clignote toujours (mcard-flash), et les autres deep-links recentrent toujours", () => {
    expect(ziel).toMatch(/el\.classList\.add\("mcard-flash"\)/);
    expect(ziel.match(/scrollIntoView/g)).toHaveLength(1);
  });
});
