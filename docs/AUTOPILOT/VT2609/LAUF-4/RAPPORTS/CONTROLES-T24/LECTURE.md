# A6 + contrôles prod après la pose du train 24 (K3, 07.11.2026)

`controles-t24.json` : 13 requêtes SELECT, comptages seuls (aucun nom, aucun id). Aucune fonction de
l'app n'est appelée : `kv_ts` est remplacé par un cast gardé par une regex ISO, `namens_schluessel` est recopié
en ligne (`lower(btrim(regexp_replace(x, '\s+', ' ', 'g')))`). `app_state.value` est casté en `::jsonb` après le
même nettoyage `\u0000` que les lots. Validé sur PGlite avec un monde fabriqué dont la réponse est connue
(`essai.mjs`) : 13/13 passent et rendent les comptes attendus.

Convention : x0 = **pose** (l'objet du correctif est-il en place ?), x1 et suivantes = **données** (le symptôme existe-t-il ?).

| clé | source | ce qu'elle mesure |
|---|---|---|
| 01 | train 24 | combien des 39 migrations du train (dcccbfb32..8b38f205d) sont dans `schema_migrations` |
| 10 | A6 | `s2_profile_austritt_abgleichen` ne vise que `role = 'mitarbeiter'` (135100) ; trigger `trg_62_profil_folgt_austritt` présent |
| **11** | **A6** | **profils Dispo avec un lien MA ; dont GF (`chefin`) ou Administrator (`master`, en `drole` ou dans `droles`) ; reliés à une fiche (même jointure que s2 : `mitarbeiter_uuid`, ou `mitarbeiter_id` = `source_key` / `ma:`+id / id) ; actifs ; dont la fiche est sortie (aktiv=false ou austritt passé) ; déjà désactivés** |
| 20 | PS-01 | `conf2_schicht_ende_plan`, `conf2_vorbei_garde` qui la lit, `conf_v1_ma_garde`, trigger `trg_15y_conf_v1` (180000) |
| 21 | PS-01 | entrées conf2 par statut ; procurations ; refus sans motif ; **« bestaetigt » non stellvertretend posé après le jour de la Schicht** (et dans les dernières 24 h : réserve m1, antidatage ≤ 24 h) |
| 30 | PS-02 | refus versionnés (snap + v) contre refus anciens sans snap (réserve m1), dont Schicht à venir |
| 40 | PS-03 | fonction `bestaetigung_einsatzplanung_erinnern`, cron `bestaetigung-ep-erinnern` (41 6 * * *), fonction D4, valeurs des deux interrupteurs |
| 41 | PS-03 | cloches `bestaetigung_offen` (planification) et `bestaetigung_erinnerung` (MA) : toutes, vivantes, dernières 24 h |
| 50 | PS-05 | « pendeln » posés par l'Abgleich (motif « Abwesenheit (… ») ; dont Schicht passée ; **dont mois clos** (`state:monatsabschluss[mois].status = geschlossen`) ; dont dernières 24 h |
| 60 | PS-06 | `app_state_ist_gleiche_person`, `app_state_ist_reine_verschiebung` v3, garde qui l'appelle, triggers de la garde (137500/137600) |
| 61 | PS-06 | entrées `state:ist` : clé non positionnelle, sans rangée au plan, rangée sans personne, **nom de l'Ist différent de la personne de la rangée** (Ist hérités) |
| 70 | droits-fuites | la requête « relecture B1 ⑦ » (inventaire-ma-cles-lecture-seule.sql) telle quelle, nettoyage `\u0000` ajouté : par clé que la MA lit entière, le nombre de personnes distinctes nommées |

**Lecture A6.** Le critère d'audit-droits est « un compte Dispo porte un `mitarbeiter_id` » (MAJEUR si GF ou
Administrator). 11 donne le compte brut demandé (`dispo_avec_lien_ma`), le rang, et le cas qui casse vraiment : un
GF ou Admin relié à une fiche qu'on peut sortir. Après la pose de 135100 (10 = 1), la sortie d'une fiche ne
désactive plus que les profils `mitarbeiter`. 11 dit alors s'il existe des comptes déjà touchés
(`gf_ou_admin_relies_desactives`).

**Contrôle 7 de droits-fuites.** C'est la seule pièce numérotée ⑦ du lot : la requête d'inventaire de la relecture
B1 ⑦. Si tu pensais à une autre pièce, dis-le-moi.

**Limites.** 21, 30 et 50 datent une Schicht par (tag, bloc, jour) du plan, sans tenir compte de la rangée. 61 compare
les noms, pas les maId (l'Ist n'en porte pas toujours).
