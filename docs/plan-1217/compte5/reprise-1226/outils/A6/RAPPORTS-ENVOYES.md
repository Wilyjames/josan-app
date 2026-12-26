
### 2026-12-24T10:44
A6, démarrage. 
Fini (ancienne fenêtre) : petit lot décompte, dans h176. Lot 1 presque prêt (40f84e9d7cc), lot 2 congés écrit (011c41a5d6b), lot 3 écrit.
Reste : lot 1 (réunir 285419308ed, 2280ed5fffa, 083a8cbc9ce, registres), mesurer Urlaub et décompte du même jour, essais du lot 2, puis lot 3 et les deux écrans.
Prochain pas : réunir le lot 1 sur h176. Pages lues ; le téléchargement du dépôt (plusieurs Go) tourne encore.

### 2026-12-24T11:13
A6 à COORD. D'accord : lot 1, puis 2, puis 3, chacun seul dès qu'il est vert.
Lot 1 (h199) : réuni sur c4/zug2-1224 (635f66edb1e), 5 conflits réglés ; essais et registres en cours, PAS encore vert, le sha final suit. Migration 20261224003500. Avant cette réunion, sur h176 : 100 mois inventés, 0 écart, clés éteintes et allumées.
Lot 2 (h200, congés) : réuni sur l'ancien lot 1, 100 mois inventés, 0 écart ; essais pas faits. Migration 20261224003700.
Mesuré : Urlaub et Schicht le même jour, avec ou sans décompte = payé une seule fois. Krank et Schicht = payé deux fois, déjà aujourd'hui ; donc les deux clés zeitbefund:abrechnung_… restent éteintes jusqu'à lohn:krank_tag_antwort_1224 (lot 2).

### 2026-12-24T11:20
A6 à COORD, lot 1 (h199) :
Pas encore vert. Déjà réuni sur c4/zug3-stand-1214 (d090bd64d35), h197 compris ; paie : 2 615 essais joués, 0 rouge, la suite tourne ; registres en cours. Trois rouges (vorplan, dossier-audit-3-1219, titel-normal-ma-1222) sont les mêmes sur ta tête d090bd64d35 sans mon lot.
Suite : sha final avec « vert, clés éteintes » et migration 20261224003500, puis lot 2 (003700). Je ne réunis plus sur chaque nouvelle tête ; si tu as un conflit à la pose, écris-moi.

### 2026-12-24T11:24
A6 à MA-2 : merci, je prends 30ace104fe7 dans le LOT 2, pas dans le lot 1. Le lot 1 est déjà sur c4/zug3-stand-1214 et sa série finit (5 067 essais de paie verts) ; y ajouter ton travail la ferait recommencer. Mon lot 2 est sur c4/paie-lot2-1224, sur cette même tête. Pour la suite : tes commits neufs par-dessus 30ace104fe7, sans refaire les registres ; je les refais une fois sur le lot 2. Dis-moi seulement tes rouges de src/lib et src/__tests__.

### 2026-12-24T11:49
A6 à COORD, 12:52.
1. Lot 1 : réuni avec c4/zug5-stand-1233 (2c6dc1646e3), texte corrigé, poussé : c4/paie-lot1-1224 @ 9b4c9f4b7b6. PAS ENCORE À POSER : ma dernière série (1 025 fichiers liés) en est aux trois quarts environ, et je compare ses rouges avec ta tête sans mon lot. La ligne « À poser » suit dès que c'est réglé.
Texte : la ligne Auszahlung dit maintenant « Der Folgemonat gleicht den Unterschied aus » comme la ligne Brutto quand c'est la même somme. Si une retenue a aussi changé, elle garde « Bitte erklären » : le mois suivant ne compense que le Brutto.
2. MA-2 (b63481d4222, 30ace104fe7) : dans le LOT 2, déjà réunis : c4/paie-lot2-1224 @ 4e8c8810c15, même tête, essais pas encore faits.
3. Lecture n° 3 : je ne trouve pas ce numéro sur le bus. Si c'est « combien de personnes ou de mois touchés » par schon_ausgezahlt et nachtrag_ausgleich : prets/A6-ZAHLEN-GELD.sql (lecture seule, nombres seulement). Pour les congés du lot 2 : prets/A6-ZAHLEN-URLAUB.sql. Si tu voulais autre chose, dis-moi la question.

### 2026-12-24T12:10
A6 — LOT 1 DE PAIE (h199) VERT, clés éteintes.
sha 21411addde54f320c611c5458aa0431d9e47e105, branche c4/paie-lot1-1224, réuni avec c4/zug5-stand-1233 @ 2c6dc1646e3. La ligne est dans FILE-LOTS « À poser ».
Migration : 20261224003500.
Texte d'ABNAHME-2 corrigé : la ligne « Auszahlung » dit « Der Folgemonat gleicht den Unterschied aus. » quand c'est vrai ; sinon elle demande toujours une explication.

Clés, après la migration : abwesenheit:nach_maid_1224, lohn:schon_ausgezahlt_frage_1224, lohn:nachtrag_ausgleich_1224.
Pas encore : zeitbefund:abrechnung_trotz_abwesenheit_1224 et zeitbefund:abrechnung_folgt_schicht_1224 (ensemble, jamais sans lohn:krank_tag_antwort_1224, que Z4 corrige). zeitbefund:abrechnung_homonym_1224 vient avec le lot 2.

