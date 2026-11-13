// M2.a2-durch (13.11) — FAUTE-A2-partiels-10 (motif sur ✗→✓) et -11 (le
// cadenas passe par bestaetigenPruefung), chacune sous son interrupteur.
// AUS (absent) : le geste d'avant, mot pour mot. Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { hakenSetzen, HAKEN_MIT_GRUND_SCHALTER } from "../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx";
import { pruefungGilt, abschlussPruefungAn, ABSCHLUSS_PRUEFUNG_SCHALTER } from "../../modules/durchfuehrung/components/PraesenzKontrolle.jsx";
import { bestaetigenPruefung, NOCH_NICHT_BEGONNEN } from "../../modules/durchfuehrung/bestaetigenPruefung.js";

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
  // Une Schicht de 07:00, regardée à 03:13 (heure de Berlin) le même jour : le cas mesuré par l'audit.
  const g = { personen: [{ id: "p1", name: "MA A", anwesend: "", geplant: { von: "07:00", bis: "15:00" } }] };
  const datumIso = "2026-11-13";
  const jetzt = Date.parse("2026-11-13T02:13:00Z");   // 03:13 à Berlin (CET)
  // Le comportement que l'écran exécute : `if (pruefungGilt(status)) { … bestaetigenPruefung(…) ; if (pr.fehler) refus }`.
  const refusVon = (status) => (pruefungGilt(status) ? bestaetigenPruefung({ g, datumIso, jetzt }).fehler : "");

  it("le nom de l'interrupteur", () => expect(ABSCHLUSS_PRUEFUNG_SCHALTER).toBe("durchfuehrung.abschluss_pruefung"));
  it("l'écran appelle bien cette décision avant bestaetigenPruefung", () => {
    expect(PK).toMatch(/if \(pruefungGilt\(status\)\) \{[^]*?bestaetigenPruefung\(/);
  });
  it("AUS : « abgeschlossen » à 03:13 n'est pas refusé (comme avant) ; « bestaetigt » l'est", () => {
    _readFromFuerBank({});
    expect(abschlussPruefungAn()).toBe(false);
    expect(refusVon("abgeschlossen")).toBe("");
    expect(refusVon("bestaetigt")).toBe(NOCH_NICHT_BEGONNEN);
  });
  it("EIN : « abgeschlossen » à 03:13 est refusé « noch nicht begonnen »", () => {
    _readFromFuerBank({ [ABSCHLUSS_PRUEFUNG_SCHALTER]: "an" });
    expect(refusVon("abgeschlossen")).toBe(NOCH_NICHT_BEGONNEN);
    expect(refusVon("bestaetigt")).toBe(NOCH_NICHT_BEGONNEN);
  });
  it("EIN : après le début, « abgeschlossen » passe et nomme le « noch nicht geprüft »", () => {
    _readFromFuerBank({ [ABSCHLUSS_PRUEFUNG_SCHALTER]: "an" });
    expect(pruefungGilt("abgeschlossen")).toBe(true);
    const pr = bestaetigenPruefung({ g, datumIso, jetzt: Date.parse("2026-11-13T09:00:00Z") });
    expect(pr.fehler).toBe("");
    expect(pr.ungeprueft).toEqual(["MA A"]);
  });
  it("« offen » (wieder öffnen) ne passe jamais par la garde", () => {
    _readFromFuerBank({ [ABSCHLUSS_PRUEFUNG_SCHALTER]: "an" });
    expect(pruefungGilt("offen")).toBe(false);
  });
});
