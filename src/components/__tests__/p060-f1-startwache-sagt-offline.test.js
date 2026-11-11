// ============================================================
//  P060-F1 (partie composant, 11.11.2026) — LA GARDE DE DÉMARRAGE NE DISAIT
//  PAS « HORS LIGNE » À LA RÈGLE.
//
//  Hors ligne, l'écran de démarrage reste 8 s : la garde tranchait
//  « anmelden » et AuthGate effaçait la session locale (la personne ne peut
//  plus se reconnecter sans réseau). Le composant passe désormais `offline`
//  à `startWacheEntscheid` ; la règle elle-même vit dans src/lib/startWache.js
//  (hors de ce poste : la clé est ignorée tant que la lib ne la lit pas).
//
//  Banc de COMPORTEMENT du composant : ce que la règle REÇOIT, hors ligne et
//  en ligne.
// ============================================================
import { it, expect, vi, afterEach } from "vitest";

const refs = []; let iR = 0; let effekte = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useRef: (v) => { const i = iR++; if (!(i in refs)) refs[i] = { current: v }; return refs[i]; }, useEffect: (f) => { effekte.push(f); } };
});
const gesehen = [];
vi.mock("../../lib/startWache.js", async (orig) => {
  const L = await orig();
  return { ...L, startWacheEntscheid: (a) => { gesehen.push(a); return "ok"; } };
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function garde(onLine, jeton) {
  vi.useFakeTimers();
  vi.stubGlobal("document", { querySelector: (s) => (s === "#boot0" ? {} : null) });
  vi.stubGlobal("navigator", { onLine });
  const { useStartWache: wache } = await import("../StartWache.jsx");   // appelé nu : `react` est remplacé plus haut (useRef/useEffect du banc)
  iR = 0; effekte = []; refs.length = 0; gesehen.length = 0;
  wache({ session: { access_token: jeton, expires_at: 1 }, aktiv: true, notausgang: { current: true }, ms: 100 });
  for (const f of effekte) f();
  vi.advanceTimersByTime(150);
  return gesehen[0];
}

it("hors ligne : la règle reçoit offline = true", async () => {
  const a = await garde(false, "jeton-a");
  expect(a).toBeTruthy();
  expect(a.offline).toBe(true);
});

it("en ligne : la règle reçoit offline = false (rien ne change)", async () => {
  const a = await garde(true, "jeton-b");
  expect(a).toBeTruthy();
  expect(a.offline).toBe(false);
  expect(a.durchNotausgang).toBe(true);
  expect(a.abgelaufen).toBe(true);
});