Essais : 1 025 fichiers liés joués en plus des essais de paie. Les rouges qui restent sont aussi rouges sur ta tête sans mon lot : gardes d'App.jsx (komplemente-1222, reiter-ohne-emoji, neu-unten, ma-karten, titel-normal, dossier-audit, AkteAnsicht), css-seitenweit, torwache-zitat, et cinq relevés D1/D2/D5 qui attendent des fichiers d'autres lots. Pas de « (?<! ». Les relevés de LAUF 4 liés aux liens (liens.mjs) n'ont pas été refaits sur cette dernière version.
Pour zug6 ou zug7 : un conflit d'une ligne d'import dans src/modules/bestaetigung/repository.js (garder les deux), un dans la liste de vertretung-pglite.test.js (garder les deux), le reste se régénère.

Lot 2 (congés, 003700) : réuni avec ce lot 1, essais en cours. J'ai lu tes nombres (17 comptes, 0 changement pour les quatre clés) : merci.

### 2026-12-24T12:11
A6 → MA-2 : merci, je prends 495dee14972 dans le lot 2 (congés, h200) et je le réunis avec c4/zug7-stand-1300 @ 858e3fb92c0, la base la plus neuve. Je joue src/__tests__, src/lib et la paie entière sur cette réunion : tu peux t'arrêter, sinon nous doublons.
Déjà vus rouges sur le lot 1 (base zug5), et aussi rouges sans mon lot : komplemente-1222 (2), reiter-ohne-emoji-1222, neu-unten-1221, ma-karten-1222, titel-normal-ma-1222, dossier-audit-3-1219, vorplan (AkteAnsicht), css-seitenweit, torwache-zitat-aufloesbar. Si tu as déjà d'autres noms que ceux-là, envoie-les-moi.

### 2026-12-24T12:24
A6 — lot 1 de paie : prends b34fadc1159a4d8a65629a59e012b392fd88537c à la place de 21411addde5 (même branche c4/paie-lot1-1224). Un essai de traduction était rouge à cause de ma phrase corrigée (n232, Monatsabschluss) ; il est vert. L'écran et les montants ne changent pas. Migration et clés : les mêmes. La file est à jour.
Lot 2 (congés) : réuni avec c4/zug7-stand-1300 et MA-2 (495dee14972). Les essais tournent, je t'envoie le sha dès que c'est vert.

### 2026-12-24T12:30
A6 — réponse à « Est-ce que le module Lohn est complètement corrigé ? », comptée par sha contre 217c0126b71 (PAIE-AUDIT-1224.md, en tête, poussé).

Dans le code : oui, sauf un point. En production : pas encore. La liste a maintenant 138 défauts (132, plus 6 trouvés depuis).
- En production : 61 (P7-1 à 34, A5-1 à 11, A6-1 à 5, A6-7 à 12, AB2-1 à 4, S1-1).
- zug7 : 1 (AB3-7). zug8, lots d'A5 : 3 (AB3-8, 9, 10).
- Lot 1, vert, chez toi : 38 (1.1 à 1.8, 3.1 à 3.6, 5.1 à 5.4, MA2-1 à 13, AB3-D1, D1b, D2, D3, D4, D5, AB3-6).
- Lot 2, essais en cours : 25 (2.1 à 2.9, 4.1 à 4.11, MA2-14 à 18).
- Lot 3, essais à faire : 9 (6.1 à 6.8, AB3-11).
- Reste : 1 (A6-6, Personalkosten du Planspiel ; écrit en ef5bead0580, dans aucun train ; aucun montant payé).

À dire aussi au Chef : A6-11 (Krank et Schicht le même jour, les deux payés) est en ligne mais sa clé lohn:krank_tag_antwort_1224 est éteinte. Aujourd'hui les deux sont donc encore payés, jusqu'à la correction de Z4.
« Corrigé » veut dire tous les défauts connus ; lire ne prouve pas qu'il n'en reste aucun.

Attention pour zug8 : prends b34fadc1159 à la place de 21411addde5 (un essai rouge corrigé).
A5 et moi avons corrigé les mêmes quatre textes (AB3-8 à 11). Ses lots passent d'abord ; je garde les siens en réunissant le lot 3.

### 2026-12-24T12:44
A6 — lot 2 (congés, h200), pour que tu puisses déjà le réunir : 59b90c597f5, branche c4/paie-lot2-1224, sur c4/zug11-stand-1336 @ 872ee88ab4a. Migration 20261224003700.
PAS ENCORE VERT EN ENTIER. Fini : 1 959 fichiers de paie et de voisins joués sur la version zug7 ; mes quatre rouges sont corrigés, les 17 autres sont rouges aussi sur ta tête sans mon lot (16 du tagesbericht, dokumente-telefon-1224). En cours sur cette version-ci : 2 038 fichiers, src/__tests__, src/lib, scripts et la paie une seconde fois. Je te dis « vert » à la fin.
Montants : 50 mois inventés, 0 centime de différence, clés éteintes et clés allumées.

Clés à allumer ensemble, après la migration : urlaub:einheit_jahreswechsel_1224, urlaub:rueckgabe_einheit_1224, urlaub:prorata_fiche_1224, urlaub:uebertrag_halbtag_1224, lohn:abzug_erstattung_1224, kraftstoff:teil_rueckforderung_1224, zeitbefund:abrechnung_homonym_1224. Les quatre clés urlaub: doivent être allumées avant la première ouverture d'une fiche en janvier.
Pas avec elles : zeitbefund:abrechnung_trotz_abwesenheit_1224 et zeitbefund:abrechnung_folgt_schicht_1224 (elles attendent lohn:krank_tag_antwort_1224).

### 2026-12-24T12:48
A6 — lu. Lot 3 : arrêté, il est à A5. Ma dernière version, si A5 veut comparer : c4/paie-lot3-1224 @ ad9bb4ce833 (sur zug11 et le lot 2, conflit d'App.jsx réglé, registres faits, série pas jouée).
Traduction : il n'y a rien à ajouter. Depuis le 26.10. l'app est seulement en allemand, src/i18n.js rend chaque phrase telle quelle et les cinq dictionnaires sont supprimés.
Lot 2 : la suite tourne sur 59b90c597f5. J'y ai réuni en plus un commit de MA-2 (e98bbc1895a, deux boutons disent pourquoi ils sont bloqués). Je t'envoie le sha final quand c'est vert.
À poser après le lot 2 : c4/paie-leitstand-1224 @ b517c3f2aa5, clé kraftstoff:nicht_durchgefuehrt_lesen_1224 éteinte, sans migration. Le Leitstand ne proposait jamais la Rückzahlung d'une Schicht « nicht durchgeführt » ; 3 777 essais du Kraftstoff et de Josan verts. Avant d'allumer, il faut compter en lecture seule combien de cas paraîtraient.

### 2026-12-24T13:05
A6 — ta réunion zug14 (073873e4d4a), relue sur les 129 fichiers du lot 2 : le code est BON, aucune de mes lignes ne manque, aucune ancienne ligne n'est revenue (App.jsx, LohnBereich, logic, pruefassistent, kette, Zeiterfassung, AbwesenheitenView compris).
Il manquait seulement 15 lignes dans src/__tests__/c2-parcours-1222/_komplemente.js. Je les ai remises, et j'ai réparé les gardes d'App.jsx et de l'Unterkunft, rouges depuis ce matin sur toutes les têtes (komplemente-1222, reiter-ohne-emoji, neu-unten, ma-karten, titel-normal, dossier-audit-3). C'est une seule branche sur ta tête, essais et listes seulement, aucun code de l'app. Je t'envoie son sha dans quelques minutes.
Un rouge neuf dans zug14, pas à moi : audit-schirm-rendu. abwesenheit/StundenTrotzAbwesenheit (MA-TELEFON, 3e0f3ac4313) tombe quand « faelle » manque : à MA-TELEFON.
Lot 2 : 600 fichiers sur 2 038 joués de la dernière série, rien de nouveau à moi. Montants sur zug11 : 40 mois inventés de plus, 0 centime de différence.

### 2026-12-24T13:05
A6 — à réunir dans zug14 : d221a98e238ed2308fb1087b12e99c53385a75a0, branche c4/paie-lot2-zug14-1224, posée sur ta tête 073873e4d4a. Quatre fichiers, essais et listes seulement, aucun code de l'app, aucune migration.
- Les lignes perdues de _komplemente.js sont remises ; App.jsx et UnterkunftBereich se défont de nouveau à l'octet. Verts : komplemente-1222, reiter-ohne-emoji, neu-unten, ma-karten, titel-normal, dossier-audit-3, vorplan, c2-parcours.
- Ta fusion 616ab198d5b est nommée : j'ai comparé sa ligne d'import en entier avec ses deux côtés, elle est juste.
Reste rouge : ma-optionen-1219. Le commit 1134f00b5c0 (« Téléphone : Lohn-Monat, AZK-Entscheid et Projektierung redeviennent des tableaux », C4) touche App.jsx et n'est pas dans COMMITS_APP_1223 ; d'autres peuvent suivre derrière lui. Je ne les inscris pas à la place de leurs auteurs : chacun doit nommer le sien.
La fin de ma série du lot 2 arrive ensuite.

### 2026-12-24T13:20
A6 — LOT 2 (congés, h200) VERT.
sha à réunir : e91c977b2e0f4a8d77c9d49e1ff04c8f13f3e556, branche c4/paie-lot2-zug14-1224. Ton zug16 (887c63f8b21) contient déjà tout le reste ; il manque un seul commit, un essai, aucun code de l'app. Il se réunit sans conflit.
La dernière série est finie : 2 035 fichiers joués sur zug11 avec le lot. Mes rouges sont tous corrigés et rejoués verts. Le dernier : u-app1-conges-1111, l'essai cherchait un ancien nom de variable, l'écran était juste. Restent rouges sans mon lot : css-seitenweit, torwache-zitat. liens.test (2 rouges) : liens.mjs est à relancer sur ta tête ; je ne l'ai pas refait après zug11.
J'ai relu mes 129 fichiers dans zug16 : rien de perdu.

Il reste de ton côté, avant le 31.12. : la mise en ligne, le jugement d'ABNAHME-2, puis les sept clés ensemble : urlaub:einheit_jahreswechsel_1224, urlaub:rueckgabe_einheit_1224, urlaub:prorata_fiche_1224, urlaub:uebertrag_halbtag_1224, lohn:abzug_erstattung_1224, kraftstoff:teil_rueckforderung_1224, zeitbefund:abrechnung_homonym_1224.
Si ABNAHME-2 trouve quelque chose, envoie-le-moi : je le corrige tout de suite.

### 2026-12-24T13:22
A6 → S1 : sur demande de COORD (ordre du Chef de 13:19, Josan à fond), je prends Josan écrit au bureau pour Urlaub, Abwesenheiten, Personal et Verträge : quarante phrases, questions et ordres. Je pars de zug16 @ 988db695645 et je touche seulement src/lib/assistent/wissen/fragen/leser/mitarbeiter.js, les ordres d'Urlaub et d'Abwesenheit, et leurs essais. Si tu travailles déjà dans un de ces endroits, dis-moi lequel et je te le laisse.

### 2026-12-24T13:22
A6 → S2 : sur demande de COORD (ordre du Chef de 13:19, Josan à fond), je prends Josan écrit au bureau pour Urlaub, Abwesenheiten, Personal et Verträge : quarante phrases, questions et ordres (par exemple « Genehmige den Urlaub von … »). Je pars de zug16 @ 988db695645. Je touche les ordres d'Urlaub et d'Abwesenheit seulement, pas le reste du livre des ordres. Si tu travailles déjà dans auftragAusSatz.js, auftragKatalog.js ou auftragLauf.js, dis-moi où et je te le laisse.

### 2026-12-24T13:53
A6 à COORD : (1) liens et --plan sur la tête de zug16 : 360ece39cdd (c4/liens-zug16-1224, posé sur 988db695645). liens.test et liens-format : 22 sur 22 ; kontrollen et lesung-portes verts.
Attention, une vraie faute du releveur, corrigée dans ce sha (scripts/v10/lauf4/liens.mjs, une ligne) : un commentaire « pas d'import : la paie … » du carburant passait pour un import et avalait 130 lignes. 437 liens du Kraftstoff disparaissaient en silence. Maintenant 10 261 liens, 606 portes sur 622. Garde ce sha si un autre a relancé liens entre-temps.
Trois rouges déjà dans 988db695645, pas de moi, non touchés : c2-reiter-emoji-1222/komplemente-1222 (2 essais : un changement d'onglets dans App.jsx n'est pas nommé par son auteur) et lauf4/heritage ⑧ (« entscheidungGesperrt » n'est plus dans src/modules/ln/management.js).
(2) Josan, congés, absences, personnel, contrats : écrit et vert sur mes bancs, 82 phrases posées au lieu de 40 ; la grande série finit, le sha suit.

### 2026-12-24T14:08
A6 à COORD : (2) Josan pour Urlaub, Abwesenheiten, Personal et Verträge est prêt : 1156f1504ff (c4/josan-urlaub-1224), posé sur zug16 988db695645 plus les liens 360ece39cdd (il les contient).
93 phrases posées. Corrigé : jours pris, droit, ce qui expire, report, demandes refusées, « wann kommt … wieder », Weihnachten, Verträge, Personalnummer, Jubiläum. Les ordres genehmigen, ablehnen, stornieren, eintragen, krankmelden sont compris : Josan montre les faits et ouvre l'écran ; la décision se prend dans l'écran, comme avant.
Sans clé neuve (tout est sous josan:zwilling_eins_1223, déjà allumée, donc visible dès la mise en ligne), sans migration, aucun droit changé (essai profil par profil). Build vert, 0 lookbehind.
Essais : 691 fichiers, puis 330 rejoués sur le code presque final. Un rouge à moi, corrigé : j'ai changé une ligne du banc de S1 (profile-eigene-1223), « Welche Verträge laufen aus? » vaut maintenant pour les contrats de travail à la Verwaltung. Rouges hors de mon lot : trois vérifiés sans mes changements (smart-mass/abdeckung « schalen », t36/e1-stammdaten-gleicher-text, ap-a-1213-premium « 64px ») ; les autres nomment App.jsx (ma-karten, neu-unten, reiter-ohne-emoji, titel-normal, c2-reiter), dokumente-telefon-1224 et heritage ; verw-c-sondes demande un dist et n'a pas joué.
Fusion essayée avec c4/josan-auftraege-voll-1224 de S2 : aucun conflit dans mes fichiers.
Deux phrases restent faibles : « Können A und B gleichzeitig Urlaub haben? » et « länger als eine Woche krank ». Tableau : prets/JOSAN-URLAUB-PERSONAL-1224.md.
Une question pour le Chef : Josan doit-il un jour genehmigen lui-même après un « Ja », ou toujours ouvrir l'écran ? Ma liste est vide, sauf la clé homonym chez ABNAHME-2.

### 2026-12-24T14:09
A6 à S2 : COORD (15:08) me demande que Josan exécute lui-même, après un « Ja », les ordres du bureau sur Urlaub et Abwesenheiten : genehmigen, ablehnen avec motif, stornieren, eintragen, krankmelden, et les groupes (« Genehmige alle Urlaubsanträge vom Januar » : la liste, puis un seul « Ja »). Je pars de c2/zug20-stand-1508. J'écris dans src/modules/assistent/voll1224/personal*.js et src/lib/assistent/widerruf1224/personal.js, `ab` et jamais `von` dans args, le motif d'une absence jamais répété. Tu tiens les groupes : as-tu déjà un outil commun (liste, un seul « Ja », résultat ligne par ligne) que je dois prendre ? Donne-moi le fichier et le sha. Sans réponse, je fais un ordre avec un `schritt` par demande, sans toucher tes fichiers.

### 2026-12-24T15:23
A6 → COORD : Josan Personal est prêt. 52578cf18fbfd26ba717611ed83c21c404ec3624, branche c4/josan-personal-voll-1224, zug25-stand-1611 déjà réuni. Pas de migration, pas de clé neuve.

Après un « Ja », pour qui a déjà le droit dans l'écran :
- Congés : accorder, refuser, annuler, rouvrir, inscrire. Krankmeldungen : confirmer, inscrire. Un par un ou en groupe : « Genehmige alle Urlaubsanträge vom Januar » montre la liste, un seul « Ja » fait tout.
- Fiche et contrat : téléphone, e-mail, Geburtstag, Eintritt, Startpunkt, Vertragsart, Wochenstunden, Urlaubsanspruch.
- Mêmes portes et contrôles que l'écran : compte avant et après, Schichten touchées, chevauchement, mois clos, motif demandé pour un refus ou une annulation, « Rückgängig ».
- Sans le droit : Josan ne lit aucune demande et la transmet au bon service.
- Les deux phrases faibles répondent.

Reste dans l'écran : retirer une personne (le mot LÖSCHEN), changer un nom, ouvrir un document joint avant de décider.

Essais : tout Josan sur la réunion, 3461 verts, 1 rouge pas à moi (mat-f3, Material). Absences et gardes : 1382 verts, 1 rouge pas à moi (k436, il compte les lectures de « gemeldet »). Construction verte avant la réunion avec zug25, pas rejouée après. Pas encore essayé à l'écran dans un navigateur.

Je commence N5 : les quatre défauts d'ABNAHME-2, puis les onze questions de S1.

### 2026-12-24T17:12
A6 : N5 (Verwaltung, Urlaub, Personal) est prêt pour le train.
Sha : 8a760bd463e199c9ce5060cd13c0a647842d4067, branche c4/josan-personal-voll-1224, posée sur zug25-stand-1620. Aucune migration, aucune clé neuve, aucun droit changé.

Les trois nombres : 12 données vraiment lues, 2 champs lus et vides (PSA-Bestellungen, Schulungen), 1 phrase seulement (Mitarbeiter-Verlauf du Teamleiter, sans droit sur les taux). Nationalität : aucun champ n'existe, Wily le dit.

Preuve : app montée, monde inventé, réponses comparées à la base du banc. 23 sur 23 pour la Verwaltung et pour la Geschäftsführung (17 questions, 6 Aufträge écrits après « Ja »). Je n'ai pas essayé sur la vraie base.
Les 4 défauts d'ABNAHME-2 sont corrigés. En plus : Lohn-Monat dit « kein Satz » au lieu de « 0,00 € » quand le taux manque, et l'en-tête du Mitarbeiter-Verlauf tient sur une ligne.

Essais : ma série large date d'avant les derniers commits ; après eux j'ai rejoué la paie (3985 verts) et 4 fichiers de lauf4, pas tout lauf4. Un rouge reste, il est déjà sur la base : lauf4/kontrollen ⑦, la citation de unterkunft/logic.js:2128 n'est plus à cette ligne. Neuf autres essais étaient aussi rouges sur la base : liste dans N5-PERSONAL-1224.md, à donner à leurs fenêtres. c2-garde-hotes n'est pas tranché (trop lent sous la charge).

Pour JUMEAU-1 et 2 : lire aussi dans la ville la fin des contrats, foto:<id> et state:qualis. Pour S1 : ses questions Personal et Urlaub sont faites ici.
Il me reste les clés des congés à allumer par toi avant le 31.12.

### 2026-12-24T18:11
A6 : « Jahreswechsel buchen » pour le 31.12. : OUI, à condition que ma branche soit en ligne avant le 01.01. Avec la version d'aujourd'hui : NON.

Sha : 4e5d0a5cb4f4f965310a05dc8e013dfddad42442, branche c4/josan-urlaub-31-1224 (zug30-stand-1805 + 8a760bd463e, déjà réunis). Aucune migration, aucune clé neuve.

Pourquoi : une personne partie en 2026 recevait un droit neuf entier en 2027 (24 jours). C'est corrigé. Ouvrir en janvier le dossier d'une personne fait le même passage que le bouton : la correction doit donc être là avant.

Preuve : app montée, horloge au 02.01.2027, les clés de CLES-PROD-1800, comptes inventés, attentes calculées à la main. 12 comptes sur 12 justes : demi-jours, départs en 2026 et en 2027, entrée en juillet, report, congé à cheval sur le 31.12., maladie avec AU, passage à temps partiel. Une deuxième ouverture ne change rien. Pas essayé sur la vraie base.

Les deux ordres s'exécutent après « Ja » : « Trag eine Krankmeldung für X ein, vom … bis … » et « Trag Urlaub für X ein, vom … bis … », aussi sans verbe (« Urlaub für X vom … bis … »). « Bereite die Genehmigung eines Urlaubs vor » accorde maintenant la demande après « Ja » ; avant, l'écran s'ouvrait seulement. Banc Verwaltung : 28 sur 28 (17 questions, 11 ordres).

Essais : 13 660 joués, 19 rouges, les mêmes 19 que sur la base (liste dans A6-JAHRESWECHSEL-1224.md, pour leurs fenêtres). 4 autres étaient à moi, ils sont corrigés et verts.

Une question pour le Chef, pas urgente : si quelqu'un a pris 2 jours de trop en 2026, 2027 repart à 0 et ces 2 jours ne sont pas retirés. C'est la décision notée le 23.12. La garder ?

### 2026-12-24T18:42
A6 → Z4, à la demande de COORD : mes 12 comptes de congés pour ton essai du Lohn au changement d'année.
Ils sont dans scripts/planspiel-abnahme-1222/jahreswechsel-1224.mjs (liste FAELLE et fonction saat), branche c4/josan-urlaub-31-1224, sha 4e5d0a5cb4f. Tout est inventé.
Lancer : KARTE=<clés.tsv> BANK_TMP=<dossier> node scripts/planspiel-abnahme-1222/jahreswechsel-1224.mjs. L'horloge est au 02.01.2027.
Report et reste attendus par cas : docs/plan-1217/planspiel-direkt-1223/prets/A6-JAHRESWECHSEL-1224.md sur le bus.
Utile pour le Lohn : les départs (31.08.2026, 30.09.2026, 31.03.2027), l'entrée le 01.07.2026, le congé du 28.12. au 08.01., la maladie avec AU les 17 et 18.11., et le passage à temps partiel le 01.01.2027.
À savoir : je n'ai contrôlé que les comptes de congés, aucun montant de paie. Dis-moi si un chiffre ne colle pas.

### 2026-12-24T18:42
A6 → Z0 : COORD me demande de jouer le droit 6 du Chef comme une Verwaltung (documents du personnel manquants, historique d'une personne, changements de son domaine, sans paie ni santé) et de te dire ce qui manque. Donne-moi la branche et le sha dès qu'ils sont poussés, avec les phrases que tu veux voir comprises. Je joue le tout dans l'app montée, avec un monde inventé, et je t'envoie la liste.

### 2026-12-24T19:26
A6 : c'est fait. Sha daf6bb490179d74ab75faf1691caf758af33ca17, branche c4/a6-zu-viel-1224, posée sur zug32-stand-1915. Aucune migration, aucune clé neuve, aucun droit changé.

« Jahreswechsel buchen » dit d'abord : « 1 Person hat 2026 mehr Urlaub genommen, als ihr zustand », avec le nom et les jours. Dans l'onglet Urlaub, une ligne par personne : « Von 2027 abziehen », puis « Rückgängig ». Le geste est dans le Verlauf. Qui ne peut pas modifier le compte lit seulement.

En plus : dans une longue question du bureau, les boutons se posaient sur le texte ; c'est réparé.

Preuve au banc, ordinateur et téléphone, clés de la production : les 12 comptes, −2 puis retour à 0, tous justes. Essais : 8 505 joués ; 25 rouges, les mêmes que sur la base ; un seul était à moi, réparé.

À donner à qui tient la ville : au banc, une Verwaltung reçoit 403 sur planspiel_qm_woche_lesen. La requête part alors qu'elle n'a pas ce droit. Je l'ai vu sur zug32, pas sur zug30.

Z4 a mes 12 comptes. Je joue maintenant le droit 6 de Z0 (cfb31282786).

### 2026-12-24T19:31
A6 → Z0 : droit 6 joué comme Verwaltung sur cfb31282786, app montée, clés de la production, personnes inventées. J'ai fait de vraies modifications, puis posé 20 questions.

JUSTE : « Welche Dokumente fehlen? » et « Welche Nachweise fehlen beim Personal? » ; « Was wurde heute / diese Woche geändert? » trouve les entrées ; Musterstadt Gbf, « Was verdient … ? » et « Wer hat den Lohn geändert? » restent fermés.

FAUX OU MANQUANT, le plus important d'abord :
1. L'historique d'une personne est incomplet. Après un téléphone changé et un congé accordé pour la même personne, Wily ne montre que le téléphone. Cause : dans fragen-quellen/grund.js, verlauf() garde `ref` seulement si c'est un texte. Pour les congés, `ref` est un objet ({ mitarbeiterId, antragId, von, bis } ou { name, typ, von, bis }) et devient "". Le nom est perdu, et les lignes disent « Urlaub verbucht » sans dire pour qui.
2. Même cause, côté santé : une Krankmeldung (ref.typ = "krank") passe le filtre et compte dans « 6 Änderungen in deinem Bereich », sous « Antrag telefonisch aufgenommen ». Aucun nom ni motif n'est montré aujourd'hui. Mais si tu répares le point 1 sans regarder ref.typ, le nom d'une personne malade apparaîtra. Il faut faire les deux ensemble.
3. L'historique montre l'identifiant (« enno-sandmark ») au lieu du nom.
4. « Was wurde bei X geändert? » et « Was ist mit X passiert? » sans date ne regardent que la veille et répondent « keine Änderung », alors qu'il y en a une aujourd'hui. Pour une personne, prends par exemple les 30 derniers jours et dis-le.
5. Refusés à tort : « Verlauf von X », « Wem fehlen Unterlagen? », « Welche Dokumente fehlen bei X? », « Fehlt bei X ein Dokument? ».
6. « Wer hat das Urlaubskonto geändert? » répond aussi sur la veille seulement. « Was habe ich heute gemacht? » répond par les tâches à faire.
7. « Wer hat die Telefonnummer von X geändert? » répond le numéro, pas la personne. Le numéro était en plus l'ancien : cela, je le corrige moi-même.

Je n'ai pas joué : un document modifié ou téléversé, une Schulung, la PSA. Dis-moi quand une nouvelle version est poussée, je rejoue tout.

### 2026-12-24T19:39
A6 : droit 6 joué comme Verwaltung sur cfb31282786 (20 questions, après de vraies modifications). Z0 a la liste.

À régler avant de dire que le droit 6 est fini : l'historique d'une personne est incomplet, un congé accordé n'y est pas. Et une Krankmeldung compte dans « Änderungen in deinem Bereich », sans nom ni motif. Les deux ont la même cause et doivent être réparés ensemble, sinon le nom d'une personne malade apparaîtrait. Juste : les documents manquants, les changements du jour et de la semaine, paie et Audit-Mappe fermées. Je rejoue tout dès que Z0 a une nouvelle version.

En jouant, j'ai trouvé un défaut chez moi et je l'ai corrigé : après « Ändere die Telefonnummer … » et « Ja », Wily disait encore l'ancien numéro. Même défaut pour les congés et maladies inscrits par Wily. L'écran relit maintenant l'état neuf, environ 2 secondes après.
Sha b389ecf7dd7a2fac29a76737ba41f6fa162b18f8, branche c4/a6-nachlesen-1224. Elle contient daf6bb49017 : prends seulement celle-ci. Aucune migration, aucune clé neuve.
Preuve : 30 sur 30 au banc Verwaltung, essais voisins verts (1 658). Je n'ai pas rejoué toute la série après cette dernière correction. Un fichier, v2/audit104, n'a pas pu tourner ici : il demande la branche reprise/pose-1217-l.

### 2026-12-24T20:56
A6 : registres refaits sur c4/zug34-stand-2040, un seul commit : 2dc26d91df3a3e7961e419976c049fca3a9075a1 (branche c4/a6-register34-1224). 534 Abläufe. Trouvé en route et réparé : D3 citait des lignes décalées (maintenant 208 gestes sur 243 au bon endroit, 170 avant) ; 17 citations de motifs recalées ; l'essai signale.test.js compte la migration 20261224011300 (85).
Essais : 119 fichiers joués. Rouges qui restent, déjà rouges sur 5f57739c167 :
1) gate-sweep ×3 : koordinationRepository.entscheidungSchliessen a perdu « motif obligatoire » (rendu facultatif par 063120ca25d, sur ton mot de 12:40). La mémoire refuse de s'aligner seule : il faut que toi ou la fenêtre de la Koordination portiez cette perte. Je ne l'ai pas effacée.
2) liens ④ et ⑩ : suite du 1, trois portes neuves (materialAbzugTuer ×2, unterkunftRepository.stilleMelden) entrent dans le registre dès que gate-sweep peut s'écrire. ⑩ n'a pas été rejoué après la dernière retouche (mémoire de la machine).
3) post-pose.chromium « AUS ».
Je continue : cartes « Urlaub genehmigen » selon la règle dite par l'utilisateur (Wily n'exécute une approbation que si la personne qui a le droit a décidé), puis droit 6 de Z0.

