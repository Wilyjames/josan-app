// ============================================================
//  07.11.2026 · HOTFIX — LE LOGO DE CHARGEMENT NE BOUGE PLUS.
//
//  Proprietaire (relayé par A, lz2x) : « au chargement de la page comme c est
//  rapide il faut laisser le logo non animé ». Le chargement dure moins que
//  l'animation : le tracé en boucle (3,6 s) et le flottement (2,8 s) n'ont
//  jamais le temps d'aller au bout, on ne voit qu'un trait qui hésite.
//
//  Les DEUX écrans de chargement, dans l'ordre où on les voit :
//   ① index.html, #boot0 : le HTML statique, avant que React ne monte ;
//   ② App.jsx, l'écran `boot` (tant que `!loaded`), avec la feuille .boot-logo.
//  Sur chacun, aucune animation ni transition ne s'applique au logo — ni à
//  l'élément, ni à ses tracés. Le logo de l'accueil (AuthGate, il se trace UNE
//  fois sur un écran qui reste) n'est pas un écran de chargement : hors champ.
//
//  Le fondu d'entrée du bloc (b0in / bootin, 0,6 s) n'est pas une animation
//  DU logo et reste.
// ============================================================
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lire = (f) => readFileSync(path.join(RACINE, f), "utf8");

/** Les règles `sélecteur{corps}` d'une feuille (les @media gardent leurs règles internes). */
function regeln(css) {
  const out = [];
  const ohneKommentar = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of ohneKommentar.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) out.push({ sel: m[1].trim(), body: m[2] });
  return out;
}
/** Une déclaration qui ANIME : animation/transition autre que « none ». */
function bewegt(body) {
  const d = [];
  for (const m of body.matchAll(/(?:^|;)\s*(animation(?:-name)?|transition(?:-property)?)\s*:\s*([^;]+)/g)) {
    if (!/^\s*none\s*$/i.test(m[2])) d.push(`${m[1]}:${m[2].trim()}`);
  }
  return d;
}

describe("hotfix 07.11 · le logo de chargement est statique", () => {
  it("① index.html (#boot0) : aucune règle n'anime .b0logo ni ses tracés", () => {
    const html = lire("index.html");
    const style = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || "";
    const logo = regeln(style).filter((r) => /\.b0logo/.test(r.sel));
    expect(logo.length, "les règles du logo existent (garde-fou du banc)").toBeGreaterThan(0);
    const fautif = logo.filter((r) => bewegt(r.body).length).map((r) => `${r.sel} → ${bewegt(r.body).join(" ; ")}`);
    expect(fautif, `animations sur le logo : ${fautif.join(" | ")}`).toEqual([]);
    expect(html, "le logo est bien dans #boot0").toMatch(/<svg class="b0logo"/);
  });

  it("② App.jsx, écran `boot` : le LinienLogo de chargement n'est pas animé", () => {
    expect(lire("src/legacy/App.jsx")).toContain("<StartBild app/>");
    const boot = lire("src/components/StartBild.jsx").match(/<LinienLogo[^>]*className="startbild-logo"[^>]*\/>/);
    expect(boot, "le logo de l'écran boot existe").not.toBeNull();
    expect(boot[0], "pas de prop `animiert`").not.toMatch(/\banimiert\b/);
  });

  it("③ styles.js : la règle .boot-logo n'anime pas le logo", () => {
    const css = lire("src/styles.js");
    const logo = regeln(css).filter((r) => /\.boot-logo\b/.test(r.sel));
    expect(logo.length, "la règle .boot-logo existe").toBeGreaterThan(0);
    const fautif = logo.filter((r) => bewegt(r.body).length).map((r) => `${r.sel} → ${bewegt(r.body).join(" ; ")}`);
    expect(fautif, `animations sur .boot-logo : ${fautif.join(" | ")}`).toEqual([]);
  });
});
