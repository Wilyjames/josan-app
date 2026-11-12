// 09.11 · KOMM-12 — le propriétaire : « on doit pouvoir changer le Hintergrund de chaque conversation » … « ça doit être dans les
// Einstellungen, ça ne doit pas surcharger quoi que ce soit » : rien dans le fil, tout dans Einstellungen.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (r) => readFileSync(new URL(r, import.meta.url), "utf8");

describe("KOMM-12 · un fond par conversation, choisi dans les Einstellungen", () => {
  const s = lies("../komm/KommTeam.jsx"), r = lies("../komm/KommRubriken.jsx");
  it("rien dans le fil : pas d'entrée de menu, pas de bande", () => {
    expect(s).not.toMatch(/Hintergrund dieses Chats|km-wandwahl|setWandAuf/);
  });
  it("Einstellungen : choisir un chat, puis son fond (ou « Standard ») ; rangé par fil sur cet appareil", () => {
    expect(r).toContain('data-anker="team.set.faden-wand.chat"');
    expect(r).toContain("onClick={() => setFadenWand(fadenId, w)}");
    expect(r).toContain('[["", "Standard"], ...WALLS.map(');
    expect(s).toContain('const FADEN_WAND_KEY = "komm.team.wand.faden";');
    expect(s).toMatch(/if \(w && WALLS\.includes\(w\)\) n\[id\] = w; else delete n\[id\];/);
  });
  it("le fond du fil ouvert prime sur le fond général", () => {
    expect(s).toContain("const wandJetzt = (cur && WALLS.includes(fadenWand[cur]) && fadenWand[cur]) || wand;");
    expect(s).toContain('style={wandJetzt !== WALLS[0] ? { "--wallc": wandJetzt } : undefined}');
  });
  it("style clair + sombre, sans !important", () => {
    const css = lies("../komm/kommRahmen.css"), t = css.slice(css.indexOf("§25"));
    expect(t).toMatch(/#komm-maquette\.teamapp \.km-einst-faden\{/);
    expect(t).toMatch(/\[data-theme=dark\] #komm-maquette\.teamapp \.km-einst-faden/);
    expect(t).not.toMatch(/!important/);
  });
});
