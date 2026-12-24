// MA-2 · 24.12.2026 — ein Klärungsfall gehört einer PERSON, nicht einem Namen.
// Erfundene Welt : zwei Personen mit demselben Namen, eine dritte mit eigenem.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { lohnRepository, FREIGEGEBEN } from "../repository.js";
import { lohnKlaerungRepository as K, offeneFaelleFuerPerson, klaerungsKandidaten, LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK } from "../klaerung.js";
import { freigabeVorabSperre } from "../freigabeVorab.js";
import { lohnZeileVorab } from "../lohnGruppeZeile.js";
import { fallAuswahl } from "../klaerungPerson.js";
import KlaerungTab from "../components/KlaerungTab.jsx";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

const M = "2026-08", N = "Kim Muster";
const SD = { mitarbeiter: [{ id: "k1", name: N, eintritt: "2024-02-01" }, { id: "k2", name: N, eintritt: "2026-05-01" }, { id: "k3", name: "Sascha Probe" }], austritte: {} };
const schalter = (an) => _readFromFuerBank(an ? { "lohn:gruppe_maid_1122": "an" } : {});
const fall = (maId, name = N, extra = {}) => K.anlegen({ name, maId, monat: M, schicht: "Teststadt · Di", grund: "Ausfall strittig", ...extra }, "Lohnbüro");
const frei = (mitarbeiterId, name = N) => lohnRepository.freigeben({ monat: M, mitarbeiterId, name, akteur: "Lohnbüro", drole: "lohn" });

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de"); queryClient.clear(); schalter(true); await sSet(STAMMDATEN_KEY, SD);
});
afterEach(() => { schalter(false); setVerlaufAkteur(null); setDemo(false); });

describe("Klärung je Person", () => {
  it("der Fall trägt die Nummer ; er hält nur SEINE Person, die andere mit gleichem Namen wird freigegeben", async () => {
    expect((await fall("k1")).maId).toBe("k1");
    expect((await frei("k2")).status).toBe(FREIGEGEBEN);
    await expect(frei("k1")).rejects.toThrow(/Klärung/);
  });
  it("beide dürfen denselben Punkt offen haben : zwei Fälle ; ein Doppelklick bleibt EIN Fall", async () => {
    const a = await fall("k1"), b = await fall("k2"), a2 = await fall("k1");
    expect(a.id).not.toBe(b.id); expect(a2.id).toBe(a.id);
    expect(await sGet(LOHN_KLAERUNG_KEY, [])).toHaveLength(2);
  });
  it("ein alter Fall ohne Nummer hält weiter über den Namen — beide", async () => {
    const alt = [{ id: "alt", name: N, monat: M, status: "Klärung erforderlich" }];
    for (const id of ["k1", "k2"]) expect(offeneFaelleFuerPerson(alt, M, N, id)).toHaveLength(1);
    expect(offeneFaelleFuerPerson(alt, M, "Sascha Probe", "k3")).toHaveLength(0);
  });
  it("im Zweifel hält er : unbekannte Nummer im Plan, Zeile ohne Person, Frage ohne Nummer, Schalter aus", async () => {
    expect((await fall("weg-9")).maId).toBeUndefined();
    const f = [{ id: "f", name: N, maId: "k1", monat: M, status: "Klärung erforderlich" }];
    for (const id of ["", "?kim muster", "kim muster"]) expect(offeneFaelleFuerPerson(f, M, N, id), id).toHaveLength(1);
    schalter(false); expect(offeneFaelleFuerPerson(f, M, N, "k2")).toHaveLength(1);
  });
  it("umbenannt : der Fall folgt der Person", () => {
    const f = [{ id: "f", name: "Kim Alt", maId: "k1", monat: M, status: "Klärung erforderlich" }];
    expect(offeneFaelleFuerPerson(f, M, N, "k1")).toHaveLength(1);
  });
  it("die Vorschau auf der Zeile sagt dasselbe wie die Tür", () => {
    const faelle = [{ id: "f", name: N, maId: "k1", monat: M, status: "Klärung erforderlich" }];
    expect(freigabeVorabSperre({ monat: M, faelle, name: N, maId: "k2" })).toBe("");
    expect(lohnZeileVorab(SD, { name: N, maId: "k2" }, { monat: M, faelle })).toBe("");
    expect(lohnZeileVorab(SD, { name: N, maId: "k1" }, { monat: M, faelle })).toMatch(/Klärung/);
  });
  it("der Schirm : Kandidaten tragen die Nummer, der andere bleibt vorgeschlagen, gleiche Namen sind unterscheidbar", async () => {
    const e = (id, maId) => ({ id, maId, name: N, datum: "2026-08-04", baustelle: "Teststadt", unbestaetigt: true });
    const plan = [e("e1", "k1"), e("e2", "k2")];
    const kand = klaerungsKandidaten(plan, M); expect(kand.map((k) => k.maId).sort()).toEqual(["k1", "k2"]);
    expect(fallAuswahl(SD).map((x) => x.wert)).toEqual(["#k1", "#k2", "Sascha Probe"]);
    expect(new Set(fallAuswahl(SD).map((x) => x.text)).size).toBe(3);
    setVerlaufAkteur({ name: "Lohnbüro", rolle: DROLE_LABEL.lohn, drole: "lohn" });
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-15T10:00:00Z") });
    try {
      const bild = (faelle) => { const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } }); qc.setQueryData(LOHN_KLAERUNG_QK, faelle);
        return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(KlaerungTab, { einsaetze: plan, sd: SD, toast: null, suche: "", drole: "lohn" }))); };
      const zahl = (h) => (h.match(/data-anker="lohn-klaerung-anlegen"/g) || []).length;
      const leer = bild([]); expect(zahl(leer)).toBe(2); expect(leer).toContain("01.02.2024"); expect(leer).toContain("01.05.2026");
      const eins = bild([{ id: "f", name: N, maId: "k1", monat: M, schicht: "Teststadt · 2026-08-04", grund: "x", status: "Klärung erforderlich", createdAt: "2026-08-05T08:00:00.000Z" }]);
      expect(zahl(eins)).toBe(1);
    } finally { vi.useRealTimers(); }
  });
});
