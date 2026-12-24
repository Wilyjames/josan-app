// K7 · S3 (24.12) — la garde du paquet voit ce qu'elle doit voir et laisse passer le reste.
import { describe, it, expect } from "vitest";
import { befundeIn } from "../../../scripts/pose/dist-wache-1224.mjs";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (role) => [b64({ alg: "HS256" }), b64({ role, iss: "essai" }), "x".repeat(20)].join(".");

describe("garde du paquet", () => {
  it("refuse clés secrètes, adresses internes et cartes des sources", () => {
    for (const t of ["sb_secret_" + "a".repeat(20), jwt("service_role"),
      "https://192.168.1.20/a", "https://nas.intern.local/x", "//# sourceMappingURL=data:application/json;base64,e30="])
      expect(befundeIn("a.js", `var x="${t}"`).length, t.slice(0, 30)).toBeGreaterThan(0);
  });
  it("laisse la clé publiable, le jeton anon, les replis des bibliothèques et les blocs base64", () => {
    for (const t of ["sb_publishable_" + "a".repeat(20), jwt("anon"), "http://localhost:9999", "http://banc.staging.localhost:4609/", "http://localhost", "c.internal.pageSize", "AAAAKIAUY6AI0BIAFBADYCAAAA"])
      expect(befundeIn("a.js", `var x="${t}"`), t.slice(0, 30)).toEqual([]);
  });
  it("cherche les noms d'une table hors dépôt et ne les répète pas", () => {
    expect(befundeIn("a.js", "Bonjour Zzyzx Qwert.", ["Zzyzx Qwert"])).toEqual(["a.js : nom n° 1 de la table"]);
  });
});
