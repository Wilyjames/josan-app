// ============================================================
//  R3.5 · 28.10.2026 (perf (4)(c), coordination) — LA VIDÉO DU LOGIN
//  (`rail-bg.mp4`, 1,77 Mo) NE SE CHARGE PLUS PENDANT LA CONNEXION.
//  Staging 3.4 (Deploy) : la vidéo se chargeait dans les 8 s du démarrage,
//  pour master comme pour le Mitarbeiter.
//   ① premier rendu : l'affiche seule, AUCUNE <video> ni rail-bg.mp4
//     (ROUGE SANS LE CORRECTIF : <video autoPlay preload="metadata"> d'emblée) ;
//   ② après WARTE_MS sur l'écran : la vidéo (poster, preload="none") ;
//   ③ la connexion part (`aus`) : la vidéo est retirée (téléchargement coupé),
//     et aucune minuterie n'est posée ;
//   ④ économie de données / mouvement réduit : jamais de vidéo ;
//   ⑤ AuthGate n'a plus de <video> en dur et passe `aus={busy}`.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const zustand = vi.hoisted(() => ({ bereit: false, gesetzt: [], effekte: [] }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, default: echt,
    useState: (init) => [zustand.bereit ?? init, (v) => zustand.gesetzt.push(v)],
    useEffect: (f) => { zustand.effekte.push(f); } };
});

const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { default: ZugVideo, WARTE_MS } = await import("../ZugVideo.jsx");

beforeEach(() => { zustand.bereit = false; zustand.gesetzt = []; zustand.effekte = []; vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const effekt = () => { const aufr = zustand.effekte.map((f) => f()); return aufr; };

describe("R3.5 · la vidéo du login attend, et se retire à la connexion", () => {
  it("① premier rendu : l'affiche seule", () => {
    const html = renderToStaticMarkup(h(ZugVideo, { className: "jg-video" }));
    expect(html).toContain('src="/rail-bg.jpg"');
    expect(html).not.toContain("<video");
    expect(html).not.toContain("rail-bg.mp4");
  });

  it("② après WARTE_MS : la vidéo, poster et preload none", () => {
    renderToStaticMarkup(h(ZugVideo, {}));
    effekt();
    vi.advanceTimersByTime(WARTE_MS - 1);
    expect(zustand.gesetzt).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(zustand.gesetzt).toEqual([true]);
    zustand.bereit = true;
    const html = renderToStaticMarkup(h(ZugVideo, { className: "jg-video" }));
    expect(html).toContain("<video");
    expect(html).toContain('preload="none"');
    expect(html).toContain('poster="/rail-bg.jpg"');
    expect(html).toContain("rail-bg.mp4");
  });

  it("③ la connexion part : vidéo retirée, aucune minuterie", () => {
    zustand.bereit = true;
    const html = renderToStaticMarkup(h(ZugVideo, { aus: true }));
    expect(html).not.toContain("<video");
    effekt();
    vi.advanceTimersByTime(WARTE_MS * 3);
    expect(zustand.gesetzt).toEqual([]);
  });

  it("④ économie de données, mouvement réduit : jamais de vidéo", () => {
    vi.stubGlobal("navigator", { connection: { saveData: true } });
    renderToStaticMarkup(h(ZugVideo, {})); effekt();
    vi.advanceTimersByTime(WARTE_MS * 3);
    expect(zustand.gesetzt).toEqual([]);
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("window", { matchMedia: (q) => ({ matches: /reduce/.test(q) }) });
    zustand.effekte = [];
    renderToStaticMarkup(h(ZugVideo, {})); effekt();
    vi.advanceTimersByTime(WARTE_MS * 3);
    expect(zustand.gesetzt).toEqual([]);
  });

  it("⑤ AuthGate : plus de <video> en dur, `aus={busy}`", () => {
    const AUTH = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
    expect(AUTH).not.toMatch(/<video[\s>]/);
    expect(AUTH.match(/<ZugVideo aus=\{busy\} className="jg-video" \/>/g)).toHaveLength(2);
  });
});
