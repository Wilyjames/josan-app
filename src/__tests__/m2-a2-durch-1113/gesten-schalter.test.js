// M2.a2-durch (13.11) — FAUTE-A2-partiels-10 (motif sur ✗→✓) et -11 (le
// cadenas passe par bestaetigenPruefung), chacune sous son interrupteur.
// AUS (absent) : le geste d'avant, mot pour mot. Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { hakenSetzen, HAKEN_MIT_GRUND_SCHALTER } from "../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const spion = () => { const rufe = []; return { rufe, setze: async (...a) => { rufe.push(a); return true; } }; };
const zeileText = (z) => z.name;
afterEach(() => _readFromFuerBank(null));

describe("FAUTE-A2-partiels-10 · ✗ → ✓ sous l'interrupteur « durchfuehrung.haken_mit_grund »", () => {
  it("le nom de l'interrupteur", () => expect(HAKEN_MIT_GRUND_SCHALTER).toBe("durchfuehrung.haken_mit_grund"));

  it("AUS : ✗→✓ appelle setze(z, \"durchgefuehrt\") tout de suite, sans question (comme avant)", async () => {
    _readFromFuerBank({});
    const s = spion(); let gefragt = 0;
    await hakenSetzen({ name: "MA A", status: "nicht_durchgefuehrt" }, { setze: s.setze, zeileText, frageFn: async () => { gefragt++; return { ok: true, text: "x" }; } });
    expect(gefragt).toBe(0);
    expect(s.rufe).toEqual([[{ name: "MA A", status: "nicht_durchgefuehrt" }, "durchgefuehrt"]]);
  });

  it("EIN : une ligne « offen » reste un clic", async () => {
    _readFromFuerBank({ [HAKEN_MIT_GRUND_SCHALTER]: "an" });
    const s = spion(); let gefragt = 0;
    await hakenSetzen({ name: "MA A", status: "offen" }, { setze: s.setze, zeileText, frageFn: async () => { gefragt++; return { ok: true, text: "x" }; } });
    expect(gefragt).toBe(0);
    expect(s.rufe.length).toBe(1);
  });

  it("EIN : ✗→✓ pose la question, motif obligatoire, et le motif part avec le constat", async () => {
    _readFromFuerBank({ [HAKEN_MIT_GRUND_SCHALTER]: "an" });
    const s = spion(); let frage = null;
    await hakenSetzen({ name: "MA A", status: "nicht_durchgefuehrt" }, { setze: s.setze, zeileText, frageFn: async (f) => { frage = f; return { ok: true, text: "  doch da gewesen " }; } });
    expect(frage.eingabe.pflicht).toBe(true);
    expect(frage.gefahr).toBe(true);
    expect(s.rufe).toEqual([[{ name: "MA A", status: "nicht_durchgefuehrt" }, "durchgefuehrt", { notiz: "doch da gewesen" }]]);
  });

  it("EIN : annulé ou motif vide ⇒ rien n'est écrit", async () => {
    _readFromFuerBank({ [HAKEN_MIT_GRUND_SCHALTER]: "an" });
    const s = spion();
    expect(await hakenSetzen({ name: "MA A", status: "nicht_durchgefuehrt" }, { setze: s.setze, zeileText, frageFn: async () => ({ ok: false }) })).toBe(false);
    expect(await hakenSetzen({ name: "MA A", status: "nicht_durchgefuehrt" }, { setze: s.setze, zeileText, frageFn: async () => ({ ok: true, text: "  " }) })).toBe(false);
    expect(s.rufe.length).toBe(0);
  });
});

describe("FAUTE-A2-partiels-11 · « Kontrolle abschließen » sous « durchfuehrung.abschluss_pruefung »", () => {
  const PK = lies("../../modules/durchfuehrung/components/PraesenzKontrolle.jsx");
  it("l'interrupteur est nommé et lu par schalterAn", () => {
    expect(PK).toContain('export const ABSCHLUSS_PRUEFUNG_SCHALTER = "durchfuehrung.abschluss_pruefung";');
    expect(PK).toMatch(/schalterAn\(ABSCHLUSS_PRUEFUNG_SCHALTER\)/);
  });
  it("la garde de « bestätigen » s'ouvre à « abgeschlossen » seulement sous EIN", () => {
    expect(PK).toContain('if (status === "bestaetigt" || (status === "abgeschlossen" && abschlussPruefungAn())) {');
  });
});
