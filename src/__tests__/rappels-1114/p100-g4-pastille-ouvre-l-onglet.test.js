// ============================================================
//  P3 P100 · part G4 · couloir RAPPELS, 14.11.2026 — LA PASTILLE D'UN BEREICH
//  OUVRE L'ONGLET QUI PORTE LE COMPTE.
//
//  LA DÉCISION. L'audit des notifications (l.348) portait « pas de
//  correctif » ; cette ligne vient d'un AUDIT, pas du propriétaire. M4 a
//  tranché (12:05Z) : le PLAN prime, G4 au 42, derrière une clé AUS, banc
//  rouge d'abord, avec un compte PAR ONGLET.
//
//  LE DÉFAUT, MESURÉ SUR LE CODE D'AUJOURD'HUI. Un clic sur la carte d'un
//  Bereich ouvre `ersterReiterIn(bereiche, id, da)` : le PREMIER onglet
//  disponible du Bereich. Mais la pastille, elle, montre un compte qui peut
//  venir d'un AUTRE onglet du même Bereich. Exemple du dépôt, Material-QR
//  (MaterialVerfolgung.jsx:830) :
//      zahlen={{ pruefen: offenePruefungen.length + vorschlaege.length, … }}
//    et MATQR_BEREICHE.pruefen a DEUX onglets : ["pruefung", "vorschlaege"].
//  Zéro Rückgabe à prüfen et trois Vorschläge du radar : la pastille dit « 3 »
//  et le clic ouvre « Prüfung », qui est VIDE. Le compte était vrai, l'onglet
//  était faux.
//
//  CE QUE JE PEUX CORRIGER DANS CE FICHIER, ET CE QUI RESTE AUX APPELANTS.
//  Un compte donné PAR BEREICH ne peut pas nommer son onglet : l'information
//  n'existe pas. La règle apprend donc à lire un compte PAR ONGLET, et la
//  pastille ouvre alors l'onglet qui le porte. Tant qu'un appelant donne un
//  nombre par Bereich (la forme d'aujourd'hui), RIEN ne change — même sous
//  EIN : c'est la clause ④, et c'est ce qui rend ce pas sans danger. Les
//  lignes des appelants (material, fahrgemeinschaft, …) ne sont pas mon
//  couloir : elles partent en constat, module par module.
//
//  SOUS AUS : `ersterReiterIn`, exactement comme aujourd'hui, et la pastille
//  montre le même nombre. L'écran ne change pas d'un signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ersterReiterIn, bereichZahl, bereichZiel, BEREICH_ZIEL_SCHALTER }
  from "../../modules/gemeinsam/modulBereiche.js";

/** La table du dépôt, celle de l'exemple : un Bereich à DEUX onglets. */
const BEREICHE = Object.freeze([
  { id: "ueberblick", icon: "cockpit", titel: "Überblick", unter: "…", segs: ["uebersicht", "bericht"] },
  { id: "pruefen", icon: "waage", titel: "Prüfen & Entscheiden", unter: "…", segs: ["pruefung", "vorschlaege"] },
  { id: "archiv", icon: "verlauf", titel: "Journal & Artikel", unter: "…", segs: ["journal", "artikel"] },
]);
const TOUS = () => true;

describe("P100 G4 ① sous AUS, le clic ouvre ce qu'il ouvre aujourd'hui", () => {
  it("le premier onglet disponible, même quand le compte est sur le second", () => {
    const zahlen = { pruefen: { pruefung: 0, vorschlaege: 3 } };
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: false })).toBe("pruefung");
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: false }))
      .toBe(ersterReiterIn(BEREICHE, "pruefen", TOUS));
  });

  it("sans compte du tout, et sans interrupteur : la règle d'aujourd'hui", () => {
    for (const id of ["ueberblick", "pruefen", "archiv"])
      expect(bereichZiel(BEREICHE, id, TOUS, {}, { an: false }), id)
        .toBe(ersterReiterIn(BEREICHE, id, TOUS));
  });
});

describe("P100 G4 ② sous EIN, la pastille ouvre l'onglet qui PORTE le compte", () => {
  it("zéro Rückgabe, trois Vorschläge : la pastille ouvre « vorschlaege »", () => {
    const zahlen = { pruefen: { pruefung: 0, vorschlaege: 3 } };
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: true })).toBe("vorschlaege");
  });

  it("le compte sur le PREMIER onglet : il reste le premier, rien ne s'agite", () => {
    const zahlen = { pruefen: { pruefung: 2, vorschlaege: 0 } };
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: true })).toBe("pruefung");
  });

  it("les deux onglets portent un compte : le premier dans l'ordre de la table", () => {
    // L'ordre de `segs` est celui de la maquette : on ne le réordonne pas.
    const zahlen = { pruefen: { pruefung: 1, vorschlaege: 9 } };
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: true })).toBe("pruefung");
  });

  it("l'onglet qui porte le compte est CACHÉ (da) : on n'ouvre pas une porte fermée", () => {
    const zahlen = { pruefen: { pruefung: 0, vorschlaege: 3 } };
    const da = (s) => s !== "vorschlaege";
    expect(bereichZiel(BEREICHE, "pruefen", da, zahlen, { an: true })).toBe("pruefung");
  });

  it("aucun onglet ne porte de compte : le premier disponible, comme aujourd'hui", () => {
    const zahlen = { pruefen: { pruefung: 0, vorschlaege: 0 } };
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zahlen, { an: true })).toBe("pruefung");
  });

  it("un Bereich inconnu ne devient pas un onglet", () => {
    expect(bereichZiel(BEREICHE, "erfunden", TOUS, { erfunden: { x: 5 } }, { an: true })).toBe("");
    expect(bereichZiel(null, "pruefen", TOUS, {}, { an: true })).toBe("");
  });
});

