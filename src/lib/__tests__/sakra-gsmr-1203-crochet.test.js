// ============================================================
//  BANC M9 · LOT (9) 03.12.2026 — LE CROCHET DE PlanEdit (useSakraGsmrAbgleich).
//  React est remplacé par une scène minimale : `useRef` garde sa boîte d'un
//  rendu à l'autre, `useEffect` s'exécute aussitôt. On joue des RENDUS
//  successifs de la même semaine et on compte les écritures.
// ============================================================
/* eslint-disable react-hooks/rules-of-hooks -- la scène appelle le crochet hors d'un composant : React y est remplacé */
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";

const SZENE = { refs: [], i: 0 };
vi.mock("react", () => ({
  useRef: (v) => { const k = SZENE.i++; if (!SZENE.refs[k]) SZENE.refs[k] = { current: v }; return SZENE.refs[k]; },
  useEffect: (fn) => { fn(); },
}));

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { SAKRA_GSMR_AUTO } = await import("../sakraGsmr.js");
const { useSakraGsmrAbgleich } = await import("../../hooks/useSakraGsmrAbgleich.js");
const { wocheAendern } = await import("../wocheEntwurf.js");

const leer = () => ({ gemeldet: "", maId: "", funktion: "" });
const woche = () => ({
  tag: "2026-W24",
  blocks: [{ pers: [0, 1].map((i) => ({ perDay: [{ gemeldet: `P-${i}`, maId: `m${i}`, funktion: "100" }, leer(), leer(), leer(), leer(), leer(), leer()] })), mat: [] }],
});

/** Un « PlanEdit » minimal : la semaine en état, `mut` qui l'écrit par le brouillon. */
function buehne({ darf = true } = {}) {
  const st = { week: woche(), schreibungen: 0 };
  const mut = (fn) => { st.schreibungen += 1; st.week = wocheAendern(st.week, fn); };
  const rendern = () => { SZENE.i = 0; useSakraGsmrAbgleich({ week: st.week, artikel: [], darf, schreiben: (fn) => mut(fn), gesperrt: () => false }); };
  const geste = (fn) => { st.week = wocheAendern(st.week, fn); rendern(); rendern(); };
  rendern();
  return { st, geste };
}

beforeEach(() => { SZENE.refs = []; SZENE.i = 0; });
afterEach(() => _readFromFuerBank({}));

describe("useSakraGsmrAbgleich", () => {
  it("clé AUS : aucune écriture, quelle que soit la Sakra posée", () => {
    _readFromFuerBank({});
    const { st, geste } = buehne();
    const vorher = st.week;
    geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; });
    expect(st.schreibungen).toBe(0);
    expect(st.week.blocks[0].mat).toEqual([]);
    expect(st.week.blocks[0].pers).not.toBe(vorher.blocks[0].pers);
  });

  it("clé AN : une Sakra posée → une écriture, sa ligne ; la retirer → sa ligne part ; rien d'autre ne réécrit", () => {
    _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
    const { st, geste } = buehne();
    expect(st.schreibungen).toBe(0);   // la première vue n'écrit rien
    geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; });
    expect(st.schreibungen).toBe(1);
    expect(st.week.blocks[0].mat).toEqual([{ tag: 0, artikelId: "", name: "GSM-R", menge: 1, auto: "m0" }]);
    geste((w) => { w.blocks[0].mat.push({ tag: 0, name: "Sh2", menge: 2 }); });
    expect(st.schreibungen).toBe(1);
    geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "100"; });
    expect(st.schreibungen).toBe(2);
    expect(st.week.blocks[0].mat).toEqual([{ tag: 0, name: "Sh2", menge: 2 }]);
  });

  it("clé AN mais sans droit (lecture seule ou pas de droit Material) : aucune écriture", () => {
    _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
    const { st, geste } = buehne({ darf: false });
    geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; });
    expect(st.schreibungen).toBe(0);
  });
});
