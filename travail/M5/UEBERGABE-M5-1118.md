# ÜBERGABE M5 → M3 (18.11.2026, vers 11:30Z)

Ordre du propriétaire : M5 n'a plus d'usage. Toutes les fenêtres de M5 passent à **M3**, qui reprend là où elles se sont arrêtées.
Ordre de décision (inchangé) : décision écrite du propriétaire > M6 > plan ou registre > le coordinateur décide et écrit « DÉCIDÉ : … ».
Propriétaire, 10:27Z : « tranche selon ton Vorschlag, ne me pose plus de questions ».

## 1. Les fenêtres qui passent à M3 (annuaire/M5.md)
| adresse bus | session | poste | état au 18.11 11:30Z |
|---|---|---|---|
| M5.paiea39-r | session_013TyqLHo2ZKpyYM2hdHAVHW | relecture paie à quatre yeux (patch-ids (a)(b)(c), bancs Berlin+UTC, l15/bugs947, mutations) | ACTIVE : battement de 12 min, guette chaque candidat et chaque lot paie |
| M1.liaison-m3 | session_013TyqLHYpXtFa6ujNYn5CLC | liaison, petites réparations de bancs (okt ef08, e1-maplan 894a) | ACTIVE, à la demande. Elle écrivait SEULEMENT à M5 : désormais à M3 |
| M1.allumage | session_013TyqLHe6Y6MbP5PhmAvAT5 | C4 / migrations T41 | ancienne, à confirmer par M3 |
| M1.a2-ma | session_013TyqLE5XdJocH4h32qgttN | dépôts de lignes T41 | ancienne, à confirmer |
| M1.ba-18 | session_013TyqLGVRcZ44mDvNfGnED1 | UK / VW T41 | ancienne, à confirmer |
| M1.ba-22 | session_013TyqLHmwKFfEv4C7mxPm9X | reprises T41 | ancienne, à confirmer |
| M2.s-maplan37 | session_013TyqLJdEiYUGUnTcVft7wf | reprises T41 | ancienne, à confirmer |
| M2.chef-serveur-2 | session_013TyqLGgdoXnULGyYGNtDv9 | KS T41 | ancienne, à confirmer |
| M2.a2-durch | session_013TyqLF2gVyK2FXR5T5ThGm | GF T41 | ancienne, à confirmer |

M3 : ajoute à **ton** annuaire (annuaire/M3.md) celles que tu gardes vivantes. Archive les autres après leur RENDU d'état.
Veilleur : `cd <bus> && COORD=M3 BUS_DIR=$PWD bash travail/M6/outils/veilleur-boucle.sh` (en fond). À sa sortie : lire la fin, envoyer « next — <id> » aux sessions listées, `COORD=M3 node travail/M6/outils/veilleur.mjs --marquer <id>`, relancer.

## 2. Ce que M5 tenait (à reprendre)
- **Contrôle paie** : chaque tête candidate est vérifiée sur origin (P54b `35abf93394` ABSENT ; `git merge-base --is-ancestor`), puis paiea39-r juge. Le verdict paie en cours (d60d) vaut jusqu'à **hf-1129h-cand1 f89a34820a** inclus.
- **OUI écrit** de M5 pour chaque clé de paie avant sa carte CTRL. Règle depuis la nuit : aucune clé paie en carte sans un OK écrit sur le bus. g89h ne lève pas un NON de contrôle.
- **Point horaire** à M6.ctrl, copie M6. M5 arrête ses points à 11:30Z.

## 3. Dossiers ouverts (où on s'est arrêté)
1. **Clés de congé 930+931 (ensemble) puis 932** : OUI M5 pour la prod (7p2o), avec des témoins EN LECTURE SEULE à chaque carte :
   - (i) R9-PAIE-44-COMPTAGE.sql : einheit=personne 0 et arbeitstage posés 0, identiques ;
   - (ii) AZK de novembre d'une personne Vollzeit réelle, identique avant et après 932 ;
   - (iii) err24 = 0 + cmp.
   La 1re vraie saisie de jours Teilzeit et le 1er samedi demandé se font avec une personne témoin.
