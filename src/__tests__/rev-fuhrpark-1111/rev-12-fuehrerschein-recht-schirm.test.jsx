// ============================================================
//  REV-FUHRPARK 12 (P069-02, volet écran) — un profil sans « Führerscheine
//  pflegen » (Geschäftsführung) voit toujours ✎ (rien n'est caché : décision
//  réservée à le propriétaire), mais le tap DIT « Führerscheine pflegt der Fuhrpark »
//  au lieu d'ouvrir un formulaire que le serveur refusera. « Speichern » ne
//  part qu'une fois au double tap. Harnais de rev-6. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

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

function panel(toast, drole) {
  H.i = 0;
  const tree = Bereich({ view: "fzfuehrerschein", mitarbeiter: MA, data: {}, toast, drole });
  const [el] = alle(tree, (e) => typeof e.type === "function" && e.type.name === "FuehrerscheinPanel");
  return () => { H.i = 1000; return el.type(el.props); };
}
const stift = (t) => alle(t, (e) => e.type === "button" && /✎/.test(text(e)))[0];
const formOffen = (t) => alle(t, (e) => e.type === "button" && /Speichern/.test(text(e))).length > 0;

// Les lignes du serveur AVANT 20261111308000 (le droit aux seuls administrator/fuhrpark) : la porte suit la table.
const ZEILEN_ALT = ["administrator", "fuhrpark"].map((rolle) => ({ rolle, permission: "sonder.fuehrerschein_pflegen" }));
afterEach(() => setRechteZeilen([]));
beforeEach(() => {
  setRechteZeilen(ZEILEN_ALT);
  H.vals = []; H.i = 0;
  FP.fp = { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
    fuehrerscheinSetzen: vi.fn(() => new Promise((r) => setTimeout(() => r({}), 5))) };
});

describe("REV-FUHRPARK 12 · ✎ du Führerschein selon le droit", () => {
  it("Geschäftsführung (chefin) : ✎ reste visible ; le tap dit qui pflegt, aucun formulaire", () => {
    const toast = vi.fn(); const render = panel(toast, "chefin");
    let t = render();
    expect(stift(t), "✎ n'est pas caché").toBeTruthy();
    stift(t).props.onClick();
    t = render();
    expect(formOffen(t)).toBe(false);
    expect(toast).toHaveBeenCalledWith("Keine Berechtigung — Führerscheine pflegt der Fuhrpark", "err");
  });
  it("Fuhrpark : le formulaire s'ouvre ; double tap « Speichern » → un seul appel", async () => {
    const toast = vi.fn(); const render = panel(toast, "fuhrpark");
    let t = render(); stift(t).props.onClick(); t = render();
    expect(formOffen(t)).toBe(true);
    const [nr] = alle(t, (e) => e.type === "input" && e.props.className === "inp" && "value" in e.props);
    nr.props.onChange({ target: { value: "B072" } }); t = render();
    const knopf = alle(t, (e) => e.type === "button" && /Speichern/.test(text(e)))[0];
    const a = knopf.props.onClick(); t = render();
    const knopf2 = alle(t, (e) => e.type === "button" && /Speichern/.test(text(e)))[0];
    expect(knopf2.props.disabled).toBe(true);
    const b = knopf2.props.onClick();
    await Promise.all([a, b]);
    expect(FP.fp.fuehrerscheinSetzen).toHaveBeenCalledTimes(1);
  });
  it("après la migration 20261111308000 (DECISIONS n° 30) : la Geschäftsführung ouvre le formulaire", () => {
    setRechteZeilen([...ZEILEN_ALT, { rolle: "geschaeftsfuehrung", permission: "sonder.fuehrerschein_pflegen" }]);
    const render = panel(vi.fn(), "chefin");
    let t = render(); stift(t).props.onClick(); t = render();
    expect(formOffen(t)).toBe(true);
  });
  it("sans rôle transmis (montage ancien) : comportement d'avant, le formulaire s'ouvre", () => {
    const render = panel(vi.fn(), "");
    let t = render(); stift(t).props.onClick(); t = render();
    expect(formOffen(t)).toBe(true);
  });
});
