// 12.11.2026 · GARDE NAVIGATEUR (A.chef-lib) — voir scripts/lib/banc-ohne-prod.mjs.
// Chaque contexte Playwright d'un banc coupe HTTP et WebSocket vers un Supabase
// RÉEL ; toute tentative fait ROUGIR le fichier de banc qui l'a faite (afterAll).
// La serrure de node (setup-netzsperre.mjs) ne voit pas Chromium, processus à part.
import { afterAll } from "vitest";
import { gardeNavigateur } from "../../scripts/lib/banc-ohne-prod.mjs";

let pw = null;
try { pw = (await import("playwright")).default || null; } catch { pw = null; }
const versuche = globalThis.__bancOhneProdVersuche || (globalThis.__bancOhneProdVersuche = []);
if (pw) gardeNavigateur(pw, versuche);

afterAll(() => {
  const n = versuche.splice(0);
  if (n.length) throw new Error(`[banc-ohne-prod] ce banc a tenté de joindre un Supabase RÉEL depuis le navigateur (coupé) : ${n.slice(0, 5).join(" · ")}`);
});
