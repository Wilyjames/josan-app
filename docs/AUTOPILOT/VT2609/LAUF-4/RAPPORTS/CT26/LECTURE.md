# ct26.json — contrôle lecture seule du train 26 (k3/deploy-t26 02f2fe1e2)

Format de ct25 : `{clé: un SELECT}`, 10 clés, comptes seulement, aucune clé non exécutable.
Les 5 migrations : 20261107120200, 20261108100300, 20261108209800, 20261108209810, 20261108209950.
20261105030100 n'en fait pas partie (reste hors prod).

## Attendu en prod

| clé | attendu |
|---|---|
| `01_registre_5` | presentes 5, manquantes 0 ; hors_prod_20261105030100 0 |
| `f_20261107120200…` | push_faellige_beanspruchen (nouvelle version) : conformes 1/1 (md5, definer, `search_path=""`), ecarts_execute_par_role 0 (service_role seul) |
| `f_20261108100300…` | 4 projecteurs app_state_ma_kvd_* : conformes 4/4 (definer, `search_path=public, pg_temp`), écarts 0 (fermés à anon/public/authenticated) |
| `f_20261108209800…` | app_state_gf03_zuweisen 1/1, écarts 0, trigger_trg_18_gf03_koordination_zuweisen 1 |
| `f_20261108209810…` | app_state_pj02_nachtrag_schreiben 1/1, écarts 0, trigger_trg_18_pj02_nachtrag_schreiben 1 |
| `w_sondes_wache` | les 4 sondes (trg_17 ×2 de 209950, trg_18_gf03, trg_18_pj02) = 1 ; declencheurs_sans_sonde 0 ; sondes_sans_declencheur 0 (parité complète de la Probe) |
| `g_20261108100300_greffes` | greffe_projektion 1, greffe_einblenden 1, greffe_verborgen 1, eigen_spec_ma_6 6. Les greffes sautent EN SILENCE (NOTICE) si leur motif manque : un 0 ici = greffe absente en prod |
| `d_20261108209810_matrice` | schreibmatrix_nachtraege 1, schreibmatrix_nachtrag_total 1 (non semé ailleurs, PJ-01), bereich_standard_nachtrag_3 3 |
| `90_anon_execute` | fonctions_creees 7, anon 0, public 0 ; fonctions_greffees 3, greffees_anon_ou_public 0 |
| `91_detail_par_fonction` | non_conformes 0, total 7 |

209950 ne crée aucun objet (il appelle dokumente_probe_wachen_angleichen()) : il est contrôlé par `w_sondes_wache`.

## Essai (PGlite)

Stubs inventés (ancres des greffes, tables de matrice, Probe et angleichen à la même règle que la prod), puis les 5 fichiers tels quels :
après → tout conforme (5/5, 7/7, 4 sondes, parité 0/0, greffes 3 + 6, matrice 1/1/3, anon 0).
Monde faussé (sonde pj02 retirée, greffe verborgen perdue, EXECUTE anon sur kvd_nk_sicht, matrice vidée) → les 4 sortent.

Régénérer : `python3 gen26.py` (utilise gen_ctd.py sur sql/). Rejouer : `node essai.mjs ct26.json pre sql` depuis le dépôt.
