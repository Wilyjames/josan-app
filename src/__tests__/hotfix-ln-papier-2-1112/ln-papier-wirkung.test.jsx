// ============================================================
//  HOTFIX LN-PAPIER · DÉCISION DU PROPRIÉTAIRE (12.11.2026 18:1xZ, via M2) :
//  choix (a). Le dépôt du LN papier par le LN-Manager VAUT acceptation —
//  le papier fait foi. Ce banc ÉPINGLE ce comportement :
//   ① le rec : st « whatsapp » (une acceptation, LN_AKZEPTIERT_ST),
//     pruefer = celui qui dépose (lnb, master, chefin) ;
//   ② clôture du mois : le point « Leistungsnachweise vollständig » (LN
//     fehlen) se lève pour cette Schicht ;
//   ③ mois déjà clos : le dépôt n'est pas refusé, il est noté
//     « Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung » ;
//   ④ facture : la box passe à « LN ok, RE fehlt » (needsLn faux, needsRe vrai).
//  Le dépôt est le VRAI hook useLnManagement (écran 07, « 📎 LN hochladen »).
//  DÉCLARÉ : useEffect joué pendant le rendu (même raison que le banc de preuve
//  hotfix-ln-papier-beweis-1112) ; istGeschlossen est espionné pour ③.
//  Données : le monde démo. Aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => true }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: () => leer,
    useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../lib/files.js", async (orig) => {
  const m = await orig();
  return { ...m,
    prepFile: async (f) => ({ name: f.name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjcK" }),
    saveFile: async (id) => id };
});

const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { demoData } = await import("../../lib/demoData.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const M = await import("../../modules/ln/management.js");
const { LN_AKZEPTIERT_ST, lnRecAkzeptiert } = await import("../../modules/ln/logic.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");
const { abschlussPruefung } = await import("../../modules/abschluss/logic.js");
const { abschlussRepository } = await import("../../modules/abschluss/repository.js");
const { lnLohnWirkungText } = await import("../../modules/ln/lnMonatSperre.js");
const LP = await import("../../lib/lnPapier.js");
const { isoDay, dayDate } = await import("../../lib/dates.js");

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);

/** Une box « ohne LN » et « ohne RE », sans aucun haken. */
function welt(minTage = 1) {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const box = M.lnBaustellenboxen(week, {}).find((b) => b.zaehlt && b.needsLn && b.needsRe && (b.zaehlendTage || []).length >= minTage
      && b.zaehlendTage.every((d) => !((week.blocks[b.bi].days || [])[d] || {}).ln));
    if (box) return { data, week, wi, box };
  }
  throw new Error("le monde démo n'a aucune box ohne LN/RE");
}
const tagIso = (w, d) => isoDay(dayDate(w.week.monday, d));

function hookFuer(w, akteur, toasts) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, {
      lnState: {}, setLnState: () => {}, akteur, updateWeek: (i, mut) => mut(w.week),
      toast: (t, art) => toasts.push([art, t]) });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}

