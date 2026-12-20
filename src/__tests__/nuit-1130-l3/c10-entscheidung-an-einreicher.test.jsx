// ============================================================
//  NUIT 30.11 · LOT L3 · C10-LN étape 6 — LA DÉCISION REVIENT À L'ÉMETTEUR.
//
//  Circuit (propriétaire) : planification → travail → le Mitarbeiter ou le
//  Sakra envoie le LN → le LN-Management le contrôle → vrai/non → en cas de
//  refus, la correction revient chez l'émetteur.
//
//  LE DÉFAUT (base eab71a3d38, src/modules/ln/hooks.js:264,386,403) : la
//  cloche `ln_abgelehnt` / `ln_akzeptiert` cherchait `e.sakra` AVANT
//  `e.rec.wer`. Sur un Kasten où le dépôt vient d'une autre personne de
//  l'équipe que le premier Sakra, le refus partait chez le Sakra, pas chez
//  celui qui avait envoyé.
//  LE CORRECTIF : src/modules/ln/einreicher.js (`lnEinreicherName`), lu par
//  les cinq cloches de décision du hook. Un dépôt du LN-Management (quelle
//  « ln_manager ») ou un rec sans source garde l'ordre d'hier.
//
//  CE BANC JOUE LE VRAI HOOK (monde démo, rendu serveur, effets joués pendant
//  le rendu — comme anmahnen-bestaetigen-1122). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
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

const { MEM, setDemo } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { demoData } = await import("../../lib/demoData.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const M = await import("../../modules/ln/management.js");

/** Un Kasten démo avec un Sakra, et une AUTRE personne connue des Stammdaten. */
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  const mas = (data.stammdaten && data.stammdaten.mitarbeiter) || [];
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const e = M.lnManagementListe(week, {}, data.stammdaten).find((x) => x && x.sakra && mas.some((m) => m.name === x.sakra));
    if (!e) continue;
    const sakra = mas.find((m) => m.name === e.sakra);
    const andere = mas.find((m) => m && m.id && m.name && m.name !== e.sakra);
    if (sakra && andere) return { data, week, wi, e, sakra, andere };
  }
  throw new Error("le monde démo n'a aucun Kasten avec Sakra");
}

function hookFuer(w) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, {
      lnState: MEM["state:ln"] || {}, setLnState: () => {}, akteur: "LN Test",
      msgs: [], setMsgs: () => {}, updateWeek: (i, mut) => mut(w.week), toast: () => {},
    });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}

let glocken = [];
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  glocken = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken.push(n); return n; });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

const recVon = (wer, quelle) => ({ st: "hochgeladen", quelle, wer, fileId: "f-bank-1", fname: "ln.pdf", ts: "2026-11-30T08:00:00.000Z" });
function mitRec(w, rec) {
  MEM["state:ln"] = { [w.e.key]: rec };
  return { ...w.e, rec };
}
const an = (typ) => glocken.filter((g) => g.typ === typ).map((g) => g.an);