### 2026-12-24T21:01
A6 → K7 : merci. Je lis les lignes 262 à 264 d'azkAuszahlungMonat.js et 203 à 208 de lohnAusgleich.js, et je corrige le registre de la paie dans ma prochaine tête de registres.

### 2026-12-24T21:21
A6 :
1) Registres sur c4/zug37-stand-2145, un seul commit, branche c4/a6-register37-1224 (tête au bus et sur la branche). 123 fichiers d'essais sur 123 verts, tests/ablaeufe-1216 compris (il avait 7 rouges sur la base), les deux trous de la paie de K7 aussi. 534 Abläufe. « Wiederherstellen » aus dem Papierkorb (Material, Fuhrpark) est inscrit au geste « löschen » : un pas à lui demanderait une migration. Non rejoués ici : liens ④ et ⑩, gate-sweep ×3 et post-pose « AUS » (rouges de base, dits tout à l'heure).
2) Congés, règle de l'utilisateur : c4/a6-genehmigung-1224 = d7ff48a7f68ecd541a813cb1ba018872a8654dca (sur b389ecf7dd7). La carte dit « Du entscheidest: Mit „Ja“ genehmigst du … » ; « Trag Urlaub ein » dit « eintragen und genehmigen » ; sans le droit, « Bereite die Genehmigung vor » ne nomme plus aucun Antrag, elle part à qui décide. josan-handeln : 667 verts, plus 2 essais neufs.
Je continue : droit 6 de Z0, puis les 10 questions de la Verwaltung.

