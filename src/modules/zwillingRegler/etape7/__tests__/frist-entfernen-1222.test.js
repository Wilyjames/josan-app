// fix:frist_entfernen_1222 — enlever une Frist sans valeur de départ : le serveur répond « null », et c'est fait.
import { describe, it, expect, vi, beforeEach } from "vitest";
const S = vi.hoisted(() => ({ an: true, log: [] }));
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "fix:frist_entfernen_1222" && S.an }));
vi.mock("../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), verlaufAkteur: () => null, logEreignis: async (e) => { S.log.push(e.aktion); } }));
import { reglerPorten } from "../stand.js";

const setzen = (rpc, wert) => reglerPorten(rpc).fristSetzen({ art: "schritt", element: "x#1", wert });
beforeEach(() => { S.an = true; S.log = []; });
describe("fristSetzen", () => {
  it("AN : enlevée, réponse vide → fait, et au Verlauf", async () => { expect(await setzen(async () => null, null)).toEqual({ entfernt: true }); expect(S.log).toEqual(["zwilling_frist"]); });
  it("AUS : la réponse d'hier, à l'identique", async () => { S.an = false; expect(await setzen(async () => null, null)).toEqual({ fehler: true, code: "" }); expect(S.log).toEqual([]); });
  it("un vrai refus, une coupure, ou une valeur posée sans réponse : toujours un échec", async () => {
    expect(await setzen(async () => { throw Object.assign(new Error("x"), { code: "42501" }); }, null)).toEqual({ fehler: true, code: "42501" });
    expect(await setzen(async () => { throw new Error("Netz"); }, null)).toEqual({ fehler: true, code: "" });
    expect(await setzen(async () => null, 3)).toEqual({ fehler: true, code: "" }); expect(S.log).toEqual([]);
  });
  it("une réponse pleine passe telle quelle", async () => expect(await setzen(async () => ({ wert: 2 }), null)).toEqual({ wert: 2 }));
});
