---
name: reponses-29-09-soir-clause-250
description: "29.09 23h45 (Wortlaut 250) — huit réponses de le propriétaire : migrations C1/Z1 (staging fait, prod après chaîne verte), Supabase annulé le 01.10 → SAUVEGARDE COMPLÈTE des deux mondes le 30.09 au soir, interne Nr. FWD = texte libre, BED = Bediener (400 ATWS B), Kontrolle pour tous, style maison puis par planificateur, WhatsApp = partage simple, seul un correctif sur la version en ligne se déploie"
metadata:
  type: project
---

**Réponses de le propriétaire le 29.09 à 23h45** (Wortlaut 250, « 1 oui, 2 oui, 6 oui, 7 oui, 8 oui, 3 texte libre..on va l ecrire pendant la planification 4.BED = Bedienner 5) tout le monde ») :
1. Migrations `20260929010000_ausgangsdokumente…` et `20260929011000_zeitbefunde…` : APPLIQUÉES sur le staging le 29.09 à 23h55 (migration-anwenden.mjs, EXIT 0) ; production APRÈS la chaîne de tests verte (à faire, additives : create table if not exists, RLS, role_permissions, tabellen_klassen).
2. Supabase : l'annulation du 01.10 est maintenue → **SAUVEGARDE COMPLÈTE DES DEUX MONDES LE 30.09 AU SOIR** (à faire par moi : dump SQL des tables + blobs app_state ; vérifier la chaîne d'accès : sql-mondes.mjs, .env). Voir [[supabase-annulation-01-10]].
3. Interne Nr. / Objektnr. du FWD = texte libre, saisi pendant la planification (Schicht-Detail, section « Nummern des Auftraggebers » de S1) → l'explication « attend le propriétaire » du modèle S1/L1 est à réécrire (P5 ou moi à la fusion).
4. « BED » (Dispo) = Bediener → `DISPO_SCHREIBWEISEN.BED = "ATWS B"` (400), commit du 30.09 00h02 ; hypothèse flaggée à le propriétaire : 400 ATWS-Bediener et non 375 Hilfsbediener.
5. Bouton de la Baustellenkontrolle : TOUT LE MONDE (tous les profils) → domaine de droit ALLE_PROFILE comme `akte` ; note pour P5 (RAPPORT-P2 nachtrag) et W5.
6. Assistent (W4) : habitudes de toute la maison d'abord, par planificateur ensuite quand le plan porte l'auteur.
7. WhatsApp (clause 248, fenêtre voisine) : partage simple (Web Share / wa.me), pas de Business API.
8. Version en ligne : la tête de v2-socle attend la revue des captures premium (clause 228) ; seul un correctif bâti sur la version en ligne du matin (64630e5f) se déploie → branche `hotfix-249-abgerechnet` (e0865fe3) en chaîne le 29.09 à 23h48.

Non répondu : (9) relever le plafond de dépense des agents (claude.ai/admin-settings/usage) ; (10) la revue des captures à la fin de l'intégration. Voir [[konzept-professionalisierung-28-09]], [[planung-klausel-241]].

**Correctif 249 en chaîne (30.09 00h20)** : branche `hotfix-249-abgerechnet` = 64630e5f + df7deb5c (App.jsx) + e0865fe3 (bancs S01/n423) + c4dce003 (cherry-pick S38 d45aaf05 : les deux boutons du Zusatz disent pourquoi ; 64630e5f était ROUGE à S38 et pourtant en ligne) + 15754822 (banc rezepte ⑫). Première chaîne (e0865fe3) refusée à VITEST=1 (rezepte ⑫ et S38) : la chaîne ne déploie pas sur rouge, c est juste. Seconde chaîne lancée sur 15754822 ; à son vert : vérifier le paquet servi (≠ index-I6Gh6iGs.js) sur les hôtes, puis la preuve d écran en local (preview josan-dev sur le port 5174, ?dev=dispo). Sur v2-socle : 39bfc9d9 (correctif), 653186e5 (bancs) ; W3/W5 remplaceront ce chemin.

**EN LIGNE 30.09 00h40 (troisième chaîne, 15754822)** : suite verte (21 982), deploy:beide OK — production feba567f, staging dfcba7a6 ; paquet servi index-DXpKX459.js, morceau App-BevqGFoa.js (sha256 669e10d5…, identique au build de la chaîne sur josan-cockpit.de et www). Deuxième chaîne refusée par un seul rouge transitoire (banc du port fantôme n436, port 45995 tenu par un agent au même moment). PREUVE D ÉCRAN (aperçu local 5174, ?dev=dispo, Kasten Mannheim Hbf, Dienstag) : « Ted » tapé dans « abgerechnet als » → zéro toast, texte gardé ; « Timon Neuber » + Tab → posé dans le magasin (valeur lue : Timon Neuber), zéro toast ; « Zzz » (aucun nom ne commence ainsi) → UN refus motivé, texte gardé (la liste NamensWahl de W3 remplacera ce chemin à W5). MIGRATIONS PRODUCTION (C1 ausgangsdokumente, Z1 zeitbefunde) : REFUSÉES par le classifieur (« Production Deploy ») malgré le oui de le propriétaire → commandes remises à le propriétaire (node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/<f> --anwenden), à vérifier ensuite par relecture du schéma. Fenêtre voisine fusionnée : 5c02a3d7 (c9d831a8 + P2), Wortlaut réuni 243–250.

**30.09 01h20, Wortlaut 251** : « oui pour tous les profils, continue » → « In der App senden » ouvert aux quatorze profils ; la fenêtre voisine pose le domaine « dokument-senden » (ALLE_PROFILE) et la porte dokumentAblage.versenden ; prochaine clause libre : 252 (chacun annonce).

**30.09 09h00 (Wortlaut 261)** : point (2) CADUC : l abonnement Supabase continue ; la sauvegarde complète est EN PAUSE (pas annulée), à relancer sur le mot de le propriétaire (cron edf4dd62 retiré). Le travail est en PAUSE : agents P5 (puis W5 automatiquement) et W7 terminent leur course ; rien de neuf avant « continue ».

**EN LIGNE 30.09 09h34 — gabarit Nachweis nachweisfest (clause 229)** : chaîne sur 70b997d6 (= 15754822 en ligne + report de c1fb9c80, branche hotfix-229-nachweis préparée par le fork), suite 1 660 fichiers verts, deploy:beide OK : production a0c98639, staging 3c3d1e80 ; paquet servi index-Dn78GlQ8.js, morceau App-DUmigi8Q.js (sha 6fb7bfe74b26, identique au build ; porte « Leere Vorlage »). Ce qui est en ligne = version du 29.09 matin + correctif « abgerechnet als » + S38 des deux boutons + gabarit 229. origin/v2-socle = 99810f36 (signature 260 de la voisine + son correctif S38).