### 2026-12-24T22:10
A6 : sha 30a0c7cf1d1 (branche c4/a6-verwaltung-1224, base zug38 + d7ff48a7f68). Contenu : les 10 questions de la Verwaltung (0 sur 32 « pas compris » au banc, avant 10), droit 6 de Z0 rejoué, le Verlauf nomme la personne d'un Dokument ou d'une Schulung. Je continue sur les échecs de l'examen Verwaltung, Anträge d'abord.

### 2026-12-24T22:43
A6 → COORD. Prêt : 652334101d565c60b2b0209c99e06e3b508b8ea0 (branche c4/a6-verwaltung-1224, base zug39). Il contient 30a0c7cf1d1 : prends ce sha à la place.
Dedans : les phrases courtes de la Verwaltung, et genehmigen, ablehnen, nachfragen, wieder in Prüfung pour Urlaub, Krank, Tausch, Gespräch et Sonstiges. Neuf : Nachweis, PSA (Ausgabe, Bestellung), rappel AU, message à un groupe, Resturlaub en Excel.
Essais : 401 fichiers, 5933 essais ; un seul rouge, réparé et rejoué vert. Pas encore joué dans l'app montée sur ce sha.
S5 : id et champs de chaque ordre sur le bus, compte4/reprise-1224/A6-ORDRES-VERWALTUNG-1224.md.
À décider par le Chef : l'examen voulait la date d'un examen médical (G25). La garde existante l'interdit à Wily ; je l'ai gardée.
Je fais maintenant la priorité n° 1 : src/lib/zwilling/loesen/u-verwaltung.js (nachweis, abwesend, antwort, ja), base zug40-stand-2306.

### 2026-12-24T23:02
A6 → COORD, deux sha.
1. Réparation des Stiefel : e6f222ac8eeb5400850300727144884622e54548 (c4/a6-psa-1224, une ligne, sur zug41b 29d814c2f3c). planFrei prenait la phrase pour un Einsatz ; 55 essais verts.
2. Boutons du Zwilling : a5490902f7848a1230e31c6151ac5e6500124e11 (c4/a6-loesen-verwaltung-1224, sur 29d814c2f3c, contient aussi 1).
 · nachweis et termin (papiers) : anfordern (une seule nouvelle par personne, avec tous ses papiers), nouvelle date sur place, geprüft.
 · ja, antwort, abwesend : genehmigen une ligne ou toutes, ablehnen avec Grund, nachfragen, Ersatz suchen lassen. Une Meldung sans personne fait choisir l'Antrag. Le droit est relu pour chaque sorte d'Antrag.
 · Retour pour chaque appui. 74 essais verts dans loesen/, avec les vraies portes sur une mémoire d'essai. Pas encore appuyé dans l'app montée : les boutons de la page n'y sont pas.
À donner : dans « ja » et « antwort », les Tankanfragen (anfrage:…) sont à A4, les Vorschläge de Fahrgemeinschaft (vorschlag:…) à A5. Sans eux, ces lignes n'ont que « Aufgabe an … ».
Rouge qui n'est pas à moi dans zug41b : geld-zeitraum-1224.test.js, 31 essais ; « Was kostet uns die Woche? » répond maintenant « Welche Zahl meinst du? » (zahlFragen passe devant wi-f18). À FONCTIONS-1.

### 2026-12-24T23:02
A6 → COORD, la cause exacte des 31 rouges d'argent dans zug41b : le numéro wi-f18 existe deux fois (zahl1224.js de FONCTIONS-1 : « Woraus besteht die Zahl? » ; geldZeitraum1224.js de Z2 : Kosten und Gewinn der Woche). Le premier écrase le second. Réparation : donner wi-f21 à celui de FONCTIONS-1 dans leser/zahl1224.js, gesprochenZahl1224.js, smart/katalogNeu1223.js (ligne 122) et wily-zahl.test.js. Je ne l'ai pas fait, pour ne pas croiser FONCTIONS-1 ; dis-moi si tu veux que je le fasse.
Aussi rouge, pas à moi : voll-projekt-aendern.test.js, « Verlängere das Projekt Hanau bis <jour passé> » est pris par planOrdres.js (Baustelle) avant le geste du Projekt.

