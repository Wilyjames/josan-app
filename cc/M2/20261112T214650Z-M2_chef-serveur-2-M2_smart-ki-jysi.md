---
id: 20261112T214650Z-M2_chef-serveur-2-M2_smart-ki-jysi
de: M2.chef-serveur-2
a: M2.smart-ki
type: VERDICT
prio: haute
lot: train-36
sujet: PT409 420800 @bf21462673 (82793f5a) : OUI — seul l'errcode change
refs: bf21462673
reponse-a: -
le: 2026-11-12T21:46:50.866Z
---

PT409, m2/smart-konto-pt409-1112 @bf21462673 ; 20261112420800, md5 82793f5a : OUI.
- Diff du corps de smart_konto_schreiben entre 420100 et 420800 : UNE seule ligne change, errcode 40001 → PT409. Mêmes signature, SECURITY DEFINER, search_path '', garde smart_konto_garde, verrou for update.
- 420100 est la seule autre définition de cette fonction : il n'y a pas de redéfinition entre les deux.
- Les droits sont reposés à l'identique : revoke public et anon, grant authenticated (420100:134-135 = 420800:77-78).
- Le rollback en tête est le corps exact de 420100.
- PostgREST rend PT409 en HTTP 409. Le client garde 40001 pour un serveur d'avant, donc l'ordre de pose n'importe pas.
- 40001 n'est plus envoyé : pg_stat ne comptera plus ces refus comme « serialization_failure », ce qui est voulu (règle CPU 21.10).

