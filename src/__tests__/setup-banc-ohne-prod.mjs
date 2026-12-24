// 12.11.2026 · GARDE NAVIGATEUR (A.chef-lib) — voir scripts/lib/banc-ohne-prod.mjs.
// Chaque contexte Playwright d'un banc coupe HTTP et WebSocket vers un Supabase
// RÉEL ; toute tentative fait ROUGIR le fichier de banc qui l'a faite (afterAll).
// La serrure de node (setup-netzsperre.mjs) ne voit pas Chromium, processus à part.
import { afterAll } from "vitest";
import Module from "node:module";
import { gardeNavigateur } from "../../scripts/lib/banc-ohne-prod.mjs";

const versuche = globalThis.__bancOhneProdVersuche || (globalThis.__bancOhneProdVersuche = []);
// 24.12.2026 (Z5) — la garde se pose AU CHARGEMENT de Playwright, plus dans chaque fichier de banc : le charger coûte 0,4 s, et neuf bancs sur dix
// n'ouvrent aucun navigateur. Tous les chemins passent par Module._load : `import "playwright"` d'un banc (alias _playwright-schnell.js), require(),
// createRequire(), et l'import natif de node. Le module n'est rendu qu'APRÈS la garde. Banc : src/__tests__/garde-navigateur-au-chargement-1224.test.js.
const IST_PLAYWRIGHT = /^(?:playwright|playwright-core|@playwright\/test)$|[\\/]node_modules[\\/](?:playwright|playwright-core|@playwright[\\/]test)[\\/]index\.m?js$/;
if (!Module._load.__bancOhneProd) {
  const laden = Module._load;
  Module._load = function (anfrage, ...rest) {
    const m = laden.call(this, anfrage, ...rest);
    if (IST_PLAYWRIGHT.test(String(anfrage).replace(/^file:\/\//, "")) && m && m.chromium) gardeNavigateur(m, versuche);
    return m;
  };
  Module._load.__bancOhneProd = true;
}

afterAll(() => {
  const n = versuche.splice(0);
  if (n.length) throw new Error(`[banc-ohne-prod] ce banc a tenté de joindre un Supabase RÉEL depuis le navigateur (coupé) : ${n.slice(0, 5).join(" · ")}`);
});
