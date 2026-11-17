// M2.a2-durch (13.11) — FAUTE-A2-partiels-22 (mineure, OUI M1 …anq7) : le geste
// de masse ne réécrit plus un constat posé ailleurs depuis l'ouverture de la
// boîte, sous read_from["durchfuehrung.masse_gesehen"]. AUS : l'écrasement
// voulu d'avant (épinglé par agenten-r10-massenkonstat:126, GARDÉ). Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { durchfuehrungRepository, MASSE_GESEHEN_SCHALTER } from "../../modules/durchfuehrung/repository.js";
import { DURCH_KEY, dwKey } from "../../modules/durchfuehrung/logic.js";

const TAG = "03.08-09.08.26";
const zeilen = [
  { name: "MA A", schichtKey: "b0:t0:p0", datum: "2026-08-03", gesehen: "offen" },
  { name: "MA B", schichtKey: "b0:t0:p1", datum: "2026-08-03", gesehen: "offen" },
];
const st = async (name, sk) => (await sGet(DURCH_KEY, {}))[dwKey(TAG, name)]?.schichten?.[sk]?.st;
const anderswo = () => durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", maId: "MA-22-1", schichtKey: "b0:t0:p0",
  status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test EL", drole: "einsatzleiter" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-22 · geste de masse et ce que la boîte a vu", () => {
  it("le nom de l'interrupteur", () => expect(MASSE_GESEHEN_SCHALTER).toBe("durchfuehrung.masse_gesehen"));

  it("AUS (absent) : comme avant — le « nicht durchgeführt » posé ailleurs est écrasé", async () => {
    _readFromFuerBank({});
    await anderswo();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: zeilen, akteur: "Einsatzleitung" });
    expect(await st("MA A", "b0:t0:p0")).toBe("durchgefuehrt");
    expect(res.geaendert).toBeUndefined();
  });

  it("EIN : la ligne changée depuis est laissée et nommée ; les autres s'écrivent", async () => {
    _readFromFuerBank({ [MASSE_GESEHEN_SCHALTER]: "an" });
    await anderswo();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: zeilen, akteur: "Einsatzleitung" });
    expect(await st("MA A", "b0:t0:p0")).toBe("nicht_durchgefuehrt");
    expect(await st("MA B", "b0:t0:p1")).toBe("durchgefuehrt");
    expect(res.anzahl).toBe(1);
    expect(res.geaendert.map((e) => e.name)).toEqual(["MA A"]);
  });

  it("EIN sans `gesehen` (autre appelant) : le geste d'avant", async () => {
    _readFromFuerBank({ [MASSE_GESEHEN_SCHALTER]: "an" });
    await anderswo();
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: zeilen.map((e) => { const z = { ...e }; delete z.gesehen; return z; }), akteur: "Einsatzleitung" });
    expect(await st("MA A", "b0:t0:p0")).toBe("durchgefuehrt");
  });

  it("l'écran passe ce que la boîte montre, et nomme ce qui n'a pas été réécrit", () => {
    const B = readFileSync(new URL("../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx", import.meta.url), "utf8");
    expect(B).toContain("maId: maIdVon(z.name), gesehen: z.status }))");
    expect(B).toContain('tt("inzwischen anders festgestellt, nicht überschrieben")');
  });
});
