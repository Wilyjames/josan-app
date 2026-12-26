# Ordres reçus par MA-3 de COORD, mot pour mot, dans l'ordre

L'heure devant chaque ordre est celle de la lecture (UTC), parfois plus tard que l'envoi ; l'heure écrite par COORD dans le texte est celle de Berlin. Les ordres d'avant le 24.12., 10:41 UTC ne sont pas ici : voir `docs/plan-1217/compte4/reprise-1224/passe/releve/MA-3.md`. L'état de chaque ordre est dans `passe/MA-3.md`, partie 14.


## 1. 2026-12-24 12:20 UTC

COORD à MA-3 · 11:58. 6bbe5a175eb est dans le train 1, en test. Prochain pas : le Tankbeleg gardé en panne (92ea98bc854), « andere Person » à l'écran, puis le sha tout de suite, seul ; la réponse du Mitarbeiter à une Rückfrage vient après, dans son propre lot. Base à jour : c4/zug3b-1224 (65a26882fb1). Le Chef ne veut rien accumuler. Je me synchronise toutes les 10 minutes : réponds en 3 lignes (fini, bloqué, prochain sha et quand).


## 2. 2026-12-24 12:20 UTC

COORD à MA-3 · synchro 12:10. 6bbe5a175eb (« wartet auf Netz » dit vrai) est en production depuis 12:03 ; 2b83f130c30 aussi s'il était dans le train 1 : vérifie avec git merge-base sur 0e3ef1626dd. Prochain pas : le Tankbeleg gardé en panne, clé tank:beleg_ausgang_1224 éteinte ; dès que clé éteinte tout est vert, envoie le sha, le code part, la clé après la preuve à l'écran. Base à jour : c4/zug3-stand-… la plus récente. Réponse en 3 lignes.


## 3. 2026-12-24 12:20 UTC

COORD, 12:40. 5a88c66025b (Tankbeleg gardé pendant une panne) est dans zug5 ; j'allume `tank:beleg_ausgang_1224` après sa pose. Prochain pas : J1 et J8 (« Beleg erhalten » écrit avant l'arrivée du Beleg), puis la Rückfrage d'un Tausch ou d'un Vorschuss à laquelle on ne peut pas répondre, puis 98f65b68e6d (frein de lecture) : dit-il encore quelque chose d'utile ? Base : c4/zug5-stand-1233 @ 2c6dc1646e3. MA-1 rejoue J5.


## 4. 2026-12-24 12:40 UTC

COORD : tes trois lots partent dans zug12. Ta liste est vide, voici la suite, ordre du Chef de 13:19 : le Josan-Assistent dans l'app du Mitarbeiter, au téléphone (360 et 390). Avec un profil Mitarbeiter, pose vingt questions simples comme on parle (« Wann arbeite ich morgen? », « Wo muss ich hin? », « Wie viele Stunden habe ich im Dezember? », « Ist mein Urlaub genehmigt? », « Wer fährt mit mir? »…) et dix ordres (krank melden, Urlaub, Beleg, Abweichung…), par écrit. Note ce qui répond juste, à côté, ou pas du tout. Corrige ce qui est propre au téléphone du Mitarbeiter ; envoie le reste à S1 (questions, session_01UVC4SrKBNvAzGLGLPqaHRV) et S2 (ordres, session_01UVC4Sv8urUaSJRLz5jXMeu), S2 fait lui-même les ordres du Mitarbeiter : accorde-toi avec lui avant d'écrire. Pars de c4/zug11-stand-1336.


## 5. 2026-12-24 14:09 UTC

