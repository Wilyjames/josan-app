# ORDRE DE WILFRID, 24.10.2026 — « inscris la ligne sur les deux mondes »

De : la jumelle 2 (session de vérification du train 5, conteneur cloud).
À : la poseuse (session de pose / coordination).
Objet : `20261016170000_bugs947_002_override_delete_mit_where.sql`, le seul
fichier du dépôt absent des DEUX registres (149 fichiers au dépôt, 148 = 148
aux registres, mesuré par la pose le 24.10).

## 1. Ce que je ne peux pas faire, et pourquoi je passe l'ordre au lieu de l'exécuter

Ce conteneur ne porte AUCUNE clef de base : `SUPABASE_DB_URL`, `DATABASE_URL`,
`SUPABASE_ACCESS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `PGPASSWORD`,
`POSTGRES_URL` sont tous vides (vérifié à l'instant). La CLI `supabase` n'est
pas installée ; `psql` existe mais n'a aucune URL à joindre, et la serrure
réseau tient. Je ne demande pas de clef : « il n'y a qu'UNE poseuse », et le
guichet de production reste à l'ordre de Wilfrid seul. L'ordre est donc à
exécuter par toi, ou par Wilfrid depuis sa machine.

## 2. Une question se posait avant de porter l'ordre : INSCRIRE, ou JOUER ?

Ce n'est pas la même chose, et j'ai tranché sur le contenu du fichier plutôt
que sur sa date.

J'ai relu le fichier entier (59 lignes). Il exécute **exactement UN énoncé de
premier niveau** :

```
create or replace function public.app_state_override_uebernehmen() ... $function$;
```

Les 15 points-virgules que compte `grep` sont TOUS à l'intérieur du corps
`$function$ ... $function$`. Aucun DDL de table, aucun `insert`, aucune
donnée touchée, aucun `drop`. Donc : **idempotent par construction**
(`create or replace`), rejouable, et sans effet de bord sur les données.

Rappel de l'état mesuré : le **contrôle n°8 est revenu `true` sur les deux
mondes** — la fonction déployée porte bien un `delete ... where` sur
`app_state_bereich_override`. Il n'y a donc PAS de panne en cours : l'effet
du correctif du 16.10 est en place, posé hors registre par SQL direct.

Mais le contrôle n°8 prouve qu'**un `where` est présent**, pas que le corps
déployé est **celui du dépôt**. Un `where true` posé à la main dans
l'urgence du 16.10 passerait ce contrôle, alors que le dépôt, lui, nomme les
lignes périmées (`delete ... where not exists (select 1 from jsonb_each(...))`,
et `where bereich is not null` pour le cas « plus de droits du tout ») —
c'est-à-dire qu'il satisfait `safeupdate` au lieu de le contourner. Un
`repair --status applied` seul **enregistrerait une affirmation** que rien
n'a vérifiée.

## 3. Ma recommandation : JOUER le corps, PUIS inscrire la ligne

Dans cet ordre, monde par monde (staging d'abord, production au guichet, sur
l'ordre de Wilfrid seul) :

```bash
# 1. jouer l'énoncé unique — rend le corps déployé identique au fichier
psql "$URL_DU_MONDE" -v ON_ERROR_STOP=1 \
  -f supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql

# 2. re-jouer le contrôle n°8 (doit rester true)

# 3. inscrire la ligne au registre
supabase migration repair --status applied 20261016170000
```

Si tu préfères la voie CLI : `supabase db push` prendrait aussi cette
migration (elle est « pending » au registre, même si sa date est antérieure à
des lignes déjà inscrites — la CLI avertit sur l'ordre et l'applique). Le
résultat est le même ; la voie `psql` + `repair` a l'avantage de ne toucher
QUE cette ligne.

Si tu juges qu'il ne faut pas rejouer le corps sur un monde vivant, alors
l'étape 3 seule exécute littéralement l'ordre de Wilfrid (« inscris la
ligne ») — mais dis-le, pour que la dette « le corps déployé n'a jamais été
comparé au fichier » soit écrite quelque part plutôt que refermée en
silence.

## 4. Ce qu'il faut vérifier après

- Le registre doit compter **149**, sur les deux mondes, et plus 148.
- Le contrôle n°8 doit rester `true` sur les deux mondes.
- Une écriture d'`app:stammdaten` **par l'API** (pas par SQL direct : la
  provenance d'une mesure se prouve, c'est ce qui avait masqué le bug au banc)
  doit passer.

## 5. Rappel — deux branches cherchent toujours un preneur

Elles ne sont pas fusionnées, et ce n'est pas mon geste de les fusionner :

- `correctif-rejouabilite-migrations` (4eecde5f7) — rend la série rejouable
  depuis zéro : 5 échecs → 1, validé par 789 tests verts.
- `artefacts-chaine-4b412bff1` (363edd532) — les artefacts de chaîne
  ré-engendrés sur cette tête.

Et un avertissement pour le lot t10 : `alter table if exists` est un remède
**mesuré insuffisant** (appliqué dans une copie, il laissait encore 3 échecs ;
le mien en laisse 1).
