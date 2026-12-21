// M2.a2-durch (13.11) — FAUTE-A2-partiels-26 (mineure) : la commande
// durchfuehrungAbschliessen juge le droit comme l'écran (surcharges des
// Stammdaten), sous read_from["durchfuehrung.befehl_ueberschreibungen"].
// AUS (absent) : le jugement d'avant, surcharges ignorées. Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { durchfuehrungAbschliessen, BEFEHL_UEBERSCHREIBUNGEN_SCHALTER } from "../../lib/befehle.metier.js";

const gestern = (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
const geste = (drole, overrides) => durchfuehrungAbschliessen({ tag: "KW-A2D26", name: "MA A", schichtKey: "b0:t0:p0",
  status: "durchgefuehrt", akteur: "Test", drole, schichtDatum: gestern, overrides });
const ohneEL = { durchfuehrung: ["master", "chefin", "teamleiter", "lohn"] };   // la surcharge retire l'Einsatzleitung
const mitQm = { durchfuehrung: ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "qm"] };   // la surcharge ajoute le QM
const stufe = async (p) => { try { await p; return "ok"; } catch (e) { return e && e.schritt ? e.schritt : String(e && e.message); } };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-26 · la commande lit les surcharges sous interrupteur", () => {
  it("le nom de l'interrupteur", () => expect(BEFEHL_UEBERSCHREIBUNGEN_SCHALTER).toBe("durchfuehrung.befehl_ueberschreibungen"));

  it("AUS (absent) : surcharge ignorée — l'EL retiré passe encore, le QM ajouté est refusé (comme avant)", async () => {
    _readFromFuerBank({});
    expect(await stufe(geste("einsatzleiter", ohneEL))).toBe("ok");
    expect(await stufe(geste("qm", mitQm))).toBe("rechte");
  });

  it("EIN : la commande juge comme l'écran — l'EL retiré est refusé, le QM ajouté passe", async () => {
    _readFromFuerBank({ [BEFEHL_UEBERSCHREIBUNGEN_SCHALTER]: "an" });
    expect(await stufe(geste("einsatzleiter", ohneEL))).toBe("rechte");
    expect(await stufe(geste("qm", mitQm))).toBe("ok");
  });

  it("EIN sans surcharge : le standard, rien ne change", async () => {
    _readFromFuerBank({ [BEFEHL_UEBERSCHREIBUNGEN_SCHALTER]: "an" });
    expect(await stufe(geste("einsatzleiter", null))).toBe("ok");
    expect(await stufe(geste("qm", null))).toBe("rechte");
  });
});
