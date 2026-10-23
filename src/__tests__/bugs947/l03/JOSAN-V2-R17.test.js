// BUGS-947 / L03 — JOSAN-V2-R17
// Pour le chemin « blocks.reihenfolge », `konfliktAnwenden` marchait jusqu a
// `w.blocks` puis posait `blocks["reihenfolge"] = valeur` sur le TABLEAU.
// Elle rendait `gesetzt: true` alors que rien ne changeait : `packWeek` jette
// cette propriete. L appelant certifiait donc un ordre qui n avait pas bouge.
import { describe, it, expect } from "vitest";
import { konfliktAnwenden, PFAD_REIHENFOLGE } from "../../../lib/planMerge.js";
import { unpackWeek, packWeek, leererTag } from "../../../lib/woche.js";

const sid = (n) => `s1-r17-${n}`;
function kasten(name, nr) {
  return {
    addr: "", rechnr: "",
    titles: Array.from({ length: 7 }, () => name),
    days: Array.from({ length: 7 }, (_, d) => ({ ...leererTag(sid(`${nr}-${d}`)) })),
    pers: [], mat: [],
  };
}
const woche = (blocks) => unpackWeek(packWeek({ tag: "2026-KW40", monday: "2026-09-28T00:00:00.000Z", blocks }));
const titel = (w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "");

describe("JOSAN-V2-R17 — l ordre des Kaesten n est pas un champ de tableau", () => {
  it("le chemin de l ordre n est pas applique, et le dit", () => {
    const w = woche([kasten("Nordstrecke", "A"), kasten("Suedtunnel", "B")]);
    const r = konfliktAnwenden(w, PFAD_REIHENFOLGE, ["s1-r17-B-0", "s1-r17-A-0"]);
    expect(r.gesetzt).toBe(false);
    // Et rien n est invente : l ordre reste celui qui etait enregistre.
    expect(titel(r.woche)).toEqual(["Nordstrecke", "Suedtunnel"]);
  });

  it("aucune propriete parasite ne se pose sur le tableau des Kaesten", () => {
    const w = woche([kasten("Nordstrecke", "A")]);
    const r = konfliktAnwenden(w, PFAD_REIHENFOLGE, ["x"]);
    expect(Object.prototype.hasOwnProperty.call(r.woche.blocks, "reihenfolge")).toBe(false);
  });

  it("les vrais chemins restent appliques", () => {
    const w = woche([kasten("Nordstrecke", "A")]);
    const r = konfliktAnwenden(w, "blocks.0.days.1.uhrzeit", "06:00-14:00");
    expect(r.gesetzt).toBe(true);
    expect(r.woche.blocks[0].days[1].uhrzeit).toBe("06:00-14:00");
  });
});
