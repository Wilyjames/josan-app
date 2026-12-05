// ============================================================
//  M10-B2 (04.12) · CIRCUIT LN — LE HAKEN DE L'ACCEPTATION COUVRE LE ZEITRAUM
//  ET LE JOUR DE LA CLÉ.
//
//  Wortlaut n°61 : « quand il ACCEPTE, le LN est zugeordnet au chantier sur
//  TOUT son Zeitraum — chaque jour couvert reçoit le haken LN ».
//
//  DÉFAUT 1 (hooks.js, alsErhalten) : « per WhatsApp erhalten » marque le rec
//  (Zeitraum gardé) « whatsapp » = akzeptiert, mais ne cochait que le jour
//  cliqué. Di–Fr se lisaient « akzeptiert » sans haken, sans bouton, et
//  lnFehltGesamt les réclamait encore.
//  DÉFAUT 2 (hooks.js, akzeptieren) : un Zeitraum saisi qui ne contient pas
//  le jour de la clé (dépôt sur la carte du lundi, Zeitraum Di–Fr) laissait le
//  lundi « akzeptiert » sans haken ; la reprise (hakenTageZurueck) retire
//  pourtant ce jour : l'aller et le retour n'étaient pas symétriques.
//
//  CE BANC JOUE LE VRAI HOOK (rendu serveur, effets joués pendant le rendu,
//  comme c10-entscheidung-an-einreicher). DONNÉES INVENTÉES.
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

const { MEM, setDemo } = await import("../../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { emptyBlock } = await import("../../../lib/woche.js");
const { notificationsRepository } = await import("../../notifications/repository.js");
const { lnRepository } = await import("../repository.js");
const { useLnManagement } = await import("../hooks.js");
const M = await import("../management.js");

const TAG = "19.10-25.10.26";
const K = (d) => `${TAG}|0|${d}`;
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Mainz"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: "" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "150 SA", gemeldet: d < 5 ? "Anna Weber" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
function hookFuer(week) {
  const data = { weeks: [week], stammdaten: { mitarbeiter: [] } };
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(data, week, 0, {
      lnState: MEM["state:ln"] || {}, setLnState: () => {}, akteur: "LN Test",
      msgs: [], setMsgs: () => {}, updateWeek: (i, mut) => mut(week), toast: () => {},
    });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
const haken = (week) => week.blocks[0].days.map((x, d) => (x && x.ln === "X" ? d : null)).filter((d) => d != null);
async function karte(week, d) {
  return M.lnManagementListe(week, await lnRepository.list()).find((e) => e.d === d);
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "LN Test", rolle: "Administrator" });
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

describe("B2 · LN · le haken de l'acceptation", () => {
  it("défaut 2 · acceptation sur la carte du lundi, Zeitraum Di–Fr : le lundi aussi (symétrique de hakenTageZurueck)", async () => {
    const week = woche();
    const zr = { von: "2026-10-20", bis: "2026-10-23" };
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", zeitraum: zr, baustelle: "Mainz" });
    const e = await karte(week, 0);
    await hookFuer(week).akzeptieren(e);
    expect(haken(week)).toEqual(M.hakenTageZurueck(week, 0, K(0), zr, {}));
    expect(haken(week)).toEqual([0, 1, 2, 3, 4]);
  });

  it("témoin · acceptation, Zeitraum Mo–Fr : Mo–Fr (inchangé)", async () => {
    const week = woche();
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", zeitraum: { von: "2026-10-19", bis: "2026-10-23" }, baustelle: "Mainz" });
    await hookFuer(week).akzeptieren(await karte(week, 0));
    expect(haken(week)).toEqual([0, 1, 2, 3, 4]);
  });

  it("témoin · sans Zeitraum : le seul jour de la clé (inchangé, acceptation et erhalten)", async () => {
    const w1 = woche();
    await lnRepository.einreichen({ key: K(2), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
    await hookFuer(w1).akzeptieren(await karte(w1, 2));
    expect(haken(w1)).toEqual([2]);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const w2 = woche();
    await lnRepository.einreichen({ key: K(3), fileId: "f2", fname: "LN.pdf", wer: "Anna Weber", baustelle: "Mainz" });
    await hookFuer(w2).alsErhalten(await karte(w2, 3));
    expect(haken(w2)).toEqual([3]);
  });
});