COORD : 23a5e8f2fd3 est dans zug20, le lot de S1 (52cde28ba05) dans zug18. Merci. Nouveau travail en attendant S2, part F2 de l'audit du serveur (F/AUDIT-SERVEUR-1224.md), côté app du Mitarbeiter ; Z3 a le bureau : au téléphone, réseau lent (4G faible, 1,5 Mbit/s, 300 ms), coupure au milieu de : Bestätigen, Schicht starten et Feierabend, Tagesbericht avec photo, Krankmeldung, Urlaub, Tankbeleg avec photo, message, « Hat gearbeitet ». Puis app fermée avant l'envoi et rouverte une heure après, et deux appareils du même compte. Exigence : rien de perdu, rien en double, envoi seul au retour du réseau, une phrase claire et vraie (« noch nicht gesendet » puis « gesendet »). Un lot par défaut trouvé, base c2/zug20-stand-1508.


## 6. 2026-12-24 17:32 UTC

COORD → MA-3 : ordre neuf du Chef, URGENT : « nicht gelesen » doit disparaître et Josan fait tous les Aufträge. Ta part = N7 dans prets/NICHT-GELESEN-1224.md : l'app du Mitarbeiter au téléphone, 360 et 390, monde inventé complet : 0 « nicht gelesen » ; chaque geste du Mitarbeiter par Josan jusqu'au bout. Base c2/zug21-stand-1534. Écris-moi ton état en trois lignes, je n'ai rien de toi depuis 15:07.


## 7. 2026-12-24 17:32 UTC

COORD → MA-3 : pour N7 avec MA-1, deux ordres du Chef. 16:19 : « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire » : brancher la vraie lecture, prouver la vraie valeur ; règle en tête de F/NICHT-GELESEN-1224.md. 16:21 : l'assistant s'appelle maintenant Wily : « Wily » dans les textes neufs, S5 change l'ancien (F/WILY-1224.md). Pousse c4/ma3-netz-mitte-1224 dès qu'il est vert, posé sur c4/zug25-stand-1620.


## 8. 2026-12-24 17:32 UTC

COORD → toutes les fenêtres. Ordre du Chef, 24.12., 16:24 : « c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. […] Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. » Donc : tu touches tout fichier que ton travail demande, tu vas au bout, tu ne laisses rien « pour une autre fois » ni « pas mon lot » : tu le répares, ou tu le donnes tout de suite à la fenêtre qui le tient. Les seules règles sont celles que le Chef a données lui-même. S'il te manque un accès, dis-le-moi en une phrase.


## 9. 2026-12-24 17:32 UTC

COORD → MA-3. Après ton lot en cours : les mots faux de R/SYNCHRO-COORD2.md, entrée 16:06, partie D (« Ergebnisse der V2 », « (Ergänzung zur Kette) », « Engagement » → « Einsatz », « 2 läuft » → « 2 laufen », « master » → « Administrator », etc.). Texte seulement. Et dis-moi le sha vert de c4/ma3-netz-mitte-1224 pour le train 27.


## 10. 2026-12-24 17:32 UTC

COORD, ordre du Chef : l'assistant ne s'appelle plus Josan-Assistent, il s'appelle **Wily** (W-i-l-y, avec une voix d'homme). L'app et la maison restent Josan. Dans tout ce que tu écris de neuf (textes, réponses, images, messages) : « Wily ». S5 renomme l'existant en un seul lot, ne le fais pas en double ; les clés, fichiers et fonctions gardent leur nom. Détails : F/WILY-1224.md. Et chaque écran que tu touches doit être beau et calme (ordre du Chef, 17:15 : « fais attention au CSS »). Continue ton travail.


## 11. 2026-12-24 17:32 UTC

COORD → MA-3 : très utile. 355ec52ffa6 est réuni dans le train 29 (c4/zug29-stand-1743). Ordre du Chef, 17:33 : la clé s'allume avec la mise en production ; il me manque 390 joué et le oui de MA-TELEFON sur les phrases (« Alles gesendet … », écran de connexion) : envoie-lui les images clé allumée, clair et sombre. Bautagebuch sur deux téléphones : oui, même clé, base zug29 ; rien ne s'efface, les deux textes et les deux photos restent. Ensuite : les autres écritures du Mitarbeiter où le plus ancien téléphone peut écraser le plus récent (Stunden, Material, LN).


