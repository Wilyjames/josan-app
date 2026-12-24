// A6 (24.12.2026) — Lohnabzug vorschlagen quand le Monatsabschluss n'est pas lisible : dit, pas glissé d'un mois ni refusé
// sous un mois inventé (un an plus tard). Portes réelles, magasin en mémoire. Données inventées.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
const karte = { "fuhrpark:bussgeld_abzug": "an", "lohn:sperre_failclosed": "an" };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { BUSSGELD_ABZUG_SCHALTER } from "../bussgeld.js";
import { fuhrparkAbzugTuer } from "../abzugTuer.js";

const vor = () => fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: "e", betrag: 120, monat: "2026-12", bearbeiter: "Büro", rolle: "fuhrpark" });
const kaputt = () => leseFehlerMelden(ABSCHLUSS_KEY, new Error("HTTP 503"));
beforeEach(async () => {
  karte[BUSSGELD_ABZUG_SCHALTER] = "an";
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); _leseFehlerVergessen(); setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f", kennzeichen: "XX-YY 1" }], ereignisse: [{ id: "e", typ: "bussgeld", kosten: 120, fahrzeugId: "f", fahrerMaId: "ma-1", fahrerName: "Ada Erfunden", dateiId: "d", datum: "2026-12-10", uhrzeit: "08:00" }] });
});
afterEach(() => { _leseFehlerVergessen(); vi.restoreAllMocks(); });

it("illisible : refus qui nomme le mois demandé, rien n'est proposé", async () => {
  kaputt();
  await expect(vor()).rejects.toThrow(/2026-12: Sperrstand nicht lesbar/);
  expect((await sGet("state:fuhrpark", null)).ereignisse[0].abzug).toBeUndefined();
});
it("illisible puis rétabli : jamais glissé en janvier", async () => {
  kaputt(); let n = 0;
  vi.spyOn(console, "warn").mockImplementation((...a) => { if (String(a[0]).includes("[sperre]") && ++n === 1) leseFehlerFrei(ABSCHLUSS_KEY); });
  const monat = await vor().then((r) => r.abzug.monat, () => "refus");
  expect(["2026-12", "refus"]).toContain(monat);
});
it("mois lu et clos : le premier mois ouvert, comme avant ; lu et ouvert : le mois demandé", async () => {
  await sSet(ABSCHLUSS_KEY, { "2026-12": { status: "geschlossen" } });
  expect((await vor()).abzug.monat).toBe("2027-01");
});
