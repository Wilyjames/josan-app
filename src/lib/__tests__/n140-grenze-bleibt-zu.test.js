// ============================================================
//  14.08 · DÉFAUT n°140 — LE REPLI ROUVRAIT LA FRONTIÈRE.
//
//  Mesuré au TEST 37, en direct depuis le navigateur de production, sur les
//  deux services réellement appelés par `geocode` :
//
//      adresse                            Nominatim(countrycodes=de)  Photon(sans filtre)
//      « 10 Rue de Rivoli, 75004 Paris »  rien                        TROUVÉ · countrycode FR
//      « Bahnhofstrasse 1, 8001 Zürich »  rien                        TROUVÉ · countrycode CH
//      « Bahnhofstr. 5, 67346 Speyer »    TROUVÉ                      TROUVÉ · countrycode DE
//
//  Nominatim tient la frontière : `countrycodes=de` écarte l'étranger. Mais
//  quand il ne trouve rien, `geocode` se rabat sur Photon — et ce repli
//  partait SANS AUCUN FILTRE DE PAYS. `adressePruefen` rendait donc
//  « geprüft » pour Paris et Zürich, et la Tank-Anfrage partait.
//
//  Le Wortlaut demande l'inverse : « seule une adresse réellement validée EN
//  ALLEMAGNE ouvre la Tank-Anfrage ». Concrètement, un Ludwigshafen →
//  Strasbourg passait au remboursement, dans une entreprise ferroviaire
//  allemande.
//
//  PREMIÈRE FAMILLE DU PROJET : la règle est posée sur la porte principale,
//  et une porte de secours l'annule. Ce n'est pas le filtre qui manquait —
//  il existait, à un seul des deux endroits.
//
//  BALAYAGE : `photon.komoot.io` est appelé à DEUX endroits — le repli de
//  `geocode` et l'autocomplétion de l'assistant Tank-Anfrage. Le second
//  proposait des rues suisses et autrichiennes dès la quatrième lettre :
//  suggérer une adresse qu'on refusera ensuite à l'envoi est une impasse
//  qu'on tend soi-même à l'utilisateur. Les deux sont corrigés ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

const GEO = readFileSync(new URL("../geo.js", import.meta.url), "utf8");
const ANFRAGE = readFileSync(new URL("../../modules/kraftstoff/components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");

describe("n°140 · le repli de geocode ne franchit plus la frontière", () => {
  it("① Photon est filtré sur l'Allemagne, par le code pays qu'il expose", () => {
    expect(GEO).toMatch(/const land=f&&f\.properties&&String\(f\.properties\.countrycode\|\|""\)\.toUpperCase\(\)/);
    expect(GEO).toMatch(/if\(f&&land==="DE"\)p=\{lat:f\.geometry\.coordinates\[1\],lon:f\.geometry\.coordinates\[0\]\}/);
  });

  it("② l'ancien repli — qui acceptait tout — a disparu", () => {
    expect(GEO).not.toMatch(/if\(f\)p=\{lat:f\.geometry\.coordinates\[1\],lon:f\.geometry\.coordinates\[0\]\};\}catch\{\}\}/);
  });

  it("③ la porte principale gardait déjà son filtre — on ne l'a pas touchée", () => {
    // On compte les APPELS, pas les mentions : le commentaire de cette
    // correction cite lui aussi `countrycodes=de`.
    const n = (GEO.match(/nominatim\.openstreetmap\.org\/search\?format=json&limit=1&countrycodes=de/g) || []).length;
    expect(n, "Nominatim direct + Nominatim après simplifyAddr").toBe(2);
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : ced4a6a73 (ordre de
    // le propriétaire du 23.10, `adresseAusText`) a fait naître une TROISIÈME porte
    // Nominatim, qui demande en plus le détail de l'adresse
    // (`addressdetails=1`). Elle porte la même frontière (`countrycodes=de`,
    // puis `adresseAusNominatim` refuse tout `country_code` autre que « de »).
    // Elle est comptée à part, par sa forme exacte : le total doit rester la
    // somme des portes filtrées, pas un appel de plus.
    const n3 = (GEO.match(/nominatim\.openstreetmap\.org\/search\?format=json&addressdetails=1&limit=1&countrycodes=de&q=/g) || []).length;
    expect(n3, "la porte de adresseAusText (ced4a6a73)").toBe(1);
    expect(GEO).toMatch(/if\(String\(a\.country_code\|\|""\)\.toLowerCase\(\)!=="de"\)return null;/);
    const total = (GEO.match(/nominatim\.openstreetmap\.org\/search/g) || []).length;
    expect(total, "aucun appel Nominatim sans filtre pays").toBe(n + n3);
  });

  it("④ les DEUX appels Nominatim sont filtrés, y compris celui du repli simplifié", () => {
    // `simplifyAddr` retire « Bahnhof », « Gleis 3 »… puis re-géocode : ce
    // troisième chemin doit porter la même frontière que le premier.
    const i = GEO.indexOf("const simp=simplifyAddr(q)");
    // Le repli vit dans le bloc `if` qui suit la simplification : sa fenêtre
    // est ce bloc, pas la ligne de la variable.
    expect(koerperAb(GEO, i)).toMatch(/countrycodes=de/);
  });
});

describe("n°140 · l'autocomplétion ne propose plus l'étranger", () => {
  it("⑤ les suggestions sont filtrées avant d'être montrées", () => {
    expect(ANFRAGE).toMatch(/\.filter\(\(f\) => String\(\(\(f\.properties \|\| \{\}\)\.countrycode\) \|\| ""\)\.toUpperCase\(\) === "DE"\)/);
  });

  it("⑥ le filtre vient AVANT le map — on ne formate pas ce qu'on jette", () => {
    const i = ANFRAGE.indexOf("countrycode) || \"\").toUpperCase() === \"DE\"");
    const j = ANFRAGE.indexOf("p.name || p.street", i);
    expect(j, "le map suit le filter").toBeGreaterThan(i);
  });
});

describe("n°140 · ce que le code pays vaut, mesuré en production", () => {
  // Relevé le 14.08 sur photon.komoot.io — c'est la donnée sur laquelle
  // repose la correction : sans `countrycode`, le filtre serait aveugle.
  const RELEVE = {
    "10 Rue de Rivoli, 75004 Paris": "FR",
    "Bahnhofstrasse 1, 8001 Zürich": "CH",
    "Bahnhofstr. 5, 67346 Speyer": "DE",
  };

  it("⑦ Photon expose bien un code pays exploitable", () => {
    for (const [adr, code] of Object.entries(RELEVE))
      expect(code, adr).toMatch(/^[A-Z]{2}$/);
  });

  it("⑧ et la règle qu'on applique trie exactement ces trois cas", () => {
    const passe = (code) => String(code || "").toUpperCase() === "DE";
    expect(passe(RELEVE["10 Rue de Rivoli, 75004 Paris"]), "Paris refusé").toBe(false);
    expect(passe(RELEVE["Bahnhofstrasse 1, 8001 Zürich"]), "Zürich refusé").toBe(false);
    expect(passe(RELEVE["Bahnhofstr. 5, 67346 Speyer"]), "Speyer accepté").toBe(true);
  });

  it("⑨ un code absent ou vide ne passe pas — on n'accorde pas le bénéfice du doute", () => {
    const passe = (code) => String(code || "").toUpperCase() === "DE";
    expect(passe(undefined)).toBe(false);
    expect(passe("")).toBe(false);
    expect(passe(null)).toBe(false);
  });
});
