// ============================================================
//  BANC P2 · LA GRAPPE D'UN KASTEN — elle était `null` POUR TOUT LE MONDE.
//  29.09.2026.
//
//  CE QUI A ÉTÉ MESURÉ. `baustellenRegister` ne rend pas un objet portant
//  `eintraege`. Il rend un TABLEAU de groupes, un par Kunde, chacun portant
//  SES `eintraege` (projekte/logic.js l.470 : « [...jeKunde.entries()]
//  .map(([kunde, eintraege]) => ({ kunde, eintraege })) »).
//
//  Deux lectures s'y trompaient, et de la même façon :
//    · `gruppeAusBaustelleKey` (modules/phasec/gruppe.js) ;
//    · l'écran Akte (projekte/components/AkteAnsicht.jsx), qui recopiait en
//      plus à la main les clés d'identité d'`akteSchluessel`.
//  Toutes deux lisaient `reg.eintraege` — donc `undefined` — et le `|| []`
//  qui suivait le rattrapait en silence. La fonction rendait `null` POUR
//  TOUTE BAUSTELLE, TOUJOURS. Pas une erreur : un contrôle éteint.
//
//  CE QUE ÇA COÛTAIT À L'ÉCRAN. La Baustellen-Checkliste retombait sur
//  « Zu dieser Baustelle gibt es keine Akte » ; la Kontrolle préparait
//  toujours sans numéro d'AKTE ; la LNW-Vorbereitung ne s'ouvrait JAMAIS
//  sur un chantier ; et l'Akte ne montrait ni Zeitraum, ni Kalenderwochen,
//  ni Schichten, ni documents, ni contrôles, ni LN, ni matériel.
//
//  POURQUOI CE BANC EXISTE. Un correctif sans garde se redéfait au premier
//  refactor, et celui-ci se redéferait SANS ROUGIR : il suffirait de
//  remettre un `|| []`. Ce banc tient les deux bouts — la FORME de ce que
//  `baustellenRegister` rend, et l'EFFET sur la grappe —, chacun avec son
//  témoin.
//
//  Fixtures inventées : année 2099, « Beispiel », « Muster ». Aucune donnée
//  personnelle.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR.
// ============================================================
import { describe, it, expect } from "vitest";
import { baustellenRegister } from "../../projekte/logic.js";
import { gruppeAusBaustelleKey } from "../gruppe.js";
import { WEEKS, BAUSTELLE_KEY } from "./_phasec-fixtures.js";

describe("UNIT · la FORME de ce que rend baustellenRegister", () => {
  const reg = baustellenRegister({ weeks: WEEKS });

  it("c est un TABLEAU de groupes, jamais un objet à `eintraege`", () => {
    expect(Array.isArray(reg), "le registre n est plus un tableau").toBe(true);
    // LE CŒUR DU DÉFAUT, écrit noir sur blanc : lire `eintraege` sur le
    // registre lui-même ne rend rien. Le jour où cette ligne devient
    // fausse, la forme a changé et les deux lectures sont à revoir.
    expect(reg.eintraege, "le registre porte maintenant `eintraege` : les lectures sont à revoir")
      .toBeUndefined();
  });

  it("chaque groupe porte son Kunde et ses entrées", () => {
    expect(reg.length, "le registre est vide : les fixtures ne le nourrissent plus")
      .toBeGreaterThan(0);
    for (const g of reg) {
      expect(typeof g.kunde, "un groupe sans Kunde").toBe("string");
      expect(Array.isArray(g.eintraege), "un groupe sans entrées").toBe(true);
    }
    const plat = reg.flatMap((g) => g.eintraege);
    expect(plat.length, "aucune entrée à plat : le banc mesurerait du vide").toBeGreaterThan(0);
  });

  it("TÉMOIN POSITIF — une semaine sans personne ne produit AUCUNE entrée", () => {
    // Et c'est ce qui rendait le défaut invisible au banc : `weekEinsaetze`
    // n'émet un Einsatz que par PERSONNE et par jour (woche.js l.612). Un
    // bloc sans `pers` fait un registre vide, donc une grappe nulle de
    // toute façon — le banc aurait été vert avec ou sans le correctif.
    const sansLeute = [{
      ...WEEKS[0],
      blocks: WEEKS[0].blocks.map((b) => ({ ...b, pers: [] })),
    }];
    expect(baustellenRegister({ weeks: sansLeute }).flatMap((g) => g.eintraege)).toEqual([]);
  });
});

describe("UNIT · l EFFET : la grappe d un Kasten se trouve vraiment", () => {
  it("un Kasten du plan trouve SA grappe", () => {
    const g = gruppeAusBaustelleKey(WEEKS, BAUSTELLE_KEY);
    expect(g, "la grappe est nulle : le défaut du 29.09 est revenu").not.toBeNull();
    expect(g.baustelle, "la grappe trouvée n est pas celle du Kasten")
      .toContain("Musterstrecke");
  });

  it("la grappe porte les numéros du Kasten — c est par eux qu on la retrouve", () => {
    const g = gruppeAusBaustelleKey(WEEKS, BAUSTELLE_KEY);
    expect(g.anrs, "la grappe n a pas les A-Nummern du plan").toContain("A-2091");
    expect(g.pnrs, "la grappe n a pas les Projekt-Nummern du plan").toContain("P-2091");
  });

  it("TÉMOIN POSITIF — une clé qui n existe pas rend null, jamais un objet vide", () => {
    // `null` et `{}` ne disent pas la même chose : un objet vide se lirait
    // comme « une grappe sans clé », et la Checkliste montrerait un dossier
    // vide au lieu de dire qu'elle n'en a pas.
    expect(gruppeAusBaustelleKey(WEEKS, "2099-KW99|7")).toBeNull();
    expect(gruppeAusBaustelleKey(WEEKS, "")).toBeNull();
    expect(gruppeAusBaustelleKey([], BAUSTELLE_KEY)).toBeNull();
  });

  it("TÉMOIN DE L INSTRUMENT — une semaine sans personne rend null, et ce n est pas le défaut", () => {
    const sansLeute = [{
      ...WEEKS[0],
      blocks: WEEKS[0].blocks.map((b) => ({ ...b, pers: [] })),
    }];
    expect(gruppeAusBaustelleKey(sansLeute, BAUSTELLE_KEY)).toBeNull();
  });
});
