// ============================================================
//  REV-FUHRPARK 6 · TRANCHÉ (n° 10 de l'audit) — un Führerschein enregistré
//  SANS numéro répondait « ✓ Führerschein gespeichert », alors que la fiche
//  reste « Führerschein fehlt » (fuehrerscheinStatus) et ferme toute remise.
//  Le toast dit maintenant la vérité ; l'enregistrement lui-même ne change pas.
//  Harnais : crochets React minimaux, l'arbre rendu est parcouru. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: () => {}, useLayoutEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f,
}));
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
const FP = vi.hoisted(() => ({ fp: null }));
vi.mock("../../modules/fuhrpark/hooks.js", async (orig) => ({ ...(await orig()), useFuhrpark: () => FP.fp }));

const { default: Bereich } = await import("../../modules/fuhrpark/components/FuhrparkBereich.jsx");
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e && e.props ? e.props.children : e).flat(9).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : x && x.props ? text(x) : "")).join("");
const MA = [{ id: "m-1", name: "Testfahrer Eins" }];

function panel(toast) {
  H.i = 0;
  const tree = Bereich({ view: "fzfuehrerschein", mitarbeiter: MA, data: {}, toast, drole: "fuhrpark" });
  const [el] = alle(tree, (e) => typeof e.type === "function" && e.type.name === "FuehrerscheinPanel");
  return () => { H.i = 1000; return el.type(el.props); };   // le panneau garde ses propres cases d'état
}
async function speichernMit(nummer) {
  const toast = vi.fn();
  const render = panel(toast);
  let t = render();
  alle(t, (e) => e.type === "button" && /✎/.test(text(e)))[0].props.onClick();
  t = render();
  const [nr] = alle(t, (e) => e.type === "input" && e.props.className === "inp" && "value" in e.props);
  nr.props.onChange({ target: { value: nummer } });
  t = render();
  await alle(t, (e) => e.type === "button" && /Speichern/.test(text(e)))[0].props.onClick();
  return toast;
}

beforeEach(() => {
  H.vals = []; H.i = 0;
  FP.fp = { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [], fuehrerscheinSetzen: vi.fn(async () => ({})) };
});

describe("REV-FUHRPARK 6 + 17 · le Führerschein sans numéro ne se dit plus « ✓ gespeichert »", () => {
  it("P099-03 · aucun numéro, ni avant ni maintenant → refus « Führerschein-Nr. ist Pflicht », rien d'écrit", async () => {
    const toast = await speichernMit("");
    expect(FP.fp.fuehrerscheinSetzen).not.toHaveBeenCalled();
    expect(toast.mock.calls.at(-1)).toEqual(["Führerschein-Nr. ist Pflicht", "err"]);
  });
  it("numéro d'espaces seulement → même refus", async () => {
    expect((await speichernMit("   ")).mock.calls.at(-1)).toEqual(["Führerschein-Nr. ist Pflicht", "err"]);
    expect(FP.fp.fuehrerscheinSetzen).not.toHaveBeenCalled();
  });
  it("n°10 · un numéro EXISTANT effacé exprès → enregistré, avec l'avertissement « gilt als „fehlt“ »", async () => {
    FP.fp.fuehrerscheine = { "m-1": { nummer: "B-ALT-1", klasse: "B", gueltigBis: "2030-01-01" } };
    const toast = await speichernMit("");
    expect(FP.fp.fuehrerscheinSetzen).toHaveBeenCalledTimes(1);
    const [msg, art] = toast.mock.calls.at(-1);
    expect(msg).not.toMatch(/^✓/);
    expect(msg).toContain("„fehlt“");
    expect(art).toBe("warn");
  });
  it("témoin · avec numéro → « ✓ Führerschein gespeichert »", async () => {
    expect((await speichernMit("B072RRE2I55")).mock.calls.at(-1)[0]).toBe("✓ Führerschein gespeichert");
  });
});
