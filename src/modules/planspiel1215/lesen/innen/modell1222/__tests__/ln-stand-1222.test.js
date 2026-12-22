// PLANSPIEL 1222 · l'état d'un LN tel que l'app l'écrit : accepté = « geprueft ». Semaine inventée de la scène d'essai.
import { describe, it, expect, afterEach } from "vitest";
import { lnStand } from "../lnStand.js";
import { mapStatus, LN_AKZEPTIERT_ST } from "../../../../../ln/logic.js";
import { lnDigitalOhneDokumentSetzen } from "../../../../../ln/digitalOhneDokument.js";
import * as S from "./_szene.js";
afterEach(() => lnDigitalOhneDokumentSetzen(null));

describe("lnStand", () => {
  it("chaque état écrit par l'app est traduit comme mapStatus", () => {
    lnDigitalOhneDokumentSetzen(true);
    for (const st of [...LN_AKZEPTIERT_ST, "hochgeladen", "abgelehnt", "rueckgabe"]) expect([st, lnStand({ st })]).toEqual([st, mapStatus({ st })]);
    expect(lnStand({ st: "digital", fileId: "f1" })).toBe("eingereicht");
    for (const leer of [null, undefined, {}, { st: "" }, { st: "digital" }]) expect(lnStand(leer)).toBe(null);
    for (const st of ["akzeptiert", "unterschrieben", "abgeleitet", "angefordert", "eingereicht"]) expect(lnStand({ st })).toBe(st);
  });
  it("Einsatzleitung : un LN accepté par l'app donne exactement le même modèle que « akzeptiert », un LN hochgeladen que « eingereicht »", async () => {
    const M = async (a, b) => { const q = S.basis(); q.lnState = { ...q.lnState, "KW51|0|0": { st: a }, "KW51|0|1": { st: b } }; return JSON.stringify(await S.modell({ basisWert: q })); };
    const soll = await M("akzeptiert", "eingereicht");
    for (const st of LN_AKZEPTIERT_ST) expect(await M(st, "hochgeladen")).toBe(soll);
    expect(await M("angefordert", "eingereicht")).not.toBe(soll);   // la scène distingue bien les états
  });
});
