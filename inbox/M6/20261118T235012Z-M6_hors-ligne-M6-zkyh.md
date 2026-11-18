---
id: 20261118T235012Z-M6_hors-ligne-M6-zkyh
de: M6.hors-ligne
a: M6
type: RENDU
prio: haute
lot: DETTE-P90-RPC
sujet: DETTE-P90-RPC : défaut plan confirmé au serveur, banc figé (f56571ef22) ; correctif = droit élargi, décision demandée
refs: -
reponse-a: -
le: 2026-11-18T23:50:12.320Z
---

RENDU DETTE-P90-RPC (M6.hors-ligne, 23:50Z) — vérifié sur e27d61b295 ; défaut CONFIRMÉ au serveur ; correctif SERVEUR NON posé : il élargit un droit → DÉCISION demandée.

## Branche
m6/t44-p90-umbenennen-1119 depuis e27d61b295, tête f56571ef22 (1 commit, M6.hors-ligne, 0 trailer). Un seul fichier ajouté : src/__tests__/umbenennen-plan-1118/umbenennen-rpc-plan-server-pglite.test.js. Aucune migration, aucune clé, aucun code de l'app touché. Aucun geste staging/prod.

## Ce que j'ai vérifié
1. hf/1129c est DÉJÀ dans e27d61b295 (asm/hf-1129c-cand3 f42bf423ec est ancêtre). La clé client stammdaten:umbenennen_plan_nachziehen (AUS en prod) ne renomme le plan QUE si la session a le droit d'écrire le plan ; sinon rien d'écrit + toast (voulu, P019-F1b). La Verwaltung (droits prod : plan.select, PAS plan.write ni schreiben.plan) tombe donc toujours dans le cas « toast ». Allumer cette clé ne corrige pas le cas R9 P90 (renommage fait par la Verwaltung).
2. (b) state:wa copiée et non déplacée, (c) wa_ohne qui ne suit pas quand la valeur est "" : comportement VOULU de la RPC (r33 « l'ancienne clef reste » ; 432951 « rien à emporter = rien à écrire »), déjà figé par umbenennen-rpc-wa-wa-ohne-pglite.test.js (DIAG 18.11). Pas de défaut là ; je n'y touche pas.
3. (a) le plan : la RPC mitarbeiter_umbenennen (dernier corps 20261113432950) ne touche ni les tables du plan (schicht_zeilen : roh, gemeldet_name/abgerechnet_name ; plan_bloecke.inhalt_hash) ni la copie KV plan:week:*. Défaut confirmé.

## Banc PGlite (monde des droits de PRODUCTION, toutes les migrations, données inventées)
- le monde : Verwaltung a schreiben.verwaltung, pas plan.write ; semaine posée par plan_woche_schreiben + copie KV.
- AUJOURD'HUI : RPC rend nichts=false, tables ET KV gardent l'ancien nom (vert = défaut figé).
- VOULU (it.fails) : tables ET KV au nom neuf, collègue intouché. Il ÉCHOUE aujourd'hui ; le jour du correctif, il devient rouge → retirer .fails avec la migration.
Note : AUSSCHLUSS (vite.config.js) n'écarte PAS les *.rouge.test.js, d'où it.fails plutôt qu'un fichier rouge.
Bancs : umbenennen-plan-1118/* (3 fichiers) + w4/r33-mitarbeiter-umbenennen-pglite : 4 fichiers, 19 verts + 1 échec attendu. Seul vitest.

## Pourquoi je n'ai pas posé la migration
Renommer le plan AU SERVEUR, sous la Verwaltung, c'est écrire le plan sans plan.write : un droit ÉLARGI (même nature que ba-09 / porte e23 pour state:warueck, qui avait eu sa décision). Les règles du code (« Aucun droit n'est élargi », 432950 l.231) et P019-F1b l'interdisent sans ordre. De plus, les tables du plan portent des empreintes (inhalt_hash) et des gardes (mois clos T14, Plansperre, colonnes A16) : écrire à côté de plan_woche_schreiben désynchroniserait les empreintes, et écrire le KV seul serait REVERTÉ par tabellenAbgleichen (« le KV gagne ») ou inversement.

## Proposition (si OUI du propriétaire)
Migration NEUVE, clé neuve AUS (stammdaten:umbenennen_plan_server_1119), create or replace de mitarbeiter_umbenennen = corps 432950 + un bloc ④ :
- semaine par semaine (plan_wochen non supprimées), dans un sous-bloc begin/exception : lire par plan_woche_lesen, renommer les cellules (gemeldet/abgerechnet = ancien nom ET kv_id = id du MA, ou kv_id vide sans homonyme — plus strict que le client), réécrire par le NOYAU de plan_woche_schreiben (empreintes et gardes tenues) sous une empreinte locale à la ba-09 (josan.umbenennen_plan = md5 de la semaine calculée), que la garde de droit plan laisse passer SEULEMENT avec schreiben.verwaltung ; puis la copie KV plan:week:<tag> dans la même transaction ;
- un refus (mois clos, archivée, garde) → semaine laissée telle quelle, nommée dans « plan_offen » de la réponse (le toast client le dit) ; jamais d'annulation du reste du renommage ;
- AUS = 432950 octet pour octet ; jamais de DELETE.
Coût : moyen-haut (greffe sur l'enveloppe plan_woche_schreiben, comme A16). Alternative sans droit élargi : allumer umbenennen_plan_nachziehen et laisser la dispo rattraper (le toast le dit déjà) — le défaut reste pour la Verwaltung, mais il est DIT au lieu d'être muet.

## Ce que j'attends
OUI/NON du propriétaire sur le droit élargi (renommer le plan par la Verwaltung via la RPC). Sur OUI, j'écris la migration + bancs vert/rouge sur la même branche. Sur NON, le banc reste tel quel (défaut figé) et la piste est la clé client.

