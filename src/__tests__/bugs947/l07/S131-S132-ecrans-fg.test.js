// ============================================================
//  BUGS-947 · L07 — LES ECRANS DU COVOITURAGE.
//
//  La maison tourne ses bancs en environnement node, sans DOM : ces
//  defauts-la vivent dans des gestionnaires de clic que rien ne peut
//  appeler ici. On lit donc la SOURCE, comme le fait deja le banc du champ
//  de date (`agenten-datumfeld`) pour la meme raison. Chaque clause nomme
//  ce qu elle exige, et chacune est rouge sur le code d avant.
//
//  S131-4  `maName("")` rend "" — une valeur FAUSSE : le `|| f.fahrerName`
//          reprenait l ancien nom alors que `fahrerId` partait a vide.
//  S131-5  le parent juge avec la surcharge de droits, FgProbleme ne
//          recevait que le role : les deux pouvaient se contredire.
//  S131-7  « klären » n avait AUCUN controle de droit, alors que
//          « wieder öffnen » en avait un.
//  S132-1  FgSzenarien garde son resultat en useState et etait monte SANS
//          clef : les scenarios du chantier A restaient a l ecran.
//  S132-3  un conducteur inconnu passait, et `fuehrerscheinPruefen` rend
//          null sans `fahrerId` — le controle du permis etait saute.
//  S132-4  le `find` prenait la premiere ligne du chantier, qui que ce soit,
//          et c est ce statut-la qui decidait de l economie.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");

const BEREICH = lies("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
const PROBLEME = lies("src/modules/fahrgemeinschaft/components/FgProbleme.jsx");
const VORSCHLAEGE = lies("src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx");

/** Le bloc JSX d'une balise `<Nom … />`, de son chevron ouvrant au `/>`. */
function balise(text, nom) {
  const i = text.indexOf("<" + nom + " ");
  if (i < 0) return null;
  const j = text.indexOf("/>", i);
  return j < 0 ? null : text.slice(i, j + 2);
}

describe("S131-4 — le conducteur se vide par les DEUX champs", () => {
  it("`fahrerName` ne retombe plus sur l ancien nom quand `fahrerId` part a vide", () => {
    const zeile = BEREICH.split("\n").find((l) => /fahrerName:\s*(bearbeiten|maName)/.test(l)) || "";
    expect(zeile, "la ligne du patch doit exister").toBeTruthy();
    expect(zeile, "un id vide donne un nom vide").toMatch(/bearbeiten\.fahrerId\s*\?/);
    expect(zeile).toMatch(/:\s*""/);
  });
});

describe("S131-5 — la surcharge de droits voyage avec le role", () => {
  it("FgProbleme recoit `schreibRechte` du parent", () => {
    const b = balise(BEREICH, "FgProbleme");
    expect(b, "la balise <FgProbleme …/> doit etre lisible").toBeTruthy();
    expect(b).toMatch(/schreibRechte=\{schreibRechte\}/);
  });

  it("et il la lit : `darfSchreiben` prend ses trois arguments", () => {
    expect(PROBLEME).toMatch(/schreibRechte\s*=\s*null/);
    expect(PROBLEME).toMatch(/darfSchreiben\(\s*"fahrgemeinschaft"\s*,\s*drole\s*,\s*schreibRechte\s*\)/);
  });
});

describe("S131-7 — « klären » est une ecriture, donc un droit", () => {
  it("le bouton est derriere `darfIchSchreiben`", () => {
    const i = PROBLEME.indexOf('data-anker="fg-problem-klaeren"');
    expect(i, "le bouton doit exister").toBeGreaterThan(0);
    // La garde est posee juste devant le bouton, comme pour « wieder öffnen ».
    const davor = PROBLEME.slice(Math.max(0, i - 400), i);
    expect(davor, "une garde de droit precede le bouton").toMatch(/darfIchSchreiben\s*&&/);
  });

  it("et « wieder öffnen » garde la sienne", () => {
    const i = PROBLEME.indexOf('data-anker="fg-problem-wieder-oeffnen"');
    expect(i).toBeGreaterThan(0);
    expect(PROBLEME.slice(Math.max(0, i - 400), i)).toMatch(/darfIchSchreiben\s*&&/);
  });
});

describe("S132-1 — les scenarios d un chantier ne survivent pas a l autre", () => {
  it("FgSzenarien est monte avec une clef qui porte le chantier ET le jour", () => {
    const b = balise(VORSCHLAEGE, "FgSzenarien");
    expect(b, "la balise <FgSzenarien …/> doit etre lisible").toBeTruthy();
    expect(b, "une clef de montage").toMatch(/key=\{/);
    const k = (b.match(/key=\{([^}]*)\}/) || [])[1] || "";
    expect(k, "le chantier choisi").toMatch(/gewaehlt/);
    expect(k, "et le jour").toMatch(/datum/);
  });
});

describe("S132-3 — on ne change pas de conducteur pour un inconnu", () => {
  it("un nom hors Stammliste est refuse AVANT `fahrerWechseln`", () => {
    const i = VORSCHLAEGE.indexOf("fahrerWechseln(");
    expect(i).toBeGreaterThan(0);
    const davor = VORSCHLAEGE.slice(Math.max(0, i - 1200), i);
    expect(davor, "la recherche dans la Stammliste").toMatch(/const ma = mitarbeiter\.find/);
    expect(davor, "et un refus quand elle ne rend rien").toMatch(/if \(!ma\)/);
    // Le refus doit SORTIR, pas seulement avertir.
    const refus = davor.slice(davor.indexOf("if (!ma)"));
    expect(refus).toMatch(/return;/);
  });
});

describe("S132-4 — l economie se juge sur la Schicht DU CONDUCTEUR", () => {
  it("le `find` du statut compare aussi le nom du conducteur", () => {
    // Le geste qui POSE l economie (`, true,`), pas celui qui la reprend.
    const i = VORSCHLAEGE.indexOf("durchgefuehrtSetzen(f.id, true,");
    expect(i, "le bouton « durchgeführt » doit exister").toBeGreaterThan(0);
    const davor = VORSCHLAEGE.slice(Math.max(0, i - 1600), i);
    expect(davor, "le nom du conducteur entre dans la recherche")
      .toMatch(/gleicherName\([^)]*fahrerName/);
  });
});
