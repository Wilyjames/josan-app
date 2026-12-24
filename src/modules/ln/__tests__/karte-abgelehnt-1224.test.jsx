// 24.12.2026 — la carte entière d'un Leistungsnachweis n'accepte JAMAIS un jour refusé. Vraies portes, vrai hook ; monde démo, personnes inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("../../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => true }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig(); const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer), useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});
const { MEM, setDemo, sGet, sSet } = await import("../../../lib/storage.js"); setDemo(true);
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { demoData } = await import("../../../lib/demoData.js");
const { useLnManagement } = await import("../hooks.js");
const { lnManagementRepository } = await import("../managementRepository.js");
const M = await import("../management.js");
const { lnTagGedeckt } = await import("../dossier.js");
const { boxBleibtAbgelehnt = () => 0 } = await import("../boxDateien.js");
const { default: BoxDateienKnopf } = await import("../components/BoxDateienKnopf.jsx");
const { abschlussPruefung } = await import("../../abschluss/logic.js");
const { isoDay, dayDate } = await import("../../../lib/dates.js");

const ANNA = "Anna Beispiel", BERND = "Bernd Beispiel";
const alt = "2020-01-01T08:00:00.000Z";
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const box = M.lnBaustellenboxen(week, {}).find((b) => b.zaehlt && b.needsLn && b.zaehlendTage.length >= 3 && b.zaehlendTage.every((d) => !((week.blocks[b.bi].days || [])[d] || {}).ln));
    if (box) return { data, week, wi, bi: box.bi, tage: box.zaehlendTage, box };
  }
  throw new Error("aucune box de trois jours");
}
const key = (w, i) => `${w.week.tag}|${w.bi}|${w.tage[i]}`;
const datum = (w, i) => isoDay(dayDate(w.week.monday, w.tage[i]));
const ein = (i, x = {}) => ({ st: "hochgeladen", fileId: `f${i}`, fname: `ln-${i}.pdf`, quelle: "sakra", ts: alt, ...x });
const nein = (i, x = {}) => ({ ...ein(i), st: "abgelehnt", pruefTs: "2020-01-02T08:00:00.000Z", motiv: "Unterschrift fehlt", ...x });
const boxVon = (w, ln) => M.lnBaustellenboxen(w.week, ln).find((b) => b.bi === w.bi);
const kreuz = (w) => w.tage.map((d) => ((w.week.blocks[w.bi].days[d] || {}).ln === "X" ? "X" : "-")).join("");
const ln = async () => (await sGet("state:ln", {})) || {};
function hook(w, lnState, akteur, toasts) {
  let m = null;
  const Sonde = () => { m = useLnManagement(w.data, w.week, w.wi, { lnState, setLnState: () => {}, akteur, updateWeek: (i, mut) => mut(w.week), toast: (t, art) => toasts.push([art || "", t]) }); return null; };
  renderToStaticMarkup(createElement(Sonde)); return m;
}
const taglisten = (w, l) => { const e = M.lnManagementListe(w.week, l); return w.tage.map((d) => (e.find((x) => x.bi === w.bi && x.d === d) || {}).lnStatus); };
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: ANNA, drole: "lnb" }); });
afterEach(() => { setVerlaufAkteur(null); });

