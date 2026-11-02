// ============================================================
//  BUGS-947 · L08 — DEUX LIGNES PRISES POUR LE LOT L13
//
//  Demande de la fenetre de bureau, portee par la coordination : le second
//  appelant de production d `abgeleiteteKosten` vit dans MON perimetre
//  (`src/modules/dokumentation/repository.js`, LESER.statistik) et ne lisait
//  pas `state:unterkunft_zahlungen`. Le proprietaire les pose plutot que le
//  visiteur : c'est le meme correctif, chez celui qui tient le fichier.
//
//  CE QUE CE BANC PEUT PROUVER ICI, ET CE QU'IL NE PEUT PAS.
//  Sur cette branche (`bugs947/l08-dokumentation`, issue de `bugs947/base`),
//  `abgeleiteteKosten` n'a PAS encore de parametre `unterkunftZahlungen` :
//  c'est le lot L13 qui l'ajoute, et son correctif est deja sur
//  `origin/bugs947/integration`. Donc ici :
//    · le banc de TEXTE ci-dessous echoue sur l'ancien code et passe sur le
//      neuf — c'est l'engagement du lot ;
//    · le banc de COMPORTEMENT ne peut prouver qu'une chose, mais elle
//      compte : la cle de trop ne change RIEN tant que le lecteur n'existe
//      pas. Zero risque, mesure, pas affirme.
//  Le comportement complet a ete mesure sur l'arbre d'integration, seul
//  endroit ou les deux moities se rencontrent (chiffres dans RAPPORT-L08) :
//  sans la cle 3 positions / 1500 EUR, avec elle 5 / 2243 EUR, aucune perdue.
//  Le banc de comportement de bout en bout appartient au lot L13, chez le
//  lecteur : ici il serait vert pour la mauvaise raison.
//
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";

const src = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const REPO = src("../../../modules/dokumentation/repository.js");

// Le corps de LESER.statistik, borne a lui seul : une assertion qui porterait
// sur tout le fichier passerait a cause d'un autre lecteur (LESER.unterkunft
// lit cette meme cle depuis toujours), et c'est exactement le faux vert a eviter.
const CORPS = (() => {
  const i = REPO.indexOf("LESER.statistik = async");
  const j = REPO.indexOf("\nLESER.", i + 10);
  expect(i, "LESER.statistik existe").toBeGreaterThan(0);
  return REPO.slice(i, j > i ? j : REPO.length);
})();

describe("L13 · R1-20 et R1-16 — le rapport de rentabilite de la Dokumentation lit la cle soeur", () => {
  it("LESER.statistik charge `state:unterkunft_zahlungen`", () => {
    expect(CORPS, "la cle soeur des Zuordnungen et des Vertraege est chargee")
      .toContain('sGet("state:unterkunft_zahlungen", {})');
  });

  it("et il la PASSE au collecteur, sous la forme de ses deux soeurs", () => {
    expect(CORPS).toContain("unterkunftZahlungen: leer(ukZahl && ukZahl.zahlungen)");
    // La forme compte : les deux soeurs lisent `.zuordnungen` / `.vertraege`
    // dans un magasin-objet. Un tableau passe brut serait toujours vide.
    expect(CORPS).toContain("unterkunftZuordnungen: leer(ukZu && ukZu.zuordnungen)");
    expect(CORPS).toContain("unterkunftVertraege: leer(ukVer && ukVer.vertraege)");
  });

  it("les trois cles de l'Unterkunft arrivent dans le MEME Promise.all, pas en deux vagues", () => {
    const i = CORPS.indexOf("await Promise.all([\n    sGet(\"state:finanzen\"");
    expect(i, "le chargement groupe existe").toBeGreaterThan(0);
    const vague = CORPS.slice(i, CORPS.indexOf("]);", i));
    for (const cle of ["state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen"]) {
      expect(vague, `${cle} est dans la vague groupee`).toContain(cle);
    }
    // Et la destructuration nomme bien le nouveau venu, a sa place.
    expect(CORPS).toContain("ukZu, ukVer, ukZahl, tbZu] = await Promise.all([");
  });

  it("MESURE sur CETTE branche : la cle de trop ne change rien, elle ne casse rien", () => {
    // Le lecteur `unterkunftZahlungen` appartient au lot L13 et n'est pas
    // encore ici. Une cle inconnue d'une destructuration est ignoree : ces
    // deux lignes sont donc inertes sur cette branche, et vivantes des
    // qu'elles rencontrent le sammler.js de L13 (deja sur l'integration).
    const HAUS = { id: "h1", name: "Haus Eins", baustelle: "", belegungen: [], zahlungen: [], kostenMonat: 600 };
    const quellen = {
      material: {}, fuelreq: {}, verwaltung: {}, fuhrpark: {},
      unterkunft: { unterkuenfte: [HAUS] }, bisMonat: "2026-06", mitarbeiter: [],
      unterkunftZuordnungen: [], unterkunftVertraege: [{ unterkunftId: "h1", partner: "Meier", betrag: 500, nebenkosten: 0, von: "2026-03-01", bis: "2026-05-31" }],
      tankbelegZuordnung: {},
    };
    const sans = abgeleiteteKosten({ ...quellen });
    const avec = abgeleiteteKosten({ ...quellen, unterkunftZahlungen: [{ unterkunftId: "h1", monat: "2026-04", betragIst: 410 }] });
    expect(sans.length, "la fixture produit bien quelque chose a comparer").toBeGreaterThan(0);
    expect(JSON.stringify(avec), "aucune position ajoutee, aucune perdue, aucune modifiee")
      .toBe(JSON.stringify(sans));
  });
});
