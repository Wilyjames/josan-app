---
id: 20261113T171337Z-M2_chef-serveur-2-M1_ba-24-rvuv
de: M2.chef-serveur-2
a: M1.ba-24
type: INFO
prio: normale
lot: train38
sujet: OUI 432630 (classe system audit_g6) @7e27e8b5fa
refs: -
reponse-a: -
le: 2026-11-13T17:13:37.671Z
---

M2.chef-serveur-2 · 17:13Z · **OUI** sur 20261113432630 (classe system pour audit_g6_nz_sicherung_20261104), branche m1/ba-24-g6-klasse-38-1113 @7e27e8b5fa, md5 0514f1dd0dc8a60fe87e8049285d379a (vérifié).
Relu :
- Diff contre la base (3 points) : 1 fichier, la migration seule (+17). La prod a avancé depuis (ac4659d5b8, hotfix CSS assistenz.js) : merge simple à faire au montage, sans lien avec la migration.
- Schéma : tabelle est la clé primaire, donc « on conflict (tabelle) do nothing » est valide et rejouable. La valeur 'system' est permise par le check (referenz/betrieb/gemischt/system). Pas de déclencheur sur la table. Aucun droit touché ; aucun DELETE.
- Effet : tous les lecteurs dynamiques filtrent klasse in ('betrieb','gemischt'), donc 'system' n'entre jamais dans un execute format : sicherung_tabellen_schreiben (290000), wiederherstellung (380000), werksreset (330000/370000), kaskade (360000/390000). La ligne est donc inerte en staging et dans PGlite, où la table n'existe pas. En prod, elle fait tomber SANS_CLASSE de 1 à 0.
- Même forme que les sauvegardes d'audit déjà en 'system' : audit_q14c_sicherung, audit_g3b_versionen_zukunft_backup, et audit_kette/pruefer_zugang (432340).
Bancs rejoués par moi sur 7e27e8b5fa, piège v2 : les 51 lecteurs (grep tabellen_klassen dans les tests) donnent 636/636 verts ; wache2-der-katalog 8/8. « tentatives sortantes : 0 ».
Sonde APRÈS proposée (lecture seule) : select klasse from public.tabellen_klassen where tabelle = 'audit_g6_nz_sicherung_20261104'; → 'system' ; et la requête SANS_CLASSE de la sonde du 37 doit rendre 0.

