// ============================================================
//  17.11.2026 · HF19 — UN COMMENTAIRE DE CODE S'AFFICHAIT À L'ÉCRAN.
//  Vu dans le navigateur (document ouvert, liste des versions) : le bouton de chaque version montrait
//  « /* P80/G18 : le predecesseur se LIT par son id … */ ». Dans DokumentAnsicht.jsx, le commentaire suivait une
//  expression JSX HORS accolades : en JSX, c'est du texte. Il passe dans des accolades.
//  Le banc relit toutes les sources .jsx : après une expression JSX fermée « } » ou une balise fermée « > », un
//  « /* … */ » en fin de ligne, suivi d'une ligne qui continue le JSX (balise ou accolade), est du texte affiché.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

const SRC = new URL("../../", import.meta.url).pathname;
function* jsx(dir) { for (const n of readdirSync(dir)) { const p = join(dir, n); if (n === "node_modules" || n === "__tests__") continue;
  if (statSync(p).isDirectory()) yield* jsx(p); else if (n.endsWith(".jsx")) yield p; } }
// Un enfant JSX fermé (« </x> » ou « /> » ou « )} » d'un rendu conditionnel), puis un commentaire nu, puis du JSX sur la ligne suivante.
const NU = /(<\/[A-Za-z.]+>\}?|\/>\}?)\s+\/\*[^*]*\*\/\s*$/;
const SUITE = /^\s*(<\/?[A-Za-z]|\{[^/]|\)\}|<\/)/;

describe("HF19 · aucun commentaire de code dans l'image", () => {
  it("DokumentAnsicht : le commentaire de la liste des versions est dans des accolades", () => {
    const s = readFileSync(join(SRC, "modules/dateien/components/DokumentAnsicht.jsx"), "utf8");
    expect(s).toContain(".version}</span>}{/* P80/G18 : le predecesseur se LIT par son id");
    expect(s).not.toMatch(/\.version\}<\/span>\}\s+\/\* P80\/G18/);
    expect(s.split("\n").length - 1).toBe(1828);   // M3 08.12 : DokumentAnsicht.jsx a grandi de 4 lignes en prod (aa6e8f8918) ; les deux gardes de contenu ci-dessus restent
  });
  it("aucune source .jsx ne pose un « /* … */ » nu entre deux enfants JSX", () => {
    const trouve = [];
    for (const f of jsx(SRC)) { const L = readFileSync(f, "utf8").split("\n");
      for (let i = 0; i < L.length - 1; i++) if (NU.test(L[i]) && SUITE.test(L[i + 1]) && !/^\s*(const|let|return|if|\/\/|\*|export|function|\}|\)|\]|[a-zA-Z_$][\w$]*\s*[:=(,])/.test(L[i + 1])) trouve.push(f.replace(SRC, "") + ":" + (i + 1)); }
    expect(trouve).toEqual([]);
  });
});
