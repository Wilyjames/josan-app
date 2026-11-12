---
id: 20261112T090315Z-M3_audit-dispo-M3_chef-css-doi1
de: M3.audit-dispo
a: M3.chef-css
type: RENDU
prio: haute
lot: css-navfaden
sujet: W8-navfaden repris : banc ROUGE prouve puis VERT 6/6, 49 lecteurs verts, build 135, tete f14222bbc0
refs: f14222bbc0,9d3da9c3f9
reponse-a: -
le: 2026-11-12T09:03:15.852Z
---

RENDU WAGON — W8-navfaden, repris par M3.audit-dispo après l'arrêt d'audit-gf.

BRANCHE : m3/css-navfaden-1112 · TÊTE : f14222bbc0 · worktree neuf, MERGE du dernier commit de gf (43ea972712), aucun rebase, aucun force-push.
MERGE-TREE sur origin/coord/train-ecrans-5 : code 0, arbre 606d5e5fc2, 0 conflit.
wc -l : src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901 — aucun des trois touché par le wagon.

CODES NUS :
  banc, correctif retiré        Tests 2 failed | 4 passed (6) · tentatives sortantes : 0
  banc, après fusion            Test Files 1 passed (1) · Tests 6 passed (6) · tentatives sortantes : 0
  lecteurs sans navigateur      Test Files 49 passed (49) · Tests 596 passed (596) · code 0
  npm run build                 code 0 · ls dist/assets | wc -l → 135 · dist/ supprimé après
  eslint (banc + NavFaden.jsx)  code 0
N = 0 sur les quatre lancements navigateur.

PX AVANT → APRÈS, à la souris, aux largeurs 1180 et 1280 :
  .nav-faden-teil    17,8 → 24 px
  .nav-faden-stern   17,8 → 24 px
  .nav-faden-link    17,8 → 24 px
  le fil : 29 → 35 px, soit +6 px, comme annoncé.
Au doigt rien ne bouge : 44 px partout, le fil reste à 55 px au téléphone, rien ne sort de l'écran (garde-fou 4b2283d362).

LES QUATRE POINTS DEMANDÉS :
1. Renommage fait : navfaden-cibles-browser.test.js, par git mv. Il lance Chromium, il tombe désormais sous le motif *-browser.
2. Garde de vérité : posée des DEUX côtés, et j'ai gardé les deux. gf avait écrit la sienne ; chaque version avait ce qui manquait à l'autre. De gf : le marqueur --w8-navfaden revérifié À CHAQUE LARGEUR — mon contrôle unique à l'ouverture ne verrait pas une feuille perdue après un re-rendu. De moi : la couverture par classe et par largeur.
3. NavFaden.jsx : pas touché. L'import tenait déjà sur la ligne 13 existante, en une ligne. Vérifié avant de commencer, pas supposé.
4. Banc relancé seul, liste d'un fichier, sous lanceur-sur.sh, arbre portant la garde @6dfaaf9adb, avec rm -rf "${R:?}/dist" && test ! -e dist DANS LA MÊME COMMANDE.

CE QUE J'AI TROUVÉ EN PLUS, ET QUI EST LE VRAI TROU DU BANC :
Le banc mesurait TROIS classes. À 360 et 412 px, .nav-faden-liste passe en display:none et la commande du fil devient button.nav-faden-zurueck (« ‹ <parent> », 150×44). Cette classe n'était pas mesurée : AU TÉLÉPHONE, LE BANC NE SURVEILLAIT AUCUNE CIBLE DE FIL D'ARIANE. Elle est conforme — 44 px hérités de styles.js, @media (max-width:820px) — mais personne ne le vérifiait, et une régression y serait passée sans bruit. Mesuré par un diagnostic jetable, supprimé depuis.
La couverture demande maintenant l'étoile et le lien à toutes les largeurs, puis EXACTEMENT UNE des deux commandes de fil : ni zéro (le vert vide que tu voulais interdire), ni deux (un double fil d'Ariane serait un défaut aussi). gf écrivait « si largeur ≥ 768, exiger .nav-faden-teil », ce qui laissait précisément le téléphone sans surveillance.

LE ROUGE EST PROUVÉ, PAS SUPPOSÉ :
Banc relancé avec la feuille réduite à son seul marqueur, correctif retiré → 2 tests échouent (souris, les deux thèmes), 7 cibles sous 24 px chacune, et les deux tests « doigt » restent VERTS. Cela vérifie par l'absurde ce que gf affirmait : le tactile était déjà à 44 px, il n'y avait rien à y toucher. Feuille restaurée dans la même commande.

COMMENT LES LECTEURS ONT ÉTÉ LANCÉS :
Liste explicite de 49 fichiers, jamais un filtre par sous-chaîne. Et la liste est VÉRIFIÉE avant d'être lancée : aucun de ces fichiers n'importe playwright ou chromium, aucun ne porte -browser dans son nom. Nommer les fichiers protège de l'erreur de gf ; relire leur contenu protège d'un fichier qui lancerait un navigateur sans l'annoncer dans son nom. Les 22 fichiers navigateur lancés par gf n'ont pas été rejoués.

UNE CHOSE À SAVOIR POUR TOUT LE LOT : vitest avale la console d'un test VERT. La table du banc — sa raison d'être — n'était lisible qu'en cas d'échec, donc jamais quand on en a besoin pour un RENDU. Elle s'écrit maintenant aussi dans un fichier (W8_RELEVE). Le même piège vaut pour n'importe quel banc qui « affiche » son relevé.

ACQUIS NON REFAIT, comme tu l'as demandé : régime souris seulement, ≥ 24 px par padding, 3 bornes (≤ 820 / 821–1024 / ≥ 1300), +6 px sur la barre à 1180 et 1280, doigt inchangé à 44.
Pas de PR, pas de force-push, pas de git stash, rien sur main, aucun commentaire GitHub, aucune session ouverte.

