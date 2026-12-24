// A6 (24.12.2026) — Lohnabzug zurückziehen quand la décision du Lohn n'est pas lisible : refus. Avant, une panne se lisait
// « pas encore décidé » : le MA apprenait « es wird nichts abgezogen » pendant que la retenue était dans sa paie. Données inventées.
import { it, expect, beforeEach, vi } from "vitest";
const karte = {};
const lage = vi.hoisted(() => ({ rpc: null }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
vi.mock("../teamFahrzeugeLesen.js", async (orig) => ({ ...(await orig()), serverLeser: async () => ({ rpc: async () => lage.rpc() }) }));
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { BUSSGELD_ABZUG_SCHALTER } from "../bussgeld.js";
import { lohnEntscheidungenLesen } from "../lohnEntscheidung.js";
import { fuhrparkAbzugTuer } from "../abzugTuer.js";

const zurueck = () => fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: "e", grund: "Irrtum", bearbeiter: "Büro", rolle: "fuhrpark" });
const status = async () => (await sGet("state:fuhrpark", null)).ereignisse[0].abzug.status;
beforeEach(async () => {
  karte[BUSSGELD_ABZUG_SCHALTER] = "an";
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [], ereignisse: [{ id: "e", typ: "bussgeld", abzug: { id: "a", status: "vorgeschlagen", maId: "ma-1", maName: "Ada Erfunden", betrag: 120, grund: "x" } }] });
});

it.each([
  ["erreur", async () => ({ data: null, error: { code: "57014", message: "timeout" } })],
  ["réseau", async () => { throw new Error("Netz"); }],
  ["réponse vide", async () => ({ data: null, error: null })],
])("%s : refus, la proposition reste ; l'écran, lui, garde sa liste vide", async (_, rpc) => {
  lage.rpc = rpc;
  await expect(zurueck()).rejects.toThrow(/Entscheidung der Lohnbuchhaltung ist nicht lesbar/);
  expect(await status()).toBe("vorgeschlagen");
  expect(await lohnEntscheidungenLesen(["a"])).toEqual([]);
});
it("lue : confirmée → le refus d'hier ; pas décidée → retirée", async () => {
  lage.rpc = async () => ({ data: [{ id: "a", ereignis_id: "e", status: "bestaetigt", monat: "2026-12" }], error: null });
  await expect(zurueck()).rejects.toThrow(/bereits bestätigt/);
  lage.rpc = async () => ({ data: [{ id: "a", status: "offen" }], error: null });
  await zurueck(); expect(await status()).toBe("zurueckgezogen");
});
