// REV-LN 1111 · P072-D2 — TRANCHÉ selon la recommandation (délégation de le propriétaire du 10.11) :
// « Vorschlag ablehnen » et « Zuordnung aufheben » refusent DÈS LE CLIC un profil sans le droit
// (QM) — avant : la boîte faisait saisir le Grund, puis la porte refusait. Aucun droit ne change.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const h = vi.hoisted(() => ({ fragen: 0 }));
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => { h.fragen++; return { ok: true, text: "Test" }; } }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");

function mgmtFuer(toasts) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement({ weeks: [], stammdaten: { mitarbeiter: [] } }, { tag: "KW45", blocks: [] }, 0,
      { lnState: {}, setLnState: () => {}, updateWeek: () => {}, akteur: "X", toast: (t, art) => toasts.push([art, t]) });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}
const E = { key: "KW45|0", bi: 0, title: "Muster Gbf", tage: [0], rechnr: "26001", vorschlag: { nr: "26005", betrag: 10 } };

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); h.fragen = 0; });
afterEach(() => setVerlaufAkteur(null));

describe("P072-D2 · le refus vient au clic", () => {
  for (const geste of ["rechnungVorschlagAblehnen", "rechnungAufheben"]) {
    it(`${geste} : QM → refus immédiat, aucune boîte, rien d'écrit`, async () => {
      setVerlaufAkteur({ name: "QM", drole: "qm" });
      const toasts = [];
      await mgmtFuer(toasts)[geste](E);
      expect(h.fragen, "pas de saisie de Grund pour rien").toBe(0);
      expect(toasts.some(([art, t]) => art === "err" && /Keine Berechtigung/.test(t))).toBe(true);
      expect(MEM["state:rechnung_zuordnung"] || MEM["state:rechnungZuordnung"] || null).toBeNull();
    });
    it(`${geste} : témoin LN-Management → la boîte s'ouvre`, async () => {
      setVerlaufAkteur({ name: "LNB", drole: "lnb" });
      await mgmtFuer([])[geste](E).catch(() => null);
      expect(h.fragen).toBe(1);
    });
  }
});
