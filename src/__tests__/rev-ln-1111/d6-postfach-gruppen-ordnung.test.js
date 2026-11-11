// REV-LN 1111 · D6 — trois jours portant [f1], [f2] puis [f1,f2] sont UN document
// (la pièce partagée est une relation transitive) : 1 dossier, quel que soit
// l'ordre des clés (avant : 2 dossiers dans cet ordre, 1 dans l'autre).
import { describe, it, expect } from "vitest";
import { ausKlassisch } from "../../modules/ln/postfachAdapter.js";

const T = "02.11-08.11.26";
const rec = (ids) => ({ st: "hochgeladen", wer: "Ada Erfunden", ts: "2026-11-03T08:00:00.000Z",
  ...(ids.length > 1 ? { dateien: ids.map((f) => ({ fileId: f, fname: f + ".pdf" })) } : { fileId: ids[0], fname: ids[0] + ".pdf" }) });
const dossiers = (r) => {
  const out = ausKlassisch(r);
  return out.eintraege;
};

describe("D6 · le rapprochement ne dépend pas de l'ordre des clés", () => {
  const A = { [`${T}|0|0`]: rec(["f1"]), [`${T}|0|1`]: rec(["f2"]), [`${T}|0|2`]: rec(["f1", "f2"]) };
  const B = { [`${T}|0|2`]: rec(["f1", "f2"]), [`${T}|0|0`]: rec(["f1"]), [`${T}|0|1`]: rec(["f2"]) };
  it("[f1], [f2], [f1,f2] → un seul dossier, trois jours", () => {
    const d = dossiers(A);
    expect(d).toHaveLength(1);
    expect([...d[0].tageNr].sort()).toEqual([0, 1, 2]);
  });
  it("même résultat dans l'autre ordre", () => {
    const d = dossiers(B);
    expect(d).toHaveLength(1);
    expect([...d[0].tageNr].sort()).toEqual([0, 1, 2]);
  });
  it("témoin : deux pièces sans lien restent deux dossiers ; un autre Kasten ne rejoint pas", () => {
    expect(dossiers({ [`${T}|0|0`]: rec(["f1"]), [`${T}|0|1`]: rec(["f2"]) })).toHaveLength(2);
    expect(dossiers({ [`${T}|0|0`]: rec(["f1"]), [`${T}|1|0`]: rec(["f1"]) })).toHaveLength(2);
  });
});
