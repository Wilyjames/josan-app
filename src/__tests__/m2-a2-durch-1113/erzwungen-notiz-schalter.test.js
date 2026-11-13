// M2.a2-durch (13.11) — FAUTE-A2-partiels-25 (mineure) : « erzwungen » sans motif,
// et une re-clôture qui effaçait l'ancien motif, sous
// read_from["abschluss.erzwungen_mit_notiz"]. AUS : la porte d'avant. Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { abschlussRepository, ERZWUNGEN_NOTIZ_SCHALTER } from "../../modules/abschluss/repository.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";   // la clé du magasin du mois

const MONAT = "2026-08";
const zu = (x = {}) => abschlussRepository.schliessen({ monat: MONAT, akteur: "Test", rolle: "master", ...x });
const rec = async () => ((await sGet(ABSCHLUSS_KEY, {})) || {})[MONAT];

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test", drole: "master" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-25 · erzwungen et son motif", () => {
  it("le nom de l'interrupteur", () => expect(ERZWUNGEN_NOTIZ_SCHALTER).toBe("abschluss.erzwungen_mit_notiz"));

  it("AUS (absent) : erzwungen sans notiz passe, comme avant", async () => {
    _readFromFuerBank({});
    await zu({ erzwungen: true });
    expect((await rec()).status).toBe("geschlossen");
  });

  it("EIN : erzwungen sans notiz est refusé, rien n'est fermé", async () => {
    _readFromFuerBank({ [ERZWUNGEN_NOTIZ_SCHALTER]: "an" });
    await expect(zu({ erzwungen: true, notiz: "  " })).rejects.toThrow(/Notiz/);
    expect(await rec()).toBeFalsy();
  });

  it("EIN : avec notiz, fermé ; le verlauf du mois garde le motif", async () => {
    _readFromFuerBank({ [ERZWUNGEN_NOTIZ_SCHALTER]: "an" });
    await zu({ erzwungen: true, notiz: "LN fehlt, Kunde informiert" });
    const r = await rec();
    expect(r.status).toBe("geschlossen");
    expect(r.verlauf[r.verlauf.length - 1].notiz).toBe("LN fehlt, Kunde informiert");
  });

  it("EIN : une clôture normale (non forcée) n'a pas besoin de notiz", async () => {
    _readFromFuerBank({ [ERZWUNGEN_NOTIZ_SCHALTER]: "an" });
    await zu({});
    expect((await rec()).status).toBe("geschlossen");
  });
});
