// R3.3 · F2 (Inhaber via Koordinator, 27.10.2026) — In der Lohn-Sitzung kommt
// ein fremder Krank OHNE fileId an (Gesundheit), aber mit auVorhanden: true.
// Vorher galt er überall als „ohne AU“: Nachweis rechnete Krank-im-Urlaub als
// Urlaub, „Krankmeldung ohne AU“ listete ihn, der Wächter mahnte.
import { describe, it, expect, beforeEach } from "vitest";
import { krankMitAU, krankVerdraengtUrlaub } from "../regeln.js";
import { krankOhneAU, auNachreichenFehler, mitAuNachgereicht } from "../logic.js";
import { kategorienAusDaten } from "../../lohn/nachweis.js";
import { ZUSCHLAG_DEF } from "../../../lib/lohn.js";

const MA = { id: "M1", name: "Bert Beispiel", vertrag: "teilzeit" };
const sd = { mitarbeiter: [MA], loehne: { M1: { std: 18 } }, zuschlaege: ZUSCHLAG_DEF };
const urlaub = { id: "U", typ: "urlaub", art: "Urlaub", status: "genehmigt", name: MA.name, von: "2026-08-10", bis: "2026-08-14" };
// so sieht die Lohn-Sitzung den Krank: kein fileId/fname/grund/detail, aber der Fakt
const krankLohnSicht = { id: "K", typ: "krank", status: "genehmigt", name: MA.name, von: "2026-08-12", bis: "2026-08-13", auVorhanden: true };

describe("R3.3 F2 auVorhanden zählt als AU", () => {
  it("krankMitAU / krankVerdraengtUrlaub", () => {
    expect(krankMitAU(krankLohnSicht)).toBe(true);
    expect(krankVerdraengtUrlaub(krankLohnSicht)).toBe(true);
    expect(krankMitAU({ ...krankLohnSicht, auVorhanden: false })).toBe(false);
    expect(krankMitAU({ ...krankLohnSicht, auVorhanden: "ja" })).toBe(false);   // nur das Boolean
  });
  it("„Krankmeldung ohne AU“ listet ihn nicht, „AU nachreichen“ wird verweigert", () => {
    expect(krankOhneAU([krankLohnSicht], new Date("2026-08-20T10:00:00Z")).map((x) => x.antragId || x.id)).toEqual([]);
    expect(auNachreichenFehler(krankLohnSicht, { fileId: "neu" })).toBe("Für diese Krankmeldung liegt bereits eine AU vor");
  });
  it("Nachweis (Lohn-Sitzung): Krank mit AU im Urlaub ist Krank, wie bei der Verwaltung", () => {
    const lohn = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: [urlaub, krankLohnSicht], sd });
    const verwaltung = kategorienAusDaten({ monat: "2026-08", ma: MA,
      antraege: [urlaub, { ...krankLohnSicht, fileId: "au-b", detail: "Rücken" }], sd });
    const tag = (l, d) => (l.find((k) => k.datum === d) || {}).kuerzel;
    expect(tag(lohn, "2026-08-12")).toBe(tag(verwaltung, "2026-08-12"));
    expect(tag(lohn, "2026-08-12")).not.toBe("Urlaub");
  });
  it("AU nachreichen setzt den Fakt", () => {
    const [k] = mitAuNachgereicht([{ id: "K", typ: "krank", status: "genehmigt", name: "X", von: "2026-08-12" }], "K",
      { fileId: "f1", fname: "au.pdf", akteur: "V", jetzt: "2026-08-14T08:00:00Z" });
    expect(k).toMatchObject({ fileId: "f1", auVorhanden: true });
  });
});

describe("R3.3 F2 die Tür setzt auVorhanden beim Erfassen mit AU", () => {
  let tor, MEM, setDemo;
  beforeEach(async () => {
    ({ MEM, setDemo } = await import("../../../lib/storage.js"));
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
    ({ _abwesenheitTorRoh: tor } = await import("../repository.js"));
  });
  it("Krank mit fileId → auVorhanden true; ohne fileId → nichts", async () => {
    let geschrieben = null;
    const schreibe = async (l) => { geschrieben = l; return true; };
    await tor.erfassen({ neu: { id: "n1", typ: "krank", name: "A", von: "2026-11-02", bis: "2026-11-02", status: "eingereicht", fileId: "f9" }, schreibe });
    expect(geschrieben.find((x) => x.id === "n1").auVorhanden).toBe(true);
    await tor.erfassen({ neu: { id: "n2", typ: "krank", name: "B", von: "2026-11-03", bis: "2026-11-03", status: "eingereicht" }, schreibe });
    expect(geschrieben.find((x) => x.id === "n2").auVorhanden).toBeUndefined();
  });
});
