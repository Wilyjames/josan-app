// ROUGE VOULU (audit transverse 11.11 ; ancien constat BUGS-947 L16 « A.2/LL954 », noté NON FAIT
// dans RAPPORT-L01, jamais repris) : la session Mitarbeiter ne garde que le NOM.
// src/legacy/App.jsx : les six points d'entrée (~l.1073, 1075, 1240, 1246, 1263, 1288) posent
// `setSession({role:"ma",name})` sans id ; la vue MA (~l.19580) relit sa fiche par
// `maByName(data.stammdaten, name)` = le PREMIER homonyme (lib/lohn.js:1099). L'app admet les
// homonymes (namenKern : discriminant « · Hamburg »). Deux salariés de même nom : le compte du
// second ouvre la fiche, les documents et le plan du premier.
// À verdir : la session porte l'id de la fiche (account.mitarbeiter_id) et la vue lit par id.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { maByName } from "../../lib/lohn.js";

const app = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8");

describe("T-08 · la session Mitarbeiter désigne une fiche, pas un nom", () => {
  it("témoin : maByName rend le premier homonyme (la clé nom ne suffit pas)", () => {
    const sd = { mitarbeiter: [{ id: "a", name: "Testa Muster" }, { id: "b", name: "Testa Muster" }] };
    expect(maByName(sd, "Testa Muster").id).toBe("a");
  });
  it("chaque setSession({role:\"ma\"…}) porte l'id de la fiche", () => {
    const sites = [...app.matchAll(/setSession\(\{role:"ma",([^}]*)\}/g)].map((m) => m[1]);
    expect(sites.length).toBeGreaterThanOrEqual(6);
    const sansId = sites.filter((s) => !/\b(maId|mitarbeiterId|id)\s*:/.test(s));
    expect(sansId, "points d'entrée sans id").toEqual([]);
  });
});