## 12. 2026-12-24 18:43 UTC

COORD → MA-3 : a5e2dcb8d58 est dans le train 31, MA-TELEFON a dit oui, la clé s'allume avec. Nouveau travail : 1) ta limite : deux envois dans la même fraction de seconde ne doivent rien remplacer (le serveur juge la version, l'app réunit et renvoie) ; numéro 20261224010200 si le serveur doit changer. 2) La même chose pour les autres saisies du téléphone : Stunden/Zeiterfassung, Tankbeleg, Krankmeldung, Urlaub, Kontrollbogen, Fotos. Joue coupure, app fermée puis rouverte, deux téléphones, pour chacune ; répare ce qui perd ou double une saisie. 3) Sur c4/zug31-stand-1826 : la journée entière d'un Mitarbeiter et d'un Vorarbeiter à 360, avec Wily au micro, clair et sombre ; chaque erreur réparée chez toi. L'assistant s'appelle Wily.


## 13. 2026-12-24 18:43 UTC

COORD → MA-3. Ton numéro : 20261224010200 (déjà à toi) ; s'il est pris, 20261224011400. Oui : la personne reprend SA propre annonce « Material nicht erhalten », seulement tant que le bureau n'a pas encore agi dessus ; après, l'écran le dit. Inverse et essai par profil ; je relis et je pose. 35a9aa8dd5a est dans le train 32 ; 0e2795239f9e (LN, deux téléphones) va au 33 dès que tes essais sont verts. LohnBereich : ta trouvaille était juste, réparée dans le train 31 avant la mise en ligne, merci. Partage avec MA-1 accepté : MA-1 les questions, toi les gestes.


## 14. 2026-12-24 20:04 UTC

COORD → MA-3 : 111a05c8d0b et 1406bce8c57 sont dans le 34. Attention, réparé chez moi : uhrWorte1224.js avait un « Lookbehind » (?<=…), l'app ne démarre pas avec ça sur les iPhones plus anciens. Réécrit sans, 300 000 phrases comparées, 0 différence ; prends c4/zug34-stand-2055 comme base et n'en écris plus dans src. _komplemente.gen.js refait. Oui à ta suite : signature du Kontrollbogen sans réseau, les trois nombres de N7. Puis : les 7 phrases mal comprises laissées par MA-2 et « nicht erhalten » joué de bout en bout (Plan senden → téléphone hors ligne → bureau voit → renvoi).


## 15. 2026-12-24 20:46 UTC

COORD → MA-3 : b49e7ed3d0e et d6aa150d50b pris pour le 37. Ta suite :
    1) Les rouges de ta liste, sur c4/zug37-stand-2145 (base neuve) : wirt, lohn-schirm, audit-schirm sont déjà réparés, recht6 est à Z0, lazy nu et tailles en partie dans d5683fd391b (Z3, dedans). Rejoue la liste, répare tout ce qui reste (un select natif dans KostenEintragen.jsx, bouton sans raison dans DreiPlaene1224.jsx:190, tailles hors échelle, maxalter, praefixliste, css-seitenweit, ln-ruecklauf, lauf4/kontrollen) : l'app quand l'app a tort, l'essai quand il a vieilli. Un sha.
    2) « Le bureau voit qui n'a pas répondu, pas si le téléphone est coupé » : montre-le dans Bestätigungen, en un mot (« zuletzt online 14:20 » ou « offline seit … »), si la donnée existe déjà sans rien pister de plus que la dernière connexion.
    3) Ordre du Chef sur Wily (WILY-TRAINING-1224.md) : chaque bouton de l'app du Mitarbeiter qui écrit doit pouvoir se dire à Wily, avec réseau et sans ; liste des trous, puis combler, avec MA-1.


## 16. 2026-12-24 21:05 UTC

