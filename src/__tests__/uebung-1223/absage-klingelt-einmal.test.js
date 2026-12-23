// C2-UEBUNG 23.12.2026 (audit 11.6) : l'exercice sur un chantier d'essai, 06:10. Une personne dit « Kann nicht » : l'Einsatzleitung
// recevait la même Absage trois fois (adresses chefin, einsatzleiter et master, toutes conduites chez elle par le catalogue).
import { describe, expect, it } from "vitest";
import { glockenUmleiten, katalogGlockeAnbringen, _zieleVergessen } from "../../modules/zwillingRegler/ueberall.js";
import { glockeZeile } from "../../modules/zwillingRegler/anker.js";
import { maMeldungNotifs } from "../../modules/notifications/maMeldung.js";

const lotVon = (msgId = "m1", art = "absage") => maMeldungNotifs(art, { msgId, text: "✋ ABSAGE · Übungsheim Abzweig · Dienstag 12.01.2027: Übung", rollen: ["chefin", "einsatzleiter", "master"] });
const ZEILE = glockeZeile("ma_absage"), Z = { [ZEILE]: { profile: ["einsatzleiter"] } };

describe("eine Absage klingelt bei der Einsatzleitung einmal", () => {
  it("drei Adressen, ein Ziel: eine Glocke, und zwar die eigene", () => {
    const lot = lotVon(), neu = glockenUmleiten(lot, Z, { ersetzen: true });
    expect(neu).toHaveLength(1); expect(neu[0]).toBe(lot[1]);
  });
  it("zwei Absagen bleiben zwei Glocken", () => {
    expect(glockenUmleiten([...lotVon("m1"), ...lotVon("m2")], Z, { ersetzen: true }).map((n) => n.id)).toEqual(["ma-meldung:m1:dispo:einsatzleiter", "ma-meldung:m2:dispo:einsatzleiter"]);
  });
  it("anderer Text, andere Dringlichkeit oder ohne Id: nichts wird gespart", () => {
    const [a, b] = lotVon();
    for (const anders of [{ text: "etwas anderes" }, { prioritaet: "info" }, { titel: "x" }]) expect(glockenUmleiten([a, { ...b, ...anders }], Z, { ersetzen: true })).toHaveLength(2);
    expect(glockenUmleiten([{ ...a, id: undefined }, { ...b, id: undefined }], Z, { ersetzen: true })).toHaveLength(2);
  });
  it("was der Katalog nicht umleitet, bleibt wie geschrieben", () => {
    const lot = lotVon(); expect(glockenUmleiten(lot, {}, { ersetzen: true })).toEqual(lot);
    const gleich = [lot[0], { ...lot[0] }]; expect(glockenUmleiten(gleich, {}, { ersetzen: true })).toEqual(gleich);
  });
  it("zwei Profile als Ziel: jedes einmal", () => {
    expect(glockenUmleiten(lotVon(), { [ZEILE]: { profile: ["einsatzleiter", "teamleiter"] } }, { ersetzen: true }).map((n) => n.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:teamleiter"]);
  });
  it("aus dem Büro gesendet (Konten): je Konto einmal", () => {
    const k = "11111111-1111-4111-8111-111111111111";
    expect(glockenUmleiten(lotVon(), { [ZEILE]: { profile: ["einsatzleiter"], konten: [k] } }, { ersetzen: true }).map((n) => n.an)).toEqual(["konto:" + k]);
  });
  it("das Depot sendet eine Glocke und antwortet für alle drei", async () => {
    _zieleVergessen(); const raus = [];
    const repo = katalogGlockeAnbringen({ sende: async (n) => n, sendeAlle: async (l) => { raus.push(...l); return l.map((n) => ({ ok: n.id })); } }, { backend: () => "tables", an: () => true, ersetzen: () => true, rpc: async () => ({ ziele: Z, ...Z }) });
    const r = await repo.sendeAlle(lotVon());
    expect(raus.length).toBe(1); expect(r).toHaveLength(3); expect(r.every((x) => x && x.ok === "ma-meldung:m1:dispo:einsatzleiter")).toBe(true);
  });
});
