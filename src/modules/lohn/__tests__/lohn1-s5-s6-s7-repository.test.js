// 11.11.2026 · c-lohn1 wagon 4 — repository.js : S5 (verrou de Freigabe sur lecture tombée, sous
// `lohn:freigabe_sperre_lesefehler`, AUS), S6 (la reprise d'une Kondition reste au journal quand on
// repose le même jour), S7 (la Freigabe lit la ligne de SON homme, jamais celle d'un homonyme).
// Monde fictif.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { sitzungWiederDa } from "../../../lib/sitzung-tot.js";
import { leseFehlerListe, leseFehlerFrei } from "../../../lib/leseFehler.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { lohnRepository, LOHN_FREIGABE_KEY, LOHN_KONDITIONEN_KEY, FREIGABE_LESEFEHLER_SCHALTER } = await import("../repository.js");

const sauber = () => { for (const f of leseFehlerListe()) leseFehlerFrei(f.key); };
const echterWindow = globalThis.window, echterSpeicher = globalThis.localStorage;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); sitzungWiederDa(); sauber(); schalter.an = {}; setActiveLang("de"); queryClient.clear();
});
afterEach(() => {
  if (echterWindow === undefined) delete globalThis.window; else globalThis.window = echterWindow;
  if (echterSpeicher === undefined) delete globalThis.localStorage; else globalThis.localStorage = echterSpeicher;
  setDemo(true); sitzungWiederDa(); sauber();
});
const lectureTombee = () => {
  const laden = {};
  globalThis.localStorage = { getItem: (k) => (k in laden ? laden[k] : null), setItem: (k, v) => { laden[k] = String(v); }, removeItem: (k) => { delete laden[k]; } };
  setDemo(false); sitzungWiederDa(); sauber();
  globalThis.window = { ...(echterWindow || {}), storage: { get: async () => { throw new TypeError("Failed to fetch"); }, set: async () => {} } };
};

describe("S5 · Freigaben illisibles", () => {
  it("interrupteur AN : lecture tombée → le verrou reste fermé (phrase, pas null)", async () => {
    schalter.an[FREIGABE_LESEFEHLER_SCHALTER] = true;
    lectureTombee();
    const s = await lohnRepository.freigabeSperre({ monat: "2026-08", mitarbeiterId: "ma-x" });
    expect(s).toMatch(/nicht lesbar/);
  });
  it("interrupteur AUS : comme avant (null)", async () => {
    lectureTombee();
    expect(await lohnRepository.freigabeSperre({ monat: "2026-08", mitarbeiterId: "ma-x" })).toBeNull();
  });
  it("interrupteur AN, tout se lit, rien de libéré : null", async () => {
    schalter.an[FREIGABE_LESEFEHLER_SCHALTER] = true;
    expect(await lohnRepository.freigabeSperre({ monat: "2026-08", mitarbeiterId: "ma-x" })).toBeNull();
  });
});

describe("S6 · une reprise reste au journal", () => {
  it("poser, reprendre, reposer le même jour : la version reprise est toujours au magasin", async () => {
    const k = { mitarbeiterId: "ma-k", art: "grundlohn", schluessel: "", wert: 15, gueltigAb: "2026-12-01" };
    const r1 = await lohnRepository.konditionenSetzen({ kondition: k, akteur: "Büro", drole: "lohn" });
    await lohnRepository.konditionenZuruecknehmen({ id: r1.id, grund: "Tippfehler", akteur: "Büro", drole: "lohn" });
    const r2 = await lohnRepository.konditionenSetzen({ kondition: { ...k, wert: 16 }, akteur: "Büro", drole: "lohn" });
    const alle = await sGet(LOHN_KONDITIONEN_KEY, []);
    expect(alle).toHaveLength(2);
    const reprise = alle.find((x) => x.zurueckgenommen);
    expect(reprise).toMatchObject({ wert: 15, zurueckgenommen: { grund: "Tippfehler" } });
    expect(reprise.id).not.toBe(r2.id);
    expect(alle.find((x) => x.id === r2.id).wert).toBe(16);
  });
});

describe("S7 · la Freigabe lit la ligne de son homme", () => {
  it("un homonyme listé AVANT : le brutto libéré est celui de l'homme", async () => {
    const lohnRes = { rows: [
      { maId: "ma-autre", name: "Testo Muster", brutto: 999 },
      { maId: "ma-moi", name: "Testo Muster", brutto: 100 },
    ] };
    const r = await lohnRepository.freigeben({ monat: "2026-08", mitarbeiterId: "ma-moi", name: "Testo Muster", akteur: "Büro", drole: "lohn", lohnRes });
    expect(r.brutto).toBe(100);
    const alle = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.values(alle)[0].brutto).toBe(100);
  });
});
