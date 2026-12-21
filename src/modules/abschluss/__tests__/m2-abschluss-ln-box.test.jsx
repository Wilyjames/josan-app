// ============================================================
//  12.11.2026 · lot abschluss-ln-box (cible 36, M2 18:20Z) — écart relevé par chef-lib-a :
//  la clôture du mois (abschluss/logic.js, point « Leistungsnachweise vollständig ») lit le LN JOUR PAR
//  JOUR (`lnOffen(lnState[clé du jour])`), sans le haken du plan, sans la période du rec, sans la box.
//  L'écran 07 (lnBaustellenboxen) dit « liegt vor » pour toute la box ; la clôture compte encore les
//  autres jours (papier : 3 → 2 ; Zeitraum akzeptiert : 3 → 3).
//
//  Remède : sous l'interrupteur EXISTANT `ln:vorbereitet_nur_auf_wunsch` (lnVorbereitetNurAufWunsch),
//  l'hôte (LohnBereich · MonatTab) passe les semaines du plan à `abschlussPruefung({ wochen })`, et la
//  clôture ajoute ce que l'écran 07 tient pour présent — LA MÊME fonction (lnBaustellenboxen + lnVorhanden),
//  jamais une copie. Elle n'enlève jamais une couverture d'hier. AUS : `wochen` n'est pas passé, la
//  clôture est celle de c502 mot pour mot.
//  Le dépôt et l'acceptation passent par le VRAI hook useLnManagement (mêmes mocks que le banc
//  hotfix-ln-papier-2-1112/ln-papier-wirkung, déclarés là-bas). Données : le monde démo, aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("../../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => true }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});
vi.mock("../../../lib/files.js", async (orig) => {
  const m = await orig();
  return { ...m, prepFile: async (f) => ({ name: f.name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjcK" }), saveFile: async (id) => id };
});

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { demoData } = await import("../../../lib/demoData.js");
const { useLnManagement } = await import("../../ln/hooks.js");
const M = await import("../../ln/management.js");
const { abschlussPruefung } = await import("../logic.js");
const LP = await import("../../../lib/lnPapier.js");
const { isoDay, dayDate } = await import("../../../lib/dates.js");

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);
const SCHREIBER = ["lnb", "master", "chefin"];   // qui écrit le LN (garde « ln ») : lnPapierDarf

/** Une box « ohne LN » de TROIS jours qui comptent dans le même mois, sans aucun haken. */
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const box = M.lnBaustellenboxen(week, {}).find((b) => b.zaehlt && b.needsLn && (b.zaehlendTage || []).length >= 3
      && b.zaehlendTage.every((d) => !((week.blocks[b.bi].days || [])[d] || {}).ln)
      && new Set(b.zaehlendTage.map((d) => isoDay(dayDate(week.monday, d)).slice(0, 7))).size === 1);
    if (box) return { data, week, wi, box };
  }
  throw new Error("le monde démo n'a aucune box ohne LN de trois jours dans un mois");
}
const tagIso = (w, d) => isoDay(dayDate(w.week.monday, d));
function hookFuer(w, akteur, toasts) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, { lnState: {}, setLnState: () => {}, akteur, updateWeek: (i, mut) => mut(w.week), toast: (t, art) => toasts.push([art, t]) });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
/** Les Einsätze de la box au format de la clôture, avec le haken du plan comme `weekEinsaetze` le porte. */
const einsaetzeDerBox = (w) => w.box.zaehlendTage.map((d) => ({ id: `e-${d}`, date: tagIso(w, d), weekTag: w.week.tag, block: w.box.bi, tag: d,
  ln: String(((w.week.blocks[w.box.bi].days || [])[d] || {}).ln || "").toUpperCase() === "X", wirk: { zaehlt: true } }));
