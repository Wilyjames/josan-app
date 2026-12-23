// C2-UEBUNG 23.12.2026 : « Ich kann doch kommen » (MA-1) est un message de plus. Le téléphone tient alors l'Absage pour réglée ; la ville la montrait encore. Données inventées.
import { describe, it, expect } from "vitest";
import * as A from "../../modules/planspielFassung/direkt/teile/absage_gemeldet.js";
import { absageOffen, DOCH_KOPF } from "../../modules/maHeute/tagesStand.js";

const ORT = "Übungsheim Abzweig", TAG = "Mittwoch 13.01.2027";
const m = (id, kopf, ts, mehr = {}) => ({ id, maId: "ma_kira", name: "Kira Vorlage", from: "ma", topic: "allgemein", text: `${kopf}${ORT} · ${TAG}: Übung`, ts, ...mehr });
const AB = "✋ ABSAGE · ";
const absage = m("a1", AB, "2027-01-13T04:10:00.000Z"), doch = m("d1", DOCH_KOPF, "2027-01-13T04:20:00.000Z");
const stadt = (l) => A.ohneDochKommen(l).filter((x) => x.text.startsWith(AB)).map((x) => x.id);
const telefon = (l) => absageOffen({ msgs: l, maId: "ma_kira", baustelle: ORT, tagText: "13.01.2027" });

describe("« Ich kann doch kommen » : la ville et le téléphone disent la même chose", () => {
  it.each([
    ["Absage seule", [absage], ["a1"]],
    ["Absage puis retrait", [absage, doch], []],
    ["retrait puis nouvelle Absage", [absage, doch, m("a2", AB, "2027-01-13T04:30:00.000Z")], ["a2"]],
    ["retrait plus vieux que l'Absage", [m("d0", DOCH_KOPF, "2027-01-13T04:00:00.000Z"), absage], ["a1"]],
    ["retrait d'une autre personne", [absage, { ...doch, maId: "ma_lasse" }], ["a1"]],
    ["retrait pour un autre jour", [absage, { ...doch, text: `${DOCH_KOPF}${ORT} · Donnerstag 14.01.2027: Übung` }], ["a1"]],
    ["retrait pour une autre Baustelle", [absage, { ...doch, text: `${DOCH_KOPF}Beispielhausen Bf · ${TAG}: Übung` }], ["a1"]],
    ["retrait non écrit par la personne", [absage, { ...doch, from: "chef" }], ["a1"]],
  ])("%s", (_, l, ids) => { expect(stadt(l)).toEqual(ids); expect(telefon(l) ? [telefon(l).id] : []).toEqual(ids); });
  it("le calcul complet passe par là", async () => {
    const fs = await import("node:fs"); const s = fs.readFileSync("src/modules/planspielFassung/direkt/teile/absage_gemeldet.js", "utf8");
    expect(s).toMatch(/ohneDochKommen\(r\.wert \|\| \[\]\)\.filter\(istAbsageNachricht\)/);
  });
});
