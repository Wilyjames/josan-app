# CONSIGNE — plan de réintégration en prod (lecture seule, aucun code)

But : le propriétaire veut un PROGRAMME DÉTAILLÉ, train par train, pour remettre en prod tout ce qui manque. Tu fais le plan de TON domaine. Tu n'écris aucun code, tu ne fusionnes rien.

## Règles dures
- Lecture seule dans /home/user/josan-app : pas de fetch, checkout, commit, merge, stash. `git show`, `git ls-tree`, `git grep <rev>`, `git merge-tree --write-tree`, `git diff a b` sont permis.
- Aucun accès réseau. Aucun nom de personne, aucun montant de paie dans ton fichier.
- Tu n'écris QUE ton fichier de résultat. Réécris-le au fur et à mesure.
- Français simple, phrases courtes. Les mots métier restent en allemand.

## Références
- PROD = origin/coord/train-ecrans-5 @86cba9abef. Train 39 = origin/a/train39b-1113 @536a7f2678 (pas gelé, pas en prod).
- Dernière migration de la prod : voir `git ls-tree --name-only origin/coord/train-ecrans-5 supabase/migrations/ | tail`. En base il y a en plus 433070 et 433080 (absentes du dépôt). 433090/433100/433110 sont réservées (a/d8-1114). Les nouveaux numéros partent de 433200.
- Fichiers à jeton (un seul écrivain à la fois, on remplace des lignes, on n'en ajoute jamais) : src/legacy/App.jsx (22520 lignes), src/styles.js (21440), src/lib/roles.js (1901). src/lib/backup.js aussi est sensible. echtzeitKarte.js n'entre jamais dans un lot.
- Refusé par le propriétaire, NE PAS planifier : la vidéo, Urlaub au prorata (AD-4 / lohn:urlaub_anteilig), migration 030100, T45, R1, kvs:lohnsaetze, Q4.
- ArbZG reste éteint (ordre du propriétaire).

## Sources (dossier /tmp/claude-0/-home-user-josan-app/650e19a6-a0cb-5dcc-b172-ea896d88bdda/scratchpad/plan/)
- AUDIT-TRAIN1-37.md : sections C à G (D1–D26 oubliés, E1–E8 pas commencé, F interrupteurs éteints, G abandonnés).
- AUDIT-ORDRES-M4.md : liste du propriétaire relue.
- AUDIT-M3-CONTENU.md : lots 38/39 absents de la prod.
- DECOUPE-M4-SYNTHESE.md : 196 fonctions À REPRENDRE (branches fix/, feat/, autres).
- M5-FINI.md : 123 branches finies a/ m1/ m2/ m4/, 422 fonctions, colonne conflit.
- M3-FINI.md et M3-fini/ : 24 lots finis m3/ coord/.
- OUBLIS-PAR-CONTENU.md : §1 branches qui fusionnent proprement, §2 branches avec conflits.
- ORDRES-LOT-13..19.md : défauts des rapports d'audit, lignes « PAS EN PROD » (dont « jamais écrit »).
- AUDIT-MIGRATIONS-OUBLIS.md : migrations jamais posées.

## Cadre des trains (imposé, pour que les 4 plans se recollent)
- **Train 39** : geler et poser a/train39b-1113 tel quel + ce qui s'y ajoute SANS conflit et sans jeton. Dis ce que le 39 apporte déjà pour ton domaine.
- **Train 40** : tout ce qui est FINI et fusionne PROPREMENT sur la tête d'après-39 (aucun conflit). Wagons en parallèle.
- **Train 41** : ce qui est FINI mais en CONFLIT : à réécrire sur la tête du jour. Découpe en COULOIRS par zone de fichiers (un couloir = un groupe de fichiers que personne d'autre ne touche) pour que les couloirs travaillent en parallèle sans conflit. Les lignes dans App.jsx / styles.js / roles.js / backup.js sont listées à part : elles passent une par une par le jeton, en dernier.
- **Train 42** : ce qui n'a JAMAIS été écrit (défauts d'audit, ordres jamais codés) + les ÉCRANS à fabriquer avant allumage.
- **Train 43** : ALLUMAGES (chaque interrupteur : écran prêt ? contrôle visuel CSS nav fait ? ordre d'allumage, dépendances) + abandonnés tranchés.
Un item peut être avancé ou reculé d'un train si une dépendance l'exige : dis-le.

## Ce que tu rends, pour CHAQUE item de ton domaine (aucun item oublié, doublons fusionnés en une ligne)
Tableau, une ligne par item :
| n° | item (ce que ça fait, une phrase) | sources (branche @sha ; ou « jamais écrit ») | conflit avec la prod (oui/non ; vérifie par `git merge-tree --write-tree origin/coord/train-ecrans-5 <branche>` quand le doute compte) | fichiers touchés (zone) | jeton ? (App.jsx / styles.js / roles.js / backup.js / non) | migration ? (oui : sujet ; non) | interrupteur (nom, AUS/AN prévu) | écran à fabriquer ou à contrôler (CSS) | dépend de | TRAIN (39/40/41/42/43) | couloir | taille (P/M/G) |

Puis, à la fin du fichier :
1. **Couloirs** de ton domaine : nom, zone de fichiers, items, nombre de fenêtres conseillé.
2. **File des jetons** : la liste ordonnée des items qui touchent App.jsx, styles.js, roles.js, backup.js.
3. **Migrations** : liste ordonnée, avec dépendances.
4. **Allumages** : pour chaque interrupteur de ton domaine : ce qu'il faut avant (code en prod, écran, contrôle CSS), ordre.
5. **Abandonnés** de ton domaine : ta proposition (reprendre / ne pas reprendre) avec la raison en une phrase.
6. **Décisions du propriétaire** vraiment nécessaires (le moins possible).
7. **Risques** : 5 lignes au plus.

Réponse finale (à moi) : nombre d'items par train, nombre de couloirs, et les 8 points les plus importants. Rien d'autre.
