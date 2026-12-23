# Z2 · Gardes de la tête Zwilling et Josan (compte 4, 23.12.)

Suite entière en 12 parts, UTC, sur `ac211e4a39d`. Z2 : parts 1 à 8. S2 : parts 9 à 12. Comparaison : production `630a1ddafe2`. Les 12 parts sont finies.

## Paquets
| Branche | Contenu | État |
|---|---|---|
| `c4/tete-gardes-1223` @ ac211e4a39d | 19 rouges de la première liste, registres | réuni |
| `c4/tete-gardes-2-1223` @ ea6988b5524 | porte Mitarbeiter de Josan, « Senden », ligne de Josan au téléphone, liste NACH et son script | réuni |
| `c4/tete-gardes-3-1223` @ 2f9419718e6 | classe propre dans l'écran Lohn, deux bancs de la ville, `leihe.js` nommé comme dans h96h | réuni |
| `c4/tete-gardes-5-1223` @ d5581d6aa6c | chaîne lauf4, fiche de `mehrleistungWiederOeffnen` | réuni ; suite en cours sur la tête h96k |
| `c4/tete-gardes-6-1223` @ 731ce9d76f3 | entete-alle-1058-c (13 ajouts de la Projektierung nommés mot pour mot), kern-seite (trois clés) | réuni |
| `c4/sperre-worte-1223` @ 25b5d85382b | « ohne Sperre kein Blockieren », registres du Lohn, D1, D2, D5, catalogue des Abläufe | réuni |
| `c4/app-gesamt-1223` @ 2a344601f4a | la version réunie (app entière, Zwilling, Smart, h97c) : voir la dernière section | branche commune avec COORD4 |

Après chaque réunion qui apporte une migration : `node scripts/nach-vollstaendig-1223.mjs`.

## Encore rouge, aussi en production
- `dossier-warum-1219` ④ : 36 lignes de `src/styles.js` (lots CSS-SOCLE 1, 3, 4, 5). Rouge aussi sur h96h (c0a636e28fb). Le banc compare à la branche d'essai, restée à h93c. À trancher par CSS-BUERO ou COORD2 : nommer ces lignes, ou avancer la branche d'essai.
- `p057-lohn-kommunikation` ③ : le bandeau « Benachrichtigungen » n'apparaît pas. Cause non cherchée.
- `garde-p015` « LE CAS RÉEL » : voir dessous.

## garde-p015 : ce qu'elle exige, et la correction proposée
Elle lit l'environnement du processus qui la joue. Elle veut les cinq proxys sur le piège local (`http://127.0.0.1:<port>`), `NODE_USE_ENV_PROXY=1` et aucune vraie variable Supabase. Seul `scripts/profils-1111/lanceur-sur.sh` pose cela. Donc rouge dans toute suite lancée normalement, sans défaut de l'app. Sous le lanceur : 23/23, 0 tentative sortante.
Proposition : `Z2-garde-p015.patch` (à côté). Le banc lance lui-même un enfant sous le vrai lanceur : il doit passer. Le même enfant sans le lanceur doit être refusé. La garde et les deux bancs navigateur ne changent pas. Essayé dans une suite normale : 23/23.

## Pas joué
- `vertretung-pglite` : les bancs PGlite sont refusés par l'ordre n° 46 de COORD2 (`scripts/paie-garde.mjs`). Je n'ai pas contourné ce refus. Sa liste NACH est contrôlée par `c2-nach-vollstaendig-1219`, vert.
- Bancs navigateur : la version de Chromium demandée (1248) manque sur ma machine, joués avec la 1243.

## 23.12, 13:35 UTC
- Paquet 5b en cours : titre du bouton « Senden » (audit-knopf), k713, registre des liens (lauf4). Le balayage des portes (gate-sweep.json) n'y est **pas** refait : la porte neuve de P3, `mehrleistungWiederOeffnen`, n'a pas de fiche dans `scripts/v10/lauf4/kontrollen.mjs`, et le refaire fait tomber une vingtaine de bancs. Dit à P1.
- ma-optionen (App.jsx touché puis rendu) : P1 sait quel fichier prendre (764f9de3b93).

## 23.12, 15:00 UTC : les rouges restants, un par un
| Banc | Production 630a1ddafe2 | Pourquoi, et à qui |
|---|---|---|
| `garde-p015` | rouge | veut son lanceur ; correction proposée ci-dessus, COORD2 |
| `dossier-warum-1219` ④ | rouge | lignes de style des lots CSS ; COORD2 |
| `p057-lohn-kommunikation` ③ | rouge | cause non cherchée |
| `verw-c-sondes`, `dossier-audit-1219-lot2` | rouge | liés à l'environnement, pas à nos lots |
| `worker-profil` (7 cas) | absent ; rouge sur h96k 58eb38969ba | le faux supabase du test n'a pas de `rest.url`, que `motor.js:32` lit ; COORD2 |
| `r355` | variables de staging absentes ici | pas un défaut de l'app |
| `d1-dissection`, `d2-banc` : preuve de lecture | D2 rouge, D1 vert | des fichiers changés sont à relire ; proposé : une seule fois, sur la tête finale |
| bancs PGlite | refusés | ordre n° 46 de COORD2, non contourné |
| Lents seulement quand la machine est chargée : `waechter-bank`, `register-spalten`, `zwilling-lernen-komplett`, `app-kopplung`, `c8-kaskade` ③ | verts ou lents aussi | un délai dépassé, pas un résultat faux |

`liens-format` : délai dépassé en série, pas encore rejoué seul.

## 23.12, 16:25 UTC : la version réunie, `c4/app-gesamt-1223` @ 2a344601f4a
- Construction verte. Dissection D1 et D2 : lecture prouvée sur tout le périmètre (27 fichiers neufs lus en entier), 53 sur 53. Chaîne lauf4, gate-sweep, catalogue, registres, liste PGlite refaits.
- App.jsx, `styles.js`, AkteAnsicht, ProjektierungBereich, DispoFaden et la Lage sont de nouveau comparés à leur base, chaque ajout nommé mot pour mot. 21 fichiers de bancs rejoués : 322 cas verts ; le dernier rouge (document de couverture de la loi) est refait depuis par la chaîne, son banc est dans la série en cours.
- Vraies corrections de code : trois montants des réponses passent par `euro()` au lieu d'être composés à la main ; `flex-zeilen` ne lit plus la copie provisoire d'un autre banc.
- `lohn-schirm` : empreinte refaite. Comparé balise par balise à la production h96k : « 5 Leistungsnachweise fehlen », le mois en toutes lettres et la ponctuation allemande des aides. Aucun montant, aucune heure.
- `ma-optionen` juge chaque commit de l'histoire. Une nouvelle fusion en conflit dans App.jsx se nomme dans `src/__tests__/c2-parcours-1222/_commitsApp1223.js`.
- En cours : la série complète des bancs à listes nommées, lauf4 et modules, sur 3e0e8c03de1.
