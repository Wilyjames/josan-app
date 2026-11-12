// 04.09.2026 (16 h 45), le propriétaire : « WIRTSCHAFTS-ALARME ▸ Öffnen ne marche pas ».
// Le bouton MARCHAIT : il ouvrait la ligne du Pilotage deux blocs plus bas, hors
// de l'écran, sans un mot. Une ouverture qu'on ne voit pas n'est pas une
// ouverture. Ce banc lit la source : l'ouverture défile jusqu'à la ligne, la
// signale (halo .tr-fokus), et la ligne se laisse trouver (data-baustelle).
//
// 17 h, même heure : « le cadre des Stellungnahmen est petit, on ne voit pas
// les notes » — la lucarne de 60 vh de .kf-liste est levée pour les deux
// listes de l'écran Notation (.kf-liste.ganz).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "..", "..");
const lire = (p) => readFileSync(join(SRC, p), "utf8").replace(/\r\n/g, "\n");

describe("WIRTSCHAFTS-ALARME ▸ Öffnen — une ouverture qui se voit", () => {
  const jsx = lire("modules/statistik/components/WirtschaftCockpit.jsx");
  const css = lire("styles.js");

  it("alarmOeffnen ouvre la ligne ET demande le saut (setOffenRow + setSpringe)", () => {
    expect(jsx).toMatch(/const alarmOeffnen = \(name\) => \{ const b = alarmZiel\(name\); if \(b\) \{ setOffenRow\(b\); setSpringe\(/);
  });

  it("le saut défile la ligne au centre, la signale par .tr-fokus et lui donne le focus", () => {
    const i = jsx.indexOf("useEffect(() => {\n    if (!springe");
    expect(i, "l'effet du saut existe").toBeGreaterThan(0);
    // TRAIN 3 wagon 4 (17.10.2026) : la fenêtre de 900 caractères était une
    // largeur figée. La borne se dérive : l'effet du saut court jusqu'à ses
    // dépendances (`}, [`), et tout ce que la règle exige vit DANS cet effet.
    const effet = jsx.slice(i, jsx.indexOf("}, [", i));
    expect(effet).toMatch(/tr\[data-baustelle\]/);
    expect(effet).toMatch(/scrollIntoView\(\{ block: "center"/);
    expect(effet).toMatch(/classList\.add\("tr-fokus"\)/);
    expect(effet).toMatch(/classList\.remove\("tr-fokus"\)/);
    expect(effet).toMatch(/\.focus\(\{ preventScroll: true \}\)/);
  });

  it("la ligne du Pilotage porte data-baustelle et se laisse focaliser (tabIndex -1)", () => {
    expect(jsx).toMatch(/<tr (?:data-anker="[^"]*" )?key=\{r\.baustelle\} style=\{\{ cursor: "pointer" \}\} data-baustelle=\{r\.baustelle\} tabIndex=\{-1\}/);
  });

  it("le saut ne lit pas l'horloge pendant le rendu (compteur, jamais Date.now)", () => {
    expect(jsx).not.toMatch(/setSpringe\(\{ b, t: Date\.now\(\) \}\)/);
    expect(jsx).toMatch(/setSpringe\(\(s\) => \(\{ b, n: \(s \? s\.n : 0\) \+ 1 \}\)\)/);
  });

  it("le halo existe dans styles.js et s'éteint tout seul (animation, pas un état)", () => {
    expect(css).toMatch(/@keyframes tr-fokus\{/);
    expect(css).toMatch(/\.tbl tr\.tr-fokus>td\{animation:tr-fokus 1\.6s ease-out\}/);
  });
});

describe("Notation & Stellungnahme — les listes se lisent en entier", () => {
  const jsx = lire("modules/notation/components/StellungnahmeBereich.jsx");
  const css = lire("styles.js");

  it("les deux listes (Stellungnahmen, Noten-Übersicht) portent .ganz", () => {
    // 05.09.2026 (verificateur, vague « front-end premium ») — BANC ADAPTE SUR
    // SON MOTIF, JAMAIS SUR SA REGLE. La regle est « les deux listes portent
    // .ganz », donc la lucarne de 60 vh est levee ; le motif epinglait le
    // litteral `className="kf-liste ganz"`, guillemet fermant compris. Le
    // territoire notation pose desormais une classe de finition a cote
    // (`kf-liste ganz st-liste`) : .ganz est toujours la. On lit le JETON.
    const n = (jsx.match(/className="kf-liste ganz(?=[\s"])/g) || []).length;
    expect(n).toBeGreaterThanOrEqual(2);
  });

  it(".kf-liste.ganz lève la lucarne de 60 vh", () => {
    expect(css).toMatch(/\.kf-liste\.ganz\{max-height:none;overflow:visible/);
  });
});
