// ============================================================
//  04.12.2026 · M10-B3 — LE BANDEAU ERLÖS PAR PÉRIODE DATAIT UN NACHTRAG À SA FACTURE, PAS À SON ACCORD.
//  statistik/nachtragPeriode.js : « la date qui fait foi : l'accord, sinon la saisie ». La boucle prenait la DERNIÈRE entrée
//  genehmigt OU abgerechnet : genehmigt le 28.10, abgerechnet le 03.11 → l'Erlös quittait octobre pour novembre à la facture.
//  ROUGE sur ecb654f141, VERT après. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachtragStichtag } from "../../statistik/nachtragPeriode.js";

const v = (von, nach, ts) => ({ von, nach, ts });
describe("B3 · nachtragStichtag = la date de l'ACCORD", () => {
  it("genehmigt 28.10 puis abgerechnet 03.11 → 28.10 (avant : 03.11)", () => {
    const n = { ts: "2026-10-01T08:00:00.000Z", status: "abgerechnet", verlauf: [
      v("erfasst", "pruefung", "2026-10-05T08:00:00.000Z"), v("pruefung", "eingereicht", "2026-10-10T08:00:00.000Z"),
      v("eingereicht", "genehmigt", "2026-10-28T09:00:00.000Z"), v("genehmigt", "abgerechnet", "2026-11-03T09:00:00.000Z")] };
    expect(nachtragStichtag(n)).toBe("2026-10-28T09:00:00.000Z");
  });
  it("accord rouvert puis refait : le DERNIER accord fait foi", () => {
    const n = { ts: "2026-09-01T08:00:00.000Z", status: "genehmigt", verlauf: [
      v("eingereicht", "genehmigt", "2026-09-20T09:00:00.000Z"), v("genehmigt", "pruefung", "2026-09-25T09:00:00.000Z"),
      v("eingereicht", "genehmigt", "2026-10-02T09:00:00.000Z")] };
    expect(nachtragStichtag(n)).toBe("2026-10-02T09:00:00.000Z");
  });
  it("seulement abgerechnet au Verlauf (accord antérieur au Verlauf) → cette date, comme avant", () => {
    expect(nachtragStichtag({ ts: "2026-10-01T08:00:00.000Z", verlauf: [v("genehmigt", "abgerechnet", "2026-11-03T09:00:00.000Z")] })).toBe("2026-11-03T09:00:00.000Z");
  });
  it("sans Verlauf → la saisie", () => { expect(nachtragStichtag({ ts: "2026-10-01T08:00:00.000Z" })).toBe("2026-10-01T08:00:00.000Z"); });
});
