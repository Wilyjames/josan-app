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
const { eingabeBeginnt, eingabenVergessen } = await import("../../modules/pwa/neue-version.js");

const leer = () => ({ gemeldet: "", maId: "", funktion: "" });
const woche = () => ({
  tag: "2026-W24",
  blocks: [{ pers: [0, 1].map((i) => ({ perDay: [{ gemeldet: `P-${i}`, maId: `m${i}`, funktion: "100" }, leer(), leer(), leer(), leer(), leer(), leer()] })), mat: [] }],
});

/** Un « PlanEdit » minimal : la semaine en état, `mut` qui l'écrit par le brouillon. Chaque scène a SES refs
 *  (deux postes = deux scènes). `geste` = un geste LOCAL : comme `schreibFile`, la semaine est inscrite au
 *  registre des saisies (« plan:schreiben:<tag> ») tant qu'elle attend ; `empfang` = la même semaine REÇUE
 *  en temps réel (rien d'inscrit sur ce poste). */
function buehne({ darf = true, start = woche() } = {}) {
  const st = { week: start, schreibungen: 0, refs: [] };
  const mut = (fn) => { st.schreibungen += 1; st.week = wocheAendern(st.week, fn); };
  const rendern = () => { SZENE.refs = st.refs; SZENE.i = 0; useSakraGsmrAbgleich({ week: st.week, artikel: [], darf, schreiben: (fn) => mut(fn), gesperrt: () => false }); };
  const geste = (fn) => { const frei = eingabeBeginnt("plan:schreiben:" + st.week.tag); st.week = wocheAendern(st.week, fn); rendern(); rendern(); frei(); };
  const empfang = (w) => { st.week = w; rendern(); rendern(); };
  rendern();
  return { st, geste, empfang };
}

beforeEach(() => { SZENE.refs = []; SZENE.i = 0; });
afterEach(() => { _readFromFuerBank({}); eingabenVergessen(); });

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

  //  Revue M3 train2 (04.12) : un changement de Sakra REÇU en temps réel n'écrit pas depuis chaque PlanEdit ouvert.
  it("trois postes ouverts : seul celui qui pose la Sakra écrit ; les deux qui la REÇOIVENT n'écrivent rien, une seule ligne GSM-R", () => {
    _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
    const a = buehne(), b = buehne(), c = buehne();
    a.geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; });
    expect(a.st.schreibungen).toBe(1);
    //  b et c reçoivent d'abord la Sakra seule (avant l'écriture GSM-R de a), puis la semaine complète de a.
    const nurSakra = wocheAendern(woche(), (w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; });
    for (const x of [b, c]) { x.empfang(nurSakra); x.empfang(a.st.week); }
    expect(b.st.schreibungen).toBe(0);
    expect(c.st.schreibungen).toBe(0);
    for (const x of [a, b, c]) expect(x.st.week.blocks[0].mat.filter((m) => m.name === "GSM-R")).toHaveLength(1);
    //  le retrait, venu de c : c écrit, a et b non.
    c.geste((w) => { w.blocks[0].pers[0].perDay[0].funktion = "100"; });
    expect(c.st.schreibungen).toBe(1);
    expect(c.st.week.blocks[0].mat).toEqual([]);
    for (const x of [a, b]) x.empfang(c.st.week);
    expect(a.st.schreibungen).toBe(1);
    expect(b.st.schreibungen).toBe(0);
  });

  it("une semaine reçue en temps réel PENDANT qu'une saisie locale de la même semaine attend : le poste écrit, une fois, sans doublon (idempotent)", () => {
    _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
    const a = buehne();
    const frei = eingabeBeginnt("plan:schreiben:2026-W24");
    a.empfang(wocheAendern(woche(), (w) => { w.blocks[0].pers[1].perDay[2] = { gemeldet: "P-1", maId: "m1", funktion: "150" }; }));
    a.empfang(a.st.week);
    frei();
    expect(a.st.schreibungen).toBe(1);
    expect(a.st.week.blocks[0].mat).toEqual([{ tag: 2, artikelId: "", name: "GSM-R", menge: 1, auto: "m1" }]);
  });

  it("tageVon est borné à 0–6 : un perDay de 9 jours ne fait naître aucune ligne au jour 7 ou 8", () => {
    _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
    const lang = woche(); lang.blocks[0].pers[0].perDay.push(leer(), leer());
    const a = buehne({ start: lang });
    a.geste((w) => { w.blocks[0].pers[0].perDay[8].funktion = "150"; w.blocks[0].pers[0].perDay[8].maId = "m0"; w.blocks[0].pers[0].perDay[8].gemeldet = "P-0"; });
    expect(a.st.schreibungen).toBe(0);
    expect(a.st.week.blocks[0].mat).toEqual([]);
  });
});
