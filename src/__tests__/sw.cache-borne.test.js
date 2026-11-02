// ============================================================
//  LE CACHE DU SERVICE WORKER NE DOIT PAS GROSSIR SANS FIN.
//
//  Constaté en production le 08.08.2026 : 248 entrées dans
//  `josan-cockpit-v2` — les fichiers de TOUS les builds depuis la mise en
//  service. Ils portent leur empreinte dans leur nom : aucun ne sera plus
//  jamais demandé. Sur un téléphone de chantier, cela finit par compter.
//
//  Deux causes, et il fallait les deux :
//   ① `activate` ne purgeait que les caches portant un AUTRE nom, jamais
//      les vieux fichiers du sien ;
//   ② et surtout, `activate` ne se rejouait jamais : un navigateur ne
//      réinstalle un Service Worker que si le FICHIER a changé, et
//      `sw.js` était identique d'un déploiement à l'autre.
//
//  Ce banc lit le VRAI `public/sw.js` — pas une copie qui pourrait
//  diverger sans que personne ne s'en aperçoive.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");

/** Extrait la fonction pure du fichier livré et la rend appelable. */
function ladeZuVielAssets() {
  const m = SW.match(/function zuVielAssets\([\s\S]*?\n\}/);
  if (!m) throw new Error("zuVielAssets introuvable dans public/sw.js — renommée ?");
  // On évalue le code RÉELLEMENT livré : une copie dans le test pourrait
  // diverger de `public/sw.js` sans que personne ne s'en aperçoive.
  return new Function(`${m[0]}; return zuVielAssets;`)();
}

const asset = (n) => `https://josan-cockpit.de/assets/chunk-${n}.js`;

describe("zuVielAssets — la borne, sur le code livré", () => {
  const zuVielAssets = ladeZuVielAssets();

  it("ne retire rien tant qu'on est sous la borne", () => {
    const urls = [asset(1), asset(2), asset(3)];
    expect(zuVielAssets(urls, 120)).toEqual([]);
    expect(zuVielAssets(urls, 3)).toEqual([]);
  });

  it("retire les PLUS ANCIENS — l'ordre du cache est l'ordre d'insertion", () => {
    // Un collègue dont l'onglet tourne encore sur le build précédent garde
    // ainsi ses fichiers ; c'est le build d'il y a trois semaines qui part.
    const urls = [asset(1), asset(2), asset(3), asset(4), asset(5)];
    expect(zuVielAssets(urls, 3)).toEqual([asset(1), asset(2)]);
  });

  it("ne touche JAMAIS à la coquille — index.html, manifeste, icônes", () => {
    const coquille = [
      "https://josan-cockpit.de/",
      "https://josan-cockpit.de/index.html",
      "https://josan-cockpit.de/manifest.webmanifest",
      "https://josan-cockpit.de/logo.png",
      "https://josan-cockpit.de/icon-192.png",
    ];
    // Borne à 0 : tout ce qui PEUT partir doit partir — la coquille reste.
    const weg = zuVielAssets([...coquille, asset(1), asset(2)], 0);
    expect(weg).toEqual([asset(1), asset(2)]);
    for (const c of coquille) expect(weg, c + " ne doit pas être retiré").not.toContain(c);
  });

  it("ne lève pas sur une entrée vide", () => {
    expect(zuVielAssets(null, 10)).toEqual([]);
    expect(zuVielAssets([], 10)).toEqual([]);
  });
});

describe("sw.js — le câblage doit rester en place", () => {
  it("porte le marqueur __BUILD__ que la compilation remplace", () => {
    // Sans lui, le fichier ne change plus d'un déploiement à l'autre :
    // le navigateur ne réinstalle rien, `activate` ne se rejoue jamais, et
    // le ménage n'a JAMAIS lieu — sans que rien n'échoue nulle part.
    expect(SW).toContain("__BUILD__");
  });

  it("fait le ménage à l'activation ET de loin en loin", () => {
    const activate = SW.match(/addEventListener\("activate"[\s\S]*?\}\)\(\)\)\);/);
    expect(activate, "bloc activate introuvable").toBeTruthy();
    expect(activate[0], "activate doit élaguer").toContain("beschneideCache");
    // Un onglet resté ouvert des semaines télécharge, lui aussi, sans fin.
    expect(SW, "élagage périodique côté fetch").toMatch(/seitLetztemSchnitt\s*>=\s*\d+/);
  });

  it("ne met pas en cache une réponse dont le type ne correspond pas", () => {
    // Après un déploiement, un ancien fichier `…-abc.js` n'existe plus et le
    // serveur répond index.html. L'enregistrer sous une URL de script laissait
    // l'écran cassé hors ligne pour toujours.
    expect(SW).toMatch(/fehlgeleitet/);
    expect(SW).toMatch(/text\\?\/html/);
  });
});
