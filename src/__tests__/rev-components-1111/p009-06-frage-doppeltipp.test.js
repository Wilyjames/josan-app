// (repris de a/parcours-009-1111, vert depuis rev-components 18) — était ROUGE VOULU : sur le téléphone, le 2e tap d'un double tap sur le bouton de validation d'une fenêtre `frage`
//   tombe sur l'onglet de la barre du bas (« Team ») et fait quitter l'écran — à verdir par la correction dans
//   src/components/FrageHost.jsx (après `antworten`, un voile de garde ~350 ms au lieu de `return null` immédiat).
// ============================================================
//  PARCOURS 009 (11.11.2026) · P009-06 · Mitarbeiter, Profil › MEIN FAHRZEUG › « Panne melden » › double tap « Melden ».
//  Mesuré à l'écran (390×844) : le bouton est à y 772–820 ; sous lui, `document.elementFromPoint` donne
//  `[data-anker="ma-tab-chat"]`. Le 1er tap répond, `FrageHost` rend `null` au rendu suivant, le 2e tap atteint
//  l'onglet : la page passe sur « Team ». Le même geste touche CHAQUE fenêtre `frage` de l'app MA.
//  Comportement exigé ici : juste après la réponse, l'hôte rend encore un voile (qui avale le tap), et il
//  disparaît seul après un court délai (≤ 600 ms). Harnais : crochets minimaux (le dépôt n'a pas de jsdom).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0, effekte: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: (fn, deps) => { const k = H.i++; const alt = H.vals[k];
    if (!alt || !deps || deps.some((d, j) => d !== alt.deps[j])) { if (alt && typeof alt.weg === "function") alt.weg(); H.vals[k] = { deps: deps || [], weg: fn() }; } },
}));
const { default: FrageHostFn } = await import("../../components/FrageHost.jsx");
const { frage, _frageZuruecksetzen } = await import("../../lib/frage.js");
const Host = () => { H.i = 0; return FrageHostFn(); };

beforeEach(() => { H.vals = []; H.i = 0; _frageZuruecksetzen(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("PARCOURS 009 · P009-06 · le double tap ne traverse pas la fenêtre", () => {
  it("après « Melden », l'hôte garde un voile un court instant, puis plus rien", async () => {
    Host();                                   // l'hôte s'annonce
    const antwort = frage({ titel: "Panne melden", eingabe: { label: "Was ist kaputt?", pflicht: true } });
    const box = Host();
    expect(box, "la fenêtre est ouverte").toBeTruthy();
    box.props.onOk("Reifen platt");           // 1er tap
    expect(await antwort).toEqual({ ok: true, text: "Reifen platt" });
    const direkt = Host();                    // le rendu qui suit le 1er tap : c'est lui que le 2e tap rencontre
    expect(direkt, "un voile avale le 2e tap au lieu de laisser passer vers la barre d'onglets").not.toBeNull();
    vi.advanceTimersByTime(600);
    expect(Host(), "le voile s'efface seul").toBeNull();
  });
});
