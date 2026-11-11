// AUDIT-1111 Lohn · L10 (MINEURE) — src/modules/ln/speicherFreigabe.js:34 : seul r.fileId d'un LN libéré est
// effacé ; r.dateien[] (PDF 2..n) reste orphelin, et App.jsx met ensuite fileId:null (plus aucun candidat).
// ATTENDU : tous les PDF du LN libéré. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { lnFreigabeDateien } from "../../../ln/speicherFreigabe.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L10 .rouge · Speicher freigeben : tous les PDF", () => {
  it("ln-a libéré → f1, f2, f3", () => {
    const r = lnFreigabeDateien({ "ln-a": { fileId: "f1", dateien: [{ fileId: "f1" }, { fileId: "f2" }, { fileId: "f3" }] } }, ["ln-a"]);
    expect([...r.entfernen].sort()).toEqual(["f1", "f2", "f3"]);   // prod : ["f1"]
  });
});
