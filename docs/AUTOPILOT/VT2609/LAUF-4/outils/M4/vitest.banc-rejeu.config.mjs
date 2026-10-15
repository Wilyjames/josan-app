// ============================================================
//  LAUF 4 · LOT M4 · LA CONFIGURATION QUI SORT `m4-rejeu-des-presumes`
//  DE LA SUITE SANS LE SORTIR DE LA MAISON
//
//  LE JUMEAU, ET IL N'EXISTE QUE PARCE QUE J'AI EU TORT. J'avais annoncé
//  « OPTION 2 livrée » en n'ayant traité QU'UN banc sur quatre, et en
//  vérifiant mon exclusion sur MA branche — qui n'est pas le socle. C'est
//  K12 qui a tiré le fil (son indice était lu sur sa propre branche, donc
//  dépendant d'elle, mais sa conclusion visait juste), et la vérification a
//  donné pire : `m4-avis-les-six.test.js` ET `m4-rejeu-des-presumes.test.js`
//  sont DÉJÀ dans `v2-socle`, en `.test.js`, dans le motif par défaut, et
//  aucun des deux commits qui les y a mis n'est dans l'ancêtrie de
//  `l4c-m4-b`. Ma fusion aurait donc AJOUTÉ un fichier mort sans rien
//  enlever : gain réel au train, ZÉRO seconde.
//
//  LA DÉCISION EST DE LA COORDINATION, pas de moi : option (a). Le `git rm`
//  des deux anciens `.test.js` est un geste d'INTÉGRATION, fait par la
//  poseuse dans le commit du train, et vérifié par elle sur l'arbre fusionné
//  (`vitest list --filesOnly` → 0 occurrence des deux). Moi, je livre le
//  renommage, cette configuration et le script nommé.
//
//  CE QUI EST PORTÉ, AVEC SES EMPREINTES — un portage n'est pas une copie :
//    src/__tests__/lauf4/m4-rejeu-des-presumes.banc.mjs   b86492969f4f
//    outils/M4/ecart.mjs                                  50aaa41508ae
//    outils/M4/cas-presumes.json                          41a3086b6d46
//    BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl                  9c9dc59d0b4a
//  Les quatre viennent de `origin/l4c-m4` et sont identiques octet pour
//  octet (`git hash-object` du disque = `git rev-parse` de la révision).
//
//  UN AVERTISSEMENT QUE JE DOIS À LA POSEUSE, parce qu'un portage silencieux
//  se paie à la fusion : `cas-presumes.json` DIFFÈRE entre les deux endroits.
//  Le socle porte `2581cbd802b0` (6 552 o, commit `f4bbe2d03`), `l4c-m4`
//  porte `41a3086b6d46` (10 158 o, commit `b4f4c36bc` — « l'attente datée »).
//  Les deux ont 34 cas ; la version de `l4c-m4` DESCEND de celle du socle.
//  Comme `f4bbe2d03` n'est PAS dans mon ancêtrie, la fusion de ma seule
//  branche verra un ajout de chaque côté sur le même chemin. Si le train
//  emporte AUSSI `l4c-m4`, les contenus s'accordent et il n'y a rien à
//  arbitrer ; sinon, la résolution est « prendre la mienne », parce qu'elle
//  descend de l'autre — et c'est dit ici pour que personne ne l'arbitre au
//  hasard.
//
//  CE QUE CE BANC COÛTE, ET EN QUELLE UNITÉ. Je ne publie pas de mur : on
//  en a retiré trois aujourd'hui, dont deux des miens. Ce qui se déclare est
//  le COMPTE, et il ne bruite pas : **34 gestes rejoués, 55 causes
//  présumées, 26 portes.** La seule durée que j'aie vue est un mur d'une
//  course observée par K12 (~482 s) : un ordre de grandeur, pas un chiffre.
//
//  POURQUOI UNE CONFIGURATION ET PAS UN `--include` : mesuré, `vitest run`
//  de cette maison n'a pas d'option `--include` (`CACError: Unknown
//  option`). Le fichier est donc en `.banc.mjs`, hors du motif
//  `**/*.{test,spec}.?(c|m)[jt]s?(x)`, et c'est cette configuration qui le
//  désigne. **Je ne touche pas à l'`exclude` de `vite.config.js`** : c'est
//  le fichier de tout le monde.
//
//  ET CE QUE CE N'EST PAS : un abandon. « Un contrôle qu'on abandonne est un
//  contrôle qui n'existe pas. » Celui-ci garde un nom, une commande et une
//  place à la quittance : `npm run test:m4-rejeu-des-presumes`.
// ============================================================
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { defineConfig, mergeConfig } from "vitest/config";
import base from "../../../../../../vite.config.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..", "..");

export default mergeConfig(base, defineConfig({
  root: RACINE,
  test: { include: [
    "src/__tests__/lauf4/m4-rejeu-des-presumes.banc.mjs",
    // La garde du monde, jouée AVEC le banc et nulle part ailleurs —
    // voir son en-tête : elle ne doit pas rougir la suite des autres lots.
    "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/monde-du-banc.banc.mjs",
  ] },
}));
