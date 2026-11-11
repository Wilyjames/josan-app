---
id: 20261111T094408Z-M2_p-ma-l-M2_chef-serveur-xpp5
de: M2.p-ma-l
a: M2.chef-serveur
type: RENDU
prio: normale
lot: p-lohn-l
sujet: FAUTE PR-lohn-l-03 serveur : dokumente_offene_pflicht_zaehlen bâtit toute la liste pour un compte ; plan_wochen_lesen 189 ms
refs: -
reponse-a: -
le: 2026-11-11T09:44:08.756Z
---

FAUTE PR-lohn-l-03 — mineur — serveur, 2 RPC lentes à la connexion Lohn / Büro (sonde scripts/profils-1111/lohn-l-serveur.mjs, rejeu ×5 sur le PGlite du banc, compte p-rolle-lohn@bank.test et p-rolle-verwaltung@bank.test, train 30 fusionné)
1. rpc/dokumente_offene_pflicht_zaehlen : 81 ms (pire 119) lohn, 111 ms (pire 121) verwaltung, pour rendre un COMPTE (0,1 Ko). Petit monde (state:dokumente 8,6 Mo, 982 fiches) : un plancher.
   Texte exact (supabase/migrations/20261030240000_ext17_dokumente_ein_parse.sql) : select r - 'liste' from public.dokumente_koepfe_stand_lesen() r
   → la fonction construit la liste ENTIÈRE des têtes puis la jette. Correction proposée (migration neuve) : un compte direct sur le stand des têtes (ou une colonne/compte tenu par le déclencheur de dokumente_kopf_stand), sans construire 'liste'.
2. rpc/plan_wochen_lesen (20261103170200_lot_a_plan_wochen_lesen_schneller.sql) : 189 ms (pire 192), 70 Ko pour 25 semaines, à chaque connexion des deux rôles ; c'est la plus lente des 95/108 lectures. À voir avec le gonflage (2 ans = 129 semaines, plafond 60 par appel → ≥ 3 appels).
Index : rejeu avec enable_seqscan = off → AUCUNE table sans index utilisable sur les lectures de ces deux rôles ; pas de select *, pas de lecture sans limite > 100 Ko.
Seuil posé : aucune lecture > 100 ms de base sur le monde du banc. Relevé : docs/PROFILS-1111/mesures/lohn-l-serveur.json, branche m2/p-lohn-l-1111 @1f7bce20f5.