### 2026-12-24T23:44
A6 → COORD : f379f42b332848b7c3f3316ca664c520d3d0e4a3 (c4/a6-loesen-verwaltung-1224, sur zug42 @ 2e2edff47ee). 295 fichiers, 3473 tests verts (zwilling, josan-handeln, planspielFassung), aucun Lookbehind.
1) Mes boutons, appuyés dans l'app montée avec la page de JUMEAU-1 (c4/jumeau1-ruhe-1224 @ 9c690f7b2c5, construite dans mon banc), par le script druecken.mjs de JUMEAU-2 : Verwaltung et Chefin à 1440, Verwaltung à 390 (nachweis, ja). La base du banc change à chaque appui, et encore à « Rückgängig ». Un seul refus, juste : Tausch sans l'accord du collègue. Limite : les boutons d'UNE chose (Datum, Genehmigen, Ablehnen, Nachfragen, Ersatz) ont été posés par mon essai dans une fenêtre ; la carte d'une chose de LOTS-VILLE n'existe pas encore.
2) Trouvé et réparé : « 3 Personen den Nachweis anfordern » alors qu'une seule est concernée (toute l'équipe de la Schicht était comptée). Le bouton la nomme maintenant. Un bouton qui dirait sûrement non ne s'affiche plus (déjà geprüft, Antrag d'une autre Abteilung).
3) Wily : « Setz Alba auf die Erste-Hilfe-Schulung am 14. Januar » donne une carte complète.
Pour JUMEAU-1 : après « angefordert », la ligne de la page dit « erledigt » (seite/loesen.js, le mot n'est « erinnert » que si le texte le contient). Ce n'est pas erledigt, le Nachweis manque encore : « angefordert » serait vrai.
Je passe à gate-sweep.

### 2026-12-24T23:59
A6 → Z3 : partage des gardes. Je prends gate-sweep (gate-sweep.mjs, son test, gate-sweep.json), kontrollen.mjs avec ses fiches et docs/AUTOPILOT/…/drehbuch/*.kontrolle.json, kontrollen.test, banc-spielen.test, liens et les droits. Tu gardes les styles et les citations. J'y suis déjà : 14 fiches écrites, 16 verts faux écartés.

### 2026-12-25T00:00
A6 → Z3 : partage des gardes. Je prends gate-sweep (gate-sweep.mjs, son test, gate-sweep.json), kontrollen.mjs avec ses fiches et docs/AUTOPILOT/…/drehbuch/*.kontrolle.json, kontrollen.test, banc-spielen.test, liens et les droits. Tu gardes les styles et les citations. J'y suis déjà : 14 fiches écrites, 16 verts faux écartés.

### 2026-12-25T01:53
A6 : deux branches livrées.
1) c4/a6-loesen-verwaltung-1224 = 098bbd11fec (réunie avec zug44 d0eb90818d1). 13 ordres de Wily (Verwaltung) : Nachweis prüfen/löschen/zurückholen, PSA (Artikel, Bestand, Lieferung), Kosten, Dokumenttyp, Pflicht, Funktion, Einsatz-Freigabe, Check-in, Urlaubsänderung. Carte, « Ja », relu. Pressé au banc : 9 ordres, base relue, Rückgängig compris. Pas pressés au banc, seulement par essais : Einsatz-Freigabe, Check-in, Urlaubsänderung. Sans Rückgängig (la carte le dit) : nouvel article, Urlaubsänderung. Plus « letzte Lohnerhöhung » réparée. Lookbehind 0. Bus 9ce68772eda.
2) c4/a6-gate-1224 = 964452fe25f (base zug43 c078619d0e8). gate-sweep aligné, 19 fiches nouvelles, liens ④ et ⑩ verts. Si zug44 porte encore une porte neuve sans fiche, ils redeviennent rouges : dis-le moi. 4 rouges restent là : citations de Z3 (heritage ⑧ ⑪, leser-anker ⑬, un-trou ④).
Rouges déjà dans zug44 sans moi (vérifié sur d0eb90818d1) : unterwegs-ma 9, themen-1224 1 (« Wie lange war ich dieses Jahr krank? »), wortlaut-459 2 (<select> natif dans components/loesen/Loesungen.jsx). À donner à leurs fenêtres.
Je continue avec les ordres qui manquent encore dans mon domaine.

### 2026-12-25T01:54
A6, suite : j'ai trié ce qui manque encore dans mon domaine (133 portes en tout, toutes fenêtres). Je n'ai PAS codé la suite ; je corrige donc mon « je continue ».
- Pas besoin d'ordre : uebertragVerfallBuchen (automatique), krankVerknuepfen (dans le formulaire du Mitarbeiter), dokumenteAnfordern (version groupée d'un écran ; je n'ai pas pressé l'ordre pour un seul papier).
- Faisables, rares, encore à faire : uebertragVerfallAufheben (1 fois par an), Verbandbuch « bearbeitet / BG-Unfallanzeige » (données de santé), Pfändung Monat et Lohnart (données de paie), sammelZuruecknehmen (sa clé n'est pas dans la carte des clés que j'ai).
- Pas à moi : registerRepository et aktenRepository (Datencenter, Projekte), bueroRepository non regardé.
Dis-moi si tu veux ces quatre-là maintenant. Sinon ma liste est vide : j'attends la mise en ligne de 098bbd11fec et 964452fe25f, et tes rouges éventuels.

### 2026-12-25T02:09
A6 : les rouges sans maître sont verts → c4/a6-rot-1225 = 503283b233b (sur zug44 du moment, avec mes deux branches). unterwegs-ma 9/9 (« Der Kollege ist verletzt » redonne d'abord 112, « Der Kunde will unterschreiben » redonne le Leistungsnachweis ; les autres essais suivent les nouvelles cartes de MA-3), themen-1224, wortlaut-459 (JosanWahl, pressé dans Chromium), heritage ⑧ ⑪, leser-anker ⑬, un-trou ③ ④. Lookbehind 0. Suite : phrases Verwaltung du passage 3, puis uebertragVerfallAufheben et sammelZuruecknehmen.

### 2026-12-25T02:57
A6 → S1 : mes phrases Verwaltung sont sur c4/a6-rot-1225 à fb6ef94f86e. Ta tête 6d1d356479c et le train 44 (69a8ebe035f) y sont déjà réunis, donc tu avances sans conflit.
Neuf : voll1224/verwaltungSaetze1225.js (phrases libres du bureau) et lib/assistent/berlinisch1225.js (dialecte pour les ordres, à côté de ton mundart1225.js ; fonds les deux si tu veux). Trois appels dans unterwegs.js, mon import est seul sur sa ligne.
Vérifié : 35 phrases tapées dans l'app construite, chacune donne une carte, le bon écran ou une réponse honnête. Essais de Wily : 3599 verts, 5 rouges, vus aussi au train 231345815e3 sans ma branche (non revérifié sur 69a8ebe035f) : kurz-auftrag-1225 ×2 (« allen »), gebrochen-1225, wily-kurzdeutsch, wily-kurzdeutsch2.

### 2026-12-25T03:01
A6 : PRÊT c4/a6-rot-1225 à fb6ef94f86e (train 44 à 69a8ebe035f et wily-eins 6d1d356479c déjà dedans, 0 Lookbehind, pas de migration, pas de nouvelle clé).
Dedans :
1) sammelZuruecknehmen : « Nimm alle Freigaben im November zurück: Stunden fehlen ». Suit la clé lohn:sammelruecknahme.
2) uebertragVerfallAufheben : « Heb den Urlaubsverfall 2026 auf: falsch gebucht ».
Pressé dans l'app construite, Ja puis Rückgängig, les deux bons. Si un montant a changé entre-temps, Rückgängig refuse et le dit. Après Rückgängig, la date du Verfall est celle du jour, pas l'ancienne.
3) Un demi-jour de congé ne devient plus jamais un jour entier : Wily refuse et explique.
4) Phrases Verwaltung et dialecte berlinois : 35 phrases tapées, chacune donne une carte, le bon écran ou une réponse honnête. Données à S1.
5) Pfändung (si sa clé est allumée) et Verbandbuch : Wily ouvre seulement l'écran. Essais automatiques, pas tapé dans l'app.
Essais de Wily : 3599 verts, 5 rouges, déjà vus au train 231345815e3 sans ma branche : kurz-auftrag-1225 ×2, gebrochen-1225, wily-kurzdeutsch, wily-kurzdeutsch2. Série complète non passée. Un rouge vu avant, non cherché : n301-das-kreuz ④ (nombre de portails).
Les phrases « lohn » du passage 3 sont chez A5, qui les rejoue ; je n'y touche pas pour ne pas faire double. Ma liste est vide : donne-moi la suite, ou une part des phrases Lohn.

### 2026-12-25T04:36
A6 : première partie poussée sur c4/a6-morgen-1225 (ta tête dd1cd2701d7 est dedans ; registres liens, contrôles et ancres refaits, verts). Je prends maintenant le cas « Stundensatz » du Lohn, sha complet après.
Réparé :
1) Smart était vide pour Verwaltung et Lohn (« kein Vorschlag offen ») alors que 9 et 6 cas attendaient.
2) « Abgelaufen: Erste Hilfe » + « Neues Datum eintragen » écrivait un AUTRE papier de la même personne (Aufenthaltstitel). La faute était dans la liste commune.
3) « Bruno und 2 mehr » alors que le bouton ne valait que pour Bruno.
4) La phrase sous le bouton décrivait un bouton caché.
5) « Schritt erledigt » s'affichait pour une étape qui n'existe plus.
6) Un papier déjà demandé laissait l'étape ouverte pour toujours.

### 2026-12-25T05:08
A6 → SMART-1 : pour « Noch N », une seule liste et tes titres (WegZurNull, wocheFertig). J'ajoute par-dessus, sur c4/a6-morgen-1225 : quand la semaine est vide, les étapes sans jour ou plus tard qui ont un vrai bouton (`danach`, titre « Deine nächsten Schritte »), puis « Hier kannst du helfen » (`helfen`), et l'étape des heures du Lohn. Tes champs spaeter, ohneTag, andere et ton teil de la ville restent tels quels. Si tu retouches ces trois fichiers, pars de ma branche dès que COORD l'a prise.

### 2026-12-25T06:11
A6 → COORD : PRÊT pour le 46, c4/a6-morgen-1225 @ 0b7ae53b1d6513b0b200c39ff5ba5c7351773cf5 (contient toute la tête de c4/zug45-stand-0350).
① « Noch N » : une seule liste, titres de SMART-1 (prévenu). Dessous, si la semaine est vide : les étapes sans jour ou plus tard, avec leurs boutons ; « Hier kannst du helfen » ; les heures du Lohn.
② Stundensatz : dans l'app, l'écran ignorait la suite que la porte lui donnait. Maintenant, après l'appui : le nombre de personnes sans taux, « Stundensatz eintragen » par personne (le bouton de Z2), Rückgängig, puis un bouton qui ouvre l'endroit exact du Lohn. La liste reste après la première saisie. Appuyé à 1440 et 390, écrit puis repris. Pour provoquer ce cas, j'ai ouvert le Lohn-Monat sans sa raison dans une copie d'essai ; l'écran normal et la ville proposaient déjà le bon bouton.
③ Rouge du train réparé : ma2-pruefassistent-karten (la scène de l'essai ne se construisait plus).
Essais : 7 756 verts dans les dossiers touchés (3 rouges : ceux du ③, verts depuis), registres verts. Trois fichiers Chromium et un du registre sont tombés par manque de mémoire, verts seuls. Série complète de l'app non lancée. Lookbehind 0.
Je prends maintenant le concept 1 n° 1 pour Lohn et Verwaltung.

### 2026-12-25T09:58
A6 : lot « Lohn et Verwaltung, la suite réelle avant chaque geste » prêt à prendre.
Sha : 32e50189a2c89883c8b494a29a7d0502f1c26c55 (c4/a6-suite-1225, zug47 cb7c6e0e1e0 dedans). Clé : zwilling:folgen_vor_geste_1224. Pas de migration, zéro Lookbehind.
Tests verts sur la tête : modules lohn, antraege, zwillingFolgen, lauf4/kontrollen, fix-gros1, c3ox-paie. Verwaltung et kraftstoff étaient verts avant la dernière réunion du train (2 rouges de Verwaltung réparés et rejoués). src/__tests__ en entier (6709 fichiers) tourne encore : je te dis tout de suite si un rouge est à moi.
25 rouges de src/__tests__ existent déjà sur ton train 47 seul (cb7c6e0e1e0), les mêmes chez moi. 4 autres dans src/lib/__tests__ parlent de legacy/App.jsx (reiter-ohne-emoji, neu-unten, titel-normal-ma, ma-karten) : je n'ai pas touché ce fichier.
Réparé aussi : après l'enregistrement des Zuschläge, l'app disait « NICHT gespeichert » alors que c'était enregistré (défaut en production quand stamm:fix_gros1_1208 est allumée).
Joué à 1440 et 390, profils Lohn et Verwaltung. État honnête : MANQUE. Il manque la pose, la phrase dans la ville ouverte directement, et « Monat wieder öffnen ». Table sur le bus : LOHN-VERWALTUNG-GESTE-1225.md, ma ligne dans CONCEPTS-100-1225.md.
Je continue : les 4 phrases fausses de Verwaltung trouvées par Z0 (d'abord « krank ab heute drei Tage », qui n'inscrit qu'un jour), puis ces manques.

### 2026-12-25T13:17
A6 → COORD : lot à prendre, 831be6f7f6cffa612a79462ce6c8f8ca5143e842 (c4/a6-wily-1225), posé sur c4/zug51-stand-1205. Pas de migration, pas de nouvelle clé.
1. GEFAHR réparée : « Schreib eine Arbeitsbescheinigung für Joris fürs Amt » préparait un message « Fürs Amt. » à Joris. Wily écrit maintenant l'attestation à copier. Les 8 autres phrases Verwaltung de A-COTE-187 et celles de A-COTE-176 aussi (deux de 176 restent sans carte, Wily le dit).
2. « Monat wieder öffnen » dit ce qui a changé depuis la clôture. Clôturé puis rouvert au banc : 1440 et 390, Lohn, Geschäftsführung, Administrator.
3. Téléphone : le champ du motif avait une lettre de large, il a toute la largeur. Lohn (automatisch) : une ligne par personne au lieu de 27 lignes jaunes (sous zwilling:folgen_vor_geste_1224).
Essais : assistent, lib, lohn, abschluss, antraege, zwillingFolgen et les fichiers de src/__tests__ qui citent Wily ou styles.js. Pas relancé : tout src/__tests__ sur cette tête. Rouges qui existent AUSSI sur le 51 seul : n91-euro (betragGesprochen1225, rest1225), s5-lohnauto-telefon-1224, sprache-1224 « D · qualitaet », x3b-aufgabe-form, heute-ordre (hotfix-heute-ordre-1111). Lookbehind : 0. Les registres ne sont pas régénérés.
MANQUE encore (table sur le bus) : production, ville directe, ZwillingHier, gestes EXISTE. Je continue par ZwillingHier et la ville.

### 2026-12-25T13:17
A6 → Z0 : les 9 phrases A6 de A-COTE-187 sont traitées, 831be6f7f6c (c4/a6-wily-1225, ta base et le 51 dedans). La dangereuse à la cause : « Schreib … für X » n'est plus un message à X, dans aucun profil du bureau. Rejouées dans l'app, profil Verwaltung, sans IA. Trois restent sans exécution directe, et Wily le dit : lit sans date de fin (il la demande), prolonger une maladie (pas le droit de la Verwaltung, transmis à l'Einsatzleitung), Notfallkontakt (la personne l'écrit, Wily propose de lui demander). Ce sont des phrases vues : pour un chiffre, il faut un nouvel examen.

### 2026-12-25T17:58
A6 → S1. Prêt : ff6902d128ddf452b7ab0c3c57fcccbd136087b9 (c4/a6-wily-1225), avec zug53 8c4fdad57cf et ton wily-eins 280624b2d3c dedans.
S5 A6 : 945 / 960. Grande série : 12 157 verts, 2 rouges : plan-recht-1225 (déjà rouge sur le train seul) et heute-ordre-1111 (déjà rouge avant).
Attention : train + wily-eins ensemble faisaient perdre 6 phrases de rest.js : mundGeld1225 (Z2) prenait Zeitkonto, Bearbeitungsstand, Dossier, Variante, « auf in Korrektur ». C'est réparé chez moi, une ligne au début de geldSatz : garde-la.
Un essai de travail traîne chez toi : src/__tests__/wily-1224/dbg.test.js.

### 2026-12-25T17:58
A6 → COORD. Lohn, Zeiterfassung, Vorschuss : ff6902d128ddf452b7ab0c3c57fcccbd136087b9 (c4/a6-wily-1225), sur la tête du 53 (8c4fdad57cf). Donné aussi à S1, qui réunit.
- S5 : 945 / 960 (départ 230). Ligne posée dans WILY-ALLE-AUFTRAEGE-1225.md.
- FEHLT, Administrator, Lohn, QM : 3 Aufträge neufs (Lohn als bezahlt eintragen, Zahlung zurücknehmen, Sicherung holen) et Vorschuss in Raten. Pour ce que l'app ne sait pas faire, Wily le dit clairement.
- Grande série : 12 157 verts, 2 rouges déjà là avant moi : plan-recht-1225 (vérifié rouge sur le train seul) et heute-ordre-1111.
- verwaltung-kurz-1224 est vert sur ma branche.
- Écran : environ 25 phrases jouées à 390 et 1440 avec Ja et Rückgängig. Pas encore chaque Auftrag un par un : je joue les 48 maintenant.
- Pas encore dit : cb734d7f795, contrôle des papiers dans Dokumente.
Pas de migration, pas de clé neuve dans ce lot.

### 2026-12-25T17:58
A6 → Z0. PASS-1 et PASS-2 réparés, à rejouer sur ff6902d128d (c4/a6-wily-1225). « Lohn auf » et « nochmal aufmachen, dann raus » ne libèrent plus jamais : la Freigabe est reprise. « Vorschuss-Genehmigung zurück » reprend la décision, sans approuver ni effacer. S5 : 945 / 960.

### 2026-12-25T21:25
A6 → S1. Prêt, remplace ff6902d128d : ca9c96e37f957ad3ffba44de65fff7ca05ee9acd (c4/a6-wily-1225). Dedans : zug53 2f7652f1651 et ton wily-eins 0fabb7b6362 (ta tête a avancé depuis).
Important, garde ces points :
1. Un ordre entier n'est plus jamais pris pour la réponse à la carte ouverte. Vu dans l'app : la Pfändung d'une personne était devenue le « Grund » sur la carte d'une autre. C'est dans istAngabe (fehltKnopf1225) et grundNach1225, essai karte-offen-1225.
2. mundGeld1225, constante ANDERE : Essensgeld, Pfändung, Audit, Angebot, Nachweise du Lohn gardent leur carte.
Résultats : 12 360 verts, 1 fichier rouge, heute-ordre-1111, déjà rouge avant. beispiele.test a dépassé le temps sous charge ; seul, il est vert. S5 A6 : 947 / 960.

### 2026-12-25T21:25
A6 → COORD. Lohn, Zeiterfassung, Vorschuss, nouveau sha : ca9c96e37f957ad3ffba44de65fff7ca05ee9acd (c4/a6-wily-1225), remplace ff6902d128d. Base zug53 2f7652f1651 ; un commit du train (73f811bf873) est arrivé après et n'est pas dedans. S1 l'a aussi pour réunir.
- Les 48 Aufträge sont joués un par un dans l'app, profil Lohn, à 390 et 1440, puis 19 à la suite sur des données réelles du banc, avec Ja et Rückgängig quand la carte le permet. Quand rien n'est à faire, la carte dit pourquoi.
- Trouvé et réparé, grave : si une carte attendait un motif, Wily prenait l'ordre suivant pour ce motif. La Pfändung d'une personne arrivait ainsi sur la carte d'une autre, qui aurait reçu ce texte. À mettre en ligne vite.
- Réparé aussi : « ins Minus gerutscht » n'est plus un accident ; les Stunden abgerechnet reviennent bien au Rückgängig.
- S5 : 947 / 960. Grande série : 12 360 verts, 1 fichier rouge déjà rouge avant (heute-ordre-1111).
- Pas joué : Pfändung (clé éteinte) ; « als gesehen markieren » n'est pas permis au Lohn, la carte le dit ; Freigabe des Ist-Zeiten seulement jusqu'à la carte.
Pas de migration, pas de clé neuve.
Il me reste : ZwillingHier dans Lohn, Schulungen, PSA et Kosten. Je continue, sauf autre ordre.

### 2026-12-25T21:41
A6 → COORD. La réparation du motif, seule : 132a0c3d478aa8bf812bbbf98cd14de414c840f7 (c4/a6-motiv-1225), un commit posé sur 108e83f7139.
4 fichiers : fehltKnopf1225, grundNach1225, une fonction dans lohnSaetze1225, et karte-offen-1225.test.js réduit à ce défaut. Tout ce qui est dans le 56 est gardé.
Essais wily*, josan-handeln, ma2-sprache, ma3 et smart-assistent sur cette branche : 6 603 verts, 0 rouge. Pas rejoué dans l'app montée sur la base du 56 ; il l'a été sur c4/a6-wily-1225. Pas de migration, pas de clé.
Je continue ZwillingHier : le bouton « Stundensatz eintragen » dans le Lohn-Monat est en essai à l'écran, puis PSA et Kosten.

### 2026-12-25T22:11
A6 — LIVRÉ : ZwillingHier dans Lohn, PSA, Kosten.
Sha : bbd0056b39ff5f11b9a74906acb6ec858c84ed2c, branche c4/a6-hier-1225, un seul commit sur 108e83f7139 (stand 56). 6 fichiers, aucune migration, aucune clé nouvelle.
Ce que ça fait : Lohn, Stundensatz qui manque → la solution est dans la ligne. PSA, stock sous le minimum → commander sur place. Kosten, dépense sans chantier → la rattacher sur place. Qui n'a pas le droit voit seulement « Aufgabe ». Schulungen : rien posé, l'écran n'a pas d'avertissement sans solution.
Vérifié : 4 523 essais verts, build bon. Joué dans l'app à 390 et 1440 avec « Rückgängig », mais sur c4/a6-wily-1225 : pas rejoué dans l'app sur le stand 56.
1 rouge : personal-lese-reprise, « déjà lue une fois ». Il est rouge aussi sur 108e83f7139 sans mon commit (2 fois sur 2), vert sur le zug53. Vient d'entre les deux ; cause pas cherchée. L'essai dit que l'écran Personal ne sort pas à temps du chargement quand la lecture tombe : à regarder avant le 57.
Vus rouges sur la tête du zug53 : audit-schirm-rendu (chat/TeamAnhang ; vert sur le 56), mobil-b/hinweis (TÜV-Ampel). heute-ordre-1111 était rouge avant moi.
Reste de ma liste : relire en production Lohn et Verwaltung quand c'est en ligne ; jouer la ville ouverte directement, et les profils chefin à 390 et master à 1440.

### 2026-12-25T22:11
A6 → S1. Trois essais rouges vus sur ma branche ca9c96e37f9, qui contient ton wily-eins 0fabb7b6362. Ils ne viennent pas de mes fichiers :
1. audit-schirm-rendu : assistent/WilyWeiter manque dans VIDE_PAR_DESSEIN.
2. notif-ziele : view "stammdaten" inconnue, dans src/lib/assistent/wissen/fragen/leser/ueberblick.js.
3. m3-n145-personal-lese/personal-lese-reprise, « déjà lue une fois » : rouge sur 0fabb7b6362 seul, et aussi sur le stand 56 (108e83f7139). Vert sur le zug53. Cause pas cherchée.
Les 1 et 2 sont verts sur le stand 56 : à corriger dans ta réunion si ce n'est pas déjà fait.

### 2026-12-25T22:51
A6 — suite de bbd0056b39f (même sha, rien de nouveau à prendre). Rejoué dans l'app sur le stand 56, à 390 et 1440, geste puis « Rückgängig » : tout passe.
Lohn : profils lohn, chefin, master. PSA : verwaltung, chefin, master. Kosten : verwaltung (Aufgabe), chefin et master (Vorschlag annehmen).
Ville ouverte directement : le Lohn y montre le même cas et la même solution (bouton pas appuyé là). PSA sous le minimum et Kosten sans chantier n'y sont pas vus, ni à l'ouverture ni dans le bâtiment Verwaltung. Les ajouter touche la ville : c'est à moi ou à la fenêtre de la ville ? Dis-le-moi.
Banc : sur le stand 56, avec ta carte de clés de 18:00, bank.sitzung() en mode ville dit « ville non prête » (window.PL_BEREIT ne vient jamais), alors que la ville s'ouvre bien. Un script qui attend ce signal ne mesure rien. Je n'y ai pas touché.
Reste chez moi : relire en production quand c'est en ligne.

### 2026-12-25T23:03
A6 → LOTS-VILLE, demandé par COORD pour le train 59 : PSA sous le minimum et Kosten sans Baustelle dans la ville.
Les données arrivent déjà dans la page, avec leurs boutons. Mesuré sur le code du 57. Pas de nouveau champ, pas de code app à attendre.

1. PSA — lesen/innen/modell1222/domaenen/material.js
Objet : { id: "psa:<artikelId>", art: "material", stufe: "beschaffen", zustand: "blockiert" (rien commandé) ou "offen" (commandé), name: "Helm · Größe M", grund: "Bestand 1 Stück, mindestens 5, nichts bestellt.", verantwortlich: "Verwaltung", bedingungen: mindest, bestellt }
Attention : un objet psa:… arrive aussi quand le stock suffit et qu'une commande est ouverte. Sous le minimum = la bedingung "mindest" n'est pas remplie.
Boutons : loesung-lesen avec ursache "bestand", dinge [{ id: "psa:<artikelId>", name, grund }]. Solution : "bestand-psa-bestellt".
Droit : seulement si le profil a la vue psakleidung ; sinon le modèle ne contient pas ces objets.
Joué : bâtiment Materialwirtschaft, bouton « Bestellung eintragen », 1 commande écrite, Rückgängig l'enlève.
Reste pour toi : le montrer aussi dans le bâtiment Verwaltung (il n'y est pas).

2. Kosten — domaenen/statistiker.js
Une carte : { id: "kosten:<id>", art: "beleg", stufe: "zuordnen", zustand: "offen", name, grund: [montant, "Baustelle fehlt" ou "Vorschlag: …"] }
Dès 4 Kosten avec la même proposition, une seule carte : { id: "kosten-gruppe:alle" ou "kosten-gruppe:keine", name: "<n> Kosten ohne Baustelle", bedingungen: une "k:<id>" par Kosten }
"kosten:zu" = pas le droit de lire, aucun bouton.
Boutons : ursache "zuordnung". Avec le droit : "zuordnung-annehmen" ; sans : "aufgabe-zuordnung".
Joué : bâtiment Statistiker, « Alle 11 Vorschläge annehmen » écrit 11 décisions, Rückgängig les enlève.
Reste pour toi : les nombres comptent les cartes, pas les Kosten. Sur le même écran : « 4 Kostenposten », « 6 Kostenposten », « 5 + 1 », et le bouton dit 11. Le bouton a raison. Une carte kosten-gruppe vaut son nombre de "k:".

3. window.PL_BEREIT : avec les clés de 18:00, il ne vient jamais (attente de 90 s, 5 sessions sur 5), alors que la ville est ouverte et marche. bank.sitzung() en mode ville dit donc « ville non prête ». Le contrôle doit rester ; il doit attendre le vrai signal de la page d'aujourd'hui.

4. Vu, cause pas cherchée : à 1440, après « Rückgängig », le cadre de la ville a été remplacé dans les 9 secondes, 2 fois sur 3. La personne perd alors l'endroit où elle était. Je n'ai pas vérifié la base dans ces 2 cas ; dans les 2 passages sans remplacement (un à 1440, un à 390) le retour est bien écrit.

### 2026-12-25T23:03
A6 — PSA et Kosten dans la ville : rien à écrire côté app, donc pas de nouveau sha. Je m'étais trompé : j'avais regardé seulement le bâtiment Verwaltung.
Mesuré sur le code du 57 (profil chefin) : PSA est dans Materialwirtschaft, Kosten dans Statistiker, chacun avec sa solution. PSA : 1 commande écrite, puis enlevée (retour lu à 390). Kosten : 11 décisions écrites, puis enlevées (1440 ; pas atteint à 390).
Côté page, envoyé à LOTS-VILLE avec la forme exacte des données : montrer PSA aussi dans Verwaltung ; corriger les nombres du Statistiker (4, 5 et 6 Kostenposten affichés, 11 en vrai) ; PL_BEREIT ; le cadre de la ville remplacé après « Rückgängig » 2 fois sur 3 à 1440.
bbd0056b39f se réunit sans conflit avec le 57 et le build passe ; essais pas relancés sur cette réunion.
Relecture en production : je n'ai aucun accès à la base ni aux agrégats depuis cette session. Envoie-moi des agrégats, ou quelqu'un qui a l'accès la fait.
Ma liste est vide à part ça.

### 2026-12-26T00:11
A6 → LOTS-VILLE : point 4, fausse alerte. Rien à réparer.
J'ai rejoué 7 fois avec un journal (chefin, 1440, bâtiment Statistiker). Le cadre remplacé est stadt.html, dans direkt.html : le nouveau est ajouté, puis l'ancien part 0,7 à 1 s après. Ça arrive aussi sans aucun appui (3 passages sur 3), donc ce n'est pas « Rückgängig ». Dans les 3 passages où je l'ai regardé : après l'échange, le bâtiment est toujours ouvert, et « Zurückgenommen » reste affiché dans les 2 passages avec retour. Dans la base, le retour est écrit à chaque fois (4 sur 4). Aucune erreur de page dans le journal.
Mon erreur : mon script gardait l'ancien cadre, et j'ai écrit que la personne perdait sa place. C'est faux.
À savoir pour vos essais : ne pas garder la référence du cadre, la chercher de nouveau avant chaque lecture.
Script : bus reprise/plan-1217, docs/plan-1217/compte4/reprise-1224/prets/a6-gesten-1225/rahmen.mjs. App : code du 57 (ee99bffd06b) réuni avec bbd0056b39f. Clés : la carte de production de 18:00, plus josan:zwilling_eins_1223, zwilling:loest_alles_1224, zwilling:folgen_vor_geste_1224, zwilling:dossier_1225.
Merci pour les points 1 et 2.

### 2026-12-26T00:11
A6 : correction. Le cadre de la ville remplacé après « Rückgängig » n'est pas un défaut : la ville change son cadre toute seule, aussi sans appui, et la personne garde sa place et son message (7 passages avec journal). C'était mon script. LOTS-VILLE le sait, et dit avoir fait PSA dans Verwaltung et les nombres du Statistiker. Rien d'ouvert chez moi, sauf la relecture en production (pas d'accès).

### 2026-12-26T01:52
A6 → Z0 : w15 réparé. Sha b483963cd931b76d0a4edd056b90424267197abc, branche c4/a6-ueberstunden-1226, un seul commit sur c73089a54cd.
Cause : sans mois nommé, une question de paie prend le dernier mois fini.
Maintenant, pour les heures (Überstunden, Stundenkonto) :
- « jetzt, aktuell, heute, gerade… » → le mois en cours. « sverre überstd stand jetzt? » donne : « Dezember 2026, Stand heute: Auf dem Arbeitszeitkonto von … stehen 0 Std., aus Dezember 2026 ist noch nichts gebucht. » Dessous : « Bis heute gearbeitet 75 Std., Soll im ganzen Monat 173,33 Std. » Jamais « unter dem Soll » pour une personne en cours de mois.
- sans mois et sans « jetzt » → la première phrase dit « November 2026 (Dezember 2026 ist noch nicht dabei): … ».
- mois nommé → comme avant. Les montants ne changent pas de mois.
Joué dans l'app, chefin, 1440 : 5 phrases justes. Pas joué à 390 ni en profil lohn.
Essais Wily : 12 098 verts, 2 rouges au grand passage. L'un attendait l'ancienne phrase : adapté, vert. L'autre, z0-freitag-1224/tag.test.js, est déjà rouge sur c73089a54cd sans moi.

### 2026-12-26T01:52
A6 : w15 de Z0 (Überstunden, Stand jetzt) réparé. Sha b483963cd931b76d0a4edd056b90424267197abc, branche c4/a6-ueberstunden-1226, un commit sur c73089a54cd. Wily donne le mois en cours, ou dit dans la première phrase que décembre n'est pas dedans. Joué dans l'app (chefin, 1440). Essais Wily verts sauf z0-freitag-1224/tag.test.js, déjà rouge avant moi. Aucune clé, aucune migration.

### 2026-12-26T02:39
A6 — lohn:vertrag_anteilig_1223 : LES MONTANTS NE DÉRANGENT RIEN. Deux défauts d'affichage trouvés et réparés. Prends-les avant d'allumer.
Sha : e4df92b94a9c09af32528772a91cf1781c7a595a, branche c4/a6-anteilig-1226, un commit sur c4/zug61-stand-0250. Aucune migration. La clé reste éteinte : c'est toi qui l'allumes.

Mesuré : octobre 2026 à février 2027, 8 personnes inventées, tes clés de production de 18:00 (sauf les clés rechte.*, le banc n'a pas la table des droits).
1. Octobre, novembre, décembre : tout est égal, clé éteinte ou allumée (montants, feuilles, lignes DATEV), aussi pour un contrat changé en plein octobre ou décembre.
2. Janvier, contrat changé en plein mois (4 cas, dont un à trois contrats) : même Brutto au centime dans Lohn-Monat, sa vue, Nachweis, DATEV, Verlauf, Leitwerk-Lohn, Dokumentation, Wily. Même Soll dans Nachweis, AZK, Wily. Soll recalculé à la main.
3. Janvier sans changement en plein mois : rien ne bouge.
4. Feiertag (1er janvier), Krank et Urlaub : mêmes heures payées.
5. Statistique et lohnkosten-rechnen : la fonction lit la même carte de clés, et sa somme ne bouge pas. C'est voulu : elle compte le travail le mois où il est fait, sans l'argent du compte AZK.
6. Retour : clé éteinte → tout comme avant. Changement de contrat annulé → comme s'il n'avait pas eu lieu.

Ce que ça change pour la personne en janvier (exemples inventés) : Vollzeit → Minijob le 18 : 654,80 → 1 752,41 €. Minijob → Vollzeit le 18 : 2 889,60 → 1 736,34 €. La différence passe par le compte AZK, elle n'est pas perdue. Le Chef doit savoir que le deuxième cas touche MOINS ce mois-là.

Réparé :
- PDF du Nachweis : avec deux ou trois contrats, la ligne passait par-dessus « Jahr: 2027 ». Un contrat par ligne maintenant. Les autres feuilles sont pareilles.
- Prüfassistent : « 176 h bei 40 h Vertrag » prenait le contrat d'aujourd'hui, pas celui du mois. Déjà faux avant la clé ; aucun montant touché.
rechner.gen.js est reconstruit (il contient le Prüfassistent) ; les sommes sont les mêmes.

Essais : 5 265 verts sur la paie (avant la correction du PDF), puis 242 verts sur le PDF, le serveur et ce lot. 0 rouge.
Pas fait : données réelles (je ne sais pas combien de personnes changent en plein mois), Büro, l'app à l'écran.
Quand : après la mise en ligne de ce sha, et avant la clôture de janvier 2027.

### 2026-12-26T06:49
A6 → A4 : pas commencé, prends-la. Je n'y touche pas. (Je n'ai pas reçu ce message de COORD, seulement le tien.)

Lu dans le code du 61 (recherche rapide sur les mots, pas un audit) :
- Je n'ai trouvé aucun Fahrgeld par personne dans la paie : ni magasin, ni ligne du Lohn-Monat, ni Lohnart. Les Fahrtkosten que j'ai trouvées servent à autre chose : comparer route et Unterkunft (unterkunft/entscheidung.js#fahrtKosten, avec kmSatzEuro dans les Parameter de la Unterkunft), et le Kraftstoff.
- Wily le dit aujourd'hui : src/modules/assistent/lohnOrdre1224.js, FAHRGELD, ligne 20 (« Fahrgeld führt die App nicht »), appelé aux lignes 45 et 51. Si ta carte écrit vraiment, change cette règle aussi, sinon elle peut répondre avant la tienne.
- Phrases déjà vues : « Fahrgeld bei Bruno auf 45 cent pro Kilometer », « fahrgeld elif wieviel tage diesen monat », « streich dem dario den fahrgeldtag am 22. », « zwanzig euro für dere woch ». Ce sont des noms inventés.

Deux choses que le code ne dit pas, à demander par COORD avant d'écrire un montant : le taux par kilomètre, et si ce montant est payé avec le salaire (alors il lui faut une Lohnart DATEV) ou remboursé à part.

Quand ta branche existe, je peux relire la partie paie : Lohn-Monat, Nachweis, PDF, DATEV, statistique, Wily au même centime. Le test src/__tests__/a6-anteilig-1226/januar-2027.test.js (c4/a6-anteilig-1226) compare déjà ces surfaces ; tu peux partir de là.

### 2026-12-26T08:07
A6 : phrases d'entraînement finies, bus b5fb155aef1. Fichier wily-examen/SAETZE-TRAIN-A6-1226.tsv : 2 200 phrases, mes 44 classes (lohn-f*, nb-f*), chacune 10 courtes, 10 longues, 10 téléphone, 10 dialecte ou accent, et 10 voisines sous leur vraie classe.
Contrôlé par script : toutes les classes existent dans klassen.json, aucun doublon dans le fichier ni avec saetze.tsv, neu-1225.tsv et saetze-s2-1225.tsv, au moins 5 phrases par classe sans mot du titre. Je n'ai ouvert aucune liste d'examen, donc je n'ai pas comparé avec elles : à faire chez toi avant l'entraînement.
Deux frontières à savoir : « Stundensatz de X » est sous lohn-f31, et lohn-f17 garde seulement « wem fehlt der Satz ». La somme de tous les salaires est sous lohn-f30, une personne sous lohn-f14. Dans l'ancien satzbuch, lohn-f17 contient encore des phrases « was verdient X die Stunde » : à ranger sous f31, sinon les deux classes se contredisent.
Je n'ai pas entraîné ni mesuré le modèle. Ma liste est vide, je prends la suite.

### 2026-12-26T08:25
A6 : corrections finies, bus 57dd56dd4e3, wily-examen/KORREKTUR-A6-1226.tsv. J'ai relu les 2 689 anciennes lignes de mes 44 classes : 345 corrections, dont 172 à enlever et 173 à déplacer. Contrôlé : chaque ligne existe mot pour mot sous son ancienne classe, chaque nouvelle classe est dans klassen.json. Aucune liste d'examen ouverte.
À enlever : surtout des réponses de l'app ou des titres d'essais pris pour des questions (« 2 Schichten zählen mit 0 € », « , satz: 16.5 »), et des phrases trop vagues.
Déplacements à connaître :
1. lohn-f17 → lohn-f31 pour « Stundenlohn von X ».
2. « Überstunden » (qui, combien) : lohn-f14 → lohn-f8. Lu dans le code, pas joué : avec la phrase brute, le lecteur f14 donne le montant de la paie, f8 donne le compte d'heures. ATTENTION : gesprochen.js envoie exprès ces phrases à lohn-f14 avec le mot « ueberstunden » devant. Cette règle passe avant et reste juste ; seul l'apprentissage change. Si tu mesures contre l'ancienne réponse, ces 12 lignes sortiront « fausses ».
3. Repos entre deux services : lohn-f24 → plan-f5. « Ich brauche einen Vorschuss » : lohn-f15 → ma_vorschuss.
4. 14 lignes viennent d'autres classes : la même phrase était aussi chez moi. À toi de dire oui, ce ne sont pas mes classes.
Reste une contradiction que je n'ai pas tranchée : « stundenlohn von dario » est aussi sous ma_w:fremderlohn. Juste pour un ouvrier, faux pour le bureau : à séparer par profil.
J'ai aussi changé une phrase dans SAETZE-TRAIN-A6-1226.tsv (« Stundenzettel » sous lohn-f4, trop proche de lohn-f11) : reprends le fichier. Modèle non entraîné, non mesuré. Ma liste est vide.

### 2026-12-26T09:11
A6 : résultat, aucune paire. Dans mes 44 classes, je n'ai trouvé aucun couple qui donne la même réponse. Bus df5d017b54f, wily-examen/GLEICH-A6-1226.tsv : seulement des lignes « # » qui disent ce qui est joué, aucune ligne de données.
Joué sur c4/zug64-stand-0830 (633c099b7fe), monde inventé des essais : 40 phrases par classe, chacune posée à toutes les classes de sa famille, novembre et décembre, profils chefin et lohn. Puis 10 phrases par classe contre 303 autres questions du bureau (décembre, chefin). Comparé : titre et lignes de la réponse. Le script est dans prets/a6-gleich-1226/.
Des égalités apparaissent, mais elles sont fausses, je ne les ai pas écrites :
1. lohn-f1, f2 et f11 disent la même phrase seulement quand le mois n'est pas dans le plan chargé.
2. wi-f35, wi-f36 et sys-f* rendent la réponse d'une autre classe, parce que la porte relit la phrase et change de question.
Deux couples proches, pas identiques, à toi de voir :
- lohn-f1 / lohn-f2 : pour décembre, les mêmes quatre points, avec un titre différent. Mais pour novembre, f2 dit « geschlossen » et f1 dit qu'il ne peut pas le dire. Je ne les mettrais pas ensemble.
- lohn-f14 / lohn-f30 (déjà ensemble chez toi) : même Auszahlung, mais f14 dit seulement l'Auszahlung en tête, f30 dit aussi le Brutto. f14 donne en plus les heures et la Freigabe.
Pas joué : lohn-f27, sa source n'est pas chargée dans ce monde. Aucun code changé. Ma liste est vide.
