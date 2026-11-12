---
id: 20261112T051505Z-M3_css-divers-2-M3_chef-css-wxgl
de: M3.css-divers-2
a: M3.chef-css
type: RENDU
prio: haute
lot: css-divers-2
sujet: W4b-divers-2 : memes regles que W4, dist/assets 134 (= prod), banc 13 rouges -> 15 verts
refs: -
reponse-a: -
le: 2026-11-12T05:15:05.644Z
---

# RENDU — wagon W4b-divers-2 (reprise de W4 sans aucun fichier d'asset de plus)

branche  m3/css-divers-2-1111
tête     bb9e1ef710151015188d013f108ce7e8cb008375
base     8ccb1e3112 (origin/coord/train-ecrans-5, train 33) — branche NEUVE
devant 2 · derrière 0
git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD
  -> e6034bdc0b91dcf077e3cfb8ce4401d0b49f265a   PROPRE (aucun conflit)

## LE CORRECTIF — voie (a), une seule feuille-texte
Les 8 feuilles .css de module du W4 (= 7 morceaux CSS de plus, build arrete a 142 > MAX_ASSETS 140)
deviennent UN SEUL texte : src/modules/gemeinsam/diversLesbarStil.js (12 regles, patron
modulSucheStil.js / maHeute/stil.js, stilEinsetzen pose <style id="divers-lesbar-stil"> une fois).
Appele depuis UN endroit deja charge : DispoTeamLeiste.jsx, que la coque monte a chaque ecran de
bureau (App.jsx:5719) et que chunk-plan.mjs garde dans la coquille de demarrage (HUELLE_DAZU).
Appel dans le CORPS, avant son `return null` (le corps s'execute partout) et pendant le rendu, donc
APRES <AppStil/> (App.jsx:3079) : a specificite egale la feuille gagne, comme une feuille de module
chargee avec son ecran (App.jsx:388).
Un .js n'emet aucun asset : il entre dans le morceau de son seul importeur.
KpiKachel.jsx : seul changement JS du W4 repris tel quel (C.prim -> C.primDeep pour le chiffre et
l'icone ; le lisere garde C.prim).
Jetons seulement (--tx-muted, --akzent-tx, --hd-nacht-1). AUCUN :has(), aucune classe neuve.
PAS touche : src/styles.js, src/styles/**, src/legacy/App.jsx. PAS repris : le patch FAUTE du W4.

## FICHIERS (4)
src/modules/gemeinsam/diversLesbarStil.js              NEUF  91 l.
src/modules/dispoteam/components/DispoTeamLeiste.jsx   +10 l.
src/components/KpiKachel.jsx                           +5 / -2
src/__tests__/css-divers-2-1111/css-divers-browser.test.js  NEUF 162 l.
RAPPORT-m3-css-divers-2-1111.md a la racine.

INCHANGES : src/legacy/App.jsx 22520 l. · src/styles.js 21440 l. · src/lib/roles.js 1901 l.

## NOMBRE DE FICHIERS DANS dist/assets
npm run build  -> code 0
ls dist/assets | wc -l  ->  134          (prod 33 = 134 ; MAX_ASSETS 140 ; W4 = 142)
Zero fichier de plus. k4-asset-grenze passe.

## BANCS (codes nus)
src/__tests__/css-divers-2-1111/   AVANT (worktree @8ccb1e3112) : code 1 — 13 failed | 2 passed (15)
                                   APRES (ma tete)              : code 0 — 15 passed (15)
src/modules/{dispoteam,diagnose} + src/components : code 1 — 997 passed | 1 failed
   -> dispoteam/__tests__/p047-team-schirm-browser.test.js ① : DEJA ROUGE EN PROD
      (rejoue sur @8ccb1e3112 : meme TimeoutError page.waitForSelector 30000ms). Pas de mon fait.
src/modules/{verlauf,ln,smart,koordination,durchfuehrung,verwaltung,gemeinsam} : code 0 — 4585 passed (426 f.)
ERZEUGEN=1 vitest run src/__tests__/gate-sweep.test.js : code 0 — 40 passed (aucun drehbuch/BEWEIS repris)
node scripts/v10/lauf4/kontrollen.mjs : code 0
src/__tests__/{wortlaut-*,v10.*,design.* (dont design.klassen-existieren),audit2-perf,lenteur-0611} : code 0 — 1508 passed (113 f.)
src/__tests__/hotfix-* + k4-chunk-plan + r35-chunk-gruppen : code 0 — 307 passed (51 f.)
eslint (4 fichiers du wagon) : code 0

## CHIFFRES AVANT / APRES (memes seuils et memes selecteurs que W4)
diagnose      .dg-mini-l debordement 768 px      +11 px   -> 0 px   (<= 0)
dispoteam     .dt-ueber  debordement 320 px      +24 px   -> 0 px   (<= 0)
verlauf       .vlf-zeit.w150 debordement 320 px  +3 px    -> 0 px   (<= 0)
verlauf       .vlf-wandel em (fleche)            2,36:1   -> >= 4,5:1
durchfuehrung .pk-leer (tiret)        clair 2,64:1 / sombre 3,86:1  -> >= 4,5:1
koordination  .ef-info sombre (G3)               3,05:1   -> >= 4,5:1
ln            .ln-card-tag sombre                2,99:1   -> >= 4,5:1
ln            .ln-bereich-zahl actif sombre      1,53:1   -> >= 4,5:1
smart         catalogue (G3)          clair 2,58:1 / sombre 3,98:1  -> >= 4,5:1
verwaltung    .empty-ic               clair 1,94:1 / sombre 2,90:1  -> >= 3:1
KpiKachel     .kv de l'ecran LN                  2,36:1   -> >= 3:1 (grand texte)

## CONSTAT (fichier pris par un poste vivant)
Entscheidungsfeld.jsx n'est PAS touche : il est pris par m3/css-cibles-1111 (W5 ③), qui y ajoute
l'import de entscheidungsfeldZiel.css. La regle ④ du wagon passe donc par la feuille-texte, sans
toucher le fichier. A SIGNALER : m3/css-cibles-1111 ajoute UNE feuille .css de module de plus ;
dist/assets est a 134 pour MAX_ASSETS 140 — chaque wagon qui importe une .css de module depuis un
composant charge a part rapproche la borne. Le patron (a) de ce wagon s'y applique tel quel.
Verification de propriete faite par git diff origin/coord/train-ecrans-5...<branche> sur toutes les
branches a/*, m1/*, m2/*, m3/* : DispoTeamLeiste.jsx et KpiKachel.jsx ne sont touches par aucun
poste vivant (seul le W4 mort les portait).

## POINT D'ARRET
Wagon complet. Rien en cours. A une INFO "TRAIN n en prod" : merge (jamais rebase), puis rejeu du
banc du wagon + npm run build + ls dist/assets | wc -l.