const lnOffen = (w, lnState, wochen) => {
  const einsaetze = einsaetzeDerBox(w), monat = einsaetze[0].date.slice(0, 7);
  return abschlussPruefung({ einsaetze, lnState, monat, ...(wochen ? { wochen } : {}) }).punkte.find((p) => p.id === "ln").offen;
};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); LP.lnVorbereitetNurAufWunschSetzen(true); });
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("clôture du mois · la box entière, comme l'écran 07 (sous ln:vorbereitet_nur_auf_wunsch)", () => {
  for (const drole of SCHREIBER) {
    it(`① ${drole} dépose le LN papier sur une box de 3 jours : « LN fehlen » 3 → 0 (AUS : 3 → 2, c502)`, async () => {
      setVerlaufAkteur({ name: "LN " + drole, drole });
      const w = welt(); const toasts = [];
      expect(lnOffen(w, {}, [w.week])).toBe(3);
      await hookFuer(w, "LN " + drole, toasts).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
      expect(toasts.filter(([a]) => a === "err"), JSON.stringify(toasts)).toEqual([]);
      const lnState = (await sGet("state:ln", {})) || {};
      expect(M.lnBaustellenboxen(w.week, lnState).find((b) => b.bi === w.box.bi).needsLn, "l'écran 07 : liegt vor").toBe(false);
      expect(lnOffen(w, lnState, [w.week]), "AN : la clôture voit la box").toBe(0);
      expect(lnOffen(w, lnState, null), "AUS : c502 mot pour mot").toBe(2);
    });

    it(`② ${drole} accepte le Zeitraum de la box (boxAkzeptieren) : « LN fehlen » 3 → 0 (AUS : 3 → 3, c502)`, async () => {
      setVerlaufAkteur({ name: "LN " + drole, drole });
      const w = welt(); const toasts = [];
      await hookFuer(w, "LN " + drole, toasts).boxAkzeptieren(w.box);
      expect(toasts.filter(([a]) => a === "err"), JSON.stringify(toasts)).toEqual([]);
      const lnState = (await sGet("state:ln", {})) || {};
      expect(M.lnBaustellenboxen(w.week, lnState).find((b) => b.bi === w.box.bi).needsLn, "l'écran 07 : akzeptiert").toBe(false);
      expect(lnOffen(w, lnState, [w.week])).toBe(0);
      expect(lnOffen(w, lnState, null)).toBe(3);
    });
  }

  it("③ jamais moins exigeant que l'écran 07 : un jour refusé (abgelehnt), sans haken, reste compté sous AN", () => {
    const w = welt();
    const k = `${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`;
    const lnState = { [k]: { st: "abgelehnt", fileId: "f-1", ts: "2026-11-01T10:00:00Z" } };
    expect(lnOffen(w, lnState, [w.week])).toBe(3);
    expect(lnOffen(w, lnState, null)).toBe(3);
  });

  it("④ l'hôte : MonatTab passe `wochen` SEULEMENT sous lnVorbereitetNurAufWunsch() — AUS, l'appel de c502", () => {
    const src = readFileSync(new URL("../../lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const pruefung = useMemo(() => abschlussPruefung({");
    const appel = src.slice(i, src.indexOf("]);", i));
    expect(appel).toMatch(/wochen: lnVorbereitetNurAufWunsch\(\) \? alleWochen : null/);
    expect(src).toMatch(/import \{ lnVorbereitetNurAufWunsch \} from "\.\.\/\.\.\/\.\.\/lib\/lnPapier\.js";/);
  });

  it("⑤ sans `wochen` (ou `wochen: null`), la clôture rend EXACTEMENT ce qu'elle rendait (parité c502)", async () => {
    const w = welt();
    const lnState = { [`${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`]: { st: "whatsapp", tage: w.box.zaehlendTage, zeitraum: { von: tagIso(w, w.box.zaehlendTage[0]), bis: tagIso(w, w.box.zaehlendTage[2]) } } };
    const einsaetze = einsaetzeDerBox(w), monat = einsaetze[0].date.slice(0, 7);
    expect(abschlussPruefung({ einsaetze, lnState, monat, wochen: null })).toEqual(abschlussPruefung({ einsaetze, lnState, monat }));
  });
});