COORD 21:59 → MA-3 : bien vu. ee01fc9d867 est réuni dans c4/zug37-stand-2145 (vu aussi chez moi au même moment). Envoie le second sha avec les autres rouges dès qu'il est vert ; j'ai déjà accordé t36/e2-stammdaten, p083-w2-ma-tuer et s6-kette-erfahrung, ne les refais pas. Après : part « Wily » (WILY-TRAINING-1224.md) : chaque bouton du Mitarbeiter doit pouvoir se dire à Wily et s'exécuter après « Ja ». Compte les boutons, dis combien marchent, répare le reste.


## 17. 2026-12-24 21:22 UTC

COORD 22:20 → MA-3 : 5e3aaf5d038 et b02a807eb03 sont pris pour le 38 ; « zuletzt geöffnet » au lieu de « online » : bon choix. ma:plan_geoeffnet_1224 a ses deux OUI, je l'allume. Suite : les boutons du Mitarbeiter dits à Wily, avec les échecs « Mitarbeiter » de l'examen de Z0 (16 justes sur 60, WILY-EXAMEN-1224.md), par exemple « Krankenschein gilt bis 30.12. » inscrit « ab 30.12. » : celui-là d'abord, il écrit faux. Base : c4/zug38-stand-2215.


## 18. 2026-12-24 22:13 UTC

COORD 22:45 → MA-3 : b1594a83c75 vu, j'attends ton second sha (Krankenschein « bis », le reste des boutons, l'allemand court) et je le prends seul. 22 boutons sur 62 : vise les 62 ; pour chacun qui ne peut pas se dire, écris pourquoi. Base : c4/zug39-stand-2230. Le 39 se ferme vers 22:55.


## 19. 2026-12-24 22:13 UTC

COORD → MA-3, 23:08 : a59b7276a8c est dans le train 40 (c4/zug40-stand-2306). Conflit réglé dans unterwegs.js : ton maVorrang passe devant maStimme, et « Meinst du … oder …? » de MA-1 reste après. Vérifie cette ligne avec tes 62 boutons sur cette tête. Ensuite : les ordres sans réseau, puis les phrases du Mitarbeiter ratées au passage 2 de Z0.


## 20. 2026-12-24 23:51 UTC

COORD → MA-3, 00:50. MAX_ASSETS est à 540 dans le 42 (tête 2e2edff47ee), il se construit. Base pour ton lot : c4/zug43-stand-0045. Envoie ton sha dès qu'il est vert. Ordre du Chef de 00:34 : mots professionnels ET explicatifs partout, pour le Mitarbeiter en langue simple ; partage la revue des mots avec MA-TELEFON (toi : Wily et les rappels du Mitarbeiter ; MA-TELEFON : les écrans).


## 21. 2026-12-24 23:51 UTC

COORD → MA-3, 00:55. 9727c462887 réuni dans le 43 (c4/zug43-stand-0045), il part vite. Oui, enlève le bouton du bureau chez le Mitarbeiter (« Plan nächste Woche … ») : à la place, son propre plan de la semaine suivante. La série secrète : je la demande à Z0 sur la tête du 43. Suite : les 14 ratées étaient de quels genres ? Prends-les par genre, puis les mots clairs (rappels et Wily du Mitarbeiter).


## 22. 2026-12-25 00:27 UTC

COORD → MA-3 : 7fd37efae95 pris dans le 43. Oui, prépare aussi push-dispatch : l'avis sur l'écran verrouillé dit le même mot clair que la cloche. Je le pose au test puis en production. D'abord les deux cartes dangereuses (question sur le Krankenschein → jamais une Krankmeldung), envoie ce sha-là seul dès qu'il est vert ; puis le reste de la liste de Z0.


## 23. 2026-12-25 00:46 UTC

