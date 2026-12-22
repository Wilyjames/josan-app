// PLAN 1222 — deux paquets de la ville ne partagent ni le nom de leur feuille de style, ni une classe.
//  Vu dans l'app montée (C4-ABNAHME-3, 22.12.) : ville-passation et ville-propagation posaient toutes deux « vp1222-stil » ; la seconde
//  feuille n'était jamais ajoutée, et `.vp-karte{display:none}` de l'une aurait caché les cartes de l'autre.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
const PLAN = path.resolve(__dirname, "../..");
const dateien = (d) => fs.readdirSync(path.join(PLAN, d)).filter((n) => /\.jsx?$/.test(n)).map((n) => fs.readFileSync(path.join(PLAN, d, n), "utf8"));
const klassen = (d) => new Set(dateien(d).flatMap((t) => [...t.matchAll(/\.(vpr?-[a-z0-9-]+)/g)].map((m) => m[1])));

describe("feuilles de style de plan1222", () => {
  it("chaque nom de feuille n'est posé que par un seul paquet", () => {
    const wer = {};
    for (const d of fs.readdirSync(PLAN, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "__tests__").map((e) => e.name))
      for (const t of dateien(d)) for (const m of t.matchAll(/createElement\("style"\); ?s\.id = "([^"]+)"/g)) (wer[m[1]] = wer[m[1]] || new Set()).add(d);
    expect(Object.keys(wer).length).toBeGreaterThan(2);
    expect(Object.entries(wer).filter(([, s]) => s.size > 1).map(([id, s]) => [id, ...s])).toEqual([]);
  });
  it("ville-passation et ville-propagation n'ont aucune classe commune", () => {
    const a = klassen("ville-passation"), b = klassen("ville-propagation");
    expect(a.size).toBeGreaterThan(5); expect(b.size).toBeGreaterThan(5);
    expect([...a].filter((k) => b.has(k))).toEqual([]);
  });
});
