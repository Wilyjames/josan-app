// ============================================================
//  D2 · LAUF 4 — LA LIGNE QUE MON OUTIL NE RENDAIT PAS
//
//  Ma propre sonde avait affiché « conteneur@undefined » en demandant un champ
//  `ligne` que `declarationsDePorte` n'exposait pas : il rendait `debut`, un
//  OFFSET DE CARACTÈRE. J'ai écrit alors — « le trou réel, et je le nomme : un
//  outil de cette campagne devrait rendre une LIGNE, puisque tous les registres
//  citent `fichier:ligne` » — ET JE NE L'AI PAS COMBLÉ.
//
//    LE NOMMER SANS LE COMBLER, C'EST LE REMORDS, PAS LA CORRECTION.
//
//  Ce banc prouve la conversion PAR UN AUTRE CHEMIN que celui qui la calcule :
//  l'outil compte les sauts de ligne avant l'offset ; le banc, lui, DÉCOUPE le
//  fichier et va chercher la ligne annoncée pour vérifier qu'elle porte bien le
//  nom de la porte. Deux mécanismes, un seul fait — et c'est la seule forme de
//  double vérification qui vaille : pas deux lectures qui se confirment, mais
//  une mesure et une CONTRE-ÉPREUVE qui n'emprunte pas le même calcul.
//
//  ARBRE : `bc1a2bbbe`, nommé. Lu par `git show`, jamais sur le disque — le
//  fichier d'app bouge à chaque train, et un banc qui rougirait pour ça
//  rougirait sans qu'aucune mesure n'ait changé.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { declarationsDePorte, corpsDePorteDetaille } from "../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/D2/eveil-ou-defaut.mjs";

const RACINE = resolve(new URL(".", import.meta.url).pathname, "../../..");
const REF = "bc1a2bbbe";
const CHEMIN = "src/modules/statistik/repository.js";
const source = execFileSync("git", ["show", `${REF}:${CHEMIN}`],
  { encoding: "utf8", maxBuffer: 1 << 28, cwd: RACINE });
const lignes = source.replace(/\r\n/g, "\n").split("\n");

describe("D2 · la ligne que mon outil ne rendait pas", () => {
  it("① CHAQUE DÉCLARATION REND UNE LIGNE, ET LA LIGNE PORTE LE NOM", () => {
    // Trois portes de ce fichier, dont deux que je sais homonymes.
    for (const nom of ["rechnungZeitraumZuruecksetzen", "zuordnungenEntscheiden", "kostenmodellSetzen"]) {
      const d = declarationsDePorte(source, nom);
      expect(d.length, `${nom} : au moins une déclaration`).toBeGreaterThan(0);
      for (const x of d) {
        expect(typeof x.ligne, `${nom} : la ligne est un nombre`).toBe("number");
        expect(x.ligne).toBeGreaterThan(0);
        expect(x.ligne).toBeLessThanOrEqual(lignes.length);
        // LA CONTRE-ÉPREUVE, par un autre chemin que le comptage d'offsets :
        // on découpe le fichier et on lit la ligne annoncée.
        expect(lignes[x.ligne - 1], `${nom} : la ligne ${x.ligne} porte le nom`).toContain(nom);
        // et la fin du corps vient après son début, jamais avant
        expect(x.ligneFin, `${nom} : fin après début`).toBeGreaterThanOrEqual(x.ligne);
      }
    }
  });

  it("② L'HOMONYME REND SES DEUX LIGNES, ET C'EST LE CAS OÙ ON EN A LE PLUS BESOIN", () => {
    const d = declarationsDePorte(source, "rechnungZeitraumZuruecksetzen");
    expect(d.length, "deux déclarations : le `kv` et la façade").toBe(2);
    expect(d[0].ligne).not.toBe(d[1].ligne);
    // les deux lignes sont réelles, chacune dans son conteneur
    expect(lignes[d[0].ligne - 1]).toContain("rechnungZeitraumZuruecksetzen");
    expect(lignes[d[1].ligne - 1]).toContain("rechnungZeitraumZuruecksetzen");
    expect(d.map((x) => x.conteneur).sort()).toEqual(["_statistikRepositoryRoh", "kv"]);
  });

  it("③ LE REFUS D'HOMONYMIE PORTE LES LIGNES, ALORS QU'IL NE PORTE PAS DE CORPS", () => {
    const r = corpsDePorteDetaille(source, "rechnungZeitraumZuruecksetzen");
    expect(r.corps, "refusé, et c'est voulu").toBeNull();
    expect(r.ligne, "pas de ligne unique quand on refuse de trancher").toBeNull();
    expect(r.raison).toContain("HOMONYME");
    // MAIS les deux lignes sont là : un refus qui ne dit pas OÙ sont les deux
    // obligeait le lecteur à rouvrir le fichier à la main — c'était le cas
    // avant ce correctif, et c'est ce qui rendait le refus coûteux.
    expect(r.lignes.length).toBe(2);
    for (const l of r.lignes) expect(lignes[l - 1]).toContain("rechnungZeitraumZuruecksetzen");
  });

  it("④ TRANCHÉ PAR LE CONTENEUR, LA LIGNE RENDUE EST CELLE DE CE CONTENEUR", () => {
    const kv = corpsDePorteDetaille(source, "rechnungZeitraumZuruecksetzen", "kv");
    expect(kv.corps, "tranché par `kv`").toBeTruthy();
    expect(typeof kv.ligne).toBe("number");
    const d = declarationsDePorte(source, "rechnungZeitraumZuruecksetzen");
    const celleDuKv = d.find((x) => x.conteneur === "kv");
    expect(kv.ligne, "la ligne rendue est celle du conteneur demandé").toBe(celleDuKv.ligne);
    expect(kv.ligne, "et PAS celle de la façade")
      .not.toBe(d.find((x) => x.conteneur === "_statistikRepositoryRoh").ligne);
  });

  it("⑤ ET LES QUATRE RETOURS ONT LA MÊME FORME — un champ qui n'existe que parfois est un champ qu'on oublie de lire", () => {
    const cas = [
      corpsDePorteDetaille(source, "nomQuiNExistePas"),                       // aucune déclaration
      corpsDePorteDetaille(source, "kostenmodellSetzen", "kv"),               // tranché
      corpsDePorteDetaille(source, "rechnungZeitraumZuruecksetzen"),          // homonyme refusé
      corpsDePorteDetaille(source, "rechnungZeitraumZuruecksetzen", "absent"), // conteneur introuvable
    ];
    for (const r of cas) {
      expect(Object.keys(r).sort(), r.raison).toEqual(["conteneurs", "corps", "ligne", "lignes", "raison"]);
      expect(Array.isArray(r.lignes)).toBe(true);
    }
  });
});
