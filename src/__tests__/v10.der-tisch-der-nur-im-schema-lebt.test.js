// ============================================================
//  V10 · UNE TABLE QUI N'EXISTE QUE DANS LE SCHÉMA NE PORTE RIEN.
//
//  12.09.2026, ordre de le propriétaire : « il faut que chaque processus ait sa propre
//  table, il ne doit plus y avoir de problème de collision », puis « commence
//  la vérification dans l'app et sur la console des tables ».
//
//  CE QUE LA MESURE A CORRIGÉ, ET C'ÉTAIT MA PROPRE RECOMMANDATION. En lisant
//  le CODE, j'avais classé sept domaines « prêts à basculer » parce qu'ils
//  savent lire en tables et que leurs tables existent, et j'avais recommandé de
//  commencer par le carburant. Mesuré au SOL du staging : `state:fuelreq` porte
//  dix unités et `kraftstoff_anfragen` en porte ZÉRO. Le domaine n'est pas
//  prêt : il est décoré. Le schéma dit ce qui est POSSIBLE, jamais ce qui est
//  VÉCU — et seul le sol dit le second.
//
//  CE QUE CE BANC GARDE : la règle de lecture, pas l'état d'une base. Deux
//  fonctions pures, et le piège qu'elles doivent nommer : une table vide en
//  face d'un KV plein est un DÉCOR, jamais un « rien à dire ».
// ============================================================
import { describe, it, expect } from "vitest";
import { einheitenIn, verdikt, DOMAENEN } from "../../scripts/v10/balayage/tische-decken-das-kv.mjs";

describe("V10 · le décor et le porté", () => {
  it("① une clef KV qui porte une LISTE porte autant d'unités que d'éléments", () => {
    // C'est là qu'est la collision : dix demandes de carburant dans UNE ligne,
    // donc dix gestes qui se disputent une seule version.
    expect(einheitenIn(JSON.stringify([1, 2, 3])).n).toBe(3);
    expect(einheitenIn(JSON.stringify([1, 2, 3])).form).toBe("liste");
  });

  it("② un objet DE LISTES compte ses éléments, pas ses rubriques", () => {
    const v = JSON.stringify({ anfragen: [1, 2], belege: [3] });
    expect(einheitenIn(v).n, "deux plus un, pas deux rubriques").toBe(3);
  });

  it("③ une clef absente ne vaut pas zéro par accident : elle se dit absente", () => {
    expect(einheitenIn(undefined)).toEqual({ n: 0, form: "absente" });
    expect(einheitenIn(null)).toEqual({ n: 0, form: "absente" });
  });

  it("④ une valeur illisible compte pour une, elle ne disparaît pas", () => {
    // Taire ce qu'on ne sait pas lire, c'est le compter zéro : le domaine
    // paraîtrait vide et « porté » sans que rien ne le prouve.
    expect(einheitenIn("ceci n'est pas du JSON").n).toBe(1);
  });

  it("⑤ LE VERDICT QUI COMPTE : table vide en face d'un KV plein = DÉCOR", () => {
    expect(verdikt({ kvEinheiten: 10, tabellenVorhanden: true, zeilen: 0 })).toMatch(/DECOR/);
  });

  it("⑥ une table qui en porte MOINS que le KV est partielle, pas portée", () => {
    expect(verdikt({ kvEinheiten: 31, tabellenVorhanden: true, zeilen: 1 })).toMatch(/PARTIEL/);
  });

  it("⑦ autant ou plus : portée", () => {
    expect(verdikt({ kvEinheiten: 6, tabellenVorhanden: true, zeilen: 19 })).toBe("PORTE");
    expect(verdikt({ kvEinheiten: 2, tabellenVorhanden: true, zeilen: 2 })).toBe("PORTE");
  });

  it("⑧ vide des deux côtés se dit, au lieu de passer pour un succès", () => {
    expect(verdikt({ kvEinheiten: 0, tabellenVorhanden: true, zeilen: 0 })).toBe("VIDE DES DEUX COTES");
  });

  it("⑨ sans table, le domaine le dit — et il le dit même si son KV est vide", () => {
    expect(verdikt({ kvEinheiten: 11, tabellenVorhanden: false, zeilen: 0 })).toBe("SANS TABLE");
    expect(verdikt({ kvEinheiten: 0, tabellenVorhanden: false, zeilen: 0 })).toMatch(/SANS TABLE/);
  });

  it("⑩ le rattachement table ↔ domaine est écrit À LA MAIN, jamais par ressemblance", () => {
    // Un rapprochement par racine de nom donnait les tables « fahrzeug_* » à la
    // Fahrgemeinschaft : elles servent le Fuhrpark. Une lettre commune suffit à
    // fabriquer un faux voisinage, et un faux voisinage fabrique une migration
    // inutile.
    const fg = DOMAENEN.find((d) => d.nom === "fahrgemeinschaft");
    expect(fg, "le covoiturage est déclaré").toBeTruthy();
    expect(fg.tabellen, "et il n'a AUCUNE table, malgré « fahr »").toEqual([]);
    const fp = DOMAENEN.find((d) => d.nom === "fuhrpark");
    expect(fp.tabellen).toContain("fahrzeuge");
    // Aucune table n'est réclamée par deux domaines : une table a un seul maître.
    const vues = new Map();
    for (const d of DOMAENEN) for (const t of d.tabellen) {
      expect(vues.has(t), `${t} est réclamée par ${vues.get(t)} ET ${d.nom}`).toBe(false);
      vues.set(t, d.nom);
    }
  });
});
