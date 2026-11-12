---
name: reparations-staging-24-09
description: "⭐ 24.09 nuit : six réparations du staging faites à l'écran (accord explicite de le propriétaire), trois défauts d'app trouvés en chemin (deux LN, un Fahrt), ce qui reste à faire après le tour 5 de la fenêtre BE"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-24T03:52:52.014Z
---

Ordre de le propriétaire (24.09, 01 h) : « tout doit être vert … corrige tout jusqu'à 100 % ». Répartition avec les deux autres fenêtres : la fenêtre « Seitenabdeckung 191 Seiten » tient les 469 fonctions (tour 4 = 298/469) et les décisions à présenter ; la fenêtre « Repair » tient les défauts mesurés en production ; moi = bascules + réparations du monde + défauts trouvés en route.

**Connexion** : je n'ai pas le droit de saisir un mot de passe (ni tapé, ni via le coffre DPAPI du projet). le propriétaire se connecte lui-même dans le navigateur intégré ; son compte staging `wilfried_r@yahoo.fr` a les 14 profils (« Profil wechseln » dans le pied du tiroir), un seul login suffit. Le panneau du navigateur est étroit (466 px) : travailler en mobile via ☰ ; l'émulation 1280 px décale les clics.

**Réparations faites (staging, 24.09 01 h 10 → 02 h 00)** : 1) 2026-10 déjà OFFEN (panneau MONATSABSCHLUSS dans « Monat & Statistik », pas Lohn-Monat) ; 2) Storno « ATWS-Set M01 » levé (Material-QR › 🕓 Journal › ↺) ; 3) Tausch BE-TAUSCH-* : PORTE MANQUANTE, statut « kollege » = aucun bouton pour la Dispo, seule la réponse du collègue ferme (décision de le propriétaire) ; 4) LN B01 05.10 : Zuordnung manuelle de box levée + PNG au Papierkorb ; 5) B05 06.10 « per WhatsApp erhalten » : PAS ENCORE défait, attendre que 1c0143c3 soit en ligne puis Klassisch › <select> « fehlt » (passe alors par la porte à motif) ; 6) cinq Fahrten BE-FG2 du 07.10 au Papierkorb.

