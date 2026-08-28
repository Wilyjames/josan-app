// ============================================================
//  V10 · OEIL — QUEL BUILD LA PRODUCTION SERT-ELLE VRAIMENT ?
//
//  D'OU VIENT CETTE SONDE. Le 28.08, le correctif du defaut n°406
//  (« lecture seule n'est pas cecite » : le Fahrzeugpostfach doit
//  s'OUVRIR pour le role kraftstoff, Wortlaut 23) a ete committe avec
//  ses bancs verts, et son propre message de commit disait : « La
//  verification a l'ecran, en production, suit le passage de la porte. »
//  Un tick suivant, voulant justement mesurer cet ecran, a d'abord
//  demande a la production ce qu'elle envoyait : elle servait encore le
//  build d'AVANT. Sans cette question, la mesure d'ecran aurait rendu
//  « toujours casse » sur un produit dont le code etait deja repare, et
//  le tick aurait cru a une regression.
//
//  CE QU'ELLE FAIT. Elle telecharge la page de josan-cockpit.de, suit
//  chaque module JavaScript servi, et cherche un TEMOIN : un fragment de
//  code dont on sait de quel cote de la correction il tombe. Elle ne
//  juge pas le depot (le depot ment sur ce qui est deploye) : elle lit
//  l'octet servi au navigateur.
//
//  ELLE NE REMPLACE AUCUN ECRAN. Savoir quel build est servi ne dit pas
//  que l'ecran se comporte bien — c'est un PREALABLE, jamais un verdict
//  (« un banc n'est pas un navigateur », et un bundle non plus).
//
//  Usage : node scripts/v10/oeil/produktion-build-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const BASE = "https://josan-cockpit.de/";

/** Les temoins : autour de l'ancre, la marque cherchee.
 *  `ancre` est une chaine litterale qui survit a la minification (un
 *  libelle d'ecran), `marque` la forme compilee qui distingue les deux
 *  builds. `fenetre` : combien d'octets avant l'ancre relire. */
const ZEUGEN = [
  {
    nom: "n406-postfach-lesbar",
    ancre: "Postfach öffnen",
    fenetre: 360,
    // 28.08, deuxieme lecture : le premier temoin cherchait `role:"button"`
    // AUTOUR de l'ancre, et rendait donc « build d'avant » sur un build
    // qui portait bel et bien le correctif. La raison est mecanique :
    // `LeseKnopf` est un COMPOSANT, la minification le reduit a un
    // identifiant (`hk`) et emporte son `role:"button"` dans SA propre
    // definition, ailleurs dans le module — jamais a moins de 360 octets
    // de l'ancre. Un temoin qui ment est pire que pas de temoin : il
    // aurait fait rejouer un deploiement deja fait, ou pire, fait lire
    // « toujours casse » sur un ecran repare.
    //
    // Ce qui distingue VRAIMENT les deux builds se lit AU SITE D'APPEL,
    // et rien qu'a lui : avant, le type de l'element etait la chaine
    // litterale `button` ; apres, c'est un identifiant de composant.
    //   avant : jsxs)(`button`,{className:`btn-prim fp-einst-btn …
    //   apres : jsxs)(hk,{className:`btn-prim fp-einst-btn …
    marque: /jsxs?\)\(\s*[A-Za-z_$][\w$]*\s*,\s*\{className:\s*`btn-prim fp-einst-btn/,
    avant: "le bouton est un <button> litteral — build d'AVANT le correctif n°406",
    apres: "la porte de lecture est un composant (LeseKnopf, role=button) — build D'APRES le correctif n°406",
  },
];

const rapport = { am: new Date().toISOString(), base: BASE, dateien: [], zeugen: {} };

const seite = await (await fetch(BASE)).text();
const quellen = [...seite.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
if (!quellen.length) throw new Error("aucun module JavaScript trouve dans la page servie");

for (const q of quellen) {
  const url = q.startsWith("http") ? q : new URL(q, BASE).href;
  const code = await (await fetch(url)).text();
  rapport.dateien.push({ url, groesse: code.length });
  for (const z of ZEUGEN) {
    const i = code.indexOf(z.ancre);
    if (i < 0) continue;
    const kontext = code.slice(Math.max(0, i - z.fenetre), i + 80);
    const getroffen = z.marque.test(kontext);
    rapport.zeugen[z.nom] = {
      datei: url,
      gefunden: true,
      marke_da: getroffen,
      lesart: getroffen ? z.apres : z.avant,
      kontext: kontext.slice(-260),
    };
  }
}
for (const z of ZEUGEN) {
  if (!rapport.zeugen[z.nom]) {
    rapport.zeugen[z.nom] = { gefunden: false, lesart: "ancre absente du build servi — temoin a revoir" };
  }
}

const ziel = join(repo, "docs", "AUTOPILOT", "V10", "PRODUKTION-BUILD.json");
writeFileSync(ziel, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
