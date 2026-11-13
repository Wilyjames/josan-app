// M2.a2-durch (13.11) — FAUTE-A2-partiels-27 (mineure) : « ↩ wieder öffnen »
// en mois ouvert, sous read_from["durchfuehrung.wiederoeffnen_mit_grund"].
// AUS (absent) : un clic, comme avant. EIN : la porte exige un motif, et le
// Verlauf garde l'attestation défaite (`ersetzt`). Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kontrolleRepository, KONTROLLE_KEY, kontrollKey, WIEDEROEFFNEN_SCHALTER } from "../../modules/durchfuehrung/kontrolle.js";
import { heuteIso } from "../../lib/dates.js";

const TAG = "KW-A2D27";
const hier = (() => { const d = new Date(heuteIso() + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
const EL = { wer: "Test EL", schichtDatum: hier, rolle: "einsatzleiter" };
const da = async () => !!((await sGet(KONTROLLE_KEY, {})) || {})[kontrollKey(TAG, 0, 0)];
const bestaetigen = () => kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 0, status: "bestaetigt", ...EL });
const oeffnen = (bemerkung) => kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 0, status: "offen", bemerkung, ...EL });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test EL", drole: "einsatzleiter" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-27 · rouvrir sous interrupteur", () => {
  it("le nom de l'interrupteur", () => expect(WIEDEROEFFNEN_SCHALTER).toBe("durchfuehrung.wiederoeffnen_mit_grund"));

  it("AUS (absent) : rouvrir sans motif passe, comme avant", async () => {
    _readFromFuerBank({});
    await bestaetigen(); expect(await da()).toBe(true);
    await oeffnen(null); expect(await da()).toBe(false);
  });

  it("EIN : sans motif, la porte refuse et l'attestation reste", async () => {
    _readFromFuerBank({ [WIEDEROEFFNEN_SCHALTER]: "an" });
    await bestaetigen();
    await expect(oeffnen("  ")).rejects.toThrow(/Grund/);
    expect(await da()).toBe(true);
  });

  it("EIN : avec motif, rouvert ; le Verlauf garde le motif et l'attestation défaite", async () => {
    _readFromFuerBank({ [WIEDEROEFFNEN_SCHALTER]: "an" });
    await bestaetigen();
    await oeffnen("falsch bestätigt");
    expect(await da()).toBe(false);
    const e = (await verlaufListe("durchfuehrung")).find((x) => x.aktion === "kontrolle_offen");
    expect(e, "ligne de Verlauf").toBeTruthy();
    expect(e.grund).toBe("falsch bestätigt");
    expect(e.details && e.details.ersetzt && e.details.ersetzt.status).toBe("bestaetigt");
  });

  it("l'écran demande le motif sous EIN, avant d'écrire", () => {
    const PK = readFileSync(new URL("../../modules/durchfuehrung/components/PraesenzKontrolle.jsx", import.meta.url), "utf8");
    const i = PK.indexOf('} else if (status === "offen" && wiederoeffnenMitGrundAn()) {');
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(PK.indexOf("await kontrolleRepository.setzen({ tag: week.tag, bi: g.bi, d: g.tag, status,"));
  });
});
