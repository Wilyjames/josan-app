// M2.a2-durch (13.11) — FAUTE-A2-partiels-14 (OUI M1 …4q8n) : un dossier sans oui
// comptait pour toujours dans « läuft ». Sous read_from["ketten.vorbereitet_nicht_laeuft"].
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kettenLage, VORBEREITET_NICHT_LAEUFT_SCHALTER } from "../../lib/ketten/ketteKompass.js";

const ohneJa = { id: "k1", kette: "x", stand: "vorbereitet", abgebrochen: null, schritte: [{ code: "a", stand: "offen" }, { code: "b", stand: "offen" }] };
const mitJa = { id: "k2", kette: "x", stand: "vorbereitet", abgebrochen: null, schritte: [{ code: "a", stand: "zu_genehmigen", freigabe: { von: "Test" } }, { code: "b", stand: "offen" }] };
afterEach(() => _readFromFuerBank(null));

describe("FAUTE-A2-partiels-14 · un dossier sans oui ne « läuft » pas", () => {
  it("le nom de l'interrupteur", () => expect(VORBEREITET_NICHT_LAEUFT_SCHALTER).toBe("ketten.vorbereitet_nicht_laeuft"));
  it("AUS : comme avant — les deux comptent, pas de clé neuve", () => {
    _readFromFuerBank({});
    const l = kettenLage("dispo", [ohneJa, mitJa]);
    expect(l.laeuft).toBe(2);
    expect("vorbereitet" in l).toBe(false);
  });
  it("EIN : le dossier sans oui compte à part", () => {
    _readFromFuerBank({ [VORBEREITET_NICHT_LAEUFT_SCHALTER]: "an" });
    const l = kettenLage("dispo", [ohneJa, mitJa]);
    expect(l.laeuft).toBe(1);
    expect(l.vorbereitet).toBe(1);
  });
});
