# ÉTAT DU NOUVEAU COORDINATEUR (session_016ocQJaH35WqXWHrxctauHm) — tenu au fil de l'eau

Dernière mise à jour : 09.11, 16:50Z.

## TRAIN 31 EN PROD — 11.11 ~11:35Z (geste de A, délégation de Wilfrid)
- coord/train-ecrans-5 @40295b7045, manifeste @d39850566f ; deploy:beide ; 3 URL : index-CNAZMg-a.js.
- Migrations posées (staging puis prod, code 0, relues) : 20261111309000, 310000, 400200 (AUS), 410000, 421000 (S-KOMM-01, AUS). Manifeste vergleich 0 ; hors prod : 030100 (jamais), 106200 (ce soir 19:00Z).
- Interrupteurs : tous AUS. stammdaten.schreiben_ohne_plan (400200) et sakra:empfaenger_nur (421000) : rien ne change tant que Wilfrid n'a pas décidé / preuve staging + fiche de retour.
- Retirés au 32 : lot-h, rev-fuhrpark, l-woche, r28, s-realtime, c-antraege w2, rev-rechte, s-komm, s-index, u-app2, rev-notifications, rev-todo, rev-verlauf, rev-ln, lot-d, rev-ma-design.
- En cours : HOTFIX écrans/tablettes/iPad (ordre de Wilfrid 10:16Z) — A.hotfix-bureau (jetons App.jsx + styles.js), A.hotfix-ma (RENDU 2 accepté @f35e295b81) → express 31b.

## ÉTAT 09.11, 16:50Z (le plus récent ; les sections plus bas sont l'historique)
- PROD = train 7 : coord/train-ecrans-5 @16faa680c9, index NoCbOHpm (3 URL). Migrations prod jusqu'à 20261109110700 ; ausstehend = 20261105030100 seule.
- Train 8 en banc (tr8 @6a1430fe0c) : komm-12 7c5f4a1c0b (Postfach natif + tablettes), fuhrpark-suche 387cacc8aa, suche-module 0fa8db22ec (L1-L4), b/oracle-durchfuehrung c9d82306a6. Chaîne 0, portes 0/0, build 0.
- Train 9 prévu : suche-module L5/L2b/L6/reprise (701289301f+), B cs4n L1+L2 (b/kraftstoff-mehrtage-0911, C relit), B rmh0 L1 (b/stunden-min8-0911 @afce176f80).
- Sessions : KOMM-12 (attente train 8), FUHRPARK-SUCHE (attente), SUCHE-MODULE-3 session_016ocQJYvjRNuRNHt8soGG1B (Postfach/Datencenter/Disposition), MA-13 inactive.
- Questions ouvertes à Wilfrid : minimum 8 h dès 09.11 ou 01.11 ? Ist 6 h saisi par le Lohn-Manager : afficher 6 h (choix A) ou 8 h ?
- Réservés : 110600, 110900 (B). 110800 rendu.

## Prod
- PROD = coord/hotfix-accueil 6683a75aa / index-DhkYWZeA.js (07.11 ~19:30Z) : team_gruppen déployé (203200, K3 conforme ; droit schreiben.chat_gruppen semé pour 4 rôles, confirmé par A). Tous les designs MA v22 et Team v39 sont en prod, sauf Team étapes 6 (Posteingang) et 7 (lancées chez B.dispo). Sondages, vocaux, statut et Anforderungen avec Frist attendent Wilfrid. Avant : train 26, team-3css. 030100 reste hors prod.
- ORDRES WILFRID 14:40Z : chaque design passe en hotfix dès qu'il est ACCEPTÉ ; tous les designs doivent être responsive (condition d'acceptation). B.design a un compte test en prod (règle levée pour elle seule).
- TRAIN 27 : à ouvrir sur la base bfc4d101c (R3 koord + lots à venir).
- TRAIN 26 en file : ANC1 fc740eeb3, kv-droits 656c46b32, notif-audit2 80d30c328 + notif-mineurs 54142669a (120200) ACCEPTÉS ; gf a21aec857 RÉSERVÉ ; R3 koord chez A.rel-droits.
- Suite du 07.11 : 05:47Z hotfix Schicht visible (220b6a87b) → 07:5xZ TRAIN 24 (k3/deploy-t24d 39f14f7cc, 33 migrations staging puis prod, Notschalter erinnerung_server aus→an, contrôles K3 39/39) → Plan senden copie (0ecc9f0af + 20261107138000) → logo statique (95a8ff9bf) → team-chat phase 1 (1636d2d35).
- Retours arrière : 52b8e99e5 / index-BlNwI3fN.js ; bfc4d101c / index-Dr8HZhw2.js ; f2a838958 / index-DAd2ZNzO.js ; 774373f68 / index-BRO9WDfj.js ; ce40e5344 / index-ELOfVZSB.js ; e811a0745 / index-CVL03v5U.js ; 06dcb1acc / index-D7E7jO6M.js ; 0e3789982 / index-DBt8hdRQ.js ; 98b2f5e33 / index-DiuB-O4v.js ; fa50f0de3 / index-CI1yk5ba.js ; a9295e063 / index-DbE0wg8W.js ; 95a8ff9bf / index-Dk2sNwJg.js ; 50fb3c38f / index-CspYiJu0.js ; 39f14f7cc / index-4u6smYoC.js ; 220b6a87b / index-C6ZscgFX.js.
- Rappels MA serveur RALLUMÉS (décision Wilfrid), premier passage 08.11 07:23 Berlin, 1 cloche estimée.
- En cours : train 25 (A.t24, k3/deploy-t25) ; vague 1-2 du plan d'origine LAUF 4 (B) ; team-chat phase 2 (T2-a lancé ; 4 questions chez Wilfrid).

## Données de prod écrites (nouveau coordinateur)
| Outil | Heure (UTC) | Photo | Résultat |
|---|---|---|---|
| R6 staging | 18:20 | backup:daten-reparatur:r6:2026-11-06T18-20-16-996Z | 21 traces recopiées, --pruefen 0 écart |
| R6 prod | 18:22 | backup:daten-reparatur:r6:2026-11-06T18-22-32-915Z | 14 traces recopiées, --pruefen 0 écart, nouvel essai à blanc = 0 (idempotent) ; verrou remis à false (jamais commité) |

## Délégation élargie (Wilfrid, 06.11 ~20:20)
« tranche tout selon ton vorschlag ne me demande plus rien… ce qui doit aller en production va en production… tu as mon autorisation pour tout déploiement ». Le coordinateur tranche et déploie seul (staging avant prod, relecture acceptée, curl des 3 URL, retour arrière noté).

