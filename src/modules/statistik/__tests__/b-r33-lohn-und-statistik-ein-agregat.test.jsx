// ============================================================
//  BANC B.r33 (08.11.2026, R3.3 — condition 2 de A, m7hb) : LE LOHN-MONAT
//  ET LA STATISTIK DÉPOSENT LE MÊME AGRÉGAT, pour le même mois, avec des
//  entrées complètes (data, fin, fuelwk, rechnreg, ist de la démo).
//  Le Lohn-Monat reçoit les props de Dispo ({...props}) — les mêmes que la
//  Statistik reçoit (App.jsx, <StatistikBereich … fin fuelwk rechnreg ist befund>).
//
//  POURQUOI SANS DOM. Le dépôt vit dans un `useEffect` de `useRentabilitaet`
//  (StatistikBereich.jsx), que le rendu serveur ne joue pas ; la maison n a
//  ni jsdom ni happy-dom. Le banc joue donc l effet AU RENDU (React mocké :
//  `useEffect` appelle sa fonction tout de suite) et espionne
//  `lohnkostenAblegen` (lohnkosten.js) : il lit l agrégat que chaque écran
//  VEUT déposer, sans rien écrire. Pour le Lohn-Monat, le geste (le clic) se
//  joue en donnant `true` au premier `useState(false)` du composant — l état
//  `ablegen` que le bouton pose.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

const zwang = { an: false };
vi.mock("react", async () => {
  const echt = await vi.importActual("react");
  const useEffect = (fn) => { fn(); };
  const useState = (init) => {
    if (zwang.an && init === false) { zwang.an = false; return echt.useState(true); }
    return echt.useState(init);
  };
  return { ...echt, default: { ...echt.default, useEffect, useState }, useEffect, useState };
});
const abgelegt = [];
vi.mock("../lohnkosten.js", async () => {
  const echt = await vi.importActual("../lohnkosten.js");
  return { ...echt, lohnkostenAblegen: (periode, agregat) => { abgelegt.push({ periode, agregat }); return new Promise(() => {}); } };
});

const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const { demoData } = await import("../../../lib/demoData.js");
const { normFin } = await import("../../../lib/geld.js");
const { default: StatistikBereich } = await import("../components/StatistikBereich.jsx");
const { default: LohnkostenAblage } = await import("../components/LohnkostenAblage.jsx");
const { FIRMEN_QUELLEN_QK } = await import("../firmenQuellen.js");

let WELT;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T10:00:00.000Z"));
  const d = demoData(); const S = d.demoStates || {};
  WELT = { data: { weeks: d.weeks, stammdaten: d.stammdaten }, fin: normFin(S.finanzen || null),
    fuelwk: S.fuelwk || {}, rechnreg: S.rechnreg || { stand: "", rows: [] }, ist: S.ist || {}, quellen: { antraege: S.antraege || [] } };
  globalThis.sessionStorage = { getItem: (k) => (k === "statistik:periode" ? "monat" : null), setItem: () => {}, removeItem: () => {} };
});
afterAll(() => { vi.useRealTimers(); delete globalThis.sessionStorage; });

// Les sources de l entreprise (Anträge, Büro…) arrivent par une lecture que le rendu serveur ne
// fait pas : le cache les reçoit d avance — les MÊMES pour les deux écrans.
const rendre = (el) => {
  const qc = new QueryClient();
  qc.setQueryData(FIRMEN_QUELLEN_QK, { antraege: (WELT.quellen && WELT.quellen.antraege) || [], schulungen: [], buero: [], bueroKonfig: {}, azk: null });
  return renderToStaticMarkup(<QueryClientProvider client={qc}>{el}</QueryClientProvider>);
};
const ohneQuellen = ({ quellen, ...w }) => w;   // eslint-disable-line no-unused-vars
function statistik(w) {
  abgelegt.length = 0;
  rendre(<StatistikBereich view="rentab" drole="master" toast={() => {}} goto={() => {}} {...ohneQuellen(w)} />);
  return abgelegt.slice();
}
function lohnmonat(w) {
  abgelegt.length = 0; zwang.an = true;
  rendre(<LohnkostenAblage drole="lohn" {...ohneQuellen(w)} />);
  zwang.an = false;
  return abgelegt.slice();
}

describe("B.r33 · un agrégat, deux écrans", () => {
  it("même mois, mêmes entrées : le Lohn-Monat dépose exactement l agrégat de la Statistik", () => {
    const s = statistik(WELT), l = lohnmonat(WELT);
    expect(s.length, "la Statistik dépose").toBeGreaterThan(0);
    expect(l.length, "le Lohn-Monat dépose après le geste").toBeGreaterThan(0);
    const S = s[s.length - 1], L = l[l.length - 1];
    expect(Object.keys(S.agregat).length).toBeGreaterThan(0);
    expect(L.periode).toBe(S.periode);
    expect(L.agregat).toEqual(S.agregat);
  });
  it("sans le geste, le Lohn-Monat ne dépose rien (le dépôt n est jamais d ouverture)", () => {
    abgelegt.length = 0;
    rendre(<LohnkostenAblage drole="lohn" {...WELT} />);
    expect(abgelegt).toHaveLength(0);
  });
  it("sous nurLesen, même après le geste : rien n est déposé", () => {
    abgelegt.length = 0; zwang.an = true;
    rendre(<LohnkostenAblage drole="lohn" nurLesen {...WELT} />);
    zwang.an = false;
    expect(abgelegt).toHaveLength(0);
  });
  // MUTANTS (condition 4 de A). Mesuré sur la démo du 06.11 : amputer `rechnreg` ou `ist` change
  // l agrégat → l égalité du premier cas tombe ROUGE. `fin` et `fuelwk` ne portent ni Lohn ni Baustelle
  // à cet agrégat (fin = Erlös, Pauschalen ; fuelwk = carburant) : leur amputation le laisse IDENTIQUE —
  // ils restent passés tels quels ({...props}), comme à la Statistik, et le banc ne prétend pas qu ils rougissent.
  it("MUTANT : un Lohn-Monat amputé de rechnreg ou de ist ne dépose plus l agrégat de la Statistik", () => {
    const S = statistik(WELT).pop();
    const ampute = (k) => { const l = lohnmonat({ ...WELT, [k]: undefined }).pop(); return !!l && JSON.stringify(l.agregat) !== JSON.stringify(S.agregat); };
    expect({ rechnreg: ampute("rechnreg"), ist: ampute("ist") }).toEqual({ rechnreg: true, ist: true });
  });
});
