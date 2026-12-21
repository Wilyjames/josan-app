// M2.a2-durch (13.11) — FAUTE-A2-partiels-08 : le cadenas de la Kontrolle à la
// porte de la Durchführung, sous l'interrupteur read_from["durchfuehrung.kontrolle_cadenas"].
// AUS (absent) : la porte d'avant, mot pour mot. EIN : refus sous une Kontrolle close.
// Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { durchfuehrungRepository, KONTROLLE_CADENAS_SCHALTER } from "../../modules/durchfuehrung/repository.js";
import { kontrolleRepository } from "../../modules/durchfuehrung/kontrolle.js";
import { DURCH_KEY, dwKey } from "../../modules/durchfuehrung/logic.js";
import { heuteIso } from "../../lib/dates.js";

const TAG = "KW-A2D";
const hier = (() => { const d = new Date(heuteIso() + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
const EL = { akteur: "Test EL", rolle: "einsatzleiter" };
const st = async (name = "MA A", sk = "b0:t0:p0") => (((await sGet(DURCH_KEY, {}))[dwKey(TAG, name)] || {}).schichten || {})[sk]?.st;

async function zu() {
  await durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t0:p0", status: "durchgefuehrt", schichtDatum: hier, ...EL });
  await kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 0, status: "abgeschlossen", wer: "Test EL", schichtDatum: hier, rolle: "einsatzleiter" });
}
const kreuz = () => durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt",
  grundId: "nicht_erschienen", notiz: "x", schichtDatum: hier, ...EL });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test EL", drole: "einsatzleiter" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-08 · cadenas sous interrupteur", () => {
  it("le nom de l'interrupteur", () => expect(KONTROLLE_CADENAS_SCHALTER).toBe("durchfuehrung.kontrolle_cadenas"));

  it("AUS (absent) : ✓→✗ s'écrit comme avant", async () => {
    _readFromFuerBank({});
    await zu();
    await kreuz();
    expect(await st()).toBe("nicht_durchgefuehrt");
  });

  it("EIN : ✓→✗ refusé sous la Kontrolle close, le constat reste", async () => {
    _readFromFuerBank({ [KONTROLLE_CADENAS_SCHALTER]: "an" });
    await zu();
    await expect(kreuz()).rejects.toThrow(/Kontrolle abgeschlossen/);
    expect(await st()).toBe("durchgefuehrt");
  });

  it("EIN : après « wieder öffnen » (offen), le constat se change", async () => {
    _readFromFuerBank({ [KONTROLLE_CADENAS_SCHALTER]: "an" });
    await zu();
    await kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 0, status: "offen", wer: "Test EL", schichtDatum: hier, rolle: "einsatzleiter" });
    await kreuz();
    expect(await st()).toBe("nicht_durchgefuehrt");
  });

  it("EIN : une autre journée (t1) n'est pas sous ce cadenas", async () => {
    _readFromFuerBank({ [KONTROLLE_CADENAS_SCHALTER]: "an" });
    await zu();
    await durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t1:p0", status: "durchgefuehrt", schichtDatum: hier, ...EL });
    expect(await st("MA A", "b0:t1:p0")).toBe("durchgefuehrt");
  });

  it("EIN : le rejeu du même constat reste un no-op (pas de refus)", async () => {
    _readFromFuerBank({ [KONTROLLE_CADENAS_SCHALTER]: "an" });
    await zu();
    const r = await durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t0:p0", status: "durchgefuehrt", schichtDatum: hier, ...EL });
    expect(r && r.unveraendert).toBe(true);
  });
});
