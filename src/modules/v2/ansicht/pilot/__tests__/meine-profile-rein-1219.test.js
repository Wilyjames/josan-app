// C2-PAIE-JSX (I40) · banc d'égalité : pilot/meineProfileRein.js#meineProfile rend exactement ce que rend
// lib/fixProfileSicht1216.js#meineProfile (l'original, importé ici seulement), avec ou sans acteur posé dans verlauf.js.
import { describe, it, expect, afterEach } from "vitest";
import { meineProfile as rein } from "../meineProfileRein.js";
import { meineProfile as orig } from "../../../../../lib/fixProfileSicht1216.js";
import { setVerlaufAkteur } from "../../../../../lib/verlauf.js";

const FAELLE = [
  undefined, null, 0, "", "master", { drole: "chefin" }, { droles: ["master", "chefin", "master"] }, { droles: [], drole: "einsatzleiter" },
  { droles: ["", null, "verwaltung"] }, { droles: [1, 2] }, { drole: "" }, {}, [], { get droles() { throw new Error("x"); } },
];
afterEach(() => setVerlaufAkteur(null));

describe("meineProfileRein = fixProfileSicht1216.meineProfile", () => {
  it("avec `ich` passé : mêmes sorties sur 13 cas", () => {
    FAELLE.slice(1).forEach((ich, i) => expect(rein(ich), `cas ${i + 1}`).toEqual(orig(ich)));
  });
  it("sans `ich` : même acteur (verlauf.js pose son lecteur dans akteurKarte.js)", () => {
    FAELLE.forEach((a, i) => { setVerlaufAkteur(a ?? null); expect(rein(), `cas ${i}`).toEqual(orig()); });
    setVerlaufAkteur({ name: "Bank", drole: "chefin", droles: ["chefin", "master"] });
    expect(rein()).toEqual(["chefin", "master"]);   // l'acteur arrive bien par akteurKarte
  });
  it("le voisin n'importe que lib/akteurKarte.js", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../meineProfileRein.js", import.meta.url), "utf8");
    expect([...src.matchAll(/from\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../../../lib/akteurKarte.js"]);
  });
});
