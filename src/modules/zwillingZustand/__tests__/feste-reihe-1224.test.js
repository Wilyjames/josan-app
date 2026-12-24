// K7 (24.12.2026) : à Frist et début égaux, la file du serveur a toujours le même ordre ; partout ailleurs, l'ordre du serveur reste. Données inventées.
import { describe, it, expect } from "vitest";
import { festeReihe, zustandLesen } from "../laden.js";
const f = (id, frist, erste_am) => ({ id, frist, erste_am }), ids = (l) => l.map((x) => x.id);
const A = f("k:c1", "2026-12-22", "2026-12-24T01:00:00Z"), B = f("k:b1", "2026-12-22", "2026-12-24T01:00:00Z"), C = f("k:a9", "2026-12-23", "2026-12-24T01:00:00Z"), D = f("k:a0", null, "2026-12-20T01:00:00Z");
describe("festeReihe", () => {
  it("les égalités se rangent par numéro, dans les deux ordres d'arrivée", () => { expect(ids(festeReihe([A, B, C, D]))).toEqual(["k:b1", "k:c1", "k:a9", "k:a0"]); expect(ids(festeReihe([B, A, C, D]))).toEqual(["k:b1", "k:c1", "k:a9", "k:a0"]); });
  it("une autre Frist ou un autre début garde l'ordre du serveur", () => { const spaeter = f("k:a1", "2026-12-22", "2026-12-24T02:00:00Z"); expect(ids(festeReihe([A, spaeter, C]))).toEqual(["k:c1", "k:a1", "k:a9"]); });
  it("rien ne se perd, une ligne illisible non plus ; la liste reçue n'est pas changée", () => { const l = [null, A, B, undefined]; expect(festeReihe(l)).toHaveLength(4); expect(l[1]).toBe(A); expect(festeReihe([])).toEqual([]); });
  it("la lecture du serveur passe par là", async () => { const s = await zustandLesen({ an: () => true, rpc: async () => ({ ich: ["teamleiter"], fakten: [A, B] }) }); expect(ids(s.fakten)).toEqual(["k:b1", "k:c1"]); });
});