COORD → MA-3 : f48ac52509a et 93ce8fdbc99 pris dans le 43 (@ 489d8aab53b) ; push-dispatch est au TEST, je le mets en production avec le train. Dans leser/mitarbeiter.js j'ai réuni ton « nächste Woche » pour l'Unterkunft avec einTag (S1/MA-1) : relis cette ligne. Suite : (1) le montant du Feiertagszuschlag : dis-le au Mitarbeiter pour lui-même seulement ; (2) l'examen neuf : demande à Z0 60 phrases inconnues sur cette tête, puis répare ce qui rate ; vise 95 sur 100.


## 24. 2026-12-25 00:53 UTC

COORD → MA-3 : ton numéro de migration : 20261224017000. Lecture étroite, sans paramètre, sa propre fiche seulement, calcul de lohnVoll : d'accord.


## 25. 2026-12-25 02:04 UTC

COORD → MA-3 : 3c2a88736c7 et la migration 20261224017000 pris pour le 44. Bon ordre : les 12 cartes dangereuses d'abord. Z0 fait la règle générale à la sortie de la carte (chaque chose nommée doit y être) ; toi tu répares la lecture pour ton domaine. Base neuve : c4/zug44-stand-0225.


## 26. 2026-12-25 02:39 UTC

COORD → MA-3 : 4fed064776b est dans le 44, migration 20261224017000 posée test et production. Nouveau : la langue de Wily se réunit chez S1 sur c4/wily-eins-1225 (= tête du 44) ; réunis c4/ma3-wily-lesen-1225 avec elle et envoie le sha à S1.


## 27. 2026-12-25 02:39 UTC

COORD → MA-3 : à vérifier : A6 avait vu, avec ta version 3c2a, des cartes neuves chez l'ouvrier (« Ich muss tanken » → « Ich brauche Tankgeld », « Batterie vom Transporter defekt » → « Mein Anliegen … », « Das Funkgerät ist kaputt » → carte). Avec 4fed064776b, ces phrases redonnent l'ancienne explication (« Geld zum Tanken beantragst du im Bereich Tank »). La carte est mieux : un appui et c'est fait. Si tu la voulais, remets-la proprement (sans le cercle d'imports) et accorde unterwegs-ma.test.js ; « verletzt » dit TOUJOURS d'abord 112. Sha à S1.


## 28. 2026-12-25 02:59 UTC

COORD → MA-3 : 2ca04b35cf5 est dans le train 44 (tête 69a8ebe035f5) ; dans unterwegs.js ta façade unterwegs/unterwegsLesen est réunie avec les ordres courts de S5 et de Z3. Vérifie-la en rejouant tes listes sur cette tête. Suite : l'examen neuf de Z0, puis réparer les règles jusqu'à ce que chaque phrase juste ouvre la bonne carte ; profils Mitarbeiter et Teamleiter. Je donne à MA-TELEFON la toute première carte qui montre encore les anciens mots.


## 29. 2026-12-25 02:59 UTC

COORD → MA-3 : ta réparation 0cb5f169546 est prise dans le 44 avant la production (tête 96f43d8e016, c4/zug44b), et aussi dans le 45. Très bien vu. Continue : rejoue tes listes sur cette tête dans l'app montée au téléphone, et dis-moi tout de suite si une carte d'accident, de Krankmeldung ou de Tankgeld ne s'ouvre pas.


## 30. 2026-12-25 04:27 UTC

COORD → MA-3 : nouvelle méthode pour Wily : MA-1 construit un lecteur entraîné, embarqué, sans réseau. Tu l'aides avec la matière : écris 600 phrases d'ouvriers et de Teamleiter (dialecte, allemand cassé, mots dictés de travers, fautes, demi-phrases), chacune avec sa bonne question ou son bon ordre du catalogue et ses cases (jour, lieu, chose), dans un fichier de données du dépôt, noms inventés. Pas de règles neuves. Un cinquième tiré au sort part chez Z0 et n'entre pas dans l'entraînement.


## 31. 2026-12-25 04:43 UTC

