// ZF-04 · bords (B.zf01, 06.11.2026). Données inventées.
import { describe, it, expect } from "vitest";
import { abgleichBeimSpeichern } from "../../modules/zeitbefund/abrechnung.js";
import { wasFehlt, istUnentschieden } from "../../modules/zeitbefund/logic.js";

const plan = { von: "07:00", bis: "15:00", netto: 450 };
describe("ZF-04 · la marque à l'enregistrement", () => {
  it("heures égales au plan : rien à trancher", () => { expect(abgleichBeimSpeichern(null, "07:00", "15:00", plan)).toBe(null); });
  it("heures ≠ plan : offen", () => { expect(abgleichBeimSpeichern(null, "07:00", "19:00", plan)).toBe("offen"); });
  it("heures inchangées : la marque d'avant reste (ok)", () => {
    expect(abgleichBeimSpeichern({ von: "07:00", bis: "19:00", abgleich: "ok" }, "07:00", "19:00", plan)).toBe("ok");
  });
  it("heures CHANGÉES après un ok : la marque tombe à offen (R3.3 garde son sens)", () => {
    expect(abgleichBeimSpeichern({ von: "07:00", bis: "15:00", abgleich: "ok" }, "07:00", "19:00", plan)).toBe("offen");
  });
  it("heures effacées : pas de marque", () => { expect(abgleichBeimSpeichern({ von: "07:00", bis: "19:00" }, "", "", plan)).toBe(null); });
});
describe("ZF-04 · la clôture de la Zeiterfassung", () => {
  const zb = (ist) => ({ ort: { weekTag: "x" }, praesenz: { status: "anwesend" }, ist, plan, durchfuehrung: { status: "durchgefuehrt" } });
  it("Ist ok ≠ plan : réglé", () => { expect(wasFehlt(zb({ von: "07:00", bis: "19:00", abgleich: "ok" }))).toEqual([]); });
  it("Ist sans marque = plan : réglé", () => { expect(wasFehlt(zb({ von: "07:00", bis: "15:00", abgleich: null }))).toEqual([]); });
  it("Ist sans marque ≠ plan (ancienne case) : à trancher", () => { expect(wasFehlt(zb({ von: "07:00", bis: "19:00", abgleich: null }))).toEqual(["ist_entscheidung"]); });
  it("Ist offen : à trancher", () => { expect(istUnentschieden(zb({ von: "07:00", bis: "15:00", abgleich: "offen" }))).toBe(true); });
});

import { istMarkeNachKorrektur, istFreigabeRolleFehler } from "../../modules/zeitbefund/abrechnung.js";
describe("ZF-04 · Präsenz-Kontrolle (istMarkeNachKorrektur)", () => {
  const ohne = ["teamleiter", "einsatzleiter", "lnb", "sakra", "mitarbeiter"].find((r) => istFreigabeRolleFehler(r) !== "");
  const mit = ["master", "chefin", "admin", "einsatzleiter"].find((r) => istFreigabeRolleFehler(r) === "");
  it("profil avec Freigabe : ok", () => { expect(istMarkeNachKorrektur({ rolle: mit, von: "07:00", bis: "19:00", plan })).toBe("ok"); });
  it("sans Freigabe, égal au plan : rien à trancher", () => { expect(istMarkeNachKorrektur({ rolle: ohne, von: "07:00", bis: "15:00", plan })).toBe(null); });
  it("sans Freigabe, ≠ plan : offen", () => { expect(istMarkeNachKorrektur({ rolle: ohne, von: "07:00", bis: "19:00", plan })).toBe("offen"); });
  it("sans Freigabe, inchangé : la marque d'avant", () => {
    expect(istMarkeNachKorrektur({ rolle: ohne, vorher: { von: "07:00", bis: "19:00", st: "ok" }, von: "07:00", bis: "19:00", plan })).toBe("ok");
  });
});
