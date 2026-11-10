// ============================================================
//  REV-COMPONENTS 7 (11.11.2026) — LA QUESTION REPRENAIT LE FOCUS À CHAQUE
//  RENDU DE SON HÔTE.
//
//  Bestaetigen posait le focus (sur « Abbrechen ») dans un effet qui
//  dépendait de `onAbbrechen`. FrageHost passe une flèche NEUVE à chaque
//  rendu — et il se rend de nouveau dès qu'une SECONDE question entre en
//  file. La personne qui tapait son motif (« Grund (Pflicht) ») voyait le
//  curseur sauter hors du champ, sa frappe suivante partant sur le bouton.
//
//  Banc de COMPORTEMENT : deux rendus, deux `onAbbrechen` différents →
//  UN focus ; Échap appelle le DERNIER `onAbbrechen`.
// ============================================================
import { it, expect, vi } from "vitest";

const refs = []; const deps = []; let iR = 0, iE = 0; const aufraeumen = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return {
    ...R,
    useRef: (v) => { const i = iR++; if (!(i in refs)) refs[i] = { current: v }; return refs[i]; },
    useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: (f, d) => {
      const i = iE++; const alt = deps[i];
      if (alt && d && alt.length === d.length && d.every((x, k) => Object.is(x, alt[k]))) return;
      deps[i] = d; if (aufraeumen[i]) aufraeumen[i](); aufraeumen[i] = f();
    },
  };
});

it("un second rendu de l'hôte ne vole pas le focus ; Échap appelle le rappel du moment", async () => {
  const hoerer = new Set();
  vi.stubGlobal("window", { addEventListener: (t, f) => hoerer.add(f), removeEventListener: (t, f) => hoerer.delete(f) });
  const { default: Bestaetigen } = await import("../../components/Bestaetigen.jsx");
  const fokus = vi.fn();
  const erst = vi.fn(), zweit = vi.fn();
  const rendern = (onAbbrechen) => {
    iR = 0; iE = 0;
    const baum = Bestaetigen({ titel: "Verwerfen?", eingabe: { label: "Grund", pflicht: true }, onOk: () => {}, onAbbrechen });
    if (refs[0] && !refs[0].current) refs[0].current = { focus: fokus };
    return baum;
  };
  rendern(erst);
  for (const f of aufraeumen) if (typeof f === "function") f();   // le premier effet a couru sans bouton : on rejoue avec le bouton posé
  deps.length = 0; aufraeumen.length = 0; fokus.mockClear();
  rendern(erst);
  rendern(zweit);
  const e = { key: "Escape", defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
  for (const f of hoerer) f(e);
  vi.unstubAllGlobals();
  expect(fokus, "un seul focus, au montage").toHaveBeenCalledTimes(1);
  expect(erst).not.toHaveBeenCalled();
  expect(zweit).toHaveBeenCalledTimes(1);
});