describe("P100 G4 ③ la pastille montre le MÊME nombre, par Bereich ou par onglet", () => {
  it("un nombre par Bereich (la forme d'aujourd'hui) est rendu tel quel", () => {
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 3 })).toBe(3);
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 0 })).toBe(0);
    expect(bereichZahl(BEREICHE, "pruefen", {})).toBe(0);
  });

  it("des comptes par onglet font la SOMME — le chiffre affiché ne change pas", () => {
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: { pruefung: 0, vorschlaege: 3 } })).toBe(3);
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: { pruefung: 2, vorschlaege: 1 } })).toBe(3);
  });

  it("un compte posé à plat, par onglet, est compris aussi", () => {
    expect(bereichZahl(BEREICHE, "pruefen", { pruefung: 2, vorschlaege: 1 })).toBe(3);
    // et il ne compte PAS l'onglet d'un autre Bereich
    expect(bereichZahl(BEREICHE, "pruefen", { pruefung: 2, journal: 7 })).toBe(2);
  });

  it("ce qui n'est pas un nombre ne devient pas un compte", () => {
    for (const faux of [null, undefined, "3", NaN, {}, []])
      expect(bereichZahl(BEREICHE, "pruefen", { pruefen: faux }), String(faux)).toBe(0);
    expect(bereichZahl(BEREICHE, "erfunden", { erfunden: 5 })).toBe(5);   // nombre : rendu tel quel
    expect(bereichZahl(null, "pruefen", {})).toBe(0);
  });
});

describe("P100 G4 ④ SANS DANGER : avec les appelants d'aujourd'hui, EIN ne change RIEN", () => {
  it("un nombre par Bereich ne nomme aucun onglet : la règle retombe sur le premier", () => {
    // C'est exactement la forme de MaterialVerfolgung.jsx:830 et de
    // MaterialModulKopf.jsx:46 aujourd'hui. Allumer la clé avant que l'appelant
    // donne ses comptes par onglet est donc inoffensif, pas trompeur.
    const dAujourdhui = { ueberblick: 4, pruefen: 3, archiv: 0 };
    for (const id of ["ueberblick", "pruefen", "archiv"]) {
      expect(bereichZiel(BEREICHE, id, TOUS, dAujourdhui, { an: true }), id)
        .toBe(ersterReiterIn(BEREICHE, id, TOUS));
      expect(bereichZahl(BEREICHE, id, dAujourdhui), id).toBe(dAujourdhui[id]);
    }
  });

  it("un Bereich à UN seul onglet : la question ne se pose pas, et la réponse est la même", () => {
    const un = [{ id: "probleme", icon: "alert", titel: "Probleme", unter: "…", segs: ["probleme"] }];
    expect(bereichZiel(un, "probleme", TOUS, { probleme: 2 }, { an: true })).toBe("probleme");
    expect(bereichZiel(un, "probleme", TOUS, { probleme: 2 }, { an: false })).toBe("probleme");
    expect(bereichZahl(un, "probleme", { probleme: 2 })).toBe(2);
  });
});

describe("P100 G4 ⑤ l'interrupteur : une clé, une fiche, et l'écran s'en sert", () => {
  const REGLE = readFileSync(new URL("../../modules/gemeinsam/modulBereiche.js", import.meta.url), "utf8");
  const ECRAN = readFileSync(new URL("../../modules/gemeinsam/ModulBereiche.jsx", import.meta.url), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("la clé est nommée une fois, dans la règle, et lue par schalterAn", () => {
    expect(BEREICH_ZIEL_SCHALTER).toBe("ui:bereich_pastille_ziel");
    expect((code(REGLE).match(/"ui:bereich_pastille_ziel"/g) || []).length).toBe(1);
    expect(code(REGLE)).toMatch(/schalterAn\(BEREICH_ZIEL_SCHALTER\)/);
  });

  it("l'écran n'a pas sa propre copie de la règle : il appelle les deux portes", () => {
    expect(code(ECRAN)).toMatch(/bereichZiel\(/);
    expect(code(ECRAN)).toMatch(/bereichZahl\(/);
    expect(code(ECRAN), "l'écran ne lit pas l'interrupteur lui-même").not.toMatch(/schalterAn/);
    expect(code(ECRAN), "et il ne refait pas le choix de l'onglet à la main").not.toMatch(/ersterReiterIn\(/);
  });

  it("la fiche du docs/schalter existe et nomme la clé", () => {
    const f = readFileSync(new URL("../../../docs/schalter/ui-bereich-pastille-ziel.md", import.meta.url), "utf8");
    expect(f).toMatch(/ui:bereich_pastille_ziel/);
    expect(f).toMatch(/ersterReiterIn/);
  });
});
