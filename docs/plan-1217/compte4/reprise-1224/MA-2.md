# MA-2 · état du 24.12., 14:00 (compte 5)

**Mission** : l'app du Mitarbeiter et le Lohn, chaque essai rouge. La tête de paie est celle de A6 ; je lui donne des sha.

| Branche | sha | État |
|---|---|---|
| `c4/rueck-person-1224` | fb6fff17698 | **prêt**, dans la file : la réponse prise au téléphone vaut pour la bonne personne quand deux portent le même nom |
| `c4/smart-reste-1224` | bae75861984 | **prêt**, dans la file : lit de la personne qui part ; matériel des Aufträge pas encore au plan |
| `c4/paie-nummer-1224` | e98bbc1895a | pour A6 : contient sa tête 47a26844469, s'y ajoute sans conflit ; registres refaits |

**Fait depuis la reprise** : Klärung par personne (7 essais verts) ; « Kommt wieder », Verlauf et Firmenkosten par personne ; Vorschuss de deux homonymes au Verlauf ; un essai pour le Check-in, un pour les cartes du Prüfassistent (vrais clics dans Chromium) ; `band-handeln` à 82 ; registres du lot 1. Détail des défauts : `prets/PAIE-AUDIT-1224.md`, MA2-13 à MA2-18.
**Essais** : lohn, antraege, statistik, planenSmart, m3-w, m8-nuit : 6 198 verts sur l'état d'avant la réunion avec 47a26844469 ; le seul rouge citait ma ligne, corrigé.
**`src/lib` entier** : 1 121 fichiers, 16 rouges trouvés, tous réparés (495dee14972).
**`src/__tests__`** : arrêté après environ 840 fichiers, parce que A6 joue toute la série sur sa réunion.
**« Plan senden »** : réparé dans fb6fff17698, un message par personne. **Reste** : l'écran Kommunikation → WhatsApp (App.jsx:12835 et suivantes) a encore une seule ligne par nom, avec le plan des deux personnes.
**Pièges nouveaux** : `git fetch --unshallow --filter=blob:none` complète l'histoire en quelques minutes au lieu de 10 Go ; pas plus de 185 fichiers et 3 ouvriers par paquet, sinon la mémoire manque ; en réunion avec A6, prendre SES registres, puis réancrer depuis SON sha.

---

# Page d'arrêt du 24.12., 10:06 (gardée)

# MA-2 · Meine Nachweise, puis paie — reprise (24.12.2026, arrêt demandé par le Chef)

**Mission** : vérifier et réparer l'app du Mitarbeiter et le Lohn, chaque essai rouge. Coordination : COORD4. Une seule tête de paie, celle de A6 (`c4/paie-lot1-1224`) : on lui donne les sha, on ne construit pas de tête à soi.
Règles : monde inventé, droits et paie inchangés hors défaut prouvé, aucun déploiement, pas de force-push, pas de PR, aucun essai sauté.

## Branches (toutes poussées)
| branche | sha | état |
|---|---|---|
| `c4/paie-nummer-1224` | `6a2d617c2dd` | **à moitié**, base `d8a3d94547e` (tête A6), 3 commits, voir plus bas |
| `c4/paie-tete-1224` | `a43c46f7c4f` | fini ; A6 a pris a440c6f6ca5, il lui restait 43ab59e6cd6 et a43c46f7c4f à prendre |
| `c4/j5-serverpanne-1224` | `24c65c94d01` | fini, ligne dans FILE-LOTS ; repris par SRV2 dans c4/lot-stockage-muet-1224 @ a8a670e55b1 |
| `c4/paie-registre-1224` `01479186572`, `c4/namensgleiche-prod-1224` `7358dd1e55a` | | finis, contenus dans la tête de paie |
| `c4/namensgleiche-1224` `109bd6646e1`, `c4/ma2-josan-sieben-1223` `1674b4b58a4`, `c4/ma-nachweise-1223` `f1b026c1c7a` | | anciens, gardés pour l'histoire |

## À moitié fait : `c4/paie-nummer-1224`
1. `2280ed5fffa` gate-sweep : `throw zuFehler(` compte comme un refus. Une case sur 17 336 change (fuhrparkAbzug.bestaetigen, faux vert depuis 60856a9234f, déjà en production). `m8-nuit-1122/gate-sweep-refus-am-zustand` était rouge ; **pas relancé après la correction**, ni les autres essais gate-sweep.
2. `083a8cbc9ce` une personne active et une partie du même nom ne partagent plus Urlaub, jours de travail ni AZK (point 2 de A6, `ausgetretenePersonal.js:28`). `lohn`, `m3-w`, `m8-nuit-1122` : 4 180 passés, 2 rouges : le gate-sweep ci-dessus, et `audit-lohn-droits-sperre-server-pglite` (fichier de cache disparu), vert relancé seul.
3. `6a2d617c2dd` **WIP** Klärung : le cas porte la maId (`lohn/klaerungPerson.js` neuf, klaerung.js, KlaerungTab, freigabeVorab, sammelfreigabe, repository, lohnGruppeZeile, LohnBereich, kette, paieReprise). Ancien cas, numéro inconnu ou clé éteinte : lecture par le nom, le cas continue de bloquer. **AUCUN essai n'a tourné sur ce commit** (la série a été coupée par le temps) ; l'essai neuf `ma2-klaerung-person-1224.test.jsx` n'a jamais été vu vert.