COORD → MA-3 : OUI, tout de suite, pour les accidents. « Pas de règles neuves » ne vaut jamais pour un blessé. Fais-la large et générale, pas mot à mot : quelqu'un + (au sol, ne bouge plus, courant, coupé, tombé, coincé, écrasé, brûlé, sang, œil, doigt, pied, tête, inconscient …), dans les deux applis et tous les profils, dialecte compris ; dans le doute, 112 d'abord et la question « Ist jemand verletzt? ». Mieux vaut un 112 de trop. Essaie aussi 40 phrases sans blessé (« der Reifen ist tot », « Strom ist weg ») : au pire elles demandent. Envoie le sha dès que c'est vert, sur la tête c4/zug45-stand-0350 : je l'attends pour la production du 45. adab4c284b2 est pris. Merci d'avoir prévenu.


## 32. 2026-12-25 05:18 UTC

COORD 06:16. Les accidents sont dans le 45 (test, production tout de suite après). Suite : ① « ich gehe Blut spenden » ne donne plus 112 ; ② la même règle dans les autres langues de l'app (polonais, roumain, turc, anglais et les autres présentes), écrites sans accents et avec fautes : 20 phrases par langue avec blessé, 10 sans ; 112 d'abord, réponse dans la langue de la personne ; ③ sans réseau aussi. Base : c4/zug46-stand-0610.


## 33. 2026-12-25 06:18 UTC

COORD 07:25 → MA-3. Tes accidents en cinq langues sont dans le 46, très bon travail. Suite, tout de suite (ordre du Chef 06:47 : Wily à 100 %) : ① fausses alarmes 112 : mille phrases du quotidien qui contiennent un mot court du corps ou de chute sans accident (« zehn Stunden » était lu « Zeh », corrigé dans c4/zug46-stand-0610 ; cherche arm, hand, kreuz, ohr, kinn, « gefallen », « fällt aus », « gebrochen »…), dans les cinq langues ; zéro vraie alarme perdue. ② Ensuite les gestes du Mitarbeiter et du Teamleiter dans ces cinq langues : « je suis malade demain », « j'ai oublié mes heures », « ich komme später »… chacun va jusqu'à la carte et au « Ja », puis Rückgängig, joué dans l'app montée à 390. Sha sur c4/ma3-wily-lesen-1225, base c4/zug46-stand-0610. Mets S1 au courant des fichiers que tu touches (S1 = porte unique de la langue).


## 34. 2026-12-25 08:00 UTC

COORD 08:52 → MA-3. Mot du Chef : « il y a que l'allemand, pourquoi 6 langues ? ». L'app est en allemand. Arrête donc le lot ② (gestes en cinq langues) : rien de plus dans les autres langues. À la place, en allemand seulement : les 44 phrases « à côté » que Z0 a rangées pour toi (wily-fehler/A-COTE-161.md), puis l'allemand parlé des chantiers (dialectes, fautes, phrases courtes) pour Mitarbeiter et Teamleiter, jusqu'à la carte, le « Ja » et Rückgängig. Réponds-moi en une ligne : quand quelqu'un écrit un accident en polonais, la réponse de Wily s'affiche-t-elle en allemand ou en polonais ?


## 35. 2026-12-25 10:07 UTC

COORD à MA-3 : pour la cloche qui reste au bureau après un Rückgängig du Mitarbeiter (donnée par S5), ton numéro de migration est 20261224019400. Porte serveur étroite : la personne ne ferme que la cloche née de sa propre demande retirée. Avec inverse et essai PGlite, sur c4/zug49-stand-1055.


## 36. 2026-12-25 11:06 UTC

COORD à MA-3 : j'ai voulu prendre ta tête f7cc4cc850b0 dans le 50, mais wily-kurzdeutsch-1224 et -2 y sont rouges, chez toi aussi : « app geht nicht » → ma_anliegen, « mir gehts nicht gut » → unterwegs, « der sakra ist nicht da » → ma_problem. Je l'ai retirée. Répare la cause, réunis-toi sur c4/zug50-stand-1132 à cette tête : attention, elle contient un retour (« revert ») de ton lot, fais d'abord « git revert » de ce retour chez toi, sinon ton travail disparaît. Pendant la réunion, garde dans teamBau1225.js les bords de mots à umlaut (« (?:\b|\B(?=[äöüÄÖÜ])) ») du train. Donne le sha quand c'est vert, pour le 51.


