// JUMEAU-2 (24.12.2026) — vu en production sur « Mein digitaler Zwilling » calme : « Niemand eingeteilt · heute » restait caché dans « Eilig bei anderen »,
// et l'écran disait « 23 Zeilen » puis « Dir selbst ist nichts zugeteilt. ». Les trois choses qui arrivent en premier sont devant ; une seule phrase.
import { describe, it, expect } from "vitest";
import { vornRuhe } from "../../modules/zwillingNeu/mein/ruhe1224.js";
import { einfachSatz } from "../../components/zeilenWorte.js";
import { bandStumm } from "../../lib/smart/beifahrer.js";

const H = "2026-12-24";
describe("Mein digitaler Zwilling, calme : ce qui arrive en premier est devant", () => {
  it("ce qui se passe aujourd'hui chez un autre, et que personne n'a pris, passe devant une chose de la semaine", () => {
    const mein = [{ id: "a", tag: "2026-12-19", regel: "kraftstoff_offen" }, { id: "b", tag: "2026-12-27" }, { id: "c", tag: "2026-12-28" }, { id: "d" }];
    const eilig = [{ id: "x", tag: H, dringend: true, meins: false, dran: "einsatzleitung" }];
    const v = vornRuhe(mein, eilig, H);
    expect(v.map((e) => e.id)).toEqual(["x", "a", "b"]);
    expect(v[0].beiAnderen).toBe(true); expect(v[1].beiAnderen).toBeUndefined();
  });
  it("rien à soi : les trois premières de « Eilig bei anderen », le jour le plus proche d'abord", () => {
    const eilig = [{ id: "m", tag: "2026-12-25", dringend: true, meins: false }, { id: "n", tag: H, dringend: true, meins: false }, { id: "o", tag: "2026-12-26", dringend: true, meins: false }, { id: "p", tag: "2026-12-28", dringend: true, meins: false }];
    expect(vornRuhe([{ id: "s", meins: false }], eilig, H).map((e) => e.id)).toEqual(["n", "m", "o"]);
  });
  it("sans « Eilig bei anderen », ou pendant la lecture : comme avant, son propre travail, trois au plus", () => {
    const l = [{ id: "a" }, { id: "b", meins: false }, { id: "c" }, { id: "d" }, { id: "e" }];
    expect(vornRuhe(l).map((e) => e.id)).toEqual(["a", "c", "d"]);
    expect(vornRuhe(l, null, H).map((e) => e.id)).toEqual(["a", "c", "d"]);
    expect(vornRuhe(l, [], H).map((e) => e.id)).toEqual(["a", "c", "d"]);
  });
  it("une chose déjà dans sa propre liste n'est pas dite deux fois", () => {
    expect(vornRuhe([{ id: "a", tag: H }], [{ id: "a", tag: H, meins: false }], H)).toHaveLength(1);
  });
});
describe("une seule vérité en haut", () => {
  it("rien n'est à soi : la phrase le dit avec le nombre, elle ne dit pas « Bei dir liegen »", () => {
    expect(einfachSatz({ offen: 23, rot: 8 }, { mitlesen: true })).toBe("Dir selbst ist nichts zugeteilt. Du siehst 23 Sachen mit, zuständig sind andere. 8 davon sind dringend.");
    expect(einfachSatz({ offen: 1, rot: 0 }, { mitlesen: true })).toBe("Dir selbst ist nichts zugeteilt. Du siehst 1 Sache mit, zuständig sind andere.");
    expect(einfachSatz({ offen: 23, rot: 8 })).toContain("Bei dir liegen 23 Sachen");
  });
  it("la bande de Wily se tait sur « Mein digitaler Zwilling », qui porte la liste (« Hier ist nichts zu entscheiden » y était faux)", () => {
    expect(bandStumm("mein_zwilling", "lage")).toBe(true);
    expect(bandStumm("plan", "lage")).toBe(false);
  });
});
