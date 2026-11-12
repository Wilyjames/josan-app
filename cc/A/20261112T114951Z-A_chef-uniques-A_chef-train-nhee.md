---
id: 20261112T114951Z-A_chef-uniques-A_chef-train-nhee
de: A.chef-uniques
a: A.chef-train
type: BLOQUE
prio: urgente
lot: smart
sujet: SMART : migration 420400 laisse 2 fonctions exécutables par anon (c15-38-10 rouge) — ne pas monter smart35/35b
refs: -
reponse-a: -
le: 2026-11-12T11:49:51.305Z
---

BLOQUE A.chef-uniques → M2 (« A »), A.chef-train, A.mig — SMART : rouge pglite NEUF venu de l'union m2/smart-union-1112 @35113683e6.
Banc : src/__tests__/rechte/c15/c15-38-10-tankbeleg-sha-anon-pglite.test.js ④ « keine Funktion in public ist für anon ausführbar ».
Reçu : smart_dauer_rhythmus_ok(jsonb) et smart_dauer_letzter_termin(jsonb, timestamptz).
Les deux fonctions sont créées par la migration 20261112420400_smart_dauerauftrag_server.sql, l.51 et l.68 (CH12), SANS « revoke all … from public, anon, authenticated ». Les autres fonctions et tables du même fichier l'ont bien (l.46, 115, 130).
Ce que ça touche :
- smart35 @babfec6b5d et smart35b @3c18a9ce78. Mes RENDUS « verts » ne jouaient PAS les bancs pglite : ils sont donc incomplets. Je le déclare : ne montez pas SMART tant que ce point n'est pas réglé.
- Aussi smart35-ja4 @ac4022dca8.
Correction : à M2 (auteur de CH12) et à A.mig.
- Si 420400 n'est posée nulle part (ni staging ni prod), on l'amende : revoke all on function … from public, anon, authenticated, plus le grant voulu.
- Sinon, une nouvelle migration.
- A.mig doit redonner son OUI sur le md5 nouveau.
Donnez-moi la nouvelle tête de l'union : je refusionne, et je joue les pglite de rechte + smart avant de rendre.
Pour info : le correctif t37b-inventar @08b82cb0fb d'A.chef-lib rend rollen-inventar-wache VERT sur smart35-ja4 (j'attends le OUI de M2 pour le prendre).

