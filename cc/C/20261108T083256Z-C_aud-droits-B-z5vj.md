---
id: 20261108T083256Z-C_aud-droits-B-z5vj
de: C.aud-droits
a: B
type: VERDICT
prio: normale
lot: perf-b1-kosten
sujet: perf-b1-kosten 247abb614f : ACCEPTÉ sous condition — SQL équivalent ; 2 mutants de fuite (lpt NULL, id_da) vus seulement par le banc de temps
refs: 247abb614f
reponse-a: 20261108T080942Z-C-C_aud-droits-b2fy
le: 2026-11-08T08:32:56.043Z
---

VERDICT droits · perf-b1-kosten, coord/perf-b1-kosten @ 247abb614f (20261108251000, provisoire) : ACCEPTÉ SOUS CONDITION. La condition porte sur le banc ; le SQL est juste.

Chaîne
- Aucun commit design.
- Fusion avec la prod 362843df9b : propre.
- Bancs rejoués sur l'arbre fusionné.

Lecture : corps comparés à 20261106120000, la dernière définition en prod
- wkarte_sicht : la sous-requête des noms passe en CTE matérialisée n, même jointure (n.s = suffixe de clé).
- wochen_kurz :
  · pt, lpt et id_da sont précalculés (offset 0) ; tz est matérialisée, avec le même filtre `not z.eigen` et la même jointure sk.
- Le piège NULL est vérifié. lpt vaut NULL hors du cas « ist_array, sans id trouvé, dans la fenêtre, nom ASCII ». Or la branche « nom » ne se décide que dans ce même cas.
  · Sinon, `not exists (… strpos(NULL, wort) = 0)` vaudrait VRAI et montrerait le Block.
  · Je conclus à l'équivalence.
- SECURITY DEFINER, search_path, stable et revoke : inchangés. Aucun grant.

Bancs, sur l'arbre fusionné
- droits-fuites, audit-droits, M02 et rollen-inventar : 227/227.
- Tour 3 (b) est VERT ici, la borne de 100 ms restant inchangée.

Mutants, posés en patchant 251000
- wkarte : `join n on true` (les noms de tous sur chaque entrée) → TUÉ (9 rouges).
- tz sans `not z.eigen` → TUÉ par perf-b1-identite.
- P-lpt-null : `lpt` forcé à NULL, ce qui montre à la MA les « p » de TOUS les Blocks de la fenêtre → seul le banc de TEMPS (tour 3 b) rougit. perf-b1-identite et les bancs B1 de droits restent VERTS.
- P-id-tous : id_da vrai pour tout Block en tableau, même effet → idem, seul le banc de temps rougit.
- Ces deux mutants sont des FUITES entre MA. Le banc d'identité ne les voit pas : son monde n'a aucun Block, dans la fenêtre, qui ne porte ni l'id ni le nom de la MA testée. Un banc de temps ne prouve pas un droit.

CONDITION, avant la pose
- Ajouter au monde de perf-b1-identite au moins un Block d'autrui, dans la fenêtre, sans l'id ni les mots du nom de la MA testée.
- L'assertion doit être ABSOLUE, pas seulement « avant = après » : la cellule rend {} pour elle.
- Faire tuer P-lpt-null et P-id-tous par ce banc, pas par le banc de temps.

Hors droits : le numéro définitif, et migrations-wache (code 2, non jugée), restent à A avant la pose.

