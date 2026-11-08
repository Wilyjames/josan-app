// ============================================================
//  08.11.2026 · B.ma2 · MJ-V4 (C.rel-dt) — LES RÉACTIONS DANS LA VUE EMPRUNTÉE (viewAs, nurLesen).
//  team_reaktionen_lesen rend `meine` pour auth.uid() : le COMPTE CONNECTÉ, pas le profil vu.
//  Sous nurLesen, l'écran :
//   ① n'affiche aucune réaction « à moi » (pas de .an, pas d'aria-pressed="true"), comptes et noms gardés ;
//   ② ne part aucun geste (setzen jamais appelé), et la bulle n'offre aucun geste ;
//   ③ hors nurLesen, la réaction du compte se voit (contrôle : le banc voit bien) ;
//   ④ le fil MA passe nurLesen à useReaktionen.
//  Le repo est l'ESPION posé à la place de reaktionenRepository (vi.mock) : le banc vaut aussi
//  pour le code d'avant le correctif. Contre-preuve : ROUGE sur la prod d74040e7a0.
//  Exécution des crochets : petit moteur de hooks (react mocké), sans DOM. Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const H = vi.hoisted(() => ({ slots: [], i: 0, effekte: [], rufe: [] }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  return {
    ...R, default: R,
    useState: (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = { v: typeof init === "function" ? init() : init }; const s = H.slots[k]; return [s.v, (n) => { s.v = typeof n === "function" ? n(s.v) : n; }]; },
    useRef: (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = { current: init }; return H.slots[k]; },
    useCallback: (f) => { H.i++; return f; },
    useMemo: (f) => { H.i++; return f(); },
    useEffect: (f, deps) => { const k = H.i++; const alt = H.slots[k]; if (!alt || !deps || !gleich(alt.deps, deps)) { H.slots[k] = { deps }; H.effekte.push(f); } },
  };
});
const ZEILEN = [
  { nachricht_id: "n1", emoji: "👍", anzahl: 2, meine: true, namen: ["Anna", "Ben"] },
  { nachricht_id: "n1", emoji: "❤️", anzahl: 1, meine: false, namen: ["Cem"] },
];
vi.mock("../reaktionen.js", async (orig) => {
  const M = await orig();
  return { ...M, reaktionenRepository: {
    lesen: () => { H.rufe.push("lesen"); return Promise.resolve(ZEILEN); },
    setzen: () => { H.rufe.push("setzen"); return Promise.resolve(); },
  } };
});

const { useReaktionen } = await import("../useReaktionen.js");
const { default: ReaktionenUnter } = await import("../components/Reaktionen.jsx");

const runde = (f) => { H.i = 0; const r = f(); const e = H.effekte; H.effekte = []; for (const x of e) x(); return r; };
const warten = () => new Promise((r) => setTimeout(r, 5));
async function rkNach(nurLesen) {
  H.slots = []; H.effekte = []; H.rufe = [];
  const opts = { stand: 2, ichName: "Anna", nurLesen };
  runde(() => useReaktionen("s_w45_b0_t1", opts));
  await warten();
  return runde(() => useReaktionen("s_w45_b0_t1", opts));
}

describe("MJ-V4 · réactions en vue empruntée (nurLesen) — rien du compte connecté", () => {
  it("① nurLesen : aucune réaction « à moi », comptes et noms gardés", async () => {
    const rk = await rkNach(true);
    const l = rk.von("n1");
    expect(l.map((r) => [r.emoji, r.anzahl])).toEqual([["👍", 2], ["❤️", 1]]);
    expect(l.some((r) => r.meine)).toBe(false);
    const html = renderToStaticMarkup(<ReaktionenUnter rk={rk} id="n1" tt={(s) => s} gesperrt />);
    expect(html).toContain("rk-chip");
    expect(html).not.toContain("rk-chip an");
    expect(html).not.toContain('aria-pressed="true"');
  });

  it("② nurLesen : aucun geste ne part, la bulle n'en offre aucun", async () => {
    const rk = await rkNach(true);
    await rk.waehlen("n1", "👍");
    expect(H.rufe.filter((r) => r !== "lesen")).toEqual([]);
    expect(rk.gesten("n1", false)).toEqual({});
  });

  it("③ hors nurLesen : la réaction du compte se voit (le banc voit)", async () => {
    const rk = await rkNach(false);
    const html = renderToStaticMarkup(<ReaktionenUnter rk={rk} id="n1" tt={(s) => s} />);
    expect(html).toContain("rk-chip an");
    expect(html).toContain('aria-pressed="true"');
  });

  it("④ le fil MA passe nurLesen à useReaktionen", () => {
    const jsx = readFileSync(new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/useReaktionen\(aktiv\.konvId, \{[^}]*nurLesen/);
  });
});