/** Les Einsätze qui comptent de la box, au format lu par la clôture. */
function einsaetzeDerBox(w) {
  return w.box.zaehlendTage.map((d) => ({ id: `e-${d}`, date: tagIso(w, d), weekTag: w.week.tag, block: w.box.bi, tag: d, wirk: { zaehlt: true } }));
}
const lnPunkt = (r) => r.punkte.find((p) => p.id === "ln");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); LP.lnVorbereitetNurAufWunschSetzen(true); });
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("DÉCISION (a) · le dépôt du LN papier par le LN-Manager vaut acceptation", () => {
  for (const drole of ["lnb", "master", "chefin"]) {
    it(`① ${drole} : st « whatsapp » (acceptation), pruefer = celui qui dépose`, async () => {
      setVerlaufAkteur({ name: "LN " + drole, drole });
      const w = welt(); const toasts = [];
      await hookFuer(w, "LN " + drole, toasts).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
      expect(toasts.filter(([a]) => a === "err"), JSON.stringify(toasts)).toEqual([]);
      const rec = ((await sGet("state:ln", {})) || {})[`${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`];
      expect(rec.st).toBe("whatsapp");
      expect(LN_AKZEPTIERT_ST).toContain("whatsapp");
      expect(lnRecAkzeptiert(rec)).toBe(true);
      expect(rec.pruefer).toBe("LN " + drole);
    });
  }

  // ② ÉPINGLÉ TEL QUEL, AVEC UN ÉCART SIGNALÉ À M2 (12.11 18:2xZ) : la clôture
  // (abschluss/logic.js:157, `lnOffen(lnState[clé du jour])`) lit le rec JOUR
  // PAR JOUR, sans le haken du plan ni la période du rec. Le dépôt écrit le rec
  // sur la clé du 1er jour (avec `tage` et `zeitraum`) et pose le haken sur
  // tous : l'écran 07 dit « liegt vor » pour toute la box, la clôture ne lève
  // « LN fehlen » que pour le 1er jour. Si la clôture est corrigée, ce test
  // rougit : il se réécrit alors, DÉCLARÉ.
  it("② clôture du mois : « LN fehlen » se lève pour le jour qui porte le rec ; les autres jours de la box restent comptés (écart signalé)", async () => {
    setVerlaufAkteur({ name: "LN lnb", drole: "lnb" });
    const w = welt(2);
    const monat = tagIso(w, w.box.zaehlendTage[0]).slice(0, 7);
    const einsaetze = einsaetzeDerBox(w).filter((e) => e.date.slice(0, 7) === monat);
    const vor = lnPunkt(abschlussPruefung({ einsaetze, lnState: {}, monat }));
    expect(vor.offen).toBe(einsaetze.length);
    await hookFuer(w, "LN lnb", []).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
    const lnState = (await sGet("state:ln", {})) || {};
    const k0 = `${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`;
    expect(lnPunkt(abschlussPruefung({ einsaetze: einsaetze.filter((e) => `${e.weekTag}|${e.block}|${e.tag}` === k0), lnState, monat })).offen, "le jour du rec ne manque plus").toBe(0);
    expect(lnPunkt(abschlussPruefung({ einsaetze, lnState, monat })).offen, "les autres jours restent comptés").toBe(einsaetze.length - 1);
    for (const d of w.box.zaehlendTage) expect(w.week.blocks[w.box.bi].days[d].ln, "pourtant le haken est posé").toBe("X");
  });

  it("③ mois déjà clos : le dépôt passe, noté « keine Lohnwirkung »", async () => {
    setVerlaufAkteur({ name: "LN lnb", drole: "lnb" });
    const w = welt();
    const key = `${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`;
    const monat = tagIso(w, w.box.zaehlendTage[0]).slice(0, 7);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === monat);
    const hoch = await lnManagementRepository.lnHochladen({ key, fileId: "f-1", fname: "ln.pdf", akteur: "LN lnb", baustelle: w.box.title, tage: w.box.zaehlendTage });
    const r = await lnManagementRepository.alsErhalten({ key, rec: hoch.rec, akteur: "LN lnb", baustelle: w.box.title, wer: "LN lnb" });
    expect(r.rec.st).toBe("whatsapp");
    expect(r.lohnMonatZu).toBe(monat);
    expect(lnLohnWirkungText(monat)).toMatch(/^Lohnmonat \d{2}\/\d{4} geschlossen — keine Lohnwirkung$/);
  });

  it("④ facture : la box passe à « LN ok, RE fehlt »", async () => {
    setVerlaufAkteur({ name: "LN lnb", drole: "lnb" });
    const w = welt();
    await hookFuer(w, "LN lnb", []).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
    const lnState = (await sGet("state:ln", {})) || {};
    const box = M.lnBaustellenboxen(w.week, lnState).find((b) => b.bi === w.box.bi);
    expect(box.needsLn).toBe(false);
    expect(box.needsRe).toBe(true);
  });
});