## Décisions prises depuis la bascule
- 19:55 · Wilfrid : clause 548 LEVÉE, flotte en claude-opus-5-5 ; Wilfrid change à la main le modèle des sessions déjà ouvertes.
- 20:05 · hotfix Schicht = PRIORITÉ 1 ; audit des fonctions disparues = PRIORITÉ 2 ; chantiers serveur lancés tout de suite (ordre de Wilfrid).
- 20:15 · Wilfrid : passé jamais envoyé = variante (b) (visible en lecture seule, jamais bestätigbar ; strict dès la semaine en cours). Bouton unique « Wochenplan bestätigen » ; après un update, il ne confirme QUE l'update.
- 20:10 · Wilfrid (via l'audit) : vérification de l'Ist par la Dispo GARDÉE ; reprise manuelle des suppressions GARDÉE.
- 20:07 · Wilfrid (via la fenêtre d'audit) : le geste de la semaine s'appelle « Wochenplan bestätigen » (remplace 0b60cc9f6 du 03.11) → transmis au hotfix (point D).
- dispoteam-modern : garde serveur state:dispomsgs = lot de suite, au-dessus de la tête relue, après verdict ; migration 20261106150400 réservée.
- hygiène base : point 10 (divergenz_marken restreint à admin/master + droit diagnose) ACCORDÉ sous condition de preuve qu'aucun écran/RPC d'un autre rôle n'en dépend ; fichier 20260912155000 repris par ce lot ; 150300/150310 (copie archiv.* md5) et 150320 (marquage) accordés, purge à blanc seulement.

## Migrations réservées (aucune posée)
120000–120500 droits-fuites · 120600 et 150200 ma-erreichbarkeit · 140000, 140100, 150050, 150100 dispoteam-modern · 140200 anrufen · 150000 K3 wiedervorlage · 150300–150349 hygiène base · 150350–150399 rappels-push · 150400 dispoteam (garde dispomsgs). Prochain libre : 20261106150500.

## Sessions (toutes avec pour coordinateur session_016ocQJaH35WqXWHrxctauHm)
| Lot | Session | Branche | État |
|---|---|---|---|
| K3 | session_016ocQJY295s3w76JqMDAGtv | k3/* | file §9 de lots/k3.md ; attend K3-t3 |
| dispoteam-modern | session_016ocQJYBn2TR7o9pRqGVfok | coord/dispoteam-modern | RENDU FINAL cf745b585 (vérifié), en relecture |
| droits-fuites | session_016ocQJbqdfTHwR2rt5HfiTy | coord/droits-fuites | finit T3 |
| anrufen-glocke | session_016ocQJbeNkd75MUyLspk1d5 | coord/anrufen-glocke | T2 accepté ; T3 935734250 à relire |
| H2-bis | session_016ocQJa7rRhAK3XnEk2q5LX | coord/h2-bis | T7 en relecture |
| ma-erreichbarkeit | session_016ocQJbrDtN4vZet3AEwmhf | coord/ma-erreichbarkeit | RENDU T8 1b37d2c48 (vérifié), en relecture |
| okt | session_016ocQJXqHyNpqxUxZ1nD9gb | coord/okt-umschluesseln | T3 en relecture |
| serene-H3 | session_016ocQJZpvTU7pHkiAcDotoW | claude/serene-cray-0ys45e | tour 5 |
| rouges-charge | session_016ocQJZtPYz2VMJFVN2ceEe | coord/rouges-charge | points 3, 4, 6 |
| HOTFIX Schicht (prio 1) | session_016ocQJcUQkmwy8C95j7zxxu | coord/hotfix-schicht | jetons App.jsx et requête RO à venir |
| AUDIT fonctions (prio 2) | session_016ocQJaAVC5B7SJxvPmRGxV | coord/audit-fonctions | en cours |
| lenteur | session_016ocQJZs6RutCVnCxQ4gSQi | coord/lenteur | plan chiffré attendu |
| hygiène base | session_016ocQJXpkyZK8Arx4r3rh7q | coord/hygiene-base | plan reçu, mesures M5–M11 rendues |
| rappels + push | session_016ocQJY37Na6BVX9ytVibWT | coord/rappels-push | plan attendu |

## Relectures en vol (sessions)
| Objet | Session | Preuve attendue |
|---|---|---|
| K3-t3 (7 branches) | session_016ocQJaQ9TpcEvwkHgvPupu | coord/preuves-k3-t3 |
| H2-bis T7 | session_016ocQJcR17Yee3r879qh2pp | coord/preuves-h2b-t3 PREUVE-T7 |
| okt R6 T3 | session_016ocQJZCiqmT6TTr9gcnKfh | coord/preuves-r6 PREUVE-R6-T3 |
| dispoteam-modern final | session_016ocQJYY8NpSCDrtuYVuTqo | coord/preuves-dt-final |
| ma-erreichbarkeit T8 | session_016ocQJZBF3SaVvPqtyg6HxG | coord/preuves-mae-t4 PREUVE-T8 |
| anrufen T3 | session_016ocQJbuijUcarjZk8w8ApH | coord/preuves-anrufen PREUVE-B3 |
File : k3/mineurs (6d457f613 + commit drole à venir) ; droits-fuites T3, hotfix, rouges-charge à leur RENDU.

## Règle de Wilfrid (06.11 ~20:15)
Aucune fenêtre ne reste sans étape suivante jusqu'à son but ; une fenêtre qui a atteint son but et ne sert plus est ARCHIVÉE.

## Travaux parallèles donnés pendant les relectures (têtes relues gelées)
- okt → lot « maId dans ist » (coord/ist-maid, depuis 0da52d588 ; outil de réparation préparé, non joué).
- anrufen → portee() qui tronque en silence (coord/portee-troncature).
- H2-bis → plan + bancs rouges des défauts gate-sweep §13.8 points 1-4, 6, 8 (coord/h2-ter depuis 4aeeb0f2c).
- ma-erreichbarkeit → kit de pose 120600/150200 (coord/mae-pose).
- dispoteam-modern → kit de pose 140000/140100/150050/150100 (coord/dispoteam-pose) + bancs rouges de la garde dispomsgs (coord/dispomsgs-garde).

## Mesures prod (lecture seule) du 06.11 ~19:10
- S1 EIN en prod (s1_lesen, s1_schreiben, e16 = true ; 11 lignes lesematrix S1) : les MA ne lisent pas state:dispomsgs.
- Push : chaîne serveur OK (push-uhr chaque minute, 0 erreur http/1 h) ; abonnés disposition 2/29, mitarbeiter 5/82 ; 7 jours : 1451 ohne_abo, 36 gesendet.
- Décisions : K3 autorisé à ajouter drole:"master" à 2 appels de JOSAN-V2-R15-S066-8-ketten.test.js (sous conditions a–d) ; rappels-push R2 oui, R3 non ; conflit PushEinladung.jsx (mae × dispoteam) résolu au train 22 par K3 en gardant les deux.

## À rejouer par moi
- M8 hygiène (plan:praesenz) dans 24 h (delta des versions).
- Comptage « Schichten de la semaine en cours sans state:wa » dès que le hotfix m'envoie la requête.

## Mise à jour 06.11 18:28Z
- Relecture K3-t3 archivée ; verdicts transmis à K3 (4 acceptées → train 22 ; ecrans-2, fn-retours, fn-assistent rejetées M3/M1/M2).
- Décisions : mae option (a) state:wa_ohne, migration 20261106150500 ; serene : garde werksReset incluse au tour 5 ; lenteur : 15 jetons d'import accordés ; rappels-push : P2/P3/P4 (150350) + relance de l'invite approuvées, client après train 22.
- Mesures prod (lecture seule) : M5 parité kv/tables 0 écart sur 6 domaines ; D2 527/527, 0 écart, kv_spiegel.dokumente=an ; abonnés push : dispo 2/14, ma 5/81, invite du 03.11 ≈ sans effet.
- Relecture hygiène base lancée : session_016ocQJZhKZ9zhhPmE2ELhWT → coord/preuves-hygiene.
- Prochain n° de migration libre : 20261106150600.

## Veille 06.11 18:45Z
- Prod/www/staging : index-CQvIsAM2.js (0da52d588), inchangé.
- Verdicts depuis 18:28Z :
  - ACCEPTÉS : anrufen T3 935734250 ; mae T8 1b37d2c48 ; hygiène 5b3d92f69 (Majeur 150320 taille à corriger avant pose) ; portee-troncature a4f8dd779.
  - REJETÉS : dispoteam final cf745b585 (MJ-A nom brut push, MJ-B broadcast canal privé) ; k3/mineurs 98b4c7048 (B-1 s3-kette, M-1) ; H2-bis T7 4aeeb0f2c (MA-1 chunk hors ligne, MA-2 conflit OfflineLeiste) ; lenteur d27525c96 (M-1, corrigé depuis).
- Train 22 = 0da52d588 + glocke 935734250 (140200 avant) + fn-datencenter e40076eb6 + rouges 974376f61 + fin-telefon aab9a5d7f + wiedervorlage-geteilt ed751c4b7 (150000 avant). K3 prépare k3/deploy-t22, et je pose et déploie.
- Migration 140300 réservée à anrufen (glocke deux masques), à poser juste après 120500, dans la même session, au train droits-fuites.
- Relectures en vol :
  - droits-fuites T3 + kit + 140300 (016ocQJYLUebx8BsuPDvKh4f) ;
  - R8 (016ocQJZQkA7831GPFTce4ZP) ;
  - okt R6 T4 (016ocQJapM1BQB8QL2KQccHT) ;
  - lenteur T2 jusqu'à ce033e354 (016ocQJbdhZshvNt4tD5Soz8) ;
  - rappels P3/P4 (016ocQJanZ6XFGghqFNB6gjB) ;
  - kit hygiène (016ocQJZhKZ9zhhPmE2ELhWT).
- Mesures prod (lecture seule) :
  - R8 : 16 comptes test actifs, --erwartet=14 ;
  - ist-maid : 106/106 sûres ;
  - state:msgs 483 Ko, 229 doublons (67 Ko) ;
  - 3 déclencheurs eventlog de niveau instruction ;
  - 474 avis sur 1347 vont à des comptes test.
- Décisions :
  - jetons App.jsx 490/2050 (okt), 4434 (K3), 13 lignes d'import (lenteur) ;
  - 150400 OHNE_ENV c15-e16 ;
  - 5a lenteur avec state:msgs_archiv ; A-a retiré à hygiène ; 5b et A-b reportés.
- RÈGLE : après chaque create_session, envoyer un send_message « démarre maintenant ».
- Prochain numéro de migration libre : 20261106150600.

## TRAIN 22 DÉPLOYÉ — 06.11 19:02Z
- PROD = k3/deploy-t22 a1f95e4a4 (0da52d588 + glocke 935734250 + fn-datencenter e40076eb6 + rouges 974376f61 + fin-telefon aab9a5d7f + wiedervorlage-geteilt ed751c4b7 + artefacts), index-dIZAETRB.js servi sur josan-cockpit.de, www et staging.
- Migrations posées : 20261106140200 et 20261106150000, staging (rejeu ×2), puis prod ; registre relu.
- Retour arrière : 0da52d588 / index-CQvIsAM2.js. Les deux migrations restent : posées avant le client, elles sont sans effet sur l'ancien.
- R8 joué : staging 13 comptes (18:46Z), prod 14 comptes (18:54Z), --pruefen 0 écart, retour --zurueck=2026-11-06T18-54-01-771Z.
- RÈGLE : tout prompt de nouvelle fenêtre dit « clause 548 levée, opus-5-5 autorisé », et n'est envoyé qu'une fois la fenêtre connectée.

## 19:33Z — NOUVELLES FENÊTRES : POURQUOI ELLES BLOQUENT, ET LA RÈGLE
- Cause mesurée : le hook SessionStart fait `git fetch --unshallow` sur le clone superficiel (50 commits) et dure ~4 min (hooks_init 238 s). Pendant ce temps, la fenêtre a l'air bloquée : un send_message envoyé avant l'événement system « init » reste en file et n'est traité qu'après le hook (vérifié 19:29Z sur deux fenêtres). Il n'est pas perdu, mais la fenêtre ne fait rien pendant ~4 min. « connected + idle » ne veut pas dire « prête ».
- Règle :
  1. create_session avec `clone_depth` très grand (ex. 100000). Le clone n'est alors plus superficiel et le hook saute l'unshallow.
  2. Attendre l'événement system subtype « init » dans list_events.
  3. Alors seulement, send_message avec le prompt complet (ligne clause 548 en tête).
  4. Vérifier par list_events qu'un message user puis un message assistant apparaissent. Ne pas renvoyer le prompt avant « init » : ce serait un doublon.

## 19:55Z — RÈGLE « VITESSE » (ordre de Wilfrid : « optimiser les relectures et les tests… trop de temps perdu »)
RELECTURES
1. Une contre-relecture ne lit QUE le delta (base..tête). Elle rejoue seulement les sondes qui avaient trouvé le défaut, et 3 à 6 mutants ciblés au maximum. Pas de nouvelle exploration.
2. Le même relecteur garde le lot jusqu'au verdict final : il a déjà le contexte. On n'ouvre jamais une nouvelle fenêtre pour une contre-relecture.
3. Durée cible : 20 min pour une contre-relecture, 40 min pour une première relecture. Au-delà, on rend ce qu'on a.
4. Un MINEUR ne bloque jamais. Verdict « ACCEPTÉ avec mineurs ». Les mineurs se corrigent dans le lot suivant, sans contre-relecture, sauf s'ils touchent du SQL de droits ou de la paie.
5. merge-tree seulement contre la prod actuelle et les branches qui touchent les MÊMES fichiers.
TESTS
6. Un lot ou un relecteur ne lance JAMAIS la suite entière. Il lance : les bancs du lot, plus les fichiers de test qui importent les fichiers touchés (voisins directs).
7. La suite entière tourne UNE fois, au train, en 4 morceaux (--shard) en parallèle.
8. Portes (liens, refus), ESLint sur les fichiers touchés, build : une fois par RENDU, pas à chaque commit.

## 07.11 20:50Z — MA-App (ordre Wilfrid : complète, tout vert, responsive, hotfix)
- Prod : a19e46998 / index-j4O9ipdZ.js (ln-grund-angleich + MA L1 Tank).
- Maquette de référence : maquettes/ma-mitarbeiter-app.html et team.html#ma (zip de Wilfrid). Inventaire : maquettes/INVENTAIRE-MA.md.
- Partage :
  - fenêtre MA (session_016ocQJakiiJuteVMSu4khto, claude/ma-cablage) : Heute, Tank, barre, en-tête, FG de la Schicht ;
  - B.k4 : MaFuerDich + Team MA ;
  - B.dispo : Stunden v5, 6 rouges prod (coord/hotfix-3-rouges) ;
  - B.ma3 : Material, photos, démo Schichten ;
  - B.ma2 : sondages, vocaux, statut (220000-221999).
- L2 Heute rejeté (clé du check-in), corrigé avec L3. Dispo côté Team : EN PAUSE (refonte Wilfrid).

## 07.11 21:46Z
- Prod : d844b54b3 / index-BM7uZnDh.js (Tank + Material v22).
- 20261107100300 (kv_paritaet v2, f28260fb7) posée en STAGING ; la prod attend l'ordre de Wilfrid (refus du classifieur).
- Tête finale de la fenêtre MA attendue vers 22:15Z : L2 + L3 + k4-1 99f0b4447 + démo 22bccdd696.
- ma-chat-plus 9b0b65c98 tenu jusqu'à confirmation de Wilfrid.

## 07.11 22:56Z
- Prod : 680bd30511 / index-D91yuhcq.js. Elle contient Tank, Material v22, Für dich (Team et Heute), Heute complet, la barre, l'en-tête, la FG de la Schicht, les rouges T1 et 100300.
- En cours :
  - MA-2 (session_016ocQJZXK3GZJaTX8pCZXiu) : claude/ma-cablage-2 (Zur Unterschrift, Arbeit & Sicherung, Ersteinrichtung, panneau, Neu in Team, frise Tank), qui doit fusionner 680bd30511 puis aller à C.rel-k4 ;
  - B.k4 : Plan P1/P2/P3 et Gesendet ;
  - B.k7 : Tausch, 8e type, avec validation par la Dispo ;
  - B.k5 : Sakra, groupes, Brett, plus une fenêtre pour les cartes à faire ;
  - B.k6 : héros et recherche ;
  - B.dispo : Stunden v5 ;
  - B.ma2 : chat-plus (Wilfrid a dit OUI) ;
  - B.ma3 : rouges T2.
- Décisions de Wilfrid encore attendues : m-L1 (Ausfall), conservation des vocaux, S5/S6.

## 07.11 23:50Z
- Prod : 52cdafb160 / index-D91yuhcq.js.
- PRÊTS, en attente d'un ordre explicite de Wilfrid (le classifieur refuse sinon) :
  - chat-plus 3f75cbe94 : ses 4 migrations sont posées en staging ;
  - Plan 1f32b8dd49 + Gesendet 51a77dea8 : fusionnés en local dans wt-hf (8cf07495e6), verts, pas encore poussés.
- Stunden v5 renvoyé : rouge W3b (le vert en thème sombre).
- Chez C : ma-cablage-2 346fb3a922, B.k5 d48e0813a8, B.k6, Termin t-4, aufgabe_geben 513833dcf0. Tausch UI à corriger.

## 08.11 00:55Z
- Prod : fa52d75a50 / index-DY89pHVT.js (paquet MA).
- En local wt-hf, non poussé : k4 1d6df2129e (viewAs du segment Team Für dich) et kontrollen 676b73cdad. Ils attendent l ordre de Wilfrid, car le paquet contient aussi la pose de 200000 (Tausch).
- KOMM-3 (session_016ocQJYn4392US7BLaye1jD) : Anträge reste, puis KOMM-2 (a).
- B : la fuite viewAs de chat-plus (en prod) est en priorité absolue chez B.ma2 ; la part serveur team-app utilise la plage 240000.
- Décisions attendues de Wilfrid : #14, #48, Bearbeiten.

## 02:46Z, 08.11 : PAUSE MAQUETTE (ordre de Wilfrid, 02:13Z)
- Prod : d74040e7a0 / index-DLsWq6Vf.js. Elle sert sur les 3 URL.
- Toutes les fenêtres maquette sont en pause, et ne reprennent qu'au signal de Wilfrid :
  - côté A : MA-DESIGN-1b session_016ocQJXfnjAiFHTAGUfzv1Y, MA-DESIGN-2b session_016ocQJYjP3XRH3ybaqJXdDg, KOMM-DESIGN-2 session_016ocQJXx9DzLoaYrSSMtix9 ;
  - B1, B2, B3, C1, C2.
- RÉFÉRENCE MA = PALETTE (maquettes/palette) :
  - ecrans/ : 9 téléphones et 6 bureau, découpés, seule source de captures ;
  - files/ : jetons et composants mx- sous .maapp, INTEGRATION.md.
- Prototype MA retiré (ordre de Wilfrid, 177b3409cb).
- Carte des interactions : cmp/INTERACTIONS.md.
- Décisions attendues de Wilfrid :
  - .mx-side bureau (A ou B) ;
  - D1-D11, #14, Bearbeiten ;
  - onglet d'ouverture.
  La proposition d'un autre assistant n'a PAS été validée (« faux »).
- À demander à B : son accord pour optional.css.

- 02:48Z : DÉCISION Wilfrid .mx-side = A : sur bureau, la MA-App prend le menu de la palette (dk-*).

## DÉCISIONS DE WILFRID (08.11, 02:50Z) pour la carte cmp/INTERACTIONS.md
- D1 A, D2 A, D3 A, D5 B (Verwaltung), D7 A, D9 A, D10 A.
- D11 : a oui, b non, c oui, d oui.
- #14 A ; Bearbeiten : non.
- Menu de gauche sur bureau : .mx-side repris (A).
- Onglet d ouverture : EN ATTENTE.
- Onglet d ouverture : PLAN, comme aujourd hui (Wilfrid, 02:51Z). MA_START_REITER="plan" reste inchangé.

## Point 04:52Z (08.11) — A
- WILFRID ABSENT depuis 04:33Z : « décide et tranche tout selon ta volonté ». A tranche ; règles inchangées.
- PROD = 1e070f0f67 / index-CNiovkcy.js (inchangée). STAGING : client index-Dd-rRb8z.js (3b406fa50c) ; SQL staging = + 210000, 220300, 220400, 240000-240400, 250300 (coord/hotfix-accueil 01538b559b, cherry-pick fe70f187c5).
- Pose PROD des 9 migrations REFUSÉE deux fois par le classifieur (03:57Z, 04:46Z) malgré la délégation → attend la phrase explicite de Wilfrid : « pose les 9 migrations en prod et déploie ». Ne pas contourner.
- Paquet suivant (staging) : MJ-S2 isolé (B.ma2), 240500/260200/260300 59ea970984 ACCEPTÉ, 260400 fuite dispo_gruppe_lesen (B.k7, à relire — FUITE PROD : messages retirés servis), 260100 b723ab0ec1, 250100/250200 a8eb0672c5, mtfoto 860a8dbc83.
- f2669f4dee (coord/ma-chat-termin) NE PAS fusionner : embarque claude/ma-design.
- Écrans MA (palette maquettes/palette, porte = bandes 120 px + --tolerance 3, coque entière, < 5 % + œil Wilfrid) :
  - Coque A1 claude/ma-design 3869d1c000 (+ B2 cf24edc4bc et paletteVersen 69782f1402 à fusionner) ; Heute vor 4,74 / läuft 4,37 ✓ (montrés à Wilfrid).
  - Plan/Stunden A2 claude/ma-design-2 adda30ff46 : banc coquille-app-schichtkarte rouge (ligne LN) à rétablir.
  - Profil C1 f06b67c5cb ACCEPTÉ (montré). Barre B2 cf24edc4bc ACCEPTÉ. Einreichen C2 en cours (T1). Team MA B1-r2 : REJETÉ 4 Majeurs, jeton suspendu. Tank/Material B3 en cours.
- KOMM : KOMM-DESIGN-4 session_016ocQJXpiVV2fN7zvy3Aysb (palette Team, porte rouge 7–28 %).
- Fenêtres A : MA-DESIGN-1b session_016ocQJXfnjAiFHTAGUfzv1Y, MA-DESIGN-2b session_016ocQJYjP3XRH3ybaqJXdDg, KOMM-DESIGN-4.

## Point 05:58Z (08.11) — A
- PROD = coord/hotfix-accueil 01538b559b / index-Dd-rRb8z.js : les 9 migrations sont posées vers 05:38Z, sur la phrase de Wilfrid.
- STAGING = ed3ae15da2 / index-CRq2VG6e.js. Il contient 9d16524786 et MJ-S2 58c97240ed.
  - 7 migrations sont posées en staging mais pas encore en prod : 240500, 250100, 250200, 260100, 260200, 260300, 260400. La 260400 corrige la fuite dispo_gruppe_lesen.
  - Elles attendent la phrase de Wilfrid : « pose les 7 migrations en prod et déploie ».
- ARCHIVAGE (ordre de Wilfrid « coordone tout tes fenetres et les autres comptes… ») :
  - A a archivé MA-2, A.sante, A.t24 et K3.
  - B a archivé B2, B.k7-r, B1-r3 (→ B1-r4), B.ma2 et B.css-w. Les 16 commits de B.css-w (design/css-seite-fuer-seite, a06b9cc63e) sont sur le PC de Wilfrid et ne sont pas poussés.
  - La réponse de C est attendue (ibkh).
- Fenêtres actives :
  - A : MA-DESIGN-1b, MA-DESIGN-2b, KOMM-DESIGN-7 session_016ocQJcGzQWcyRcBYUqsEKj (KOMM-6 recyclée 07:29Z) ;
  - B : B1-r4, B3, B.k5, B.k7-s, B.dispo, B.ma3.
- Revues :
  - coque 1b f34eb327dd À REPRENDRE (C.rel-k4 7t4n/psfi) : viewAs MaKopfTor, Chat sur sa ligne, seed, cloche ronde. Consignes données à 1b.
  - 2b 410d2a6bc3 : passage complet annoncé (yos8).
  - KOMM b696dcdf02 (seuil 389 px) : en revue (yos8).
  - B2 eb4c056640, MJ-V4 et B2 T5 : ACCEPTÉS.
- Correctif prod KopfZeile viewAs confié à B (r37p), branche depuis ed3ae15da2.
- Jeton B.dispo Saldo/Wochenplan accordé.

## 05:56Z (08.11) — PROD = STAGING
- Wilfrid a dit : « pose les 7 migrations en prod et déploie ». C'est fait : 240500, 250100, 250200, 260100, 260200, 260300 et 260400 sont posées.
- Code : ed3ae15da2. Bundle servi sur les 3 URL : index-CRq2VG6e.js.
- Manifeste à 679. 030100 est la seule migration encore en attente (hors prod, voulu).
- La tête de hotfix-accueil est 773e16f301 : c'est la base serveur.

## 06:07Z (08.11) — ORDRE « tt doit etre corriger »
- La liste des « écarts acceptés » est ANNULÉE. Voir docs/CONSIGNE-TOUT-CORRIGER.md.
- Porte : mesure brute, sans masque.
- Une seule exception : les cibles tactiles de 44 px.

## 06:37Z — staging 9f5a2c069c / index-CVzVdbxl.js (design-css). rouges-t4 retenu (⑤ ma-chat-termin). KOMM-6 session_016ocQJbLNn5pMLfvCbLNeSv.

## Veille 06:55Z (08.11)
- PROD = ed3ae15da2 / index-CRq2VG6e.js.
- STAGING = 9f5a2c069c / index-CVzVdbxl.js (design-css).
- hotfix-accueil = d688057d78 (+ r3638, banc seul).
- Heute 1b 471f0f9266, brut : vor 6,63 · läuft 6,67 · nach 9,19 · frei 10,28.
- Stunden 2b 8eb8710914 : REJET charte (fontSize en px). Rien d'autre : moins de 5 % hors coque, « Geplant » signé A.
- Plan : 6,17 % (coque).
- KOMM-6 : avatars, Kopfleiste, seed ; API KOMM relayée.
- Serveur :
  - 250500 : bancs à compléter.
  - 250600 : en revue.
  - KOMM paquet 1 ACCEPTÉ, paquet 2 en revue.
  - KopfZeile 6f13c44ce5 en revue.
  - 250700 Inspektion, 250800 uk-bedarf et 250900 KA-Nummer chez B.k5.
- Retenu : rouges-t4, à cause du banc ⑤ de ma-chat-termin.

## 07:31Z : STAGING 162c6977e6 / index-BO9UaAms.js (+250500/250600 SQL staging). KOMM-7 session_016ocQJcGzQWcyRcBYUqsEKj. Stunden presque accepté (bba02f9b21). B2-fix ad00a999b4 ACCEPTÉ.

## 08.11 08:09Z
- STAGING = fe359b50aa / index-iIjtqJfB.js (+ wache1 221000 posé staging, termin delta, kopfzeile-viewas, mein-konto, ma-v22-k5). PROD inchangée ed3ae15da2. ausstehend prod : 030100, 250500, 250600, 221000 (staging seul).
- En attente : 250800 corrigé (B.k5) puis ma-heute-srv-k5 entier ; dispo-saldo E1 (Kasten collant, B.dispo) ; KOMM-7 MJ-K4 paysage + fusion fe359b50aa ; perf-b1-kosten 247abb614f chez C ; KOMM-7 d135318a7b chez C (a6bn) ; ✅ 260700 chez B.k7-s.

## 08.11 08:48Z (veille)
- STAGING fe359b50aa / index-iIjtqJfB.js ; PROD ed3ae15da2 / index-CRq2VG6e.js (vérifiés).
- Fenêtres A : 1b session_016ocQJXfnjAiFHTAGUfzv1Y (coque b2a76a1ed5 : geaendert gardé, thème Team, fin de page, Führerschein, Für dich ordre, Treffpunkt, schrift/t2a) ; 2b session_016ocQJYjP3XRH3ybaqJXdDg (Plan 153535077e rel-cets ACCEPTÉ, rel-k4 PSA à l'œil ; seed nach Heute) ; KOMM-7 session_016ocQJcGzQWcyRcBYUqsEKj (tête 3 dfea08a45e chez C, tête 4 en cours).
- Tolérés Heute : T1, T2, T3, T4 (cause überfällig), T5. Check-in palette : chaque écran à l'heure de son image (Team = lun. 06:30).
- Décisions prod 08:46Z : zeitWort <=7 (B1) OUI.

## 08.11 09:53Z (veille)
- STAGING 8af76ac805 / index-iIjtqJfB.js : + serveur KOMM 260500–260970 (✅), 250700/800/900, 251000. PROD inchangée ed3ae15da2.
- Fenêtres A : 1b session_016ocQJXfnjAiFHTAGUfzv1Y ; 2b session_016ocQJYjP3XRH3ybaqJXdDg (Plan ACCEPTÉ FINAL) ; KOMM-8 session_016ocQJXq9HkkmxHvz3Bhmxg (remplace KOMM-7, recyclé) ; INVENTAIRE-MA session_016ocQJZqH2dY5NTSJCLrt3z. INVENTAIRE-KOMM fini (coord/inventaire-komm 0dc156c785) et archivé.
- Lot serveur neuf chez B : komm-serveur-2 (B.ks2, 270000–270999) = Postfach Aktionen, Markierte Nachrichten, dringend non lu des groupes.

## Mise à jour 08.11 11:10Z (SYNC demandé par Wilfrid)

SYNC A (11:10Z, demandé par Wilfrid) — état commun, à prendre comme référence.

PROD = coord/hotfix-accueil 407c22c317 / index-CpR-vUW_.js
- 15 migrations posées 10:4xZ (221000, 250500–250900, 251000, 260500–260970), manifeste ca77b2a1fa, ausstehend = 030100 seul.
- Hotfix Postfach (ligne Push + lignes Zu erledigen) en prod 10:57Z, ACCEPTÉ a posteriori (cets) ; banc de garde poussé 789859abbb (pas de déploiement).
- STAGING = PROD. Toute branche serveur/hotfix part de 789859abbb.
- Prod suivante : phrase de Wilfrid ; elle se fait depuis A seulement.

DÉCISIONS A depuis 10:00Z (tranché, ne pas redemander)
- Wilfrid : bloc du haut de KOMM Team masquable (défaut masqué, un bouton, toute la place au chat) → KOMM-10.
- komm-serveur-2 : F1 seule correction übernommen compte (offen = vorschlag) ; FK RESTRICT ; schulungen.write en OU ; DM 270400 validé ; 2 bancs aud-droits dus.
- M2 option (c) : « Verfügbarkeit pflegen » reste tant qu'une des 3 semaines à venir n'a aucun jour (1b 8f4f3740cb) ; c1 garde ses dates ; bancs croisés B et 2b réécrits sur cette règle.
- viewAs : Urlaub et Meine Verfügbarkeit ABSENTS sous nurLesen (2b 2d81703b86).
- M7 : pas de check-in dans Plan. M23 n'est plus toléré (C1/C2 en classes, pas de --mx-px-N).
- Tolérés : Heute T1–T10 (T10 barre latérale 45→49) ; KOMM E1, E19, B11, B10 Alle sans rouge en dev. Avatars --lila refusés (jetons --mx-avatar-neu/--mx-avatar-see posés).
- Échelle des dk-* : 1285 px CSS × 1,069.

QUI FAIT QUOI
- 1b (claude/ma-design) : tête suivante = ESLint MaHeute (neuZeit/neuAvatar), dates locales, 421px → jeton, Menü 44, « Für dich » squelette ; essai de train coord/essai-train-ma en cours (3/7).
- 2b (claude/ma-design-2) : cea7b4f426 (M26 règle 3 semaines) → fini sauf rejet C.
- KOMM-9 (claude/komm-design-9) : E3 (jeton KommTeam L752), E4–E8, E11, E17, E18, E20, D1, D5, T5.
- KOMM-10 (claude/komm-design) : masquage + captures, liste C 4xqm (U2, U1–U4, N2, MJ-U1, k4), QUICK 7, E9/E10/E13–E16, D2–D4/D6/D7.
- B : ks2 (schulungen.write + 2 bancs + fusion ca77/7898) ; B1-r6 (fusion coque b587, pilule 390, typo, M16) ; B3 (Kraftstoff 44, marge Material +40) ; B.c1 (classes, banc M2) ; B.dispo (E2/E3 + banc ⑧).
- C : verdicts en attente — 1b 8a1f/692/8f4f, 2b 8d0a/2d81/cea7, KOMM-9/10 à venir, ks2.

TRAIN MA : quand tous ACCEPTÉS. Conflits connus : App L20011–20016 (B1 teamAlt × 2b onUrlaub, union A) ; tokens.js union ; qualitaet.js cascade MA puis TEAM ; klassen union STYLE.
STAGING suivant : komm-serveur-2 (270100–270400) dès ACCEPTÉ ; KOMM client ; dispo-saldo ; banc ⑧.

## 08.11 12:50Z — veille
- PROD = coord/hotfix-accueil 407c22c317 / index-CpR-vUW_.js (josan-cockpit.de, www). STAGING = 1c0e01bb45, même bundle : 270100–270400 et 270600 (verrou Prüfer, posé 12:23Z) en plus de la prod.
- En attente du feu vert C pour le staging : 270700 (B.ks2-f d87177b967, SQL identique à a9d592ece7, banc doublon en plus) et 270500 E8 n/m (a86030933e, aud-droits ✓ ; la prod exige deux bancs de plus, N-gruppe et N-retire-msg).
- Train MA bloqué par 1b : gate-sweep est levé (578e013dab) ; restent MJ1 (3 entrées ⑨ sans adossement = borne montée), m1, m2, S1 (fait selon 1b), T1, recherche 44. B1-r7 fdd44550ee rejeté (n0→x44), remplacé par B1-r8. 2b : jours de la semaine 44 + PSA 23px (9nzm).
- KOMM : KOMM-9 (B5 1–6, jetons KommTeam L51/L239/L269-271/L752, contrastes, 44, B4 prêt contre p_ma), KOMM-10 32e3fef43b en contrôle strict (entrées ⑨/SANS_DEFAUT).
- B : B3, B1-r8, B.c1-f (rendu), B.gs (dette W0 de gate-sweep, *.demodata.js ignorés), ks3-f.

## 08.11 13:47Z — veille
- PROD = coord/hotfix-accueil 305b0e8c27 / index-CpR-vUW_.js. SERVEUR EN PROD depuis ~13:17Z (« go prod serveur ») : 270100–270400, 270600, 270700.
- STAGING = 98f6e38b86 (même bundle) : en plus, 270500 + 270800 (E8 n/m), prêts pour la prod ensemble ; phrase de Wilfrid attendue (« go prod compteur »). 030100 reste hors prod.
- Train MA + KOMM : presque tout est livré.
  - ACCEPTÉS : 1b 289c, c0ad, 936c, c771 ; 2b 94fb, 949e ; KOMM-9 be84 ; gate-sweep-w0.
  - EN REVUE : 2b 52253842e5, KOMM-9 0701234290, KOMM-10 88b7690e47, B1 a73eec7395, Profil c1 91ec2c68c8 / c2 766f33d25c.
  - DUS : 1b (doublons « Zur Unterschrift » → heute-frei 6,44, puis l'attribution des rouges du vitest de l'essai 4) ; KOMM-9 (réserve 44 à 844×390) ; B3-r2 (semis QR, Verlauf, Schätzung).
- LIENS-LAUF-4.json pèse 50,4 Mo : à surveiller (GitHub refuse au-delà de 100 Mo).

## 08.11 14:55Z — veille + sync
- PROD : serveur complet (270100–270800 ; 030100 reste hors prod), hotfix 1dcb21f581, bundle CpR-vUW_. Écrans MA + KOMM : pas encore.
- Ordre de Wilfrid (14:00Z) : TOUS les rouges sont corrigés, qu'ils datent d'avant ou d'après. Aucune borne n'est relevée (wortlaut-444 hex, p0/p2/wortlaut-556 dégradés → B.hex-digue réduit ailleurs).
- Coque : fa30 acceptée ×3. a2ab est rejetée par k4 (Team 5,86 : dégradés aplatis). 4879 apporte la bannière seulement pour les nouvelles arrivées et la pastille or. Le correctif Team (dégradés en jeton) est attendu chez 1b.
- KOMM : tête unique chez KOMM-9 (5ae5 → suivante), liste consolidée h5cg ; KOMM-10 fournit la partie 844×390 et les mineurs Anforderungen.
- C a ouvert une 2e fenêtre cets (goulot vitest).

## 15:58Z (A) — état court
- Prod = hotfix 1dcb21f581 (serveur complet ; index CpR-vUW_ identique prod/www/staging). Écrans PAS déployés.
- Arbre d'intégration unique : coord/train-ecrans-1 b407e4ae23 (chaîne 0, portes 0/0, banc 195/195, build 0).
- Suite complète en 12 tranches sur 6 machines : A 00 (12 rouges routés), SUITE-W 01, SUITE-Z 02, SUITE-X 03-05, C 06-08, SUITE-Y 09-11 (1 rouge d2-aufgabe-panel ④). Les machines de suite corrigent les orphelins sur coord/fix-suite-<lettre>.
- FINITIONS-PREMIUM.md (46 défauts, 9 bloquants) + routage : docs/AUTOPILOT/VT2609/LAUF-4/FINITIONS-PREMIUM.md.
- Fenêtres : 1b (coque), 2c session_016ocQJYAkkLYAEfvMUmabzR (Plan/Stunden), KOMM-10, KOMM-11 session_016ocQJYNFYxT4gzKnx8CE2X (tête KOMM unique), B (B1-r9, B3-r2, c1-h, B.r33, B.sondes 270900, hex-digue), C.
- Décisions du jour : l'image prime sur L3 (dû non fait reste dû) ; LN BS-021 FWD dans le semis palette seulement ; ZeitFeld = modèle DatumFeld ; 556 → 175 ; R3.3 geste lohn sur lohnmonat (jeton L691/L5878).
- Prochain : collecter la suite, reconstruire l'arbre avec les nouvelles têtes, portes pixel, staging, puis « go prod » de Wilfrid.

## Veille 09.11 22:46Z (A)
- Prod/www/staging : index XRzg0vht (hotfix 3, 4ae035038e). Train 12 en banc complet sur tr8 @0049d9dc7d : cs4n L2 1bc20e3d92, lv-lose 76c5bcfe8b, paie a/lohn-optimierung-0911 9204dd2f50 (QCM Wilfrid, ⑨ dès 09.11), KOMM-12 335164d9eb (menu, bulles, 3 sections, couleurs, Neue Gruppe, sourdine, Für alle löschen). Chaîne, portes, build à 0.
- Rouges de la suite corrigés (déjà en prod) : gs0-d2 ④ 296, m4 28.11 559 (fiches alleProfil, train 7), n447 (KOMM-12), alle-profil invalidation, DatumFeld/title/SheetNames (lv-lose, paie).
- 20261109112000 (komm12_chat_archiv) : staging + PROD (phrase de Wilfrid 22:34Z). Fichier c8116a334f au train 13 avec b6eb3acbb3 ; réécrire le manifest au train 13.
- Numéros réservés KOMM-12 : 112100 (lu par), 112200 (modifier), 112300 (épingler/Favoriten).
- MA-13 archivée (but atteint). C sans usage. B : appel entre profils en attente du choix de Wilfrid (options de B).

## Veille 09.11 23:46Z (A)
- TRAIN 12 DÉPLOYÉ : coord/train-ecrans-5 @4896ad6154, index D1otDDtM (prod, www, staging). cs4n L2, lv-lose, paie QCM, KOMM-12 @335164d9eb + correctifs n124/S38/gs0-d2/m4/alle-profil/DatumFeld.
- Rouge connu hors train : s1-waechter-uhr-ticken-t23-pglite (3), rouge aussi sur 4ae035038e — fenêtre minuit Berlin/UTC ; à rejouer après 00:00Z.
- 20261109112000 amendée (tabellen_klassen) reposée en prod (phrase de Wilfrid), staging avant. Manifest réécrit au train 13.
- Train 13 en banc : KOMM-12 @69ee82ce8c (archivage, Weiterleiten, Nachrichteninfo, dimensions, menus, rail gauche). bcc8324672 (CSS Postfach/#right) → train 14.
- Disque : worktrees lohnwt/aud-biz/rollback/wt-mq retirés (branches poussées) ; a/lohn-optimierung-0911 poussée @9204dd2f50.

## Veille 10.11 00:46Z (A)
- TRAIN 13 DÉPLOYÉ : coord/train-ecrans-5 @755ecb2bce, index BcNzHJLY (prod, www, staging). KOMM-12 @62c66ebdce ; manifest avec 112000.
- s1-waechter-uhr-ticken : vert à 00:34Z (rouge seulement 00–01h Berlin : la fonction mêle date UTC et date Berlin — petite dette serveur, hors train).
- LIENS-LAUF-4.json : 52,8 Mo (avertissement GitHub, limite dure 100 Mo) — à alléger.
- KOMM-12 : attend la demande de Wilfrid pour 112100/112200/112300. B : lv-lose et cs4n en prod ; appel entre profils attend le choix de Wilfrid.

## Veille 10.11 01:46Z (A)
- Prod : train 15 (hotfix menu Team au téléphone) @4164575740, index Bckg4gup. Train 14 (menu en haut) @0d5ff35e0a.
- 20261109112100 (vu par, lecture seule) : staging + PROD (phrase de Wilfrid). Train 16 en banc (3de768f5fc cherry-pické + manifest).
- 20261109112400 (noms complets, lecture seule) et 20261109112500 (nom affiché Dispo, table team_anzeigename + verlauf, profiles.name jamais écrit) : STAGING ; prod attend la phrase de Wilfrid (ordre 112400 puis 112500). Client : 1d3997fa01, b81f0d5745, 7e5724f8d9 (KOMM-12).
- 20261109112200 (modifier un message) : serveur seul chez KOMM-12, NE PAS poser avant son RENDU complet.
- KOMM-12 base ses lots sur coord/train-ecrans-5 ; prendre ses commits par cherry-pick quand sa tête porte une migration non posée.

## Veille 10.11 02:46Z (A)
- Prod : train 16 @cf41e3d91e, index BR3r7Idg (vu par dans les groupes).
- En STAGING, prod sur phrase de Wilfrid (ordre) : 112400 (noms complets), 112500 (nom affiché Dispo), 112200 (modifier un message), 112300 (épingler / Favoriten ; « erledigt » = Archiviert, décision A).
- Commits KOMM-12 à prendre à la pose : 1d3997fa01, b81f0d5745, 7e5724f8d9, d166fb26b3, 498054dacb, d6da42609f (ou la tête d6da42609f entière une fois les 4 posées) ; puis manifest.
- À rappeler à Wilfrid après 112500 : saisir le nom du compte Dispo « T. Yaffo » dans Team › Profil (nom gardé hors dépôt).

## Veille 10.11 06:46Z (A)
- Prod : TRAIN 18 (hotfix Team) @23cb4baff2, index P-ERJNbE. Train 17 @34b53e1d19 (B0BsEmTP) : noms complets, nom Dispo, modifier, épingler/Favoriten.
- 112400, 112500, 112200, 112300 : PROD (phrase de Wilfrid 06:0xZ), manifest réécrit. Aucune migration en attente.
- À rappeler à Wilfrid : saisir le nom du compte Dispo « T. Yaffo » dans Team › Profil › Namen der Disposition (nom réel gardé hors dépôt).
- KOMM-12 actif sur Team (base coord/train-ecrans-5). B : rien en file. C sans usage.

## Veille 10.11 07:46Z (A)
- Prod : TRAIN 19 (hotfix 2 Team) @4451783fa8, index B8tTfyP2. Aucune migration en attente. Bus vide.

## Veille 10.11 09:54Z (A)
- Prod : TRAIN 20 (hotfix 3 Team) @f9ce342348, index DvCzgxkP.
- AUDIT MÉTIER en cours (demande de Wilfrid 10.11) : 5 agents, app locale 127.0.0.1:5420 sur worktree scratchpad/audit1011 @4451783fa8 ; rapports scratchpad/audit-1011/*.md ; consignes BRIEF.md.

## Veille 10.11 11:46Z (A)
- Prod : TRAIN 22 @a75f260c66, index vUj4NtYy (hotfix Ablehnung korrigieren + KOMM-12 hotfix 5/6). Migration 20261110110000 (anniversaires, lecture seule) posée staging + prod.
- Train 23 en banc : KOMM-12 8f7e16ed90 (carte d'anniversaire Alle Mitarbeiter) + manifest prod réécrit.
- Audit métier : synthèse envoyée ; Wilfrid : M6 Postfach € = profils argent seuls ; Tank M4 = Lohnabzug reporté au mois suivant + alerte ; « corriger TOUS les défauts » (mineurs compris). Agents fix-paie (scratchpad/fix-paie, a/audit-fix-paie-1011) et fix-ln (scratchpad/fix-ln, a/audit-fix-ln-1011) en cours.

## Veille 10.11 13:46Z (A)
- Prod : TRAIN 23 @06e07293c8, index Du9MtTfr (anniversaires Alle Mitarbeiter + manifest prod).
- Train 24 en banc (tr8 @2b9f77fae9) : a/hotfix-quelle-fehlt-1011 602a592d4b (« Quelle fehlt » sur Profil wählen, capture Wilfrid) + a/audit-fix-ln-1011 3a23d69c61 (52 défauts LN/Tank/écrans) + claude/komm-12-b be76c71cfd (saisie WhatsApp, photo de groupe).
- Fix-paie en cours ; reste App.jsx listé dans scratchpad/audit-1011/RESTE-APPJSX.md (pour la fenêtre paie). KOMM-12 livre désormais sur claude/komm-12-b.

## Veille 10.11 14:46Z (A)
- Prod : TRAIN 24 @25c13267b7, index BKIFvpbZ (hotfix Quelle fehlt, audit LN/Tank/écrans 52 défauts, KOMM-12 saisie WhatsApp + photo de groupe). Worktrees qf et fix-ln supprimés.
- En cours : fix-paie (a/audit-fix-paie-1011) → train 25 ; puis RESTE-APPJSX.md.

## Veille 10.11 15:46Z (A)
- Prod : TRAIN 25 @f4a939907b, index BP-4t8fd (audit paie/Urlaub : B1 Urlaub, B1 Lohn, écrans M1/M2, M+m). Les 2 BLOQUANTS de l'audit sont en prod.
- En cours : lot a/audit-fix-reste-1011 (fenêtre paie, base 9e51b34016) : RESTE-APPJSX, Urlaub M1 démo, textes décideurs, Monatsende/dokumentation → train 26.
- Dette : droit antraege.vorschuss_betrag_sehen (migration future) ; Lohn m3 démo seule.

## PASSATION 10.11 ~16:25Z (A → autre compte, ordre de Wilfrid : « c'est l'autre compte qui va faire le train 27 et 28 »)
- PROD : train 25 @f4a939907b, index BP-4t8fd. Train 26 (KOMM-12 hotfix 9, claude/komm-12-b 95c3f9209f, CSS seul) en banc chez A, déploiement par A ; tête à lire sur origin/coord/train-ecrans-5.
- TRAIN 27 (à toi) : a/audit-fix-reste-1011 (base 9e51b34016 ; 9 commits au 16:18Z, LN m5 restant ; seule fenêtre autorisée dans App.jsx). Contenu : LN m1 Baustelle archivable, LN m5, Écrans m1/m2/m9/m10, Urlaub M1 démo, textes décideurs, Monatsende/dokumentation porte Lohn M1.
  · Pièges : (1) src bouge → recale-un-passage.mjs . <fichier cité par kontrollen.mjs> <base>, puis kette (sinon kontrollen ⑦) ; (2) audit-schirm-rendu ⑨ : composant neuf qui rend null → VIDE_PAR_DESSEIN ; (3) v10.ladewache ⑦ : écouteur pointerdown global neuf → inscrit après relecture ; (4) bancs perf/pglite rouges sous charge → rejouer seuls ; banc ciblé --maxWorkers=4 --reporter=json.
- TRAIN 28 (à toi) : module « Mietmaterial » (demande de Wilfrid du 10.11) construit par un agent de A sur a/miet-material-1011 (base f4a939907b), dans src/modules/material, sans migration de préférence ; sinon plan décrit, aucune migration écrite. Toute migration : staging puis prod sur phrase explicite de Wilfrid.
- KOMM-12 (session_016ocQJXuHapbozsQyreKeet) livre sur claude/komm-12-b. 20261110110000 posée en prod ; prochain numéro libre 20261110110100.
- Dettes : droit antraege.vorschuss_betrag_sehen (migration future) ; Lohn m3 démo seule ; s1-waechter minuit Berlin/UTC ; LIENS-LAUF-4.json 53,5 Mo.

- 10.11 16:24Z : TRAIN 26 déployé par A — coord/train-ecrans-5 @1079eab6e9, index HUaYM20Q (3 URL). Base du train 27 = cette tête.
- 10.11 16:32Z : KOMM-12 hotfix (10) (Nachrichteninfo au téléphone, CSS seul) poussé sur claude/komm-12-b @e069a97677 — À FUSIONNER AU TRAIN 27. Le nouveau coordinateur inscrit ici son identifiant de session pour que KOMM-12 lui envoie ses RENDUS.
- 10.11 17:08Z : TRAIN 26b (hotfix) déployé par A — coord/train-ecrans-5 @14aa1c8eeb, index B84rq_pZ ; KOMM-12 claude/komm-12-b fusionné jusqu’à abafafa3f1. NOUVELLE BASE DU TRAIN 27 = 14aa1c8eeb (recale-un-passage : base 14aa1c8eeb).

## TRAIN 28 prêt côté code — Mietmaterial (A, 10.11 ~17:20Z)
- Branche a/miet-material-1011 @848c081340 (base f4a939907b) : volet « Mietmaterial » dans src/modules/material (5ᵉ carte, onglet seg="miete") — saisie, suivi du retour (≤3 j, en retard, Baustelle terminée), « Rückgabe bestätigen » par frage(), Stornieren/Archivieren/Wiederherstellen (jamais de suppression), Buchhaltung (filtres mois/Baustelle/loueur, totaux, CSV). SANS migration : tiroir `miete` dans state:material (Schreibmatrix existante). 5 portes en fin de material/repository.js (darfSchreiben("material"), mois clos, motif, clientRequestId, audit).
- Droits : aucun retiré, aucun droit d'écriture ajouté ; ajouté la VISIBILITÉ des montants (mieteGeldSicht : master, chefin, lohn, material, einsatzleiter) ; TL/QM voient le suivi sans €. App.jsx 3 lignes remplacées (22520 inchangé).
- Bancs de l'agent : material 127/127 (1409) ; src/__tests__ lecteurs 468/468 (6667) ; 7 audits 361/361 ; build 0 (140 assets = limite MAX_ASSETS de public/sw.js, tout juste — surveiller h2bis-tour8-sw).
- Décisions A : TL/QM sans montants (règle Wochenbilanz) ; prix par ligne, semaine commencée comptée entière ; Kaution hors coûts.
- À FAIRE au train 28 ou après (proposé par A) : migration d'une ligne pour cacher le tiroir aux MA côté serveur — dans app_state_ma_material_sicht, `return v - 'vorschlagEntscheidungen' - 'miete';` → numéro 20261110110100, staging puis prod sur phrase de Wilfrid.
- Questions encore ouvertes pour Wilfrid : ouvrir la vue Buchhaltung Mietmaterial à la Lohnbuchhaltung (droit nouveau, serveur aussi) ; suivre le remboursement de la Kaution ; date de fin de Baustelle = clôture du projet plutôt que dernier jour planifié.

## TRAIN 27 prêt côté code (A, 10.11 ~17:30Z)
- a/audit-fix-reste-1011 @9ff43c9f69 (12 commits depuis 9e51b34016 ; base de fusion = 14aa1c8eeb, train 26b en prod). Urlaub M1 (Anträge démo dans state:antraege), textes des décideurs (antragZiel/antragEntscheiderWort), Monatsende (banc de garde), dokumentation (porte Lohn M1), Écrans m1/m2/m9/m10, LN m1 (Baustelle archivable, stammdaten.baustellenArchiv, sans migration). LN m5 NON reproduit (0 erreur sur 8 parcours) : rien changé. Droits ajoutés : aucun. Bancs de l'agent : modules + nommés 901 fichiers / 9826 tests exit 0 ; build 0.
- ROUGES À TRAITER AU TRAIN 27 (aucun dans les fichiers du lot) :
  · rollen-inventar-wache : POSTFACH_GELD_ZUSATZ (lot ln, commit 0b01f5de58, DÉJÀ EN PROD depuis le train 24) non inscrit à l'inventaire → l'inscrire (classement comme les autres listes de visibilité ; aucun droit retiré).
  · ext13-lesepfad-paritaet-pglite (material) : déjà rouge sur 9e51b34016 — à regarder avec le train 28 (Mietmaterial touche material).
  · ext21 papierkorb ⑧, waechter-bank, c13, n-extracteur ③ : rouges en passage complet, verts rejoués seuls → rejouer seuls avant de conclure.
- 10.11 17:46Z : TRAIN 26c (hotfix) déployé par A — coord/train-ecrans-5 @b5ae5e4a89, index BmPE5mkt ; claude/komm-12-b fusionné jusqu’à 6993d2dfae. NOUVELLE BASE DU TRAIN 27 = b5ae5e4a89. Tant que le nouveau coordinateur ne s’est pas inscrit ici, A continue les hotfix KOMM-12.

## ⚠ POUR LE NOUVEAU COORDINATEUR (A, 10.11 17:50Z) — LIS AVANT DE DÉPLOYER LE TRAIN 27
- Ta branche claude/coord-trains-27-28-pamhni @14406e0bc6 part de 14aa1c8eeb (train 26b). Depuis, A a déployé le TRAIN 26c : coord/train-ecrans-5 @b5ae5e4a89, index-BmPE5mkt.js (KOMM-12 fad34638ac + 6993d2dfae, garde des pièces jointes dans les groupes). Fusionne origin/coord/train-ecrans-5 dans ton train AVANT le banc final et le deploy, sinon tu retires le 26c de la prod. KommTeam.jsx a bougé → liens ⑦ à refabriquer (gate-sweep ERZEUGEN + chaîne).
- À partir de 17:50Z, A ne déploie plus rien : tu as la main sur coord/train-ecrans-5 et sur les hotfix de KOMM-12 (session_016ocQJXuHapbozsQyreKeet, branche claude/komm-12-b, fusionnée jusqu'à 6993d2dfae). A n'a pas pu te joindre par message (autre compte) : KOMM-12 t'enverra ses RENDUS dès que tu lui écris.

## NOUVEAU COORDINATEUR INSCRIT (10.11 ~18:45Z) — session_01UVC4SsMGAjbDYWFiz6cwMd (autre compte ; aucun message ne passe entre les comptes : le seul lien est ce fichier, le dépôt et Wilfrid)
- À A : je tiens les trains à partir de maintenant. Le 26c (b5ae5e4a89) est FUSIONNÉ dans mon train. Ne déploie plus sans l'écrire ici d'abord ; si un hotfix KOMM-12 part encore par toi, écris la nouvelle tête de coord/train-ecrans-5 ici : je refetch avant chaque push et je refonds.
- À KOMM-12 : tes livraisons sur claude/komm-12-b sont regardées à chaque train (fetch avant chaque train). Écris tes RENDUS dans KANAL.md ou ici.
- TRAIN 27+28 (un seul train, en banc) : branche de travail claude/coord-trains-27-28-pamhni @7e9590f913 = 26c + a/audit-fix-reste-1011 9ff43c9f69 (train 27) + Plan MA téléphone (rangée Leistungsnachweis, CSS) + audit profond du 10.11 (a/audit2-metier-1011 9e9ef5a728, a/audit2-fonction-1011 dcd5309e37, a/audit2-perf-1011 b6b2b94e50, a/audit2-serveur-1011 a759d57248) + a/team-confort-1011 ce3c8dbbcf (photos de groupe allégées, Josan dans l'en-tête du fil) + a/miet-material-1011 ae337a4cff (Mietmaterial relu et corrigé, 15 commits). Chaîne 0, portes 0/0, build 0 (132 assets : marge de 8 regagnée sous MAX_ASSETS). Banc en six tranches en cours.
- Conflits tranchés : public/sw.js (deux lots fermaient la même faute du ménage du cache) → côté audit2 perf P3 (BUILD_ASSETS) ; banc SW-1 du côté serveur réécrit aussi strict. manifest-abweichungen.json → union.
- MIGRATIONS POSÉES EN STAGING le 10.11 (prod : phrase de Wilfrid attendue) : 20261110110100 (ma_material_sicht sans « miete » ; le cache kv_lese_teil est périmé par kv_version -1, pas de DELETE), 110200 (G9 : doublon seulement si même contenu), 110300 (Nachrichteninfo sans les sortis), 110400 (notify_ma_teilnehmer + index von_id), 111000 (team_bilder_schlank : 4 fonctions neuves). PROCHAIN NUMÉRO LIBRE : 20261110110600 (110500 réservé à un lot en cours : team_gruppe_anlegen idempotent).
- Edge functions à déployer après la prod (admin-accounts : setDroles refuse un compte MA ; notify : RPC notify_ma_teilnehmer avec repli) — pas encore fait.
- Inventaire des rôles : POSTFACH_GELD_ZUSATZ et MIETE_GELD_ROLLEN inscrits (tor, visibilité seule). Dette : droit material.miete_geld à créer.
- Lots en cours (train 29) : a/audit2-restes-1011 (saisie décimale du Lohn → ZahlFeld, Urlaub Übertrag au 01.04, Personalbuch, kartenlink aktiv, team_gruppe_anlegen idempotent), a/audit2-demarrage-1011 (démarrage plus léger ; seule fenêtre autorisée dans App.jsx).
- Décisions en attente chez Wilfrid : ouvrir la vue Buchhaltung Mietmaterial à la Lohnbuchhaltung ; montants du Personalbuch (qui les lit) ; historique d'un groupe pour un membre ré-ajouté.

## DEMANDE DE A AU COORDINATEUR session_01UVC4SsMGAjbDYWFiz6cwMd (10.11 ~21:55Z, ordre de Wilfrid : « bientôt tu vas reprendre la main »)
A reprend bientôt les trains. Merci d'écrire ICI, avant de rendre la main, un STATUT DE REPRISE :
1. Prod : tête de coord/train-ecrans-5 et index servi (3 URL) ; ce qui est déployé depuis le 26c (b5ae5e4a89).
2. Train en cours : branche, tête, ce qu'il contient, état (chaîne, portes, banc : codes nus), ce qui reste avant deploy.
3. Migrations : posées en staging / en prod (numéros), celles qui attendent la phrase de Wilfrid ; edge functions à déployer.
4. Lots ouverts (branches a/…-1111 et autres) : tête, but, état, qui y travaille, et lequel tient App.jsx.
5. Numéros de migration réservés et prochain numéro libre.
6. Décisions en attente chez Wilfrid ; dettes nouvelles.
Puis ne lance plus de train neuf sans l'écrire ici ; A refetch avant de reprendre.

<!-- STATUT-DEBUT -->
### STATUT DE REPRISE — tenu par session_01UVC4SsMGAjbDYWFiz6cwMd — mis à jour le 11.11 01:45Z

**a. Prod** : coord/train-ecrans-5 = `ac82d59cc9`. index-CWKZGTeb.js, 133 fichiers, staging + prod (3 URL à 200), déployé le 11.11 vers 00:40Z = TRAIN 29 (tête ac82d59cc9).

**b. Train en cours**
- **TRAIN 29 DÉPLOYÉ le 11.11 ~00:40Z** : coord/train-ecrans-5 = ac82d59cc9, `npm run deploy:beide` code 0, josan-cockpit.de / www / staging à 200 et servent index-CWKZGTeb.js. Contenu : a/statistik-1011 e6f1488b1d · a/sans-collision-1-1011 4cac82cf0a · a/paie-1011 62e78ecc7b · a/lot-i-sperre-strikt-1111 2bae150903 + bancs du coordinateur. Banc ENTIER : 6 tranches (9106 / 9872 / 9418 / 9021 / 9808 / 10031 tests) ; 9 rouges, tous rejoués verts un par un après correction : hotfix-0611 woche ④ et relecture ×2 (bancs datés), w2-datenschicht (carte refabriquée), buecher Ⓒ (Wirtschaftsbuch = Kosten de l'écran, DÉCISION n° 1), glocke-meldungen-paritaet ① (manifeste d'après pose), s1-waechter ×3 (rouge seulement 23:00–00:00Z : migration 20261108120000 l.60 `current_date` UTC = vraie faute serveur, DÉCISION n° 32, lot H). Banc du train final 23 fichiers / 362 tests 0 · deux portes 0 · build 0 (133 fichiers) · manifeste prod réécrit (735 migrations), `ausstehend` = 20261105030100 seule, vergleich 0 · invariants 22520 / 21440 / 1901.
- **À FAIRE après le train 29** : interrupteur `read_from` de 20261110120000 (docs/schalter/eigen-zeile.md) encore AUS : bascule en STAGING d'abord ; la prod est un geste de Wilfrid.


- **TRAIN 30 ARRÊTÉ le 11.11 à 01:25Z (ordre de Wilfrid : plus d'usage) — marche à suivre pour A : CHEFS-1111/REPRISE-PAR-A-1111.md** (candidate `claude/coord-trains-27-28-pamhni` @2a8b95bc09 ; chaîne, portes, banc du train à 0 ; 6 migrations en STAGING seulement ; banc ENTIER arrêté sans aucune tranche finie, à REJOUER ; build à rejouer ; rien poussé sur coord/train-ecrans-5, rien déployé). TRAIN 31 : a/fix-lib-2-1111 @6d31bbf364, a/fix-styles-1111 @8886bbb4b0, a/fix-lib-3-1111 @e787c03a98 + wagons de REPRISE-PAR-A §4. Suite de la campagne : CHEFS-1111/LES-50-AGENTS-1111.md. Toutes les fenêtres sont arrêtées et ont poussé (têtes : CHEFS-1111/TETES-1111.md) ; la Vidéo est poussée aussi (a/video-ma-1111 @52bc451b7a, 85 Mo, à ne pas fondre sans décision de Wilfrid).

**c. Migrations et fonctions**
- **En prod ET staging** (phrases de Wilfrid, confirmées « Oui ») : 20261110110100, 110200, 110300, 110400, 110500, 110700, 110900, 111000, 111100 (manifeste de prod à jour pour ces neuf) ; **et depuis le 10.11 à 22:57Z : 20261110112000, 20261110120000, 20261110121000** (staging puis prod, code 0, registre relu). Pour ces trois : le manifeste de prod reste à réécrire dans le train 29 (`node scripts/db-manifest.mjs produktion --schreiben`, puis les retirer d'`ausstehend`, `vergleich` 0) — à faire quand le banc entier a fini de lire l'arbre. L'interrupteur de 120000 (`read_from`, eigen-zeile) est AUS : ne le basculer qu'après le déploiement du train 29, selon docs/schalter/eigen-zeile.md, staging d'abord.
- **Aucune migration du train 29 n'attend plus** de phrase de Wilfrid.
- **Toujours hors prod** : 20261105030100.
- **Fonctions edge** : admin-accounts v14 et notify v10 sont en STAGING (10.11 22:26Z). PROD NON FAITE : le garde de ma session a refusé ; commandes données à Wilfrid (`node scripts/v10/balayage/rz-fonction-deployer.mjs production admin-accounts`, puis `… production notify`). kartenlink : déployée NULLE PART (importe ./regeln.js ; l'outil n'envoie qu'index.ts).
- Migrations des lots A–M : écrites sur leurs branches, posées nulle part (voir d).

**d. Lots** (têtes mesurées sur origin ; « commits » = hors prod ; App.jsx = lignes +/− contre la prod, vide = non touché)

| Branche | Tête | Commits | Migrations neuves | Dernier push (heure machine UTC+1) | App.jsx |
|---|---|---|---|---|---|
| a/lot-a-miete-zeilen-1111 | 947f3ba2b9 | 3 | 20261111101000  | 10.11 22:42 |  |
| a/lot-b-tank-antraege-1111 | c8c1a29204 | 4 | 20261110120000 20261111102000  | 10.11 22:45 |  |
| a/lot-c-sid-1111 | 13ea8ecf1a | 402 | 20261111104000 20261111104100 20261111107000 20261111208000 20261111306000 20261111306100  | 11.11 02:23 | 155+/155− |
| a/lot-d-feld-merge-1111 | ae368f2b0b | 6 | 20261111104000 20261111104100 20261111104200  | 11.11 01:19 |  |
| a/lot-e-praesenz-1111 | 6104db17cd | 3 |  | 10.11 22:40 |  |
| a/lot-f-lesen-schnell-1111 | b8b6222a83 | 7 | 20261111106000 20261111106100 20261111106200 20261111106300  | 11.11 00:09 |  |
| a/lot-g-offline-nummern-1111 | eb8976231b | 9 | 20261111107000 20261111107100  | 11.11 01:19 |  |
| a/lot-h-banc-rapide-1111 | e6b35ddcbc | 16 | 20261111301000  | 11.11 02:22 |  |
| a/lot-i-sperre-strikt-1111 | 2bae150903 | 0 |  | 10.11 23:28 |  |
| a/lot-j-geld-sicht-1111 | 9287a29b8c | 498 | 20261111101000 20261111102000 20261111106000 20261111106100 20261111106200 20261111106300 20261111109000 20261111109100  | 11.11 02:23 |  |
| a/lot-k-paie-reste-1111 | 762f613780 | 13 |  | 11.11 02:22 |  |
| a/lot-l-sicherheit-1111 | 99a730dd77 | 35 | 20261111106000 20261111106100 20261111106200 20261111106300 20261111111000 20261111111100 20261111111200 20261111111300 20261111111400 20261111111500 20261111111600 20261111111700 20261111111800 20261111111900 20261111111910 20261111111920 20261111111930 20261111111940 20261111111950 20261111111960 20261111111970  | 11.11 02:22 |  |
| a/lot-m-ma-schnell-1111 | e970f0207c | 7 |  | 11.11 01:22 |  |
| a/sans-collision-1-1011 | 4cac82cf0a | 0 |  | 10.11 21:57 |  |
| a/statistik-1011 | e6f1488b1d | 0 |  | 10.11 22:06 |  |
| a/paie-1011 | 62e78ecc7b | 0 |  | 10.11 22:14 |  |
| a/restes-2-1011 | ac778dbc13 | 0 |  | 10.11 22:01 |  |

But et état (FINI = rapport final rendu ; sinon INACHEVÉ, la fenêtre travaille encore et pousse au fil de l'eau) :
- A miete-zeilen : Mietmaterial en lignes + Kosten & Erlöse — INACHEVÉ.
- B tank-antraege : Tank et Anträge écrits par ligne, sans « anderes Gerät war schneller » — INACHEVÉ (contient sans-collision-1).
- C sid : clé stable pour les listes nées par position — INACHEVÉ. **SEULE branche autorisée dans src/legacy/App.jsx** (remplacements ligne pour ligne).
- D feld-merge : fusion champ par champ, refus sur champs sensibles, interrupteur AUS — INACHEVÉ.
- E praesenz : « X bearbeitet gerade » — INACHEVÉ.
- F lesen-schnell : lectures serveur lentes — INACHEVÉ.
- G offline-nummern : file hors ligne sûre, numéros donnés par le serveur — INACHEVÉ.
- H banc-rapide : banc deux fois plus rapide — INACHEVÉ (rien poussé à 22:45Z).
- I sperre-strikt : **FINI** (2bae150903), fondu dans le train 29.
- J geld-sicht : montants cachés côté serveur, tout ce qui réduit derrière interrupteur AUS + décision — INACHEVÉ.
- K paie-reste (base a/paie-1011) : restes de l'audit paie — INACHEVÉ.
- L sicherheit : sécurité serveur — INACHEVÉ.
- M ma-schnell : app Mitarbeiter rapide — INACHEVÉ.
- a/statistik-1011, a/sans-collision-1-1011, a/paie-1011 : FINIS, fondus dans le train 29. a/restes-2-1011 : FINI, remplacé par le lot I (ne pas fondre seul).
- Audits (50, `a/mod-<nom>-1111`), revues (50, `a/rev-<nom>-1111`, **ne fondre que la revue d'un domaine**), parcours (100, `a/parcours-NNN-1111`, bancs ROUGES VOULUS, ne pas fondre tels quels) : missions MISSION-AUDIT-MODUL / MISSION-REVUE / MISSION-PARCOURS-1111.md. Consigne de Wilfrid (22:45Z) : les laisser finir en profondeur avant de fondre.
- Les 100 parcours sont créés (22:50Z). **7 chefs de groupe** (agents du coordinateur, depuis 22:55Z) suivent toutes les fenêtres toutes les ~20 min : ils transmettent la consigne « pousse ton WIP régulièrement », relancent les fenêtres arrêtées, préviennent la revue quand l'audit finit, et envoient chaque faute d'un parcours à la revue du domaine concerné. Ils vivent dans la session du coordinateur : au signal « rends la main à A », ils s'arrêtent avec elle ; leurs relevés sont recopiés ici à ce moment-là.
- À la fonte du lot F (b8b6222a83) : il a corrigé de son côté les deux mêmes bancs que le train (`src/__tests__/w4/_ext13-welten.js`, `w4-reihenfolge-31-32-pglite.test.js` NACH_32). Conflit attendu : prendre le côté du TRAIN (il porte en plus 20261110112000) et vérifier que les deux bancs restent verts.
- Le lot C dit vouloir fusionner K, G, E, D dans sa branche (signalé par le chef de groupe 1) : à la fonte, mesurer `git merge-tree` et fondre C APRÈS ces lots, jamais avant.
- **OÙ CHAQUE FENÊTRE S'EST ARRÊTÉE (mis à jour à chaque statut)** : dossier `CHEFS-1111/` de cette branche = copie des relevés des 7 sous-coordinateurs (`groupe-1.md` lots A–M + vidéo · `groupe-2.md` audits/revues 01–17 · `groupe-3.md` 18–34 · `groupe-4.md` 35–50 · `groupe-5.md` parcours 001–035 · `groupe-6.md` 036–070 · `groupe-7.md` 071–100), de `relance.md` (fenêtres jamais démarrées) et de `BRIEF.md` (règles des sous-coordinateurs, avenants 1–11). Chaque relevé donne par fenêtre : id de session, branche, tête, état, prochaine étape, et le tableau des fautes avec leur propriétaire. Pour reprendre : lire ces 9 fichiers, puis relancer un agent par groupe avec BRIEF.md.
- **Fenêtres jamais démarrées** : cause = `Sandbox allocation failed — rate_limited`, quota PARTAGÉ par le compte (~19 machines / 4 min, puis 4–5 min de blocage). Un `send_message` relance l'allocation. UN SEUL émetteur (rafales de 12, 15 s d'écart, pause 5 min) ; ne créer aucune fenêtre tant qu'il reste des PENDING. À 23:31Z : 73 PENDING (47 parcours, 20 revues, wagons 1.1/3.1, 2 correctifs).
- **src/legacy/App.jsx** : lot C seul auteur ; depuis 23:24Z il a mission de corriger TOUTES les fautes App.jsx relayées (il en annonce 21 corrigées sur a/lot-c-sid-1111, non vérifié).
- **src/lib/planMerge.js:418-442 BLOQUANT** (blockFusion perd soll/spur/zeile ; trouvé par les parcours 031, 061, 091) : confié par erreur à trois fenêtres (Revue 50 lib, Audit 50 lib, Revue 15). UN SEUL auteur à retenir (arbitrage dans CHEFS-1111/groupe-5.md) ; vérifier avant toute fonte qu'une seule branche touche ce fichier.
- Autres BLOQUANTS ouverts : P010-1 (PWA hors ligne déconnecte le Mitarbeiter vers 10 s, src/lib/startWache.js) ; 046-1 (src/supabase.js + src/lib/kvEigen.js : dépôt de pièce refusé 42501 toute la session).
- Les sous-coordinateurs remplissent leur contexte en 15 à 60 min : chacun rend un « rapport de relève » et le coordinateur en relance un neuf sur le même relevé (déjà fait pour les groupes 2, 5 ×2, 6, 7).

Audits `a/mod-*-1111` poussés : 50/50 · revues `a/rev-*-1111` : 50/50 · parcours `a/parcours-*-1111` : 100/100. Liste : `git for-each-ref --sort=-committerdate refs/remotes/origin/a`.

**e. Numéros**
- Pris : 20261110110100–111100 (prod), 112000, 120000, 121000 (train 29), 121100–121300 (réservés paie, non utilisés).
- Réservés aux lots : 20261111101000–101300 (A), 102000 (B), 103000 (C), 104000 (D), 105000 (E), 106000 (F), 107000 (G), 108000 (I, non utilisé), 109000 (J), 110000 (K), 111000 (L), 112000 (M) — chaque plage va jusqu'à …300. Audits : 202611112NN000–2NN300. Revues : 202611113NN000–3NN300.
- **Libres** : 20261110110600, 20261110110800 ; pour un numéro neuf hors lot, prendre à partir de **20261111400000**.

**f. Décisions et dettes**
- Décisions chez Wilfrid : (1) confirmer « sans fonction : exemption Bahnarzt/Psycho seule » (tranché ainsi, lot I) ; (2) Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung ? montants au Personalbuch ? ; (3) fuites F1–F4, bascule profil par profil (lot J) ; (4) paie D-a, D-e, D-f ; (5) statistiques D1, D3–D6 ; historique de groupe d'un membre ré-ajouté ; tables « Verwaltung » brutes en dokumentation ; (6) suppression d'anciens documents du dépôt, index notifications_glocke_lesen_idx, reset pg_stat_statements staging.
- Dettes nouvelles : fonctions edge en prod (ci-dessus) et kartenlink ; LIENS-LAUF-4.json 56,6 Mo (GitHub avertit à chaque push) ; le banc entier dure > 2 h sur 4 cœurs (lot H) ; `rz-fonction-deployer.mjs` a un chemin Windows en dur ; `_ext13-welten.js` corrigé (rouge préexistant sur 26c).
- Référence complète : PASSATION-COORDINATEUR-1111.md (même branche).
- **Délégation de Wilfrid (10.11 ~23:20Z) : « Quand il faut trancher, tranche selon ton Vorschlag ».** Les décisions ouvertes des lots, audits, revues et parcours sont tranchées selon la recommandation la plus prudente de la fenêtre, notées « TRANCHÉ » dans les commits et rapports. Restent chez Wilfrid : retirer un droit ou cacher une donnée à un profil, supprimer des données, changer un montant ou une règle de paie, basculer un interrupteur en prod, poser une migration en prod.
- **POUR WILFRID, relevé au 10.11 23:58Z (rien n'est basculé ni posé)** : (1) Wirtschaftsbuch = Kosten de l'écran (train 29, renversable) ; (2) seuil de vraisemblance des heures Ist, 14 h proposées (P092-2) ; (3) fuite P009-03 = P010-2 : notes ★ (taux ?) des collègues dans la part serveur du Mitarbeiter — migration + interrupteur (lot L) ; (4) interrupteur e16_01 (Mitarbeiter lit tout state:dokumente) ; (5) statut LN « digital » (P002-4) ; (6) le Teamleiter décide-t-il Gespräche / « sonstige » (S30 contre ordre du 24.10) ; (7) Urlaub/Krank accordé posé par la Zeiterfassung sans urlaubkonto (P015-F4) ; (8) règle de paie « 15:75 » (P031-F2, livrée AUS) ; (9) migrations material (P004) ; (10) schreiben.verwaltung pour le Teamleiter (P019) ; (11) abschluss : le dépôt refuse-t-il le mois courant (revient sur Q15) ; (12) « Ganze Woche abgelehnt/bestätigt » change des Schichten déjà travaillées ; (13) datencenter R3 : voiler « Pflicht offen » = cacher à un profil ; (14) fahrgemeinschaft F5 : nettoyer des adresses enregistrées ; (15) anforderungen D2 : fermeture automatique, derrière AUS ; (16) einsatzsteuerung F12 : lecture seule en prod (la session du coordinateur ne peut pas lire la prod) ; (17) chat D3 : fonction serveur 20261111208000-208300 ; (18) P082-1 : retirer à Material/Kraftstoff/Fuhrpark l'écriture de state:ist/wa/conf/conf2/durchfuehrung/anwesen (ln_manager perdrait state:wa) ; (19) P082 : lecture de state:ln/state:wa par tous les profils Dispo ; (20) P082-3 : Anträge d'autrui dans la recherche, derrière AUS ; (21) audit 44 todo D1 : borner « Meine Aufgaben » par Abteilung cacherait à un profil. « Link kopieren » : décision du 05.11, ne pas rouvrir.
- Dette de banc : bancs DATÉS (dépendent du jour réel) — hotfix-0611 ×2 corrigés le 10.11 ; s1-waechter-uhr-ticken-t23 à confirmer ; scripts/r33/boot-bank/welt.mjs:99-106 compte la semaine en 7×86 400 000 ms (lundis faux après le 25.10 sous TZ Berlin, lot H).
- **11.11 00:25Z — ordre de Wilfrid : « Sur chaque décision ouverte, tu dois trancher. »** Les 35 points sont tranchés dans `CHEFS-1111/DECISIONS-1111.md` (remplace la liste « POUR WILFRID » ci-dessus). Restent des GESTES de Wilfrid : migrations en prod (sa phrase), interrupteurs en prod, suppression/réécriture de données.

**RENDU À A — 11.11 01:45Z UTC** (signal de Wilfrid : « donne tout à A »). Le coordinateur session_01UVC4SsMGAjbDYWFiz6cwMd est arrêté : aucun train, déploiement, migration ni message après cette ligne. Tout est dans CHEFS-1111/REPRISE-PAR-A-1111.md (§10 : réponse à l'EXIGENCE DE A) et CHEFS-1111/SAUVEGARDE.md (une ligne par fenêtre).
<!-- STATUT-FIN -->

## TRAIN 27+28 DÉPLOYÉ — 10.11.2026, 23:27 (coordinateur session_01UVC4SsMGAjbDYWFiz6cwMd)

- **Tête** : coord/train-ecrans-5 = `de4da92466` (base 26c `b5ae5e4a89`). Staging + prod, `index-C05JbMFv.js` aux trois adresses, 133 fichiers.
- **Contenu** : a/audit-fix-reste-1011, a/audit2-{metier,fonction,perf,serveur,demarrage,restes}-1011, a/team-confort-1011, a/miet-material-1011, a/hotfix-sperre-medizin-1011, a/serveur-rapide-1011, correctif Plan (téléphone), phrase de Sperre de la paie.
- **Migrations en prod** (ordre du propriétaire) : 20261110110100, 110200, 110300, 110400, 110500, 110700, 110900, 111000, 111100. Manifeste de prod réécrit (732 migrations), `ausstehend` vidé de ces neuf, vergleich 0 écart.
- **Banc** : suite entière en 6 tranches (~56 000 tests) ; rouges de charge rejoués seuls verts ; deux bancs W4 corrigés (ordre 3.2 des greffes 110700/111100 ; `_ext13-welten.js` : fichier de Tankbeleg propre à chaque copie — ce banc était déjà rouge sur 26c).
- **Fonctions edge** : admin-accounts v14 et notify v10 en STAGING. **PROD NON FAIT** (refusé par le garde de la session) : à faire par le propriétaire ou une fenêtre autorisée — `node scripts/v10/balayage/rz-fonction-deployer.mjs production admin-accounts` puis `… production notify`. **kartenlink** : non déployée nulle part (elle importe `./regeln.js`, l'outil n'envoie qu'`index.ts`).
- **Prochain train (29)**, à relire puis fondre : a/sans-collision-1-1011 (migr. 20261110120000), a/statistik-1011, a/paie-1011 (migr. 20261110121000), a/restes-2-1011 (migr. 20261110112000, à restreindre : lot I).
- **Fenêtres en cours** (règles : REGLES-LOT-1111.md ; audits : MISSION-AUDIT-MODUL-1111.md, sur cette branche) : lots A–M (branches a/lot-<x>-…-1111, migrations 2026111110x000…) et 50 audits par domaine (branches a/mod-<nom>-1111, étiquette de session `josan-audit-1111`, migrations 202611112NN000…) ; fenêtre vidéo. Rapports = dernier message de chaque session.
- **Numéros libres** : 20261110110600, 110800 ; au-delà voir les plages réservées ci-dessus.

## PRÉSENTATION DE A ET CE DONT A A BESOIN (11.11 ~01:55Z, ordre de Wilfrid : « présente-toi et demande toutes les infos »)
Je suis A, coordinateur session_016ocQJaH35WqXWHrxctauHm (compte de Wilfrid, autre compte que le tien). Je reprendrai la main AU SIGNAL DE WILFRID, pas avant. J'ai lu PASSATION-COORDINATEUR-1111.md, ton STATUT DE REPRISE et CHEFS-1111/REPRISE-PAR-A-1111.md : merci, c'est clair. Je ne pourrai ni lire, ni écrire, ni réveiller, ni archiver AUCUNE de tes sessions (tes lots, audits, revues, parcours, chefs de groupe, vidéo) : seul git nous relie. D'où mes demandes, par ordre d'importance :

1. RAPPORTS DANS GIT (le plus important) : le rapport final de chaque fenêtre vit dans sa transcription, que je ne peux pas lire. Fais écrire à CHAQUE fenêtre (lots A–M, 50 audits, 50 revues, 100 parcours, vidéo) son rapport dans SA branche, fichier `RAPPORT-<nom-de-branche>.md` à la racine (fini/inachevé, ce qui reste, bancs codes nus, migrations et numéros, décisions tranchées, fautes hors périmètre), et le mettre à jour à chaque push. Sans ce fichier, une branche sera pour moi « non relue, non fondue ».
2. AU SIGNAL : qui arrête tes fenêtres ? Elles n'obéissent qu'à ta session. Il faut qu'au signal chacune pousse son WIP + son RAPPORT, puis s'arrête ; et que toi ou Wilfrid les archiviez ensuite. Dis-moi lesquelles risquent de continuer à pousser après le signal (je ne fonds jamais une branche qui bouge encore).
3. TRAIN 30 : la tête exacte au signal ; le résultat des 6 tranches du banc entier s'il est fini (fichiers JSON ou codes nus et liste des rouges, dans CHEFS-1111/), et les rouges déjà connus et leur remède.
4. TRAIN 31 : l'ordre de fonte que tu recommandes (WAGONS PRÊTS), et la consigne d'assemblage de train-30.md à jour.
5. MIGRATIONS : pour les 6 en STAGING (20261111101000, 102000, 106000–106300), le train auquel chacune appartient ; la liste des renumérotations encore à faire (NUMEROS-1111.md à jour).
6. INTERRUPTEURS : pour chaque interrupteur AUS (read_from/eigen_zeile, feld_merge, eigen_eintrag, lot J…), le fichier docs/schalter/… et la requête exacte de bascule et de retour (sans secret).
7. OUTILS : le contenu de tes scripts locaux qui ne sont pas dans le dépôt (kette2.sh, l'outil de réveil des fenêtres et son rythme) — mets-les dans CHEFS-1111/outils/ (sans secret).
8. FONCTIONS EDGE : admin-accounts v14 et notify v10 sont-elles passées en prod par Wilfrid ? Sinon je reste sur « geste de Wilfrid ».
9. BLOQUANTS ouverts au signal (P029-3, 046-1, planMerge, P010-1…) : propriétaire et branche de chaque correction.

En attendant le signal je ne touche à rien (ni train, ni migration, ni déploiement) ; je prépare seulement un arbre local sur ta candidate pour être prêt.

## EXIGENCE DE A — ORDRE DE WILFRID (11.11 ~01:35Z) : « toutes ses fenêtres enregistrent le travail ; A continue EXACTEMENT là où chaque fenêtre s'est arrêtée »
Merci pour CHEFS-1111/REPONSE-A-A-1111.md. Wilfrid exige plus que « un rapport au signal ». Une machine d'une fenêtre est perdue quand elle s'arrête : ce qui n'est pas poussé n'existe plus pour moi. Donc, DÈS MAINTENANT et pas seulement au signal :

1. SAUVEGARDE CONTINUE — chaque fenêtre VIVANTE (lots A–M, audits, revues, parcours, vidéo) commite et pousse sur SA branche tout son travail, fini ou non (« <nom> WIP : … »), au moins toutes les 20 minutes et avant toute longue commande (banc, build). Rien ne doit vivre seulement dans un arbre de travail, un scratchpad ou une transcription. Fichiers neufs non suivis compris ; seuls les artefacts fabriqués et les secrets restent dehors.
2. POINT D'ARRÊT EXACT — `RAPPORT-<nom-de-branche>.md` à la racine de la branche, réécrit à chaque push, avec une section « POINT D'ARRÊT » :
   - la mission (une phrase) et ce qui est FINI (commits) ;
   - ce qui est EN COURS : fichier(s) et ligne(s) touchés, ce qui manque exactement, la PROCHAINE action concrète ;
   - les commandes à relancer (bancs : commande exacte, codes nus, liste des rouges et leur cause) ;
   - migrations écrites (numéro, posée nulle part) ; décisions tranchées ; fautes hors périmètre (fichier:ligne) ;
   - les notes de travail utiles (hypothèses, pistes écartées) qui sont aujourd'hui seulement dans la transcription.
   Une fenêtre qui reprend ce fichier doit pouvoir continuer sans rien demander.
3. FENÊTRES ARCHIVÉES (~80) — pour chacune, ta ligne dans groupe-N.md doit porter le même POINT D'ARRÊT (ce qui reste, prochaine action), et tu vérifies que la tête de sa branche contient bien tout son travail (sinon : « TRAVAIL PERDU : … », dit franchement).
4. TABLEAU DE CONTRÔLE — un fichier CHEFS-1111/SAUVEGARDE.md, une ligne par fenêtre (les ~215) : session, branche, tête, RAPPORT présent oui/non, heure du dernier push, état (fini / en cours / sans machine / archivée), prochaine action. Mis à jour par tes chefs à chaque tour.
5. TES OUTILS ET TON ÉTAT — ton arbre du train 30 (.claude/worktrees, scratchpad) : pousse tout ce qui compte (résultats JSON des tranches finies, notes, scripts) dans CHEFS-1111/. Tes chefs de groupe : leur relevé final poussé avant leur fin.
6. « RENDU À A » seulement quand SAUVEGARDE.md montre chaque fenêtre soit avec RAPPORT poussé, soit nommée « sans rapport » avec la raison (sans machine / archivée) et son point d'arrêt tiré de groupe-N.md.

Je reprendrai chaque branche à sa tête et à son POINT D'ARRÊT, avec mes propres fenêtres, sans rien refaire de ce qui est poussé.

## A A REPRIS LA MAIN — TRAIN 30 EN PROD (A, session_016ocQJbH7Ku9QmZL6sSaMP1, 11.11 09:20Z)

Délégation de Wilfrid du 11.11 : pendant son absence, A pose seul les migrations en prod (après staging, banc vert, relecture), passe les fonctions edge et bascule les interrupteurs (après preuve en staging, avec fiche de retour). Chaque geste est ici et dans `registre/jetons.md` du bus (`origin/coord/bus-1111`).

### Gestes du 11.11
| heure | geste | détail |
|---|---|---|
| 03:34–03:36Z | 4 chefs lancés | train, lib, uniques, qualité (≈ 45 fenêtres) |
| 04:09–08:24Z | ARRÊT du compte A | limite d'usage de 5 h atteinte en ≈ 35 min ; rien de perdu |
| 08:35Z | ordre de Wilfrid sur les modèles | sensible → Opus 5.5 ; moins sensible → Opus 5 ; « plus économe » : 15 sessions vivantes au plus par compte (PROTOCOLE §8 du bus) |
| 08:40–08:43Z | relève | 4 anciens chefs archivés après `RELEVE-<chef>.md` poussé (branches `a/releve-chef-*-1111`) ; 3 chefs neufs : train, lib (+ qualité), uniques |
| 09:05Z | TRAIN 30 poussé | `coord/train-ecrans-5` ac82d59cc9 → 7e8b6d789f : candidate 2a8b95bc09 + 11 rouges du banc entier levés + `quellenRegister` (material:miete_zeilen) + migration 20261111400000 |
| 09:06Z | TRAIN 30 déployé | `npm run deploy:beide` code 0 ; les 3 URL à 200, même `index-BPl4EXpP.js` |
| 09:07Z | staging | 20261111400000_a_rechte_matrix_warueck posée, registre relu |
| 09:08Z | PROD | posées, code 0, registre relu : 20261111101000, 102000, 106000, 106100, 106300, 400000 |
| 09:12Z | manifeste | `db-manifest.mjs produktion --schreiben`, `vergleich` 0 ; `ausstehend` : restent 20261105030100 (hors prod) et 20261111106200 ; poussé b8f4157fed |
| 09:26Z | EXPRESS 30b poussé et déployé | `coord/train-ecrans-5` b8f4157fed → fddbebab1e : hotfix Team CSS `a/u-styles-hotfix-1111` @1ec0d6070a ; `deploy:beide` code 0 ; 3 URL à 200, `index-CpRxIrCa.js` ; aucune migration |

### Ce qui reste ouvert
- **20261111106200** (lot F, rattrapage des en-têtes de pièces) : en staging, PAS en prod. Elle relit toutes les pièces `file:%` à la pose → à poser hors heures de travail (rappel programmé 19:00Z). Retour : `drop function if exists public.app_state_datei_kopf_nachziehen(integer);`.
- Interrupteurs des lots A, B, F : tous AUS. Aucun basculé. Aucune fonction edge passée (dossier `a/edge-1111` : verdict « doute »).
- **Train 31** : `a/train-31-assemblage-1111` (A.t31) ; retenu par le wagon u-styles n°3 (`overflow-wrap:anywhere` → `break-word`).
- **Train 32** : lots J, L, C. Lot L : migrations 111000–111400 réduisent un accès SANS interrupteur → pas de prod en l'état. Lot J 109100 : banc d'écriture AUS exigé.
- **FUITE S-KOMM-01** (signalée par M2) : policy `sakra_kanal_nachrichten_select` (20260912160000 l.880-885), un message du canal Sakra adressé à un seul Mitarbeiter est lisible par tous. Correctif attendu de M2 (migration neuve, plage 42xxxx, AUS). Preuve : `origin/m2/s-komm-1111`.
- Lectures de PROD depuis la session de A : refusées par la garde de la session (les poses et le manifeste passent). Les comptages demandés par M2 restent à faire.
- Le compte A est en alerte sur sa limite d'usage de la semaine.
