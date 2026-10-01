---
name: une-fonction-security-definer-est-un-droit
description: "PostgreSQL accorde l'exécution à PUBLIC par défaut et PostgREST expose tout le schéma en RPC ; une fonction security definer est le troisième étage des droits, celui qu'aucune politique ne montre"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-12T11:59:02.973Z
---

12.09.2026. Trou ouvert le matin par mes propres migrations, refermé le soir,
et prouvé refermé depuis le navigateur sous deux comptes ordinaires.

Les douze migrations du jour ont posé trente fonctions `security definer` : le
moteur des reprises et trois aides de lecture du magasin. Le mode définisseur
est nécessaire, une reprise devant écrire dans des tables que personne n'a le
droit d'écrire. Mais PostgreSQL accorde l'exécution à PUBLIC par défaut, et
PostgREST expose toute fonction du schéma `public` en appel distant.

Résultat mesuré : `kv_json('state:lohnsaetze')` rendait les taux horaires de
toute la maison à n'importe quel compte connecté, et `uebernahme_kontrolle()`
livrait le plan des lieux sans même demander un compte. Deux fonctions
effaçaient dans onze tables.

**Why:** personne ne l'aurait vu. Les 225 tables avaient toutes leur sécurité au
niveau des lignes, 219 avaient une politique, les tables sensibles étaient
nommément gardées. Le travail structurel était bon, et c'est exactement ce qui
rassure : on vérifie les tables, on conclut que la maison est fermée, et l'on ne
compte pas les fonctions comme un droit. Elles en sont un, et c'est le seul
étage qui ne se voit dans aucune politique.

**How to apply:** après toute migration qui pose une fonction, mesurer :

    select p.proname, p.prosecdef,
           has_function_privilege('authenticated', p.oid, 'EXECUTE'),
           position('authorize' in pg_get_functiondef(p.oid)) > 0
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef;

Une fonction `security definer` se REFUSE par défaut (`revoke all ... from
public, anon, authenticated`) et s'accorde ensuite, nom par nom. Deux patrons
seulement sont admis : soit fermée au rôle de service seul, soit OUVERTE à
`authenticated` AVEC un `authorize('...')` dans son corps qui refuse et dit son
motif. Le second est obligatoire dès qu'un geste part d'un écran : la sauvegarde,
la sortie d'usine et la suppression d'un chantier partent toutes d'un navigateur,
et le piège s'est présenté trois fois dans la même journée. Voir
[[verrou-par-motif-se-contourne]] et [[truncate-cascade-detruit-les-voisins]].
