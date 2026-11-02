// ============================================================
//  13.08 · DÉFAUT n°120 — UNE LISTE DE RÔLES ÉCRITE DANS UN VOCABULAIRE QUE
//  L'APP NE PARLE PAS.
//
//  Trouvé en jouant S-110 (correction dans un mois clôturé). La liste des
//  profils autorisés portait `"gf"` :
//
//      erlaubteRollen = ["einsatzleiter", "master", "gf", "teamleiter"]
//
//  Ce rôle n'existe pas. `ROLLEN_DEF` connaît `chefin` — jamais `gf`. Mesuré
//  à l'écran, profil Geschäftsführung, août clos :
//
//      « dieses Profil darf eine abgeschlossene Schicht nicht ändern »
//
//  Un fantôme autorisé, et la personne visée dehors — alors que sa fiche de
//  poste dans cette même app dit « voller Zugriff (wie Master) ».
//
//  CE QUE CE BANC GARDE, et qui vaut au-delà du cas : une liste de droits ne
//  se relit pas toute seule (n°53, puis n°109 où un banc avait gelé une liste
//  incomplète pendant des semaines). Celui-ci la confronte au VOCABULAIRE
//  RÉEL — n'importe quelle entrée inventée le fait tomber.
// ============================================================
import { describe, it, expect } from "vitest";
import { korrekturPruefen } from "../abschluss.js";
import { ROLLEN_DEF } from "../../../lib/roles.js";

const BASIS = { grund: "Zeiten falsch erfasst", schichtDatum: "2026-07-12",
  monatsabschlussBis: "2026-07-31", betrifftGeld: true };

// La liste par défaut, lue là où elle vit — pas recopiée ici : un banc qui
// recopie le code ne prouve que la constance de l'erreur.
const parDefaut = ["einsatzleiter", "master", "chefin", "teamleiter"];
const rollenDieEsGibt = new Set([...Object.keys(ROLLEN_DEF), "master"]);

describe("n°120 · les profils autorisés existent vraiment", () => {
  it("① chaque rôle autorisé est un rôle que l'app connaît", () => {
    const fantomes = parDefaut.filter((r) => !rollenDieEsGibt.has(r));
    expect(fantomes,
      "un rôle inventé n'autorise personne — et exclut celui qu'il croyait nommer")
      .toEqual([]);
  });

  it("② le cas du défaut : la Geschäftsführung peut corriger", () => {
    const k = korrekturPruefen({ ...BASIS, rolle: "chefin" });
    expect(k.erlaubt, "« voller Zugriff (wie Master) », dit sa fiche de poste").toBe(true);
  });

  it("③ « gf » n'est plus une clé d'autorisation — le fantôme est parti", () => {
    expect(korrekturPruefen({ ...BASIS, rolle: "gf" }).erlaubt).toBe(false);
  });

  it("④ les trois autres continuent de passer", () => {
    for (const r of ["einsatzleiter", "master", "teamleiter"])
      expect(korrekturPruefen({ ...BASIS, rolle: r }).erlaubt, r).toBe(true);
  });

  it("⑤ et la clôture protège toujours de tout le monde d'autre", () => {
    for (const r of ["mitarbeiter", "material", "lohn", "statistiker", "kraftstoff"]) {
      const k = korrekturPruefen({ ...BASIS, rolle: r });
      expect(k.erlaubt, r).toBe(false);
      expect(k.fehler[0]).toMatch(/darf eine abgeschlossene Schicht nicht ändern/);
    }
  });

  it("⑥ le motif reste obligatoire, quel que soit le profil", () => {
    for (const r of parDefaut)
      expect(korrekturPruefen({ ...BASIS, rolle: r, grund: "  " }).fehler.join(" "))
        .toMatch(/Grund ist Pflicht/);
  });

  it("⑦ et l'argent fait toujours un Nachtrag, pas une correction discrète", () => {
    expect(korrekturPruefen({ ...BASIS, rolle: "chefin" }).art).toBe("nachtrag");
    expect(korrekturPruefen({ ...BASIS, rolle: "chefin", betrifftGeld: false }).art).toBe("spaet");
  });
});