describe("C10 · le refus revient à celui qui a envoyé", () => {
  it("dépôt du Mitarbeiter (quelle mitarbeiter) : ln_abgelehnt → ma:<émetteur>, pas ma:<Sakra>", async () => {
    const w = welt();
    const e = mitRec(w, recVon(w.andere.name, "mitarbeiter"));
    await hookFuer(w).ablehnen(e, "unleserlich", "");
    expect(an("ln_abgelehnt")).toEqual(["ma:" + w.andere.id]);
  });
  it("dépôt d'un second Sakra (quelle sakra) : ln_abgelehnt → ma:<émetteur>", async () => {
    const w = welt();
    const e = mitRec(w, recVon(w.andere.name, "sakra"));
    await hookFuer(w).ablehnen(e, "unterschrift_fehlt", "");
    expect(an("ln_abgelehnt")).toEqual(["ma:" + w.andere.id]);
  });
  it("acceptation : ln_akzeptiert → ma:<émetteur>", async () => {
    const w = welt();
    const e = mitRec(w, recVon(w.andere.name, "mitarbeiter"));
    await hookFuer(w).akzeptieren(e);
    expect(an("ln_akzeptiert")).toEqual(["ma:" + w.andere.id]);
  });
  it("dépôt du LN-Management (quelle ln_manager) : l'ordre d'hier — le Sakra du Kasten", async () => {
    const w = welt();
    const e = mitRec(w, recVon("LN Test", "ln_manager"));
    await hookFuer(w).ablehnen(e, "unleserlich", "");
    expect(an("ln_abgelehnt")).toEqual(["ma:" + w.sakra.id]);
  });
  it("le dépôt du Sakra lui-même : inchangé (ma:<Sakra>)", async () => {
    const w = welt();
    const e = mitRec(w, recVon(w.sakra.name, "sakra"));
    await hookFuer(w).ablehnen(e, "unleserlich", "");
    expect(an("ln_abgelehnt")).toEqual(["ma:" + w.sakra.id]);
  });
});

// v3 (relecture M3) : l'auteur nommé par `wer` qui n'est plus dans les
// Stammdaten ne fait plus perdre la cloche — on retombe sur l'ordre d'hier.
// Et la reprise (akzeptanzZurueck) et le découplage (entkoppeln) suivent la
// même règle que le refus.
const akzeptiert = (wer, quelle) => ({ ...recVon(wer, quelle), st: "geprueft", geprueftVon: "LN Test", geprueftAm: "2026-11-30T09:00:00.000Z" });
describe("C10 v3 · émetteur sorti des Stammdaten, reprise et découplage", () => {
  it("émetteur inconnu des Stammdaten : refus → ma:<Sakra> (ordre d'hier), pas de cloche perdue", async () => {
    const w = welt();
    const e = mitRec(w, recVon("Nicht Mehr Da", "mitarbeiter"));
    await hookFuer(w).ablehnen(e, "unleserlich", "");
    expect(an("ln_abgelehnt")).toEqual(["ma:" + w.sakra.id]);
  });
  it("émetteur inconnu : acceptation → ma:<Sakra>", async () => {
    const w = welt();
    const e = mitRec(w, recVon("Nicht Mehr Da", "sakra"));
    await hookFuer(w).akzeptieren(e);
    expect(an("ln_akzeptiert")).toEqual(["ma:" + w.sakra.id]);
  });
  it("reprise de l'acceptation : ln_akzeptanz_zurueck → ma:<émetteur> ; émetteur inconnu → ma:<Sakra>", async () => {
    const w = welt();
    let e = mitRec(w, akzeptiert(w.andere.name, "mitarbeiter"));
    await hookFuer(w).akzeptanzZurueck(e, "falsch akzeptiert", "lnb");
    expect(an("ln_akzeptanz_zurueck")).toEqual(["ma:" + w.andere.id]);
    glocken = [];
    e = mitRec(w, akzeptiert("Nicht Mehr Da", "mitarbeiter"));
    await hookFuer(w).akzeptanzZurueck(e, "falsch akzeptiert", "lnb");
    expect(an("ln_akzeptanz_zurueck")).toEqual(["ma:" + w.sakra.id]);
  });
  it("découplage : ln_entkoppelt → ma:<émetteur> ; émetteur inconnu → ma:<Sakra>", async () => {
    const w = welt();
    let e = mitRec(w, akzeptiert(w.andere.name, "sakra"));
    await hookFuer(w).entkoppeln(e, "Baustelle entfallen", "lnb");
    expect(an("ln_entkoppelt")).toEqual(["ma:" + w.andere.id]);
    glocken = [];
    e = mitRec(w, akzeptiert("Nicht Mehr Da", "sakra"));
    await hookFuer(w).entkoppeln(e, "Baustelle entfallen", "lnb");
    expect(an("ln_entkoppelt")).toEqual(["ma:" + w.sakra.id]);
  });
});
