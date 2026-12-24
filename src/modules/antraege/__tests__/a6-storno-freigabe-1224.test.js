// A6 (24.12.2026) — Vorschuss-Abzug zurücknehmen in einem freigegebenen Lohn : refus, et la phrase dit quoi faire.
// Une Freigabe pas lue n'est pas « nicht freigegeben ». Portes réelles, magasin en mémoire. Données inventées.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
const lage = vi.hoisted(() => ({ gefallen: null }));   // la lecture des Freigaben tombe (réseau)
vi.mock("../../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  sGetStand: async (k, fb) => (k === "state:lohnfreigabe" && lage.gefallen ? { wert: fb, gefallen: lage.gefallen } : S.sGetStand(k, fb)) }; });
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository as R } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";

const FREI = "state:lohnfreigabe";
const storno = () => R.abzugStornieren({ id: "v", abzugIndex: 0, grund: "falscher Betrag", akteur: "Lohn", rolle: "lohn" });
const coupes = async () => (await sGet("state:sonstige_antraege", null)).antraege[0].abzuege.length;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T09:00:00.000Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); lage.gefallen = null; setVerlaufAkteur({ name: "Lohn", rolle: "Lohnbuchhaltung" });
  await R.antragStellen({ id: "v", mitarbeiterId: "ma-1", name: "Joris Fernbach", typ: "vorschuss", betrag: 300, grund: "Vorschuss" });
  await R.antragBearbeiten({ id: "v", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin", darfEntscheiden: true });
  await R.vorschussAbziehen({ id: "v", abgezogenVon: "Lohn", monat: "2026-11", verfuegbar: 900 });
});
afterEach(() => { vi.useRealTimers(); });

it.each([["2026-11|ma-1"], ["2026-11|joris fernbach"]])("Lohn freigegeben (%s) : refus, la coupe reste", async (k) => {
  await sSet(FREI, { [k]: { status: "freigegeben" } });
  await expect(storno()).rejects.toThrow(/2026-11 .*freigegeben.*erst die Freigabe zurücknehmen/);
  expect(await coupes()).toBe(1);
});
it("Freigaben illisibles : dit, la coupe reste", async () => {
  lage.gefallen = "netz";
  await expect(storno()).rejects.toThrow(/Lohnfreigaben nicht lesbar/);
  expect(await coupes()).toBe(1);
});
it("Freigabe zurückgenommen, anderer Monat, anderer Mitarbeiter : comme avant", async () => {
  await sSet(FREI, { "2026-11|ma-1": { status: "zurueckgenommen" }, "2026-10|ma-1": { status: "freigegeben" }, "2026-11|ma-2": { status: "freigegeben" } });
  expect((await storno()).abzuege).toHaveLength(0);
});
