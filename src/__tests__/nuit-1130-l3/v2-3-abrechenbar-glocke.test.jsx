// ============================================================
//  NUIT 30.11 · L3 vague 2 · (3) LN accepté → la facture : `ln_abrechenbar`
//  au LN-Management (qui facture, décision du coordinateur), retirée quand la
//  RE est posée (ln:abrechenbar_glocke_1130).
//  Rouge sur la base : aucune cloche ne suivait l'acceptation.
//  LE VRAI HOOK (monde démo, rendu serveur). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { demoData } = await import("../../lib/demoData.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const M = await import("../../modules/ln/management.js");
const SCHALTER = "ln:abrechenbar_glocke_1130";

function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const e = M.lnManagementListe(week, {}, data.stammdaten).find((x) => x && x.nachweisPflichtig && !x.reFlag);
    if (e) return { data, week, wi, e };
  }
  throw new Error("aucun Kasten démo");
}
function hookFuer(w) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, { lnState: MEM["state:ln"] || {}, setLnState: () => {}, akteur: "LN Test",
      msgs: [], setMsgs: () => {}, updateWeek: (i, mut) => mut(w.week), toast: () => {} });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
let gl = [], weg = [];
beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); gl = []; weg = [];
  setVerlaufAkteur({ name: "LN Test", rolle: "lnb", drole: "lnb", droles: ["lnb"] });
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gl.push(n); return n; });
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { weg.push(id); });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); _readFromFuerBank(null); });
const mitRec = (w) => { const rec = { st: "hochgeladen", quelle: "sakra", wer: w.e.sakra || "x", fileId: "f-1", fname: "ln.pdf", ts: "2026-11-30T08:00:00.000Z" }; MEM["state:ln"] = { [w.e.key]: rec }; return { ...w.e, rec }; };
const abr = () => gl.filter((g) => g.typ === "ln_abrechenbar");

describe("(3) AUS : rien", () => {
  it("l'acceptation ne sonne pas « abrechenbar »", async () => {
    _readFromFuerBank({});
    const w = welt();
    await hookFuer(w).akzeptieren(mitRec(w));
    expect(abr()).toEqual([]);
  });
});

describe("(3) AN : le lnb apprend que le chantier se facture", () => {
  it("acceptation d'un Kasten sans RE → ln_abrechenbar à dispo:lnb, id stable, ziel sur le LN", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const w = welt();
    await hookFuer(w).akzeptieren(mitRec(w));
    expect(abr()).toHaveLength(1);
    expect(abr()[0]).toMatchObject({ an: "dispo:lnb", id: "ln-abrechenbar:" + w.e.key, ziel: { view: "ln", lnKey: w.e.key } });
  });
  it("un Kasten qui porte déjà sa RE ne sonne pas", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const w = welt();
    await hookFuer(w).akzeptieren({ ...mitRec(w), reFlag: true });
    expect(abr()).toEqual([]);
  });
  it("« RE setzen » retire la cloche ; un refus aussi", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const w = welt();
    const h = hookFuer(w);
    await h.reSetzen(w.e, true, "lnb", null);
    expect(weg).toContain("ln-abrechenbar:" + w.e.key);
    weg = [];
    await h.ablehnen(mitRec(w), "unleserlich", "");
    expect(weg).toContain("ln-abrechenbar:" + w.e.key);
  });
});
