// TRAIN-3 §5 (repris par M1.ba-09, M1 22:40Z) — « chatRepository.abteilungPosteingang sans droit » : l'option `abteilungIds`
// ouvre la LECTURE d'une Abteilung sans que `drole` y soit admis (n°442 ②bis le garde : elle n'ÉCRIT pas l'index).
// Ce banc garde que ce chemin ne sert à AUCUN écran : chaque appel de production passe par le profil (chatAbteilungenFuer).
// La séparation au serveur est la porte C15 E19 (20261031160500, interrupteur e19, AUS ; banc c15-e19-chat-abteilungen-pglite).
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

const SRC = new URL("../../../", import.meta.url).pathname;
function alle(d, out = []) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(p, out); } else if (/\.(js|jsx)$/.test(n)) out.push(p); } return out; }

describe("TRAIN-3 §5 : abteilungPosteingang ne s'appelle jamais avec des Abteilungen choisies à la main", () => {
  it("témoin : le relevé voit un tel appel", () => {
    const s = 'x = await chatRepository.abteilungPosteingang({ drole: null, abteilungIds: ["lohn"] });';
    expect([...s.matchAll(/abteilungPosteingang\s*\(([^)]*)\)/g)].some((m) => /abteilungIds/.test(m[1]))).toBe(true);
  });
  it("aucun appel de production ne passe `abteilungIds`", () => {
    const funde = [];
    for (const f of alle(SRC)) {
      const s = readFileSync(f, "utf8");
      for (const m of s.matchAll(/abteilungPosteingang\s*\(([^)]*)\)/g)) if (/abteilungIds/.test(m[1]) && !/async abteilungPosteingang/.test(s.slice(Math.max(0, m.index - 6), m.index + 22))) funde.push(f.replace(SRC, "src/") + " : " + m[0].slice(0, 80));
    }
    expect(funde).toEqual([]);
  });
});
