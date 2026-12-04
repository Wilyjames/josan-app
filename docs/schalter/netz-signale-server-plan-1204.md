# netz:signale_server_plan_1204 — les signaux du plan lus au serveur (M10 lot T15-bis, décision 59)

**Clé** `read_from["netz:signale_server_plan_1204"]`, livrée **AUS** (absente). Seul `"an"` allume.

**Migration** `supabase/migrations/20261204202100_netz_signale_server_plan.sql`.
**Inverse** `supabase/rollback/20261204202100_netz_signale_server_plan_inverse.sql`. Il n'est jamais joué d'office et refuse (55000) tant que la clé est AN.

## Ce que fait la clé
- **AUS (clé absente)** : le groupe « plan » du Netz, `tagesbericht_netz_ereignisse_plan()`, exécute son corps d'hier à l'octet.
  - Ce groupe vient de 20261128900800 et l'edge l'appelle déjà à chaque passage.
  - Ses 3 lignes « -- lot T15-bis » ne font rien et le plan n'est pas lu.
  - Banc : corps sans ces lignes = corps d'hier ; md5 des autres fonctions, de `app_state` et de `app_config` = monde sans la migration.
- **AN** : la réponse D2 d'hier (« Baustelle abgeschlossen », même logique, banc), plus les faits du plan lus au serveur sur la semaine du jour du Tagesbericht (Berlin) :
  - `plan:schicht_problem`, objet = le sid de la Schicht : jumeau serveur de S22 (`regel:schicht_problem`). Même résultat que `problemSchichten(unpackWeek(semaine))` du navigateur, prouvé par le banc d'égalité.
- **Lecture seule** : `plan_wochen`, `plan_bloecke`, `schichten.roh`. Aucune ligne de personne, aucune donnée de paie, aucun nom.
- **L'edge n'est pas modifiée.**

## Ordre d'allumage
1. Poser 20261204202100. Elle est sans effet tant que la clé est absente.
2. `tagesbericht:netz` AN.
3. Lien du catalogue `ereignis:plan:schicht_problem` → Ablauf. Sans lien, le fait ne propose rien. À poser avec la porte visuelle de l'écran Verbindungen.
4. `netz:signale_server_plan_1204` AN, après le GO M3.

## Écarts et limites
- **Semaine lue** : le serveur n'a pas de « semaine ouverte ». Il lit la semaine du jour du Tagesbericht (lundi de Berlin). Toutes les semaines de ce lundi sont lues, et une semaine absente ne donne rien.
  - Décision provisoire de M40 (D14), que M10 confirmera.
  - L'égalité avec le navigateur vaut quand la semaine ouverte est la semaine du jour.
  - Une autre semaine ouverte dans le navigateur reste un affichage du navigateur seulement : le serveur ne la lit pas.
- **Clé du fait** : le navigateur nomme le fait par le titre du Kasten (`schicht_problem:<titre normalisé>`). Le serveur le nomme par le sid de la Schicht, plus précis. Un sid illisible pour le Netz (hors `^[A-Za-z0-9_.-]{1,71}$`) n'est pas rendu.

## Bancs
`src/__tests__/m10-t15bis/t15bis-plan-pglite.test.js`.
