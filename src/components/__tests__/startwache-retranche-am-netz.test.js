// FAUTE StartWache (A.l-horsligne, bus …6org/…1zso) — hors ligne avec un jeton valable, la garde se tait (« ok », juste) ;
// mais elle ne tranchait qu'UNE fois : le réseau revenu et la session morte, l'écran « wird geladen » restait sans garde.
// Corrigé : sur « ok » hors ligne avec l'écran de démarrage visible, elle écoute `online` une fois et relance la même
// minuterie. Rouge avant, vert après. En ligne, rien ne change (une seule décision, pas d'écoute).
import { it, expect, vi, afterEach } from "vitest";

const refs = []; let iR = 0; let effekte = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useRef: (v) => { const i = iR++; if (!(i in refs)) refs[i] = { current: v }; return refs[i]; }, useEffect: (f) => { effekte.push(f); } };
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function buehne(onLine) {
  vi.useFakeTimers();
  const hoerer = {}; const nav = { onLine };
  vi.stubGlobal("document", { querySelector: (s) => (s === "#boot0" ? {} : null) });
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("window", { addEventListener: (t, f) => { hoerer[t] = f; }, removeEventListener: (t) => { delete hoerer[t]; } });
  const { useStartWache: wache } = await import("../StartWache.jsx");
  iR = 0; effekte = []; refs.length = 0;
  const anmelden = vi.fn();
  wache({ session: { access_token: "jeton-" + onLine, expires_at: 4102444800 }, aktiv: true, notausgang: { current: true }, onZurAnmeldung: anmelden, ms: 100 });
  const aufraeumen = effekte.map((f) => f());
  return { hoerer, nav, anmelden, aufraeumen };
}

it("hors ligne puis réseau revenu, jeton encore valable mais l’app bloquée : la garde re-tranche (« anmelden »)", async () => {
  const b = await buehne(false);
  vi.advanceTimersByTime(150);
  expect(b.anmelden, "hors ligne : on n'efface pas la session").not.toHaveBeenCalled();
  expect(typeof b.hoerer.online, "elle attend le réseau").toBe("function");
  b.nav.onLine = true; b.hoerer.online();
  vi.advanceTimersByTime(150);
  expect(b.anmelden).toHaveBeenCalledTimes(1);
});

it("témoin en ligne : une seule décision, aucune écoute de `online`", async () => {
  const b = await buehne(true);
  vi.advanceTimersByTime(150);
  expect(b.anmelden).toHaveBeenCalledTimes(1);
  expect(b.hoerer.online).toBeUndefined();
});

it("le démontage retire l'écoute", async () => {
  const b = await buehne(false);
  vi.advanceTimersByTime(150);
  for (const f of b.aufraeumen) if (typeof f === "function") f();
  expect(b.hoerer.online).toBeUndefined();
});
