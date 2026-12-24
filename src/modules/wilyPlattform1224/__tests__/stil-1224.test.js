// 24.12.2026 — chaque valeur de style nommée ici existe quelque part. La flèche d'envoi de « Frag Wily » avait perdu son image (`--wtm-senden`) pendant une
//  réécriture : un carré sombre dans le rond d'or, qu'aucune photo ne montrait, parce que le champ y était vide.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? dateien(path.join(d, e.name)) : /\.(?:css|jsx?)$/.test(e.name) ? [path.join(d, e.name)] : []));

describe("les valeurs de style de Wily", () => {
  for (const [ort, vor] of [["src/modules/wilyPlattform1224", "wpl"], ["src/modules/wilyTeam1224", "wtm"]]) it(`${ort} : aucun var(--${vor}-…) sans valeur ni repli`, () => {
    const texte = dateien(ort).map((f) => fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")), gesetzt = new Set(), genutzt = new Set();
    for (const t of texte) {
      for (const m of t.matchAll(new RegExp(`(--${vor}-[a-z0-9-]+)["']?\\s*:`, "g"))) gesetzt.add(m[1]);
      for (const m of t.matchAll(new RegExp(`var\\((--${vor}-[a-z0-9-]+)\\s*\\)`, "g"))) genutzt.add(m[1]);
    }
    expect(genutzt.size).toBeGreaterThan(10); expect([...genutzt].filter((k) => !gesetzt.has(k))).toEqual([]);
  });
});
