// 24.12.2026 — Deux personnes du même nom : la Krankmeldung de l'une ne bloque ni n'annule celle de l'autre. Monde inventé.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ABWESENHEIT_KEY, abwesenheitTor } from "../repository.js";
import { krankAusDurchfuehrung, krankAusDurchfuehrungZuruecknehmen } from "../ausDurchfuehrung.js";

const name = "Kim Doppel", tag = "2026-11-10";
const status = async (id) => (await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === id).status;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Verwaltung Test", drole: "verwaltung" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("deux homonymes malades le même jour", () => {
  it("les deux Krankmeldungen s'ouvrent ; en reprendre une laisse l'autre", async () => {
    const a = await krankAusDurchfuehrung({ name, maId: "m1", tag }), b = await krankAusDurchfuehrung({ name, maId: "m2", tag });
    expect([a.angelegt, b.angelegt]).toEqual([true, true]);
    expect((await krankAusDurchfuehrungZuruecknehmen({ name, maId: "m2", tag })).ok).toBe(true);
    expect([await status(a.antrag.id), await status(b.antrag.id)]).toEqual(["eingereicht", "storniert"]);
  });
  it("seule la première est malade : corriger le constat de l'autre n'annule rien", async () => {
    const a = await krankAusDurchfuehrung({ name, maId: "m1", tag });
    expect(await krankAusDurchfuehrungZuruecknehmen({ name, maId: "m2", tag })).toMatchObject({ ok: false, fehlt: true });
    expect(await status(a.antrag.id)).toBe("eingereicht");
  });
  it("la même personne deux fois : toujours refusé", async () => {
    await krankAusDurchfuehrung({ name, maId: "m1", tag }); expect((await krankAusDurchfuehrung({ name, maId: "m1", tag })).angelegt).toBe(false);
  });
  it("une ligne sans maId : le nom, comme hier", async () => {
    const a = await krankAusDurchfuehrung({ name, tag }); expect((await krankAusDurchfuehrung({ name, maId: "m2", tag })).angelegt).toBe(false);
    expect((await krankAusDurchfuehrungZuruecknehmen({ name, maId: "m1", tag })).ok).toBe(true); expect(await status(a.antrag.id)).toBe("storniert");
  });
  it("la porte de la saisie : deux congés, deux personnes", async () => {
    const neu = (id, maId) => ({ id, typ: "urlaub", art: "Urlaub", name, maId, von: tag, bis: tag, status: "eingereicht" });
    expect((await abwesenheitTor.erfassen({ neu: neu("u1", "m1"), schreibe: "direkt" })).ok).toBe(true);
    expect((await abwesenheitTor.erfassen({ neu: neu("u2", "m2"), schreibe: "direkt" })).ok).toBe(true);
    expect((await abwesenheitTor.erfassen({ neu: neu("u3", "m1"), schreibe: "direkt" })).konflikt).not.toBeNull();
  });
});