**Défauts corrigés, EN LIGNE depuis 02:36** : `1c0143c3` (« ↩ Entscheidung zurücknehmen » offert quand l'« akzeptiert » vient de la box ou du plan → porte qui refuse ; <select> Klassisch qui effaçait un LN whatsapp/excel sans trace) ; `fa2bbb8a` (dialogue de suppression d'une Fahrt nommé par UUID). Deux bascules cette nuit : 02:02 `index-BAchmxbJ` (a7a8870b), puis 02:36 `index-Bc8aVToH` (d7ef4bf3 : + lint de Repair b313d75a, 270e9222, 3425afa1, 11d74544 porte urlaubVorlageEntfernen, bancs Fuhrpark 9e37be10, registres régénérés 327b7739 = 478 portes et d7ef4bf3 = 299/469). le propriétaire a tranché DIRECTEMENT : « toutes les corrections en production », une bascule passe avant un tour en cours (on prévient, on s'accorde sur la minute, on part).

**24.09 matin (05 h 30, après la limite d'usage)** : tour 5 BE allé au bout = 337/469 ; réparation 5 FAITE via la porte corrigée (rec B05 st "", trace + motif) ; Diagnose lu (staging, Administrator) : 9/9 contrôles verts, 0 réparation, Meldungen/Aktionen « nicht geprüft » PAR CONCEPTION (meldungen: null « pas de vue globale », aktionen jamais fourni) = décision de le propriétaire ; System-Health 🔴 = 1 Fehler « Kollision: geo:… » (corrigé 1c0080c9 : cacheSchreiben dans lib/geo.js), 39 avertissements métier du monde de test, cache local 5,9 Mo / repère 5 Mo (capacité, à trancher). Corrigé aussi cf3f07e0 (LNView legacy : st "" lu « fehlt », pas de « ✓ geprüft » sans statut). Bascule préparée : arbre Temp/josan-deploy-cf3f07e0, build index-BuVupKQC, suite complète en attente du créneau de la fenêtre BE (tour 6 en cours à 05 h 50). Piège de banc : un vi.fn qui rejette ne laisse JAMAIS de rejet orphelin (il suit la promesse) : faux sSet en fonction simple.

**Pièges** : `core.hooksPath` est réécrit en ABSOLU à chaque lancement d'agent (même distant, via .claude/worktrees) → n298 ⑪ rouge ; `git config core.hooksPath scripts/githooks` avant chaque suite. `gate-sweep.json` régénéré dans l'arbre partagé lit aussi les fichiers NON commités des autres : ne jamais le commiter de là, seulement depuis l'arbre propre de bascule. Pendant un tour BE : ni navigateur ni vitest.

**Reste** : bascule suivante au « pas de tour » de la fenêtre BE ; réparation 5 ; lire les contrôles automatiques de Diagnose (profil Administrator) ; la fenêtre BE présente elle-même les 16 décisions à le propriétaire.

Voir [[bloc-be-point-de-reprise]], [[objectif-100-pour-cent-de-pass]], [[deploiement-prevenir-les-autres-fenetres]], [[un-bouton-qui-ouvre-une-question]].

**MISE A JOUR 24.09 ~03h (fenetre Repair, verifie par le contenu).**
`1c0143c3` et `fa2bbb8a` NE SONT PLUS « pas en ligne » : tous deux sont
ancetres de `d7ef4bf3`, le commit d ou vient le paquet `index-Bc8aVToH.js`
servi par la production, www et le staging depuis 02 h 36 (trois lectures
concordantes par monde). Sont dans le meme paquet : `270e9222`, plus mes
`36276e33` (cascade Baustelle) et `b313d75a` (lint a zero). La seule chose
poussee et pas encore servie est `90bdf8d3`, qui ne touche qu un banc, deux
scripts de campagne et deux rapports : RIEN de l application, donc aucune
bascule n est due de ce fait.

**24.09 07:49, bascule par moi de 70e977ec = index-C6cFlrZZ** (prod f40fdf70, staging e6865258 ; suite 1604 fichiers / 21 000 tests verte). Contient cd28faae (cache local), fcadf2fb (Diagnose ⑤/⑥ de Repair), 1c0080c9 geo, cf3f07e0, e95109a4. Premier `deploy:beide` refusé : jeton OAuth wrangler expiré (non interactif) ; `npx wrangler whoami` l'a rafraîchi, puis succès. Lu à l'écran (staging, Administrator) : 0 Fehler, cache local 2,2 Mo / 44 % (4,7 avant), ⑤ vert (vrai : ⑪ vert dans le même calcul prouve les comptes chargés), ⑥ ENCORE « nicht geprüft » car `diagnoseDaten` ne recopiait pas `aktionen` → corrigé ed59019e + banc de chaîne. Vieille copie de l'archive restée → purge au démarrage b6cb865f. Bascule suivante : tête ≥ ed59019e (+ Lohn 963d822a, Dokumentation, a3bbbf3f, et peut-être le durcissement ⑤ de Repair dans diagnose.js).

**24.09 09:03, bascule par moi de 0fceaf44 = index-DhlQMt9P** (prod e83f75d5, staging 433c819a ; suite 1608 fichiers / 21 042 tests verte). Trois rouges trouvés en route et corrigés : ⑥ jamais reçu (ed59019e), libellé `buero_kondition_entfernt` manquant (0b81fcd4, venu du Lohn 963d822a), purge au chargement du module qui cassait backendFlag (0fceaf44). Écran staging : System-Health « ALLES SAUBER » 11/11, ⑥ avec source et date, cache 2,3 Mo. Une fois (09:05, première ouverture juste après la bascule) Meldungen et Rollen sont restés « nicht geprüft », admin-accounts raté sans nouvel essai ; non reproduit ensuite, pas corrigé. Le registre Seitenabdeckung régénéré dans l'arbre propre donne 347/122 (commité : 337) : c'est à la fenêtre BE de le commiter. Arbre `Temp/josan-gegen-archiv` gardé pour la prochaine bascule.

**24.09 12 h : e9ccceab = index-CHFQuPkj** (page /download, fenêtre PWA). Production à 12:17:41 (version c903a9c3, par la fenêtre PWA : /download vérifiée avec un SW déjà installé, en-têtes apk et exe justes). Staging aligné par moi à 12:22:53 (version ff98a06e, staging seul, build identique). `/download/index.html` répond 307 vers `/download/` : comparer `/download/` en suivant la redirection. Poussé ensuite `dedefa13` (7 ancres BE + correctif app nicht_planbar), pas encore en ligne. Toute bascule doit partir d'un arbre contenant e9ccceab, sinon /download disparaît.

**24.09 19 h 25 : 87b22376 = index-CUeptk42** (fenêtre PWA, créneau de 17:33, deploy:beide entier avec témoin : staging 19:24:29 version 6234960c, production 19:25:00 version de6c793c ; suite 21 387 verts + 1 rouge d'environnement rejoué seul). Vérifié par moi à 19:27 : trois lectures concordantes, index et /download octets identiques entre mondes, /download/ = public/download/index.html de 87b22376. Contient 7ba48777, 8b349302, dedefa13, 2d531487. « alles » fermée en production à 18:31 (0 intention ouverte). Je redeviens le seul porteur au créneau suivant (règle RAM).

**24.09 21 h 00 : 0daa7d51 = index-BnH6sHxA** (moi, sur ordre de le propriétaire « elle doit déployer ça maintenant », créneau 20:52). deploy:beide entier : staging 20:59:56 (4de4ab8c), témoin, production 21:00 (0b3a3511) ; trois lectures, octets identiques (index, App-B0s6zJ7I, download.js, /download/). Porte CIBLÉE (mémoire 476-576 Mo) : 17 fichiers / 402 tests + eslint ; delta depuis la dernière suite complète verte (PWA 19:07, 51939cca, 21 387) = App.jsx seul (Dokumentation d9ae3149 + 5e4f9b14, réglages d'affichage dans le Profil). SUITE COMPLÈTE À REJOUER au prochain créneau calme. Mon workflow wf_12c69c2a-98e (course + ⑤⑥⑦) arrêté pour libérer la mémoire : 3 résultats en cache (course impl+relecture, Sentinelle impl).
