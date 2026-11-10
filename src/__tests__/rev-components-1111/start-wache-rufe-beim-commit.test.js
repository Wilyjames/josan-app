// ============================================================
//  REV-COMPONENTS 6 (11.11.2026) — LA GARDE DE DÉMARRAGE PRENAIT SES
//  RAPPELS PENDANT LE RENDU.
//
//  `useStartWache` écrivait `rufe.current` au RENDU (eslint react-hooks/refs).
//  Un rendu que React abandonne (rendu concurrent, Suspense) y laissait des
//  rappels jamais montés : la garde, 8 s plus tard, appelait un
//  `onZurAnmeldung` d'un écran qui n'a jamais existé. Les rappels se posent
//  désormais au COMMIT.
//
//  Banc de COMPORTEMENT : rendu ① monté (effets joués), rendu ② abandonné
//  (effets jetés), la garde tranche « anmelden » → c'est le rappel ① qui part.
// ============================================================
import { it, expect, vi } from "vitest";

const refs = []; let iR = 0; let effekte = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useRef: (v) => { const i = iR++; if (!(i in refs)) refs[i] = { current: v }; return refs[i]; }, useEffect: (f) => { effekte.push(f); } };
});

it("un rendu abandonné ne remplace pas le rappel que la garde appellera", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("document", { querySelector: (s) => (s === "#boot0" ? {} : null) });
  const { useStartWache } = await import("../../components/StartWache.jsx");
  const session = { access_token: "jeton-1", expires_at: 1 };   // échu → « anmelden »
  const montiert = vi.fn(), verworfen = vi.fn();
  iR = 0; effekte = [];
  useStartWache({ session, aktiv: true, onZurAnmeldung: montiert, ms: 100 });
  for (const f of effekte) f();                                  // commit du rendu ①
  iR = 0; effekte = [];
  useStartWache({ session, aktiv: true, onZurAnmeldung: verworfen, ms: 100 });   // rendu ② abandonné
  effekte = [];
  vi.advanceTimersByTime(150);
  vi.useRealTimers(); vi.unstubAllGlobals();
  expect(verworfen).not.toHaveBeenCalled();
  expect(montiert).toHaveBeenCalledTimes(1);
});
