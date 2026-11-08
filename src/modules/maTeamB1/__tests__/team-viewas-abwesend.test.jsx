// B1-r8 (règle viewAs de A, relayée par B) : en Nur-Ansicht une action impossible est ABSENTE du DOM, jamais grisée.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import AntraegeKnopf from "../AntraegeKnopf.jsx";
import TeamChats from "../TeamChats.jsx";
const DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
describe("Team MA · viewAs : absent, jamais grisé", () => {
  it("aucun composant de maTeamB1 ne grise une action sur nurLesen (disabled={nurLesen…})", () => {
    const fautifs = readdirSync(DIR).filter((f) => f.endsWith(".jsx")).filter((f) => /disabled=\{\s*nurLesen\b/.test(readFileSync(join(DIR, f), "utf8")));
    expect(fautifs).toEqual([]);
  });
  it("rendu Nur-Ansicht : ni « Anträge & Belege », ni « Neue Nachricht »", () => {
    expect(renderToStaticMarkup(<AntraegeKnopf nurLesen />)).toBe("");
    const h = renderToStaticMarkup(<TeamChats zeilen={[]} nurLesen />);
    expect(h).not.toContain('data-v="neu"');
    expect(renderToStaticMarkup(<TeamChats zeilen={[]} />)).toContain('data-v="neu"');
  });
});
