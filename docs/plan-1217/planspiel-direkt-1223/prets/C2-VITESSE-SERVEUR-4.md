# C2-VITESSE-SERVEUR, lot 4 : le point 19 de DEMANDES-CHEF-1223

## b) Index en double : PRÊT · `c2/index-doppelt-1223` @ 07ce2752568 · CONTROLE-OK
**`20261223644000_index_doppelt_weg_1223`** retire 12 index. Chacun est le début exact d'un autre index de la même table, qui répond aux mêmes recherches : même colonnes, même ordre, même tri. C'est vérifié dans le catalogue, pas compté en lectures : un double peut être lu sans être utile. À la pose, un index n'est retiré que si son remplaçant est là et valide ; sinon il reste, avec un avertissement.
- **Le treizième, `bareme_ab_tag_idx`, reste** : son tri est inverse.
- **Gain faible**, non mesuré : une écriture de moins par ligne, surtout sur le plan (`zuweisungen`, `schichten`, `schicht_zeilen`, `plan_bloecke`). La base ne sera pas visiblement plus rapide.
- Banc : 12 partent, rien d'autre ; retour exact. Voisins, Berlin et UTC : 1 rouge, le même sur la base.
- Verrou : chaque table est fermée un instant ; 5 s d'attente au plus, sinon rien n'est posé.
- Contrôle après (0 attendu) :
```sql
select count(*) from pg_indexes where schemaname = 'public' and indexname in ('zuweisungen_schicht_idx','konversationen_baustelle_idx','plan_bloecke_woche_idx','schichten_woche_idx','schicht_zeilen_schicht_idx','schicht_bestaetigungen_woche_idx','bestaetigung_erinnerungen_woche_idx','sakra_kanal_lesungen_nachricht_idx','lohn_stundensaetze_ma_idx','wochenplan_versand_woche_idx','nachtraege_projekt_idx','baustellen_hinweise_woche_idx');
```

## b) Les 56 tables sans usage : je n'en retire aucune
Une table que personne ne lit ne ralentit rien : elle n'occupe que du disque. Treize sont des copies faites avant une migration, donc un chemin de retour. Les effacer ne se rattrape pas et n'accélère pas l'app. Décision : elles restent. SRV3 les a nommées ; leurs tailles viennent de sa lecture G6.

## a) « 1,1 s par écriture de document »
Ce chiffre est celui d'une écriture de la **liste entière** (1 100 fiches, 2,7 Mo). L'app n'écrit pas ainsi d'habitude : `dokument_setzen` écrit une seule fiche.
Au banc, au volume de la production :
| | ms |
|---|---|
| Liste entière, un mot changé | 560 à 760 |
| dont recalcul des 1 100 en-têtes, alors qu'une seule fiche change | environ 300 à 450 |
| Une fiche, par `dokument_setzen` (voie par le texte) | 119 à 137 |

La voie la plus courte, sans le texte, n'a pas pu être jouée jusqu'au bout sur mon banc. **Il me faut W1 et W2** de `docs/plan-1217/compte2/besoins/documents-ecriture-1223-LECTURE.sql` : quelle voie la production prend, et combien elle coûte. Si la liste entière y passe encore souvent, la correction est claire : ne recalculer que les en-têtes des fiches changées.
