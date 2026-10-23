// ===========================================================================
//  SIM5 TRAIN 5 · LA MOITIE CHANTIERS DU MEME GESTE NE SE DIT PLUS « VERTE ».
//
//  LA TROUVAILLE (S1-bureau, 3c689166f, relecture de efddc1ea9d) : dans la
//  fenetre « Startadressen · Baustellen-Adressen », la moitie Mitarbeiter
//  ATTEND son verdict (`await mutiereStammdaten`), mais la moitie CHANTIERS
//  part par `mut(w=>…)` → `updateWeek(weekTag,…)` → `saveWeekDebounced` —
//  AUCUNE promesse, AUCUN verdict — et le MEME toast vert annoncait les deux
//  comptes comme un succes confirme.
//
//  LA RAISON MESUREE PAR O1 (940dfed1a, gel) : l ecriture de semaine n a
//  AUCUN verdict a attendre PAR CONSTRUCTION — `plane` (schreibfile.js:146)
//  pose un minuteur et ne rend rien, le refus est avale dans `aufFehler` et
//  sa voix est le miroir n°1928. LE REMEDE DECIDE, mot pour mot : « n annoncer
//  que ce qui est confirme et dire le reste en cours. Cela demande une phrase
//  neuve en cinq langues. » C est ce que ce banc mesure.
//
//   ① le toast VERT (« ok ») ne porte plus que le CONFIRME : les
//      Startadressen attendues ; aucun compte de chantiers dedans.
//   ② les chantiers se disent « unterwegs », en « info », jamais en vert.
//   ③ la phrase neuve existe dans les cinq langues (pas de retombee en
//      allemand).
//   ④ et rien d autre n a bouge : l attente, la sortie sur refus et
//      l ecriture `mut(w=>` des chantiers restent celles du banc d O1
//      (sim5-o1-die-adresse-die-ihr-verdikt-nicht-abwartete), qui rejoue.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const UNTERWEGS = "Baustellen-Adressen unterwegs";

function gesteDerAdressen() {
  const m = APP.indexOf("{adrOffen&&!nurLesen&&<AdressenErfassen");
  if (m < 0) return "";
  const d = APP.indexOf("onSpeichern={", m);
  if (d < 0) return "";
  const f = APP.indexOf("/>}", d);
  return f < 0 ? "" : APP.slice(d, f);
}

describe("SIM5 train 5 — la moitie chantiers se dit « unterwegs », pas « enregistree »", () => {
  it("① le toast VERT ne porte que le confirme : des Startadressen, aucun compte de chantiers", () => {
    const g = gesteDerAdressen();
    expect(g, "le gestionnaire a bien ete borne").toBeTruthy();
    const iVert = g.indexOf('"ok")');
    expect(iVert, "il reste un succes confirme a annoncer").toBeGreaterThan(-1);
    const vert = g.slice(g.lastIndexOf("toast(", iVert), iVert);
    expect(vert, "le vert porte les Startadressen attendues").toContain('tt("Startadressen")');
    expect(vert, "et ne compte plus AUCUN chantier — ce compte n a pas de verdict a montrer")
      .not.toContain("Baustellen");
    expect(vert, "ni la variable des chantiers").not.toContain("biOffen");
  });

  it("② les chantiers se disent « unterwegs », en info, jamais en vert", () => {
    const g = gesteDerAdressen();
    expect(g, "la phrase neuve est dans le geste").toContain('tt("' + UNTERWEGS + '")');
    const iU = g.indexOf('tt("' + UNTERWEGS + '")');
    const annonce = g.slice(g.lastIndexOf("toast(", iU), g.indexOf(";", iU));
    expect(annonce, "l annonce des chantiers est une information, pas un succes")
      .toContain('"info"');
    expect(annonce, "jamais en vert").not.toContain('"ok"');
    expect(g, "et elle ne se dit que s il y a des chantiers a ecrire")
      .toContain("if(biOffen.length)toast(");
  });

  it("③ la phrase neuve vit dans les cinq langues — pas de retombee en allemand", () => {
    for (const l of LANGUES) {
      expect(auto[l] && auto[l][UNTERWEGS], "la langue " + l + " porte la phrase").toBeTruthy();
      expect(auto[l][UNTERWEGS], "et ne retombe pas en allemand en " + l).not.toBe(UNTERWEGS);
    }
  });

  it("④ rien d autre n a bouge : attente avant fermeture, refus qui sort, chantiers ecrits par mut(w=>", () => {
    const g = gesteDerAdressen();
    expect(g.indexOf("await "), "l attente des Stammdaten est toujours la").toBeGreaterThan(-1);
    expect(g.indexOf("await "), "et elle passe AVANT la fermeture")
      .toBeLessThan(g.indexOf("setAdrOffen(false)"));
    expect(g, "le refus sort toujours sans fermer").toContain("return;");
    expect(g, "les adresses de chantier sont toujours ecrites").toContain("mut(w=>");
  });
});