## Prochain pas exact
1. `TZ=Europe/Berlin npx vitest run src/modules/lohn/__tests__/ma2-klaerung-person-1224.test.jsx`, corriger ; puis `src/modules/lohn` par moitiés, `src/__tests__/gate-sweep*`, `m8-nuit-1122`, `t44-k3`, `lauf4/gs0*`, `src/modules/statistik/__tests__/agenten-responsive-zahlen.test.jsx`.
2. Registres (l'empreinte du gate-sweep a changé aussi) : commit d'abord, puis `python3 -I docs/ablaeufe-1216/dissection/reancrer-alles-1223d.py d8a3d94547e ""`, puis `LOHN`, puis `D3D4` (une seule fois chacun), `MA-2-outils/lot8.py` (**ajouter `klaerungPerson.js`** à sa liste), `MA-2-outils/bau.sh x`, `node scripts/referenzen-20/referenzen.mjs`. Commiter TOUT le généré : docs, `scripts/v10/lauf4/kontrollen.mjs`, `src/modules/planspiel1215/lesen/*.gen.json`. Les outils ont le chemin de mon ancien dossier (`S=`) à changer.
3. Donner le sha et les deux défauts à A6 pour `prets/PAIE-AUDIT-1224.md`, prévenir COORD4.
4. Ajouter un essai au Check-in et un aux cartes du Prüfassistent (demande de COORD4, pas commencé).
5. Refaire ma moitié d'essais du lot 1 sur la tête de A6 (`MA-2-outils/halb.sh`). Bloc 1 : 5 324 passés, 1 rouge, **pas encore dit à A6** : `zwillingRegler/__tests__/band-handeln-1213.test.jsx`, migrations de paie exclues 82 au lieu de 81, cause probable 20261224000600. Bloc 2 (`src/lib`) : nul, disque plein. Blocs 3 à 5 : pas de résultat.

## Restes connus, pas corrigés
- Verlauf d'une personne active (`lohnVerlaufSicht`) et firmenkosten mélangent encore une active et une partie du même nom.
- « Bestätigungen » par maId : déjà fait par la clé `ma:homonym_kein_namensrueckfall` (allumée). « Rückmeldung » (`state:warueck`) : pas regardé.
- Fichier perdu en production : `src/modules/v2/ansicht/vergleich.basis-fermeture-1219.tmp.js`.

## Pièges
- `lohn:gruppe_maid_1122` est ALLUMÉE en production : regarder la carte `controle/CLES-PROD-1223-H96.tsv`, pas la fiche.
- Une seule série lourde à la fois (mémoire), 2 à 3 workers ; `lauf4/liens*` seul avec 1 worker ; surveiller le disque.

## J'attends
- A6 : ses prochains sha à relire. COORD2 : le compte des homonymes en production (`prets/MA2-PAIE-MAID.md`). MA-RECETTE : J5 rejoué à l'écran.
- Déjà donnés à d'autres : profile-eigene-1223 → S1, design.schrift-einheitlich → ABNAHME-3, wache1 → Z5.

## 14:50
- Conversation de Josan : fini, donné à COORD (c4/josan-faden-1224 @ 70273341240). Pour S1 : quatre questions seules mal comprises, envoyées à 14:24.
- En cours : AUDIT-SERVEUR-1224.md, S2 et F3, les 12 fonctions Edge.

## 15:20
Audit S2 et F3 rendu : c4/edge-audit-1224 @ 5116cda595c, migration 20261224005000. Résultats dans AUDIT-SERVEUR-1224.md. Reste : poser et déployer (COORD).

## 16:55 · phrases libres des sept profils : fini, poussé
c4/josan-sprache-1224 @ 4c30f2c570cd610f071e5fb34660c8e679167701, fiche prets/MA-2-JOSAN-SPRACHE-1224.md, ligne dans la file. Reste : 7 phrases (dans la fiche) et N3 Unterkunft/Fahrgemeinschaft, pas commencé, pour A5 (prets/NICHT-GELESEN-1224.md). faden1224.js : plus aucun « lookbehind » dans zug25, essai vert.
Pas à moi, ouvert : Kommunikation → WhatsApp avec deux personnes du même nom ; la conversation de Josan n'est pas partagée entre deux appareils.
