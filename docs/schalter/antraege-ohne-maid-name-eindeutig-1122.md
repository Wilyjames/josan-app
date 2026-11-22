# Interrupteur `read_from["antraege:ohne_maid_name_eindeutig_1122"]` — hotfix « les demandes anciennes sans maId redeviennent visibles à leur auteur » (22.11.2026, M3.smart)

Migration : `supabase/migrations/20261122140000_hf_antraege_ohne_maid_name_eindeutig.sql` (greffe gardée sur `public.app_state_ma_antraege_sicht(text, jsonb, text, text)`, corps de 20261111419500 repris mot pour mot, UNE condition changée).
Inverse : `supabase/rollback/20261122140000_hf_antraege_ohne_maid_name_eindeutig_inverse.sql`.
Banc : `src/__tests__/hf-antrag-ohne-maid-1122/antraege-ohne-maid-name-eindeutig-pglite.test.js` (PGlite, toutes les migrations).
Clé lue par le SERVEUR (la fonction) : entrée dans `docs/schalter/ETAT-CIBLE.json`. Aucun fichier client touché.

## Ce que c'est
Mesure prod n°1019 (M6, lecture seule, 22.11) : `state:antraege` porte 13 demandes, aucune n'a de `maId` (12 déposées par des Mitarbeiter). Depuis `read_from.antraege_eigen_strikt = "ein"`, une demande n'est « la mienne » que par `maId` : aucun Mitarbeiter ne voit plus ses demandes Urlaub / Abwesenheit (Team › Für dich › Gesendet = 0).
Le lot `m3/hf-antrag-maid-1122` fait porter `maId` aux NOUVEAUX dépôts. Celui-ci rend les ANCIENNES visibles, sans toucher aucune donnée.

## AUS (défaut : absente, "", "aus", "ein", toute autre valeur)
La lecture d'avant, mot pour mot : sous « strikt », une demande sans `maId` n'est rendue à personne par le nom.

## AN (la seule valeur "an")
Sous « strikt », une demande SANS `maId` redevient « la mienne » par le nom, seulement si ce nom (Namensschlüssel) ne désigne qu'UNE personne AUX DEUX SOURCES de l'identité : le JSON `app:stammdaten` ET la table `public.mitarbeiter` (fiches supprimées comprises). Règle portée par `public.app_state_ma_antrag_name_eindeutig(text)` (même migration ; security definer, exécutable par personne directement) :
- le JSON doit être lisible et porter une liste `mitarbeiter` ; il y porte au plus UNE fiche de ce nom, la table au plus UNE ligne ;
- JSON et table réunis ne désignent qu'une personne (rapprochement par `ma_von_source` ; une fiche JSON sans ligne rapprochée et une ligne du même nom comptent pour deux) ;
- **fail-closed** : nom vide, JSON absent ou illisible, nom inconnu des deux sources, erreur → pas de repli.

Pourquoi les deux sources (défaut relevé par M8 le 22.11, avant toute pose) : l'identité d'un compte (`app_state_ma_akte`) vient d'abord du JSON, la table n'est qu'un repli. Compter la table seule laissait un homonyme présent dans le JSON seul lire la demande de l'autre.
- Deux fiches du même nom, dans le JSON OU dans la table : ni l'une ni l'autre ne reçoit le détail (la fuite F-L2-2 reste fermée).
- Un nom déjà porté par une fiche supprimée : pas de détail non plus (une fiche neuve ne reçoit pas la demande d'un homonyme parti).
- Une demande qui PORTE un `maId` n'est jamais rendue par le nom (inchangé).
- La branche « équipe » (absence réduite) ne change pas. Sans « strikt », la clé ne change rien.

## Ce que la clé ne fait pas
- Elle ne pose aucun `maId` : les 13 demandes restent sans identifiant dans les données.
- Les homonymes restent sans leurs demandes anciennes sous « Gesendet » : pour eux, seul un rattachement par le bureau (lot à part, par l'app, avec trace) le réglerait. Jamais par SQL.
- Un Mitarbeiter qui a changé de nom depuis le dépôt ne retrouve pas la demande déposée sous l'ancien nom.
- Une fiche du JSON qui n'est pas rapprochée de sa ligne de table (`source_key` absent) alors qu'une ligne porte le même nom : pas de repli (le doute ferme). M6 peut mesurer en lecture seule, avant d'allumer, pour combien des 13 demandes la règle rend vrai.

## Pose
1. md5 de `pg_get_functiondef(to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)'))` AVANT : attendu `8b10f37e5ad344548387aa12aa3cace5` (mesuré au PGlite ; M6 a relevé en prod le 22.11 à 12:30:57Z une empreinte qui commence par `8b10f37e5ad3`). Jouer la migration. md5 APRÈS : attendu `040c00bde5a213908dd92981644f2fc7`, et le corps porte `/* 20261122140000 */`. L'inverse rend `8b10f37e…`. Si la base ne porte pas le corps « LOT L F-L2-2 », la migration le DIT (raise notice) et ne change rien.
   Note : la greffe réécrit le marqueur « LOT L F-L2-2 » du corps en « LOT-L F-L2-2 [20261122140000] ». Sans cela, un rejeu de 20261111419500 (qui remplace tout corps portant son marqueur) déferait la greffe ; ainsi il rend un avis et ne touche à rien. L'inverse remet le marqueur.
2. ACL : `has_function_privilege('authenticated', …, 'execute')` = false avant comme après (le revoke est rejoué).
3. Allumer la clé ; contrôler sur un compte Mitarbeiter au nom unique : ses demandes anciennes reviennent sous Gesendet, avec leur détail.

## Retour arrière
Retirer la valeur (effet immédiat), ou jouer l'inverse (le corps de 20261111419500 revient, mot pour mot ; la fonction d'unicité, plus appelée par personne, est retirée).

## Risque accepté, à connaître
Le repli fait de nouveau confiance au NOM pour les demandes sans `maId`, mais seulement quand il est unique parmi toutes les fiches. Si le bureau crée demain une seconde fiche du même nom, le repli se ferme de lui-même pour ce nom.
