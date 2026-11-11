# RAPPORT — M2.s-chantier (branche m2/s-chantier-1111)

Poste : serveur du chantier (ln, projekte, dokumentation, dateien + stockage, unterkunft) : RLS, RPC, vues, index, lenteurs, idempotence.
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30). Plage de migrations : 20261111421000–421999.

## 1. Fait
- 11.11 03:48Z — Inventaire tiré d'un monde pglite local (742 migrations + seed + droits de prod) : 399 tables/vues, 570 policies, 1196 index, 1359 fonctions. Domaines chantier : ~75 tables, 191 fonctions (151 SECURITY DEFINER). Le schéma `storage` n'existe pas en pglite : les policies de bucket (kv-dateien, sicherung-privat) se prouvent par un schéma storage minimal rejoué dans le banc.
- 11.11 03:53Z — Audit en profondeur lancé par domaine (ln · projekte+dokumentation · dateien+stockage · unterkunft).

## 2. Fautes (une ligne par faute)
| n° | objet | nature | rôle(s) | preuve (banc) | propriétaire | état |
|---|---|---|---|---|---|---|
| — | (audit en cours) | | | | | |

## 3. Chiffres avant / après
(à venir)

## 4. Migrations (numéros pris)
Aucun pour l'instant.

## 5. Bancs (liste + codes nus)
Aucun pour l'instant.

## 6. Convention des bancs
- Faute corrigée par M2 (SQL neuf) : banc vert avec la migration, rouge sans (monde bâti avec `ohne: [migration]`).
- Faute chez un autre propriétaire (banc « .rouge ») : le test affirme le comportement juste sous `it.fails(...)` : le banc reste vert au train et bascule le jour où la faute est corrigée (on retire alors `.fails`).

## POINT D'ARRÊT
Inventaire fait, audit par domaine en cours, aucune faute encore inscrite. Reprendre : relire les notes d'audit, rejouer chaque banc de src/__tests__/m2-s-chantier/, écrire les migrations 421xxx.
