// M1.ba-03 · ba04-8 (re-routée par M1.ba-04) — la Krankmeldung que la Durchführung a ouverte
// (« nicht durchgeführt — Krank gemeldet ») se retire quand le constat est corrigé.
// Témoins : une Krankmeldung accordée, ou saisie à la main, ne bouge pas. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ABWESENHEIT_KEY, abwesenheitTor } from "../repository.js";
import { krankAusDurchfuehrung, krankAusDurchfuehrungZuruecknehmen } from "../ausDurchfuehrung.js";

const NAME = "Ma Erfunden", TAG = "2026-11-10";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Verwaltung Test", drole: "verwaltung" }); });
afterEach(() => setVerlaufAkteur(null));
const zeile = async (pred) => ((await sGet(ABWESENHEIT_KEY, [])) || []).find(pred);

describe("ba04-8 · constat corrigé → la Krankmeldung krank-df se retire", () => {
  it("ouverte par la Durchführung, puis retirée : storniert, motif, trace", async () => {
    const r = await krankAusDurchfuehrung({ name: NAME, tag: TAG, akteur: "TL Test" });
    expect(r.angelegt).toBe(true);
    const z = await krankAusDurchfuehrungZuruecknehmen({ name: NAME, tag: TAG, akteur: "TL Test" });
    expect(z.ok).toBe(true);
    const a = await zeile((x) => x.id === r.antrag.id);
    expect(a.status).toBe("storniert");
    expect(a.zurueckGrund).toBe("Durchführung korrigiert");
    // second appel : rien à écrire
    const z2 = await krankAusDurchfuehrungZuruecknehmen({ name: NAME, tag: TAG });
    expect(z2.ok).toBe(true); expect(z2.unveraendert).toBe(true);
  });
  it("témoin : une Krankmeldung déjà accordée ne bouge pas", async () => {
    const r = await krankAusDurchfuehrung({ name: NAME, tag: TAG });
    const liste = (await sGet(ABWESENHEIT_KEY, [])).map((x) => (x.id === r.antrag.id ? { ...x, status: "genehmigt" } : x));
    await sSet(ABWESENHEIT_KEY, liste);
    const z = await krankAusDurchfuehrungZuruecknehmen({ name: NAME, tag: TAG });
    expect(z.ok).toBe(false); expect(z.entschieden).toBe(true);
    expect((await zeile((x) => x.id === r.antrag.id)).status).toBe("genehmigt");
  });
  it("témoin : une Krankmeldung saisie à la main (sans quelle durchfuehrung) ne bouge pas", async () => {
    await sSet(ABWESENHEIT_KEY, [{ id: "k-hand", typ: "krank", name: NAME, von: TAG, bis: TAG, status: "eingereicht" }]);
    const z = await krankAusDurchfuehrungZuruecknehmen({ name: NAME, tag: TAG });
    expect(z.ok).toBe(false); expect(z.fehlt).toBe(true);
    expect((await zeile((x) => x.id === "k-hand")).status).toBe("eingereicht");
  });
  it("le motif est dû à la porte", async () => {
    await expect(abwesenheitTor.ausDurchfuehrungErledigen({ name: NAME, tag: TAG, grund: "" })).rejects.toThrow(/Grund/);
  });
});