describe("Karte im Ganzen akzeptieren, ein Tag ist abgelehnt", () => {
  it("① un jour refusé, les autres attendent : seuls les jours en attente passent, l'écran le dit", async () => {
    const w = welt(), t = []; const n = w.tage.length;
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), i === 0 ? nein(0) : ein(i)])));
    const l0 = await ln(); await hook(w, l0, ANNA, t).boxAkzeptieren(boxVon(w, l0));
    const l = await ln();
    expect(kreuz(w)).toBe("-" + "X".repeat(n - 1));
    expect(l[M.boxKey(w.week.tag, w.bi)].tage).toEqual(w.tage.slice(1));
    expect(taglisten(w, l)).toEqual(["abgelehnt", ...Array(n - 1).fill("akzeptiert")]);
    expect(boxVon(w, l)).toMatchObject({ lnStatus: "abgelehnt", needsLn: true });
    expect(w.tage.map((d) => lnTagGedeckt(l, w.week.tag, w.bi, d))).toEqual([false, ...Array(n - 1).fill(true)]);
    expect(t.at(-1)[1]).toContain("1 Tag bleibt abgelehnt"); expect(t.at(-1)[1]).toContain(`(${n - 1} Tage)`);
  });

  it("② deux personnes : Bernd refuse pendant que la carte d'Anna est ouverte ; le clic d'Anna n'accepte pas ce jour", async () => {
    const w = welt(), t = [];
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), ein(i)])));
    const beiAnna = await ln(), karte = boxVon(w, beiAnna), anna = hook(w, beiAnna, ANNA, t);
    await lnManagementRepository.ablehnen({ key: key(w, 1), rec: beiAnna[key(w, 1)], motiv: "Stunden falsch", note: "Stunden falsch", akteur: BERND, baustelle: "Probe" });
    await anna.boxAkzeptieren(karte);
    const l = await ln();
    expect(l[key(w, 1)].st).toBe("abgelehnt"); expect(taglisten(w, l)[1]).toBe("abgelehnt"); expect(kreuz(w)[1]).toBe("-"); expect(boxVon(w, l).lnStatus).toBe("abgelehnt");
  });

  it("②b les deux au même instant : quel que soit l'ordre, le jour refusé ne passe pas", async () => {
    for (const zuerst of [0, 1]) {
      Object.keys(MEM).forEach((k) => delete MEM[k]); const w = welt(), t = [];
      await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), ein(i)])));
      const l0 = await ln(), anna = hook(w, l0, ANNA, t);
      const gesten = [() => anna.boxAkzeptieren(boxVon(w, l0)), () => lnManagementRepository.ablehnen({ key: key(w, 1), rec: l0[key(w, 1)], motiv: "Stunden falsch", note: "Stunden falsch", akteur: BERND, baustelle: "Probe" })];
      await Promise.allSettled((zuerst ? gesten.reverse() : gesten).map((g) => g()));
      const l = await ln(); if (l[key(w, 1)].st === "abgelehnt") expect(taglisten(w, l)[1], `ordre ${zuerst}`).toBe("abgelehnt"); else throw new Error("refus perdu");
    }
  });

  it("③ le jour refusé revient corrigé : la carte se rouvre, accepte ce jour, et tout est accepté", async () => {
    const w = welt(), t = [];
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), i === 0 ? nein(0) : ein(i)])));
    let l = await ln(); await hook(w, l, ANNA, t).boxAkzeptieren(boxVon(w, l));
    l = await ln(); await sSet("state:ln", { ...l, [key(w, 0)]: ein(9, { ts: new Date().toISOString() }) });
    l = await ln(); expect(boxVon(w, l)).toMatchObject({ lnStatus: "eingereicht", needsLn: true });
    await hook(w, l, ANNA, t).boxAkzeptieren(boxVon(w, l));
    l = await ln(); expect(boxVon(w, l)).toMatchObject({ lnStatus: "akzeptiert", needsLn: false }); expect(kreuz(w)).toBe("X".repeat(w.tage.length)); expect(taglisten(w, l).every((x) => x === "akzeptiert")).toBe(true);
  });

  it("④ tout est refusé : rien n'est écrit, et c'est dit", async () => {
    const w = welt(), t = [];
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), nein(i)])));
    const l = await ln(); await hook(w, l, ANNA, t).boxAkzeptieren(boxVon(w, l));
    expect((await ln())[M.boxKey(w.week.tag, w.bi)]).toBeUndefined(); expect(kreuz(w)).toBe("-".repeat(w.tage.length)); expect(t.at(-1)).toEqual(["err", expect.stringContaining("abgelehnt")]);
  });

  it("⑤ un LN de toute la période refusé : ses jours restent refusés, même sans ligne propre ; un LN plus neuf les couvre de nouveau", async () => {
    const w = welt(), t = [], z = { von: datum(w, 0), bis: datum(w, 1) };
    await sSet("state:ln", { [key(w, 0)]: nein(0, { zeitraum: z }), [key(w, 2)]: ein(2) });
    let l = await ln(); await hook(w, l, ANNA, t).boxAkzeptieren(boxVon(w, l));
    expect(kreuz(w).slice(0, 3)).toBe("--X"); expect(t.at(-1)[1]).toContain("2 Tage bleiben abgelehnt");
    const w2 = welt(); Object.keys(MEM).forEach((k) => delete MEM[k]);
    await sSet("state:ln", { [key(w2, 0)]: nein(0), [key(w2, 2)]: ein(2, { ts: "2020-02-01T08:00:00.000Z", zeitraum: { von: datum(w2, 0), bis: datum(w2, 2) } }) });
    l = await ln(); await hook(w2, l, ANNA, t).boxAkzeptieren(boxVon(w2, l)); expect(kreuz(w2).slice(0, 3)).toBe("XXX");
  });

  it("⑥ « Manuell zuordnen » et « Zeitraum auf alle Baustellen » suivent la même règle", async () => {
    for (const geste of [(m, b) => m.boxManuellZuordnen(b, b.vonD, b.bisD), (m, b) => m.zeitraumAufAlleAnwenden(b.vonD, b.bisD)]) {
      Object.keys(MEM).forEach((k) => delete MEM[k]); const w = welt(), t = [];
      await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), i === 0 ? nein(0) : ein(i)])));
      const l0 = await ln(); await geste(hook(w, l0, ANNA, t), boxVon(w, l0)); const l = await ln();
      expect(kreuz(w)[0]).toBe("-"); expect(kreuz(w)[1]).toBe("X"); expect(taglisten(w, l)[0]).toBe("abgelehnt"); expect(boxVon(w, l).lnStatus).toBe("abgelehnt"); expect(t.at(-1)[1]).toContain("1 Tag bleibt abgelehnt");
    }
  });

  it("⑦ la clôture du mois ne réclame que le jour refusé, pas les jours acceptés", async () => {
    const w = welt(), t = [];
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), i === 0 ? nein(0) : ein(i)])));
    const l0 = await ln(); await hook(w, l0, ANNA, t).boxAkzeptieren(boxVon(w, l0)); const l = await ln();
    const monat = datum(w, 0).slice(0, 7), einsaetze = w.tage.map((d, i) => ({ id: `e${d}`, date: datum(w, i), weekTag: w.week.tag, block: w.bi, tag: d, ln: false, wirk: { zaehlt: true } })).filter((e) => e.date.startsWith(monat));
    expect(abschlussPruefung({ einsaetze, lnState: l, monat, wochen: [w.week] }).punkte.find((p) => p.id === "ln").offen).toBe(1);
  });

  it("⑦b l'écran le dit AVANT le clic ; la porte du Zwilling (un nombre de jours) suit la même règle", async () => {
    const w = welt(); const st = Object.fromEntries(w.tage.map((_, i) => [key(w, i), i === 0 ? nein(0) : ein(i)]));
    expect(boxBleibtAbgelehnt(boxVon(w, st), st)).toBe(1);
    const h = (x) => renderToStaticMarkup(createElement(BoxDateienKnopf, { id: "k", stand: { weiter() {}, offen: [], alle: 1, ...x } }));
    expect(h({ bleibt: 1 })).toContain("1 Tag bleibt abgelehnt"); expect(h({ bleibt: 2, offen: [{ fileId: "a" }] })).toContain("2 Tage bleiben abgelehnt"); expect(h({ bleibt: 0 })).toBe("");
    await sSet("state:ln", st);
    const r = await lnManagementRepository.boxAkzeptieren({ tag: w.week.tag, bi: w.bi, von: datum(w, 0), bis: datum(w, w.tage.length - 1), vonD: w.tage[0], bisD: w.tage.at(-1), tage: w.tage.length, akteur: ANNA });
    expect(r.rec.tage).not.toContain(w.tage[0]); expect(r.rec.tage).toEqual(expect.arrayContaining(w.tage.slice(1))); expect(r.rec.abgelehnteTage).toEqual([w.tage[0]]);
  });

  it("⑦c « Neu zuordnen » vers un Kasten qui a un jour refusé : ce jour reste refusé", async () => {
    const w = welt(), t = [], quelle = M.lnBaustellenboxen(w.week, {}).find((b) => b.bi !== w.bi && b.zaehlt), l0 = { [key(w, 0)]: nein(0), [quelle.key]: { typ: "vorschlag", bestaetigt: true, tage: w.tage, ts: alt } };
    await sSet("state:ln", l0); const q = M.lnBaustellenboxen(w.week, l0).find((b) => b.bi === quelle.bi);
    await hook(w, l0, ANNA, t).boxNeuZuordnen(q, boxVon(w, l0)); const l = await ln();
    expect(kreuz(w)).toBe("-" + "X".repeat(w.tage.length - 1)); expect(boxVon(w, l).lnStatus).toBe("abgelehnt"); expect(t.at(-1)[1]).toContain("1 Tag bleibt abgelehnt");
  });

  it("⑧ sans refus, rien ne change ; une carte acceptée hier se lit comme hier", async () => {
    const w = welt(), t = [];
    await sSet("state:ln", Object.fromEntries(w.tage.map((_, i) => [key(w, i), ein(i)])));
    const l0 = await ln(); await hook(w, l0, ANNA, t).boxAkzeptieren(boxVon(w, l0)); const l = await ln(), rec = l[M.boxKey(w.week.tag, w.bi)];
    expect(rec).not.toHaveProperty("abgelehnteTage"); expect(kreuz(w)).toBe("X".repeat(w.tage.length)); expect(t.at(-1)[1]).not.toContain("abgelehnt");
    const gestern = { [key(w, 0)]: nein(0), [M.boxKey(w.week.tag, w.bi)]: { typ: "vorschlag", bestaetigt: true, tage: w.tage, ts: "2020-01-03T08:00:00.000Z" } };
    expect(boxVon(w, gestern).lnStatus).toBe("akzeptiert");
  });
});
