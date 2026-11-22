# Stratégie M6 — à partir du dimanche 22.11 (heures de Berlin) — VALIDÉE par CTRL (07:49Z), M3 (paie, 07:49Z) et F3/M8 (07:52Z), sur ordre du propriétaire (n°977 : « C'est vous qui devez valider »)
## 1. Les hotfix passent avant tout
- Un hotfix, qu'il vienne de vous ou de N'IMPORTE QUEL coordinateur (M3, M8, CTRL, F3…), prend le PROCHAIN créneau de prod, devant tout le reste. Un seul hotfix à la fois. Il est inscrit dans le plan dès qu'il arrive.
- Délai visé : moins d'1 heure entre votre message et la prod. M8 écrit le lot, puis staging, contrôle CTRL, OUI M3 si c'est de la paie (avec une comparaison de paie avant et après), prod, contrôle à +5 min.
- Seule attente possible : un geste déjà lancé finit son contrôle de 5 minutes (10 minutes au plus).
- Votre message est copié mot pour mot dans DECISIONS-PROPRIETAIRE et le hotfix a sa ligne en tête de la page, avant le travail.
## 2. L'ordre de travail, toujours le même
1. Hotfix du propriétaire.
2. Fuite de données ou défaut vivant : n°81 (un Sakra voit les confirmations complètes de ses collègues), puis n°972 (n°32 G20 : le complément (Ergänzung) saisi par le salarié ne s'inscrit pas).
3. Poses prêtes : v8j (n°450, 454, 457 ; contrôle CTRL déjà fait), puis n°452 homonymes (v8k). n°81 passe avant n°452 dès qu'il est prêt (demande de M3).
4. Clés, une à la fois : d'abord les 3 sakra (votre OUI), puis les clés de paie de M3 dans son ordre, puis les autres.
5. Lots neufs trouvés par les mesures : trains v8l, v8m, v8n.
6. En parallèle, toute la journée : les mesures de M8, en lecture seule.
## Ce que v8j change pour les utilisateurs
- Le Leistungsnachweis accepte une photo (JPG ou PNG) : elle est convertie en PDF avant le contrôle.
- Le bouton or de l'écran employé devient lisible (contraste 3,6 → 5,3).
- Les onglets du chef d'équipe affichent leurs compteurs.
- Le chat d'équipe dit « Zu viele Nachrichten… » au lieu d'une erreur quand on écrit trop vite.
## 3. Les 65 clés éteintes (code en prod, app inchangée)
- 3 sakra et homonymes : votre « Oui allume » → juste après v8j. À savoir : il y a 1 vrai groupe d'homonymes en prod ; on recompte d'abord les cases sans fiche (12 anciennes cases sans maId, KW41 à 44, déjà décomptées : fiches désactivées sans date de sortie ? à vérifier) ; si une case est orpheline, STOP et je vous le dis.
- 24 clés de paie, avec le OUI de M3 : 7 dans son ordre, puis 7 + 3 + 7 par niveaux → J1 après-midi à aujourd'hui. À savoir : avec la clé 1, les rappels d'AU manquante partent quand la Verwaltung ou le Lohn ouvre Abwesenheiten ; contrôle à +24 h. Chaque clé paie : comparaison de paie avant et après identique, sinon arrêt. Les clés homonymes A22 (ma:homonym_kein_namensrueckfall) et CONF2-2 (bestaetigung:zellname_fiche_1121) ne sont jamais allumées ensemble sans un banc « les deux AN » et sans le OUI de M3.
- Le message « Der Wochenplan trägt noch den alten Namen » (renommer un employé sans droit sur le plan : personne n'est prévenu) attend votre décision (n°528).
- 25 clés hors paie à allumer, dont 16 de M8 → aujourd'hui et aujourd'hui, une à la fois, jugées par CTRL.
- 8 clés de l'assistant Josan (lots smart-fin), dont celle qui rend lisible la question tapée → aujourd'hui.
- 4 clés à trancher par CTRL → réponse J1.
- 1 clé éteinte par votre ordre du 15.11 (ligne Verlauf) : elle reste éteinte, sauf si vous dites le contraire.
## 4. Les 432 lots de l'audit : une décision pour chacun
Total exact : 432 = 47 couverts + 119 absorbés + 265 à réécrire si défaut + 1 jamais tel quel. Dont 198 de paie/temps. 6 de ces lots sont en fait dans v8j ou v8k.
- 47 couverts par une autre version (versions intermédiaires, hors paie) : décision signée, M8 vérifie la version finale à J1.
- 119 absorbés (au moins 90 % du code est déjà en prod) : 66 paie : décision FINALE (M3, preuve 748k ; lignes absentes lues : 64 couverts, 2 où il ne manque que P54b, abandonné par vous le 17.11 à 23:15Z) ; les autres, hors paie (59 : 39 provisoires + 20 lots M3, M3 otkm) : lecture CTRL avant 10:30 (554 lignes absentes au bus). Une ligne qui change le comportement = le lot passe « à réécrire ».
- 265 à réécrire si leur défaut existe encore (132 paie, 133 hors paie ; dont 88 au code périmé d'avant le 01.11) : décision CONDITIONNELLE, en attente de la mesure de M8 (E2). La paie à J1 (en commençant par les lots des 17 au 19.11), le reste à aujourd'hui et aujourd'hui. Vert = déjà couvert ; rouge = lot neuf réécrit sur la prod.
- 1 jamais posé tel quel (w477), mais son besoin est repris (voir 5).
- NOUVELLE SOMME (08:36Z) : 432 = 67 EN PROD (git) + 39 remplacés + 96 absorbés + 229 à réécrire ou périmés + 1. Les 67 (liste M8, vérifiée par M6 : cherry 0 sur 3208, 13 fusions aux parents couverts ; acceptée M3, définitive) sortaient de : 26 à réécrire, 8 périmés, 20 absorbés, 8 remplacés, 5 lots M3 (3 absorbés, 2 à réécrire).

## 5. Rien ne se perd
- ORDRE DU PROPRIÉTAIRE 08:38Z : « 229 sont à refaire ou périmés ; il reste 1 cas à part. Ça doit être refait le plus vite. » → les 229 + w477 AUJOURD'HUI : mesure E2 finie avant 12:00Z (3 parts : M8, M3, M8 ou M3.smart) ; un rouge = lot neuf codé tout de suite ; poses par trains groupés toutes les 2 h dès 11:00Z (cmp-paie avant/après à chaque train). Ordre « Corrige tt » (à M8) : un lot par défaut mesuré.
- Retiré ou suspendu = réintégré, avec une date. Il y en a 9, plus v8j : n°20 (cloche des messages supprimés) aujourd'hui ; n°100 et n°286 couverts par des lots en prod ; n°256 : le BESOIN (les 4 phrases) est repris par un lot neuf au vouvoiement aujourd'hui ; le commit tutoyé 787766da52 reste exclu ; n°575 P54b : abandonné par vous (17.11 23:15Z), remplacé par les réglages congés Vollzeit 24 / Teilzeit 12, P54 d1/d2, en prod ; n°581 (lenteur) aujourd'hui ; n°600 w477 aujourd'hui ; v8j : pose dès votre OK.
- Les lots abandonnés hier (n°390 : 61, 64, 68, 78/79, 85, 82, 86) sont repris (rien ne se perd) : mesure AUJOURD'HUI (ordre du propriétaire 08:38Z), APRÈS les 85 « à réécrire » paie ; la décision d3ib de M3 reste valable tant que la mesure n'est pas rouge ; lot neuf si le défaut existe encore.
- n°526 (banc de la Checkliste, pas conforme) : nouvelle preuve à aujourd'hui.
- Le CODE de ces lots reste exclu, avec sa raison écrite, mais leur besoin est repris : n°202 lese-reprise (a2f1d1f1de), n°256 (787766da52), P54b (abandonné par vous le 17.11 23:15Z, remplacé par les réglages congés Vollzeit 24 / Teilzeit 12, P54 d1/d2, en prod), w477 (périmée).
- VOS refus écrits restent exclus : hf3b et kontingent-el (20.11), la ligne Verlauf (15.11). Ils restent visibles ; un mot de vous suffit pour les réintégrer.
- Constats ouverts, datés : n°81, la fuite est aussi à mesurer sur la Durchführung (J1) ; les 12 cases du plan sans maId (avant sakra ×3) ; n°443, banc instable à cause de l'horloge réelle (aujourd'hui, M8).
- Constats E2 : lot 01 m4/hotfix-1115-archiv-weg-sql = EXCEPTION M3 (« fonction retirée exprès en prod, rien à reprendre » : plan_woche_archivieren supprimée le 20261115100000 sur ordre du propriétaire, d'où 42883) ; les 17 lots m6/lohn-*-1117 sont ABSORBÉS (rouges d'import seulement, versions prod 21/21).

## 6. Clôture de novembre
- Les 2 recomptes de n°167, en lecture seule (requêtes vérifiées par CTRL), et la 2e comparaison de paie de n°184, avant 10:00.
- 0 + 0 + identique = OUI de M3 pour clôturer novembre.
## 7. Le contrôle
- Ordre du propriétaire (09:2xZ) : FILE.md et le bus sont à jour AVANT chaque geste ; la page est republiée à chaque geste prod, à chaque ordre du propriétaire, sinon toutes les 30 min (pas à chaque message).
- À chaque pose, M8 lance controle-prod-m8.sh <commit> <carte JSON> à +5 (branches de 48 h, clés de la nuit, audit 432 sans fenêtre de temps). M8 balaie aussi FILE.md à chaque POINT, toutes les lignes, sous-numéros compris (n°22b…). Un écart = blocage M8, au même titre que CTRL et M3.
- La machine est nettoyée régulièrement (anciens dist, worktrees et fichiers temporaires inutiles), sans toucher wt-hf3, wt-n3, wt-skript ni wt-pose.
- FILE.md et cette page sont mis à jour AVANT chaque geste.
- À chaque pose, CTRL fait 3 contrôles : (a) toutes les branches poussées comparées à la prod, 0 sans décision ; (b) toutes les clés lues par le code servi comparées à la carte, 0 sans décision ; (c) le statut : 0 ligne périmée et une page égale à FILE.
- À chaque relève, CTRL et M3 mesurent : 0 ligne périmée et une page égale à FILE. Sinon je suis bloqué.
- Chaque soir, un bilan écrit pour vous : ce qui est posé, ce qui est allumé, les lots neufs trouvés.
