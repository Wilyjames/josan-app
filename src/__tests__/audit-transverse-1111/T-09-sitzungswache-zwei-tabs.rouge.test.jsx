// ROUGE VOULU (audit transverse 11.11) : src/components/SitzungsWache.jsx ~l.81-135.
// Le battement (`schlagen`) ne juge que `letzte.current`, la mémoire de SON onglet ; le tampon
// partagé par compte (josan_sitzung_letzte, G31) n'est lu qu'au montage. Deux onglets du même
// compte : B travaille, A reste ouvert sans geste → à 25 min A déconnecte (« inaktiv »), efface
// le tampon de B, et la sortie (AuthGate : signOut scope local) ferme aussi B en plein travail.
// À verdir : avant d'abmelden, relire le tampon partagé (stempelLesen) et reprendre s'il est vif.
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R,
    useRef: (v) => ({ current: v }),
    useState: (v) => [v, () => {}],
    useEffect: (fn) => { fn(); } };
});
import SitzungsWache from "../../components/SitzungsWache.jsx";
import { stempelSchreiben } from "../../lib/sitzungsStempel.js";

afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

describe("T-09 · SitzungsWache · deux onglets du même compte", () => {
  it("A (sans geste) ne déconnecte pas tant que B (même compte) est actif", () => {
    vi.useFakeTimers();
    const T0 = Date.parse("2026-11-11T08:00:00Z");
    vi.setSystemTime(T0);
    let takt = null;
    globalThis.window = { addEventListener() {}, removeEventListener() {},
      setInterval: (f) => { takt = f; return 1; }, clearInterval() {} };
    const daten = new Map();   // le localStorage partagé par les deux onglets
    const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v), removeItem: (k) => daten.delete(k) };
    const onAbmelden = vi.fn();
    SitzungsWache({ onAbmelden, speicher, kontoLesen: () => "konto-1", taktMs: 5000 });   // onglet A monté à T0
    for (let m = 1; m <= 30; m++) {          // onglet B : un geste par minute pendant 30 min
      vi.setSystemTime(T0 + m * 60000);
      stempelSchreiben(speicher, "konto-1", T0 + m * 60000);
      takt();                                 // battement de A
    }
    expect(onAbmelden).not.toHaveBeenCalled();   // 32i : appelé à T0+25 min ({ grund: "inaktiv" })
  });
});