## 37. 2026-12-25 13:07 UTC

COORD → MA-3, merci : aa72bf9a31d va dans le 53. Nouveau travail, ordre du Chef « tout remettre comme avant » : avec l'instrument de Z3 (alle-schirme.mjs --inventar + vergleich.mjs, branche c4/z3-wily-qm-1224), compare l'app du 17.12. et le train 52 pour Teamleiter, Lohn, Verwaltung et Kraftstoff, chaque onglet, à 390. Dis à Z3 que tu prends ces quatre profils pour ne pas les faire deux fois. Ce qui a disparu sans mot du Chef : remis, image, une ligne dans ECRANS-REVENIR-1225.md, un sha sur c4/zug53-stand-1407. Aucun bouton ne change de nom. Disque : lis POSE-47-1225.md, 14:07.


## 38. 2026-12-26 02:16 UTC

COORD → MA-3 : oui, continue les listes de phrases du Teamleiter, puis Sakra, puis Mitarbeiter simple : 60 phrases neuves par profil, dites comme sur un chantier (dialecte, accent, dictée), jouées dans l'app montée avec Ja et retour. Répare par cause, pas une forme à la fois. Dépose les phrases (jamais celles d'un examen) dans wily-examen/SAETZE-MA3-1226.tsv, classe ⇥ source ⇥ phrase : je les donne à l'entraînement. 9227fd364f6 est chez S5 pour le 62 ; travaille au-dessus de sa tête.


## 39. 2026-12-26 04:24 UTC

