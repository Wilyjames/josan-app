# Exigences du Chef pour le Planspiel (21.12.2026), mot pour mot — référence pour toutes les fenêtres du compte 2

> # AUCUNE RÈGLE INVENTÉE, Chef 22.12 ~09:35Z — « Ne t'invente aucune règle, aucune prudence qui va me ralentir le travail. »
> 1. Seuls comptent les ordres du Chef et ce qui protège ses vraies données : les tests n'écrivent jamais dans la vraie base, pas de nom ni de montant réel ni de clé secrète dans un commit, les droits existants de l'app, la paie et les clés que le Chef a voulues éteintes.
> 2. Toute autre limite écrite par COORD2 dans ce contrat (fichiers réservés, « ne touche pas à… », ordre d'attente entre fenêtres, partage strict) devient un simple conseil. Un fichier d'une autre fenêtre te bloque : modifie-le, et préviens-la d'une ligne.
> 3. On n'attend pas un accord de COORD2 pour avancer. On livre petit et souvent ; chaque lot vert est posé sans attendre les autres.
> 4. Une limite technique réelle se contourne ou se corrige ; elle ne devient pas une règle.


> # INTRANSIGEANT, Chef 22.12 ~09:30Z — « Le Planspiel doit avoir les fonctionnalités de la version 1 ET de la version 2. Le jumeau actuel est le regroupement des deux. Mais il y a les choses qui ont été mises à jour. »
> 1. TOUTES les fonctionnalités de V1 et TOUTES celles de V2 sont dans la ville. Aucune n'est écartée parce qu'elle est « ancienne » ou « ailleurs dans l'app ».
> 2. Les CONTENUS sont ceux d'aujourd'hui (117 signaux, 700 Abläufe, uploads et écrans actuels). Fonction du concept + contenu du jour.
> 3. Une fonctionnalité compte comme faite seulement vue marcher dans la ville par ABNAHME.


> # STAND VON HEUTE, règle du Chef 22.12 ~09:25Z — « Ce ne sont plus les mêmes signaux, Abläufe, uploads. Prends le dernier update, aussi pour l'intérieur. »
> Mesuré sur la prod h90 (COORD2, 09:26Z) :
> - **Signaux : 117 aujourd'hui** (`src/modules/signale1216/signalPlan.js`, tous actifs en prod, `concept:signale_v2_1216` an), plus **46** : la carte dessinée garde les 46 anciens codes (`docs/planspiel-1215/stadt/signale-app.json`, figé au 16.12). Les intérieurs et la liste des signaux lisent déjà les 117.
> - **Abläufe : 700 aujourd'hui** (`ablaeufeKatalog1217.gen.json`), plus 53 : `daten.json` garde les 53 anciens modèles.
> - Figés au 16.12 aussi : `daten.json` (72 modules, 15 profils, 17 fonctions, 10 chaînes), `stadt.json`, `mitarbeiter-app.json`, `namen.gen.json`, `motor-echt.gen.js`.
> - Partout où ce contrat, la recette ou un concept dit « 46 signaux » ou « 53 Abläufe », lire **117** et **700**.
> Uploads, documents, Belege, Fotos : prendre les chemins d'aujourd'hui (états erhalten / zugeordnet / geprüft / angenommen, `concept:v2_beleg_stand_1220`), jamais ceux des concepts.
> Propriétaire de la mise à jour : **C2-PLAN-QUELLEN** (listes générées depuis le code du jour, script avec `--pruefen` qui rougit si la ville est en retard sur l'app). Les autres fenêtres lisent sa source, ne recopient aucune liste.


> # RÈGLE DU CHEF, 22.12 ~09:20Z — « Les apps ont évolué. Ce ne sont plus les mêmes apps. Fais attention. »
> 1. Les concepts disent CE QU'IL FAUT. Leurs chemins de fichiers, chiffres, noms d'écrans et « déjà programmé » datent du 13 au 18.12 : jamais une preuve de l'état actuel.
> 2. L'état actuel = le code de la prod d'aujourd'hui (voir docs/plan-1217/PROD-SHA) + la carte des clés de la prod + l'app montée. Avant d'écrire une ligne : chercher si l'app sait déjà le faire, sous son nom d'aujourd'hui, et réutiliser.
> 3. Un écran, un geste, un profil ou un module neuf depuis le concept entre AUSSI dans la ville ; un écran disparu ne revient pas.
> 4. Base de travail : la dernière prod ou la branche h92 poussée. Une branche partie d'une base plus vieille refait sa fusion et ses bancs avant PRÊT.


> # PRÉCISION DU CHEF, 22.12 ~09:08Z — PRIME SUR TOUT, y compris les règles 09:05Z ci-dessous
> « Les intérieurs doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment normal, avec les vraies données. »
> 1. On entre dans le bâtiment touché : le toit s'ouvre, on voit **l'intérieur d'un vrai bâtiment**, dessiné dans la même vue en perspective, les mêmes couleurs et les mêmes traits que la ville (réutiliser les fonctions de dessin de `docs/planspiel-1215/stadt/`).
> 2. Des **pièces** avec sol, murs, portes, meubles du métier (bureau, tableau de la semaine, guichet, places de parking, lits, rayons), reliées par des **couloirs : c'est le chemin** du travail, de l'entrée à la sortie. Une pièce = une étape du travail.
> 3. Les **vraies données sont dans les pièces** : une personne, une Schicht, un véhicule, un lit, un dossier = un objet dessiné, dans la pièce de son étape. Bloqué = devant une porte fermée, avec la raison. Beaucoup d'objets = un groupe avec son nombre. Pièce vide = vide et dit pourquoi ; non lu = « nicht gelesen », jamais inventé. Aucun meuble ne porte un faux chiffre.
> 4. Toucher une pièce ou un objet : sa fiche à droite, avec geste, réglage et Verlauf comme aujourd'hui. La sortie mène au bâtiment suivant de la ville. Téléphone : même bâtiment, on glisse et on zoome.
> 5. Les modèles `modell1222/domaenen/*` restent : `achse.stufen` = les pièces dans l'ordre, `objekte` = ce qui est dans les pièces, `links` = couloirs et portes. Seul le DESSIN du socle change (INTERIEURS-3).


> # RÈGLES DU CHEF, 22.12 ~09:05Z — PRIMENT SUR TOUT CE DOCUMENT
> « Les intérieurs doivent être des chemins. Les intérieurs ne doivent pas être des listes. Je t'ai demandé de compléter le Planspiel pour que ça soit parfait, adapté au concept. Je ne t'ai pas demandé de changer quelque chose. » « Je t'ai demandé de partir de ce qui a déjà été fait, afin que tout le concept y entre. » « L'image que tu dois m'envoyer doit être complète. Tous les manquements du concept doivent être réglés dans la prochaine image. »
> 1. **UN INTÉRIEUR = UN CHEMIN.** On entre dans un bâtiment et on reste dans la ville : même dessin (voie, gares, portes, traits), une voie du début à la fin du travail de ce lieu (ex. Einsatzleitung : Bedarf → Besetzung → Bestätigung → Durchführung → Nachweis). Les vrais objets sont SUR la voie, à la gare où ils en sont. Un objet bloqué est arrêté devant la porte qui le bloque, avec la raison et le responsable. Les dépendances et les renvois en arrière sont des voies de liaison ; la sortie mène au bâtiment suivant de la ville.
> 2. **JAMAIS UNE LISTE** comme intérieur : ni liste, ni tableau, ni cartes empilées, ni colonnes de cases. Beaucoup d'objets à une gare = un groupe avec son nombre, qui s'ouvre en chemin. La fiche à droite ne montre que l'objet touché : son propre chemin (fait, ici, à venir), ce qui manque, le geste, le réglage.
> 3. Sur téléphone, le même chemin, vertical. Lecteur d'écran : le chemin est décrit en texte, sans remplacer le dessin.
> 4. **COMPLÉTER, NE PAS CHANGER** : les intérieurs, lecteurs et fiches d'aujourd'hui (lesen/innen/*, ansicht/*) restent la base ; leurs contenus sont tous conservés et placés sur le chemin. Aucun contenu perdu : chaque lot dit dans PRETS.md « contenus d'avant : N, retrouvés : N ».
> 5. **L'IMAGE DU CHEF EST COMPLÈTE** : aucune image partielle ne lui est envoyée. Elle sort de l'app assemblée, une fois que ABNAHME-PLAN-1222.md est vert ligne par ligne.
> 6. Un modèle `modell1222/domaenen/*` avec `achse: "ort"` ou `"zustand"` doit devenir une voie ordonnée (`stufen` dans l'ordre du travail) : c'est l'étape du travail qui place l'objet.


- « Je veux tout le concept en production avec le Planspiel fonctionnel où on peut faire tout le concept. »
- « Pourquoi est-ce que le Planspiel ne bouge pas ? Pourquoi est-ce que la ville n'est pas animée ? … Pourquoi les intérieurs ne sont pas faits ? » → C2-PLANSPIEL-VIVANT, C2-INTERIEURS-COMPLETS.
- « J'ai demandé que tout le Planspiel soit eingestellt. Les Sollwerte et tous les signaux, les Abläufe, que tout soit interconnecté. » → C2-PLANSPIEL-EINGESTELLT.
- « Tous les paramètres possibles qui sont dans le Planspiel doivent avoir un réglage automatique ou un réglage standard et doivent d'abord fonctionner avec ce réglage avant que vienne un réglage manuel. » → C2-PLANSPIEL-EINGESTELLT, en priorité.
- « Tous les rouges doivent être verts. » → C2-ROUGES-SUITE.
- « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises. Ça ne vient pas de moi. » → C2-GARDES-RETRAIT.
- « Et ce réglage doit être fait pour que tout fonctionne de façon automatique jusqu'au niveau 4, jusqu'au dernier niveau même. » → C2-PLANSPIEL-EINGESTELLT, en priorité.

## 21.12 19:20Z — ORDRE PERMANENT DU CHEF (répété depuis plusieurs jours)
« Le Planspiel doit être la fenêtre où il y a TOUT le concept. » On doit pouvoir y FAIRE tout le concept (docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md), pas seulement le voir : simulations, Machbarkeit, engagement de service, vérité des chiffres, crise et trois plans, jumeau inversé, décision → exécution → Autopilot, apprentissage. Ne plus jamais reposer la question au Chef.
Répartition (COORD2) : C2-PLANSPIEL-KONZEPT-ABDECKUNG (Wenn? qui simule, Machbarkeit), C2-PS-KONZEPT-KRISE (ch. 7.7, 8, 9), C2-PS-KONZEPT-ENTSCHEIDUNG (ch. 1, 5, 6, 13, 14, 15), C2-PLANSPIEL-EINGESTELLT-2 (réglages, niveaux, signaux, Abläufe), C2-PLANSPIEL-FLUX-2 (flux, mise en page). Carte : compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md.

## 21.12 20:06Z — RÈGLE PERMANENTE DU CHEF : ce qu'ajoutent les clés va EN BAS DE PAGE
« Toutes les informations données par toutes les clés allumées doivent être en bas de page, pour que ça n'encombre pas ce qui était déjà là. » Sur TOUTES les pages : le contenu d'origine reste en haut ; tout bloc ajouté par une clé va en fin de page. Toute nouvelle fenêtre et tout nouveau lot respecte cette règle. La Lage commence par la Kette der Stunde, AUSSI sur téléphone. (Lot : C2-NEU-UNTEN, clé css:neu_unten_1221.)

## ORDRE PERMANENT (21.12, 23:20Z) — rouges
« Tous les rouges qui sont trouvés doivent être urgemment corrigés. » Chaque rouge trouvé (banc de pose, relevé complet, voisins) est corrigé sans attendre, jamais en affaiblissant un test. Fenêtres : C2-ROUGES-URGENT (rouges des bancs de pose), C2-ROUGES-SUITE (relevé complet + reste), C2-GARDES-RETRAIT-4 (gardes de paie).

## Ordres du Chef — 22.12.2026, vers 08:00Z
- Le prompt de passation n'est plus mis à jour (les 6 passages programmés sont désactivés).
- Modèle des fenêtres : travail dense = Opus 5.6 (`claude-opus-5-6`) ; travail plus simple = Sonnet 5.6 (`claude-sonnet-5-6`). Le Chef a écrit « Opus 1.6 » : compris comme 5.6, d'après son message précédent.
- Répartition COORD2 : Opus 5.6 = VITESSE, VITESSE-SERVEUR, ROUGES-SUITE, KONZEPT, ENTSCHEIDUNG-2, NICHT-GELESEN. Sonnet 5.6 = CSS-RESSOURCEN, GARDES-RETRAIT-4, PS-KONZEPT-T5.
- 22.12 ~08:06Z, le Chef : « laisse les 14 clés éteintes pour l'instant ». Liste laissée aus : netz:testmodus_1201, verlauf:kv, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen, autopilot:geld_1214, planung:arbzg_streng, josan.arbzg_tor, ln_ma_digital, ui:responsive_gesamt, hotfix:entlasten_1215, plan:treffpunkt_nur_uk_kraft, planung:woche_archivieren, netz:qe_saisie_1202, notifications:kv. Ne pas les allumer et ne pas reposer la question ; le Chef le dira.
- 22.12 ~08:23Z, le Chef : « Montre-moi les images de l'intérieur Einsatzleitung dès que c'est prêt. Fais tout. Lance les fenêtres, les agents que tu veux, mais tu dois tout faire pour que le concept soit prêt dans le Planspiel. Corrige tout. Je ne veux pas de limitations, pas de trucs de prudence. Je suis très fatigué, c'est depuis des jours et des jours. » → tous les intérieurs en parallèle, sans attendre son avis entre les étapes ; ne pas lui poser de question qu'on peut trancher soi-même.
- 22.12 ~08:30Z, le Chef : « Ce n'est pas seulement un problème d'intérieur. Même le Planspiel doit être retravaillé en détail. Ça ne ressemble pas à un Planspiel normal. Il doit être adapté au concept. Tout le concept doit entrer dans le Planspiel. Tous les points relevés dans l'inventaire doivent être travaillés urgemment. Parallélise au maximum. » → refonte complète, CONTRAT-PLAN-1222.md, une fenêtre par morceau du concept.
- 22.12 ~08:33Z, le Chef reprend la liste complète des manques et ordonne : « Tu dois corriger tous les points et lancer des agents en parallèle. Tous les points corrigés et retravaillés en profondeur. Le Planspiel aussi. Le CSS est médiocre. Que tous les rouges soient corrigés. Qu'il n'y ait plus de manquements. Fais ça maintenant en parallèle. »
- 22.12 ~08:54Z, le Chef : corriger tous les manquements en parallèle, avec Opus 5.6.
- 22.12 ~08:56Z, le Chef : « Ce qui est grave, on doit pouvoir faire toutes sortes de réglages dans le Planspiel. Les réglages actuels sont nuls, il faut être un expert. On doit pouvoir faire tous les réglages prévus dans le concept, sans être un expert. Même dans les simulations, le bouton Übernehmen n'existe pas. On doit faire tous les réglages possibles sur le chemin. Je veux un jumeau numérique digne de ce nom. »
- 22.12 ~08:57Z, le Chef : « La tenue des écrans, le CSS est nul. Ça ressemble à un schéma de jeu vidéo, pas digne d'un jumeau numérique précis. On ne peut rien tenir, rien voir, rien comprendre. Ce n'est même pas un outil de gestion de crise ou un outil dans les mains de la Geschäftsführung. Tous les profils doivent avoir leur jumeau numérique adapté. L'outil doit permettre de comprendre rapidement ce qui se passe dans l'application et de pouvoir prendre des Maßnahmen pour résoudre rapidement le problème. Dans le concept il y avait un Regelkreis, à quel niveau ? »
- 22.12 ~08:59Z, le Chef n'a PAS demandé que la ville disparaisse (erreur de COORD2, consigne jamais partie). LA VILLE RESTE.
- CLÉ À LAISSER AUS : concept:v2_erstes_bild_1219. Le Chef veut la Lage comme page d'accueil (21.12, ORDRES-C3 n°171). COORD2 l'avait rallumée par erreur le 22.12 à 03:36Z ; remise AUS en staging et prod à 08:58Z, smoke 4/4, avec l'accord du Chef. Ne plus l'inclure dans un allumage groupé.
- 22.12 ~09:00Z, le Chef, devant la première image (schéma sans ville) : « Où est la ville que j'ai demandée ? » → LA VILLE EST L'ÉCRAN PRINCIPAL, le Regelkreis est dessiné DEDANS. Le schéma plat est une seconde vue.
- 22.12 ~09:02Z, le Chef : « La ville doit rester telle qu'elle est, mais elle doit être optimisée. […] Je t'ai demandé d'optimiser ce qui était déjà là. Tu veux balayer d'un trait de la main tout ce qui a été programmé pendant 5 jours. […] Je ne t'ai jamais demandé d'enlever la ville. » → la refonte est ANNULÉE ; optimiser le Planspiel existant, ne rien retirer.