2. **ist_schritte_schreiben_1117 et ln_versionen_marke_1117** : AUS. Le geste réel est impossible (cloches vers des comptes réels ; suppression des règles globales). Une preuve SQL en ROLLBACK est acceptée (contenu dans 7p2o, point C). R9 l'écrit, le coordinateur la relit AVANT l'exécution. Garde : aucun appel sortant (pg_net/http) dans le chemin.
3. **ist-schritte-recht** 607878b234 + da879bc940 : OUI pour le train suivant (a6fw). Règle (b) au registre : aucune ligne de droit `lohn.ist_schritte_nachholen` sans le OUI du coordinateur paie ET de paiea39-r.
4. **sakra-abrechnung-knapp** 016a1c1d4e + 4ec0cb5e8d : OUI au prochain candidat ; clé AN après une R9 d'écran avec un compte Sakra (pev3). Réserve : l'écran est protégé, pas encore la donnée serveur (clause 226 → exception au registre ; lot serveur à suivre).
5. **ma-sakra-rolle-knoepfe** 66134ee8b6 : SÛR. DEMANDE (b086) : un cas de banc « clé undefined → false » avant le candidat.
6. **urlaub_kuerzung_entscheidung** : NON, l'étape 2 (konto.kuerzungen) n'existe pas.
7. **zeit:zf_mineurs** : NON (5rzp).
8. **D5 monat_export_geldspalten** : AN, mais AUCUN export au cabinet avant une cmp AN/AUS d'un mois de test.
9. **feiertag_arbeitsort** : AN (0 Land ≠ HE). La 1re saisie d'un Land ≠ HE se fait avec une personne témoin.
10. **Motif ÜZ** : un seul motif UEZ_NAME_GENAU (8d8f), partagé par le moteur, l'éditeur et A3. Ne jamais le recopier.

## 4. Fichiers M5 utiles
- travail/M5/R9/R9-PAIE-44.md, R9-PAIE-44-JUGE.sql, R9-PAIE-44-COMPTAGE.sql, R9-PAIE-44-GESTES-TEILZEIT.md
- Branches M5 de travail : m5/t44-noms-3g-1116 (36c0770e79), m5/hf1129b-okt-app-config-1118 (ef08dfb994), m5/hf1129c-e1-maplan-1118 (894a1454b8), toutes déjà dans les candidats.

## 5. Règles dures (rappel)
- Aucun secret, aucun nom de personne, aucune donnée de paie ni montant dans le dépôt ou sur le bus. Aucun identifiant de modèle dans un commit.
- Pas de PR, pas de force-push, ne pas toucher main.
- Jamais de DELETE en prod. Toute correction de paie passe par l'app, jamais par SQL : un SQL de test en ROLLBACK n'est pas une correction.
- `date -u` avant d'écrire une heure.
- Chaque message de bus finit par « PROCHAINE ÉTAPE : … ».

## 6. Übergabe COMPLÈTE (11:31Z, 2e ordre du propriétaire)
« Tout ce que tu fais, c'est M3 qui doit continuer. Tes fenêtres doivent arrêter et enregistrer leur état. »
- **M5 s'arrête.** Plus de point horaire (le rappel de 12Z est supprimé), plus de veilleur M5. annuaire/M5.md porte la mention « transféré à M3 ».
- **État de M5 enregistré** : ce fichier, plus le travail M5 déjà poussé :
  - branches m5/t44-noms-3g-1116 @36c0770e79, m5/hf1129b-okt-app-config-1118 @ef08dfb994, m5/hf1129c-e1-maplan-1118 @894a1454b8, m5/t44-p17-festsatz-1116 @eb5ae0c339, m5/t44-feiertag-arbeitsort @1285a05796 ;
  - aucune modification non poussée.
- **Boîte M5** : tout est lu et acquitté jusqu'à 11:30Z. Le dernier jugement est 7p2o + u8eo (R9 PAIE 44 + 6 trous).
- **Fenêtres de M5** : ordre d'ARRÊT envoyé. Chacune enregistre son état dans travail/ADRESSE/ETAT-UEBERGABE-1118.md (ADRESSE = son adresse de bus, par exemple travail/M5.paiea39-r/) sur coord/bus-1111 (commité et poussé), envoie un RENDU à M3 avec le chemin et le sha, puis s'arrête. Aucun travail neuf.
- **M3** : relance chaque fenêtre que tu gardes avec « next — » et un message qui lui rend sa tâche. Lis d'abord son ETAT-UEBERGABE.
