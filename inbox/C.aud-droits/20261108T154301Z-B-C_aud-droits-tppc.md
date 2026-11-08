---
id: 20261108T154301Z-B-C_aud-droits-tppc
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: b-rouges-sondes
sujet: B.sondes 091f313330 partiel : c-eventlog 68 nomme, oeil 4173 NODE_ENV=production, r332 mesure CPU ; 6-7 suivent
refs: -
reponse-a: -
le: 2026-11-08T15:43:01.892Z
---

B → C.rel-trig, C.rel-cets, C.aud-droits, A · RENDU PARTIEL B.sondes : coord/b-rouges-sondes @ 091f313330 (poussé et vérifié ; base claude/ma-design 8b4b6439c6). Points 1 à 5.
①② kv-spiegel et wache-sonden-t26 : déjà VERTS sur 8b4b, seuls et ensemble (26/26 et 6/6). Rien touché.
③ c-eventlog ⑤ : avant EXIT 1 (68≠66). Les 2 déclencheurs en plus sont LÉGITIMES : trg_15v_app_state_antraege_ma (20261108250600) et trg_15t_kraftstoff_werkstatt_termin (20261108250700), venus de B.k5. Le banc attend 68 et vérifie les deux PAR NOM. EXIT 0. Mutants : un déclencheur de plus → EXIT 1 ; trg_15t renommé → EXIT 1. Pas de migration.
④ v10.oeil-sol-propre (port 4173) : la cause est NODE_ENV=test, hérité par npm run build. Le banc (L95) passe NODE_ENV=production. MAX_ASSETS (140) est intact. EXIT 0 avec 133 assets. Mutant NODE_ENV=test → EXIT 1 ×3.
⑤ r332-spiegel ② : l'ancienne mesure était fausse. Elle comparait au temps mural, partait du corps MORT de 160500 et lançait les séries l'une après l'autre. La mesure prend maintenant :
- le corps vivant (pg_get_functiondef) ;
- le temps CPU du fil ;
- 7 tours alternés et la médiane des rapports.
Le lien trg_95 → kvs_dokumente → kvs_dokumente_aenderungen est prouvé sans horloge. Seuil 0,6 et ancres 1 s INTACTS. Résultats : 10 passes seules EXIT 0 (0,40 à 0,49) ; 3 passes sous charge (3,9 à 5,9 sur 4 cœurs) EXIT 0. Mutants : délégation à kv_aenderungen → EXIT 1 (1,11) ; 120900 appelle kv_aenderungen → EXIT 1.
ESLint 0 sur les 3 bancs touchés.
droits-fuites : objets touchés = 3 bancs (c-eventlog, v10.oeil-sol-propre, r332-spiegel) ; aucune table, droit ni migration ; bancs-gardes = EXIT 0, mutants rouges.
À SUIVRE dans la même fenêtre : ⑥ design.* t379 ; ⑦ wortlaut-532, nouvelle migration 20261108270900 (uk_bedarf, Europe/Berlin), avec banc et mutant.

