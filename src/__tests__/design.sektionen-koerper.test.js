// ============================================================
//  UNE SECTION SANS CORPS COLLE SON CONTENU AU BORD.
//
//  07.08.2026 — « EINSTELLUNGEN — VERBRAUCH (AUTO & BUS) … et FUHRPARK —
//  FAHRZEUGE doivent être harmonisés ». Mesuré au navigateur : dans une
//  section correcte, le contenu commence à 35 px du bord de la carte ;
//  dans ces deux-là, à 15 px — c'est-à-dire collé. La typographie n'y
//  était pour rien : toutes les tailles sont sur l'échelle de la maison.
//  Ce qui manquait, c'est `sec-b`, le corps qui porte la respiration de
//  TOUTES les sections de l'app.
//
//  Huit sections avaient le même oubli, dans quatre modules. Une seule
//  ligne CSS l'aurait masqué (`.sec>*{padding}`) — mais elle aurait aussi
//  cassé les sections dont le contenu doit toucher les bords. C'est la
//  STRUCTURE qui doit être la même partout, pas un rattrapage.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");

function jsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

/** Chaque `<section className="sec">` du fichier, avec son bloc complet —
 *  bornes trouvées en comptant les balises `<section>` imbriquées. */
function sektionen(src) {
  const out = [];
  const re = /<section [^>]*className="sec"[^>]*>/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index, tiefe = 0, start = false;
    while (i < src.length) {
      if (src.startsWith("<section", i)) { tiefe += 1; start = true; }
      else if (src.startsWith("</section>", i)) { tiefe -= 1; if (start && tiefe <= 0) break; }
      i += 1;
    }
    const block = src.slice(m.index, i);
    const t = block.match(/className="sec-t"[^>]*>([\s\S]{0,80}?)</);
    out.push({ block, zeile: src.slice(0, m.index).split("\n").length,
      titel: (t ? t[1] : "").replace(/\s+/g, " ").trim().slice(0, 46) });
  }
  return out;
}

describe("chaque section porte son corps", () => {
  it("le corps est bien ce qui donne la respiration — la règle existe", () => {
    // si cette règle change, tout le reste de ce banc perd son sens
    expect(css).toMatch(/\.sec-b\{padding:17px 20px\}/);
  });

  it("aucune section ne colle son contenu au bord de la carte", () => {
    const fehlend = [];
    for (const f of jsx(SRC)) {
      const src = fs.readFileSync(f, "utf8");
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      for (const s of sektionen(src)) {
        if (/className="sec-b"/.test(s.block)) continue;
        // une section qui ne contient QUE son en-tête est un bandeau, pas
        // une section à corps : il n'y a rien à faire respirer.
        const nurKopf = s.block.replace(/<div className="sec-h"[\s\S]*?<\/div>\s*<\/section>/, "");
        if (!/<(div|table|section|ul|p|span|button)/.test(nurKopf)) continue;
        fehlend.push(`${rel}:${s.zeile} — ${s.titel || "(sans titre)"}`);
      }
    }
    expect(fehlend,
      "sans `sec-b`, le contenu commence à 15 px au lieu de 35 — collé au bord")
      .toEqual([]);
  });
});