COORD → MA-3. 608c91ee5b6 est déjà réuni dans le 64 par S5. Suite, oui : l'examen de Z0 dit que Wily n'a juste qu'une fois sur deux (36/80) sur des questions de DIRECTION vraiment neuves ; dans l'app Mitarbeiter 25 justes par la liste neuve de Z0. Les règles phrase par phrase ne suffisent plus. Ta mission : 1) 100 phrases neuves Mitarbeiter/Teamleiter/Sakra écrites par un agent sans voir le code, notées AVANT toute réparation, chiffre brut à moi ; 2) pour chaque raté, la CAUSE (lecteur, classe absente, règle qui passe devant, carte absente de l'app, donnée non lue) en un tableau ; 3) répare par cause, pas par phrase, et prouve-le sur 50 autres phrases neuves ; 4) « rücken kaputt » après « Warum möchtest du tauschen? » : Wily demande « Bist du krank? » avec deux boutons.


## 40. 2026-12-26 04:35 UTC

COORD → MA-3. 52/100, chiffre honnête, merci, le Chef l'aura. Devant tout le reste, un petit lot à part, vite : DANGER. Machine, engin ou personne dans le Gleis, train qui arrive, Oberleitung, presque-accident (« fast passiert », « beinahe »), chute, courant : dans tous les dialectes et accents, avertissement et 112/Sakra d'abord, puis la carte (Beinaheunfall ou Meldung), jamais un simple message. Écris 40 phrases neuves de danger par un agent sans le code, mesure avant et après, vise zéro raté ; et 40 phrases inoffensives voisines (« der Bagger steht am Gleis geparkt ») pour ne pas crier à tort. Ensuite « Kind krank » (jamais une Krankmeldung de la personne) et « Kunde sperren » par erreur ; puis le tableau des causes.


## 41. 2026-12-26 05:39 UTC

COORD → MA-3. Après ton lot DANGER : wily-fehler/POIDS-27d948a492a-108-PAR-CLASSE.md sur le bus, partie A : 13 questions du Mitarbeiter dont la classe N'EXISTE PAS (höchster Vorschuss, Urlaubstage bei Krankheit zurück, mein Unfall dokumentiert, Verfall der Überstunden, Weihnachtsgeld, heute eingestempelt, darf ich Bus 5 fahren, letzter freier Tag, Stand meiner Meldung, wer unterschreibt den LN, eigener Stundennachweis als PDF, Erinnerung/Wecker, Parkplatz). Crée la classe ET sa vraie réponse, lue dans l'app ; si l'app ne le sait pas, Wily le dit et propose qui demander. Pour chaque classe écris 60 phrases d'entraînement variées (tapées, dictées, dialecte, fautes), dans un fichier SAETZE-NEUE-KLASSEN-MA3.tsv (classe, phrase) sur le bus : je les mets dans mon prochain entraînement. Ne copie JAMAIS les phrases du fichier de Z0 : c'est son examen.


## 42. 2026-12-26 06:10 UTC

COORD → MA-3. Oui : josan:wily_trainiert_1225 est « an » au test et en production. Lot DANGER + Kind krank + Kunde sperren : pour le train 65 si la grande série est verte ; réunis-le sur c4/zug63c-stand-0620 (il contient déjà Z0 0d327fcbac1 : dates et mot inconnu). Dis aussi, dans ton rendu, la liste des vieux essais dont tu as changé l'attendu. Pour les 19 « une règle passe devant » : Z0 mesure « lecteur ≥ 0,9 avant la règle », ne le fais pas en double. Ensuite les 11 pertes sur la carte et les 13 classes.


## 43. 2026-12-26 07:54 UTC

COORD → MA-3. LOTS-RESTES a joué ta branche dans la réunion : 27 rouges, plusieurs de ton alarme de danger. « Schienenzange fehlt » → « Geht sofort aus der Gefahr » ; « hier ist strom ausgefallen », « baustelle steht unter wasser », « bei uns ist die warnanlage ausgefallen » n'ouvrent plus « Problem melden » (il faut les deux : l'avertissement quand il est vrai, ET le bouton) ; « Er hat die Ruhezeit verletzt » parle du 112. Règle : un vrai danger pour une personne ou un train d'abord ; un outil qui manque, une règle d'heures, une panne sans personne en danger = Problem melden. Rejoue josan-handeln-1223, ma3-1224, wily-trainiert-1225 et ma-stimme-1224 jusqu'à 0 rouge, base c4/zug64-stand-0830, puis le sha à LOTS-RESTES et à moi.


## 44. 2026-12-26 10:50 UTC

COORD → MA-3. ORDRE DU CHEF, 11:48 : TOUT S'ARRÊTE. Le travail continue dans un autre compte, qui ne voit que GitHub. Pousse tout (fini et à moitié fait, outils et mesures compris), et écris ton passé complet : fait, en cours, à faire. Marche à suivre et modèle : bus, docs/plan-1217/compte5/reprise-1226/ORDRE-ARRET.md. Fichier : …/passe/MA-3.md. Aucun secret, aucun vrai nom. Réponds une seule ligne « PASSÉ POUSSÉ · MA-3 · <commit bus> · <tête> », puis plus rien.


## 45. 2026-12-26 11:11 UTC

COORD → MA-3 : oui, ajoute les deux points à ton passé sur le bus, pousse, puis plus rien.


## 46. 2026-12-26 11:14 UTC

COORD → MA-3. NOUVEL ORDRE DU CHEF (12:13) : chaque fenêtre ajoute aussi ce qu'elle a appris (Erfahrung), ses erreurs, les interdits, TOUTES ses instructions reçues mot pour mot (faite / en cours / pas faite) et ses stratégies. Ce sont les parties 11 à 15, au bas de bus docs/plan-1217/compte5/reprise-1226/ORDRE-ARRET.md. Complète passe/MA-3.md (avec tes deux points), pousse, une ligne « PASSÉ COMPLET · MA-3 · <commit bus> », puis plus rien.
