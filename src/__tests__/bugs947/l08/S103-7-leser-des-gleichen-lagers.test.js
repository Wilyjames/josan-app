// ============================================================
//  BUGS-947 · L08 · S103-7, SUITE — LES AUTRES LECTEURS DU MEME MAGASIN.
//
//  Regle de la campagne : « un champ sans sa garde finit affiche ailleurs ;
//  quand tu ajoutes un filtre de visibilite, cherche TOUS les lecteurs du
//  meme magasin ». Le voile pose sur le selecteur (S103-7) laissait trois
//  autres lecteurs de `dz.alle` du mauvais cote, tous dans DatencenterView :
//
//   ① `ficheVonEintrag` — un regard renvoie a la LIGNE qui le porte, cherchee
//      dans la liste brute : la fiche entiere d'une Lohnabrechnung s'ouvrait
//      a qui n'y a pas droit.
//   ② le chemin `zielWartet` — la fiche rouverte depuis L'ADRESSE (clause
//      407, `/datencenter/dc-dok-<empreinte>`), donc depuis un lien qu'un
//      collegue a pu transmettre. Meme liste brute, meme fiche ouverte.
//   ③ le COMPTE du bouton « Ganzes Haus zeigen (N) » — N comptait les pieces
//      de paie et de sante, que le clic ne rendait pas. Le chiffre seul disait
//      deja qu'elles existent, et il ne tenait pas sa promesse.
//
//  Ce banc mesure le DROIT que ces trois lecteurs consultent desormais :
//  `dz.alleSichtbar`, le voile de n°468 SANS le reglage d'ecran « Mein
//  Bereich » — car chercher une piece par son identifiant, ou afficher un
//  compte, n'a que faire d'un domaine, seulement d'un droit.
//
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { nurSichtbareKategorien, nurMeineKategorien } from "../../../modules/datencenter/logic.js";

const src = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const VIEW = src("../../../modules/datencenter/components/DatencenterView.jsx");
const HOOKS = src("../../../modules/datencenter/hooks.js");

// Le magasin du banc : une piece ordinaire et une piece de paie, cote a cote,
// comme elles le sont dans le centre.
const LAGER = [
  { id: "ln:KW23|0|1", name: "LN Musterbaustelle.pdf", kategorie: "ln" },
  { id: "lohn:L-1", name: "Lohnabrechnung Mustermann.pdf", kategorie: "lohn" },
  { id: "au:A-1", name: "Krankmeldung Musterfrau.pdf", kategorie: "au" },
];

describe("S103-7 suite · le hook rend le DROIT a part du reglage d'ecran", () => {
  it("`alleSichtbar` existe, et c'est bien le voile de n°468 qu'il applique", () => {
    expect(HOOKS, "le hook expose la liste voilee").toContain("alleSichtbar");
    expect(HOOKS).toMatch(/const alleSichtbar = useMemo\(\(\) => nurSichtbareKategorien\(alle, drole\)/);
    // Et il la REND : une liste calculee qui ne sort pas du hook ne sert rien.
    expect(HOOKS).toMatch(/\n\s*alle, alleSichtbar, meine,/);
  });

  it("le voile et le domaine sont deux questions differentes — c'est pourquoi il fallait une liste de plus", () => {
    // « material » : aucun domaine propre, donc le domaine lui ouvrirait tout
    // (repli de kategorienFuer) ; le DROIT, lui, retire la paie et la sante.
    const vuDomaine = nurMeineKategorien(LAGER, "lohn").map((d) => d.id);
    const vuDroit = nurSichtbareKategorien(LAGER, "lohn").map((d) => d.id);
    expect(vuDomaine, "le domaine de la paie, c'est la paie seule").toEqual(["lohn:L-1"]);
    expect(vuDroit, "son droit porte en plus tout ce qui n'est pas confidentiel")
      .toEqual(["ln:KW23|0|1", "lohn:L-1"]);
    expect(vuDroit, "et jamais la sante, qui appartient a la Verwaltung").not.toContain("au:A-1");
  });
});

describe("S103-7 suite · les trois lecteurs de DatencenterView passent par le voile", () => {
  it("plus AUCUN `dz.alle` ne subsiste dans l'ecran", () => {
    const restes = VIEW.split("\n")
      .map((l, i) => [i + 1, l])
      // On ne compte que le CODE : les commentaires de ce depot citent
      // volontiers l'ancien nom pour dire ce qui a change.
      .filter(([, l]) => /\bdz\.alle\b/.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l));
    expect(restes, `lecteurs de la liste brute restants : ${JSON.stringify(restes)}`).toEqual([]);
  });

  it("① le regard cherche sa ligne dans la liste voilee", () => {
    expect(VIEW).toContain("dz.alleSichtbar.find((d) => ids.includes(d.id))");
  });

  it("② la fiche rouverte par l'ADRESSE cherche dans la liste voilee", () => {
    expect(VIEW).toContain("dz.alleSichtbar.find((d) => empreinte(String(d.id)) === zielWartet)");
  });

  it("③ le compte de « Ganzes Haus » ne promet plus que ce que le clic rend", () => {
    expect(VIEW).toContain('🗄 {tt("Ganzes Haus zeigen")} ({dz.alleSichtbar.length})');
    expect(VIEW, "et le vide total se juge sur le meme chiffre")
      .toContain('{!dz.alleSichtbar.length ? tt("Noch keine Dokumente vorhanden.")');
  });
});
