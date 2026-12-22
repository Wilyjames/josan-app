# Refonte complète du Planspiel — contrat commun (COORD2, 22.12.2026)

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


> # RÈGLE DU CHEF, 22.12 ~09:02Z — PRIME SUR TOUT CE DOCUMENT
> « La ville doit rester telle qu'elle est, mais elle doit être optimisée. Je n'ai jamais demandé d'enlever la ville ni de faire un nouveau Planspiel. J'ai demandé d'optimiser ce qui a déjà été fait. »
> 1. Le Planspiel ACTUEL est la base : sa ville, ses bâtiments, ses gares, ses onglets, ses intérieurs, ses fiches. Rien n'est retiré, rien n'est remplacé.
> 2. On OPTIMISE dedans : lisibilité, précision, CSS, vraies données, réglages simples, gestes sur place, « Übernehmen », Regelkreis lisible.
> 3. PAS de nouvelle scène, PAS de schéma à la place de la ville, PAS de second Planspiel.
> 4. Le code déjà écrit cette nuit sert s'il s'ajoute à l'existant : calculs, état commun, contenus de fiches, blocs de réglages. Il se branche dans les panneaux, fiches et onglets d'aujourd'hui.
> 5. Tout ce qui, plus bas, parle de « refonte », de « nouvelle scène », de « retirer les cubes » ou de « seconde vue » est ANNULÉ.

Ordre du Chef : « Le Planspiel doit être retravaillé en détail, adapté au concept. Tout le concept doit entrer dedans. »
Référence : docs/planspiel-1215/konzept/1-KONZEPT.md EN ENTIER, INVENTAIRE-PLANSPIEL-1222.md, EXIGENCES-CHEF-1221.md, controle/CLES-PROD-1222-0816.tsv (clés de la prod).
## Le défaut
La carte d'aujourd'hui est un décor : des centaines de cubes sans objet, des étiquettes, une liste à droite. Le schéma du concept (§2 : trois plans d'un même graphe) ne se lit pas : ni les heures qui coulent, ni où elles se perdent, ni pourquoi, ni qui agit.
## Le but
On ouvre, et en 5 secondes on voit : combien d'heures avancent, où est le goulot, ce qui bloque, qui agit, ce que le Zwilling fait seul. Tout ce qui est dessiné représente un objet réel ou une relation réelle ; un dessin sans sens est retiré. La nuit et le style de la ville restent.
## Clé commune
`planspiel:plan_konzept_1222` (AUS = octet identique). Pas une clé par fenêtre.
## Partage : chaque fenêtre n'écrit que chez elle
Code neuf : `src/modules/planspiel1215/host/plan1222/<morceau>/` + `__tests__/`. Dessin : modèle PUR rendu au socle, ou couche propre branchée par `plan1222/register.js` (fichier du socle : chacun y ajoute UNE ligne). Personne sauf PLAN-BILD ne modifie `docs/planspiel-1215/stadt*` ni les anciens fichiers de scène ; personne ne touche `host/spaet.js` (PLAN-BILD y pose le seul branchement).
| Fenêtre | Morceau | Concept |
|---|---|---|
| C2-PLAN-BILD | `bild/` socle : scène, disposition, 4 tuiles de tête, étiquettes, barre, téléphone, zoom | §2 plan A, §4, §11, inventaire E |
| C2-PLAN-STUNDE | `stunde/` état commun : Soll avec origine, Ist avec source et heure, écart en heures, goulot, additions exactes | §2 A, §3, §4, §13.2 |
| C2-PLAN-DINGE | `dinge/` objets réels sur la carte, zoom Projekt et Schicht, Abhängigkeiten, ressources partagées | §2 plan C, §4, §11 |
| C2-PLAN-ABLAEUFE | `ablaeufe/` trajets, dossiers en cours, motifs de blocage, comparaison au modèle | §5 |
| C2-PLAN-MOTOR | `motor/` moteur, organes, raccordements, perturbations, anticipation, canal d'alarme | §3, §8, §4 fin |
| C2-PLAN-PROFILE | `profile/` 15 boucles, Mein Zwilling, 17 fonctions, porteur du jour, 73 modules, 1535 lignes, distribution | §2 plan B, §9, §10 |
| C2-SIM-KERN | `simkern/` UN moteur de calcul : 8 perturbations, 46 signaux, combinaisons, options, lundi 05:40 | §6, §8 n° 4, §13.7 |
| C2-UEBERNEHMEN | `hand/` « Übernehmen » : une seule main | §6, §8 n° 5 |
| C2-PS-WENN-EINS | l'écran unique « Wenn? » : affiche SIM-KERN, appelle UEBERNEHMEN | §6, §11 |
| C2-PLANSPIEL-KONZEPT-ABDECKUNG | cinq questions, six gestes, « Warum? » sur chaque point | §3, §7 |
| INTERIEURS-3, INNEN-W1/W2/W3 | les intérieurs (CONTRAT-INNEN-1222.md) | §3, §5, §7 |
| C2-PLAN-DESIGN | `design/` toute la feuille de style et les composants communs (fiche, bouton, liste, barre, onglet, état, vide, chargement) ; BILD garde la scène et la disposition | inventaire E, §13.8 |
| C2-PLAN-QUELLEN | toutes les lectures : chaque « nicht gelesen » avec les vraies données est expliqué puis corrigé | §13.1, §13.5 |
| C2-KONZEPT-RESTE | alertes LV d'une même cause ; points incertains du concept V2 | V2 §4.2, §3.3… |
| C2-KONZEPT-RECHTE | droits par chantier, journal des lectures ; chantier simulé → vrai projet | V2 §16.5, §10.2, §16.7 |
| C2-KONZEPT-OPTIMUM | prévoir l'immédiat, détecter l'anormal, meilleure combinaison (moteurs purs, pour SIM-KERN et la carte) | §7 n° 4, 5, 8 |
| C2-PLAN-ABNAHME | recette : §13 et tous les points de l'inventaire, avec de vrais clics | §13 |
## État commun (PLAN-STUNDE le pousse en premier, `stunde/_vertrag.js`)
`stand = { gelesenAm, kw, glieder[7], bedingungen[8], profile[15], projekte[], schichten[], engpass, summe }`. Chaque mesure : `{ soll, sollHerkunft, ist, istQuelle, istZeit, geschaetzt, abstandStunden, einheit }` ; non lu = `null` + `nichtGelesen: "source"`. Tous lisent CET état ; personne ne recalcule dans son coin. Commence sans attendre avec une donnée d'essai à cette forme.
## Règles
Base reprise/c2-hotfix-h90-1221 (5f2a75edf24). Allemand simple à l'écran ; pas de `<select>` ; pas de px sauf 1px ; dates TT.MM.JJJJ ; « nicht gelesen », jamais un faux 0 ; aucun vrai nom ni montant dans commits, captures, messages. La simulation n'écrit rien ; seul « Übernehmen » exécute, par le chemin existant de l'app. Les tests ne touchent jamais la vraie base. prefers-reduced-motion respecté. Pas de PR, stash, add -A, --no-verify, force-push, rebase.
## Livrer
Paquets petits et souvent. Tests Planspiel verts UTC et Berlin, `--pruefen` à 0, captures 390 et 1440 (données inventées) dans `compte2/captures-plan-1222/`, lot_fini.py depuis le clone du bus, PRÊT dans compte2/PRETS.md. Aucun avis à attendre entre les étapes ; sous-agents permis. Seul COORD2 déploie.
## État commun : POUSSÉ (08:44Z) — c2/plan-stunde-1222 @ 02b0ceb1868
`plan1222/stunde/_vertrag.js` (forme, listes, `messung()`, `addition()`, `standPruefen()`) et `_probe.js` (`probeStand()`, données inventées, tous les cas). `abstandStunden` : + = mauvais partout. Ce qui s'additionne entre niveaux est `verlustStunden`, pas `abstandStunden`. Restes dans `summe.*.rest` avec leurs raisons. Aucun nom de personne dans l'état. L'état réel (`stand.js`) suit, même forme.
## Socle : POUSSÉ (08:46Z) — c2/plan-bild-1222 @ 5f7a33220cf
Fusionner cette branche, puis remplir SEULEMENT `host/plan1222/<morceau>/teil.js` : tous les morceaux sont déjà inscrits dans register.js, personne n'y ajoute de ligne. Contrat complet en tête de register.js.
## Exigences ajoutées (08:49Z, trous trouvés par PLAN-ABNAHME) — à faire, chacune a un seul responsable
| N° | Exigence | Responsable | Avec |
|---|---|---|---|
| T1 | Un clic sur une Schicht allume ensemble maillons, profils, Abläufe, conditions (§2) | PLAN-DINGE (calcul des liens) | PLAN-BILD allume ; chacun fournit ses identifiants |
| T2 | Jouer toute ligne du catalogue comme geste (§6) | SIM-KERN | WENN-EINS (écran) ; une ligne sans effet calculable le dit |
| T3 | Jouer un réglage et voir son effet : Soll, Frist à 3 portées, distribution, Vertretung, niveau (§6) | SIM-KERN | WENN-EINS |
| T4 | Le schéma change dès qu'un fait arrive (§13.6) | PLAN-STUNDE (état, pouls existant) | PLAN-BILD (scène) |
| T5 | Unternehmen → Abteilung → Funktion → Ablauf → Schritt, additions exactes (§4, §13.2) | PLAN-PROFILE | PLAN-STUNDE étend l'état |
| T6 | Prognose gegen Ist sur la vraie semaine | KONZEPT-OPTIMUM (retiré à SIM-KERN) | lecteurs Prognose existants |
| T7 | Effet réel de chaque geste retenu (§7 n° 11) | UEBERNEHMEN | |
| T8 | Journal des décisions lisible dans la ville (§11) | UEBERNEHMEN | |
| T9 | « Frage an Josan » sur l'état présent ; exercice sur la copie de la minute (§7 n° 12) | KONZEPT-ABDECKUNG | assistant existant ; SIM-KERN pour l'exercice |
| T10 | Planungsassistent, LN-Prüfscore, Lohn-Prüfassistent visibles (§8 ; pour le Lohn : seulement le type d'anomalie et le rôle) | PLAN-MOTOR | |
| T11 | Lien de chaque module de l'app vers son lieu dans le Planspiel (§9) | PLAN-PROFILE | |
Tableau de recette : ABNAHME-PLAN-1222.md. Banc commun pour captures et vrais clics : c2/plan-abnahme-1222 @ 73307d69a2c, scripts/planspiel-abnahme-1222/bank.mjs.
## RÉGLAGES (ordre du Chef, 08:56Z) — « tous les réglages du concept, sans être un expert, sur le chemin »
Référence : docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md §4 (Soll, Fristen réglables), §14 (autonomie), §15 (« Regler : un objectif, tous ses paramètres », « Le paramétrage tient sur une page ») ; V2 §10.6 (quatre choix : objectifs, responsables et relais, règles d'action, contrôle des résultats), §14.6.
| Fenêtre | Morceau |
|---|---|
| C2-PLAN-EINSTELLEN | `einstellen/` l'écran et les réglages sur place : ce que l'utilisateur voit et touche |
| C2-PLAN-REGLER | `regler/` le catalogue complet des réglages du concept, leur lecture, leur effet calculé, leur enregistrement par la porte existante |
Principes : 1. On part d'un BUT en mots simples (« Mehr Schichten rechtzeitig bestätigt »), jamais d'un paramètre. 2. Le Zwilling propose le meilleur réglage déjà rempli ; un seul bouton suffit. 3. L'effet se lit en heures et en phrases avant de valider. 4. Trois réglages au plus par profil ; le reste derrière « Mehr ». 5. Aucun mot technique : ni clé, ni Schalter, ni RPC, ni Stufe sans son sens (« Er schlägt vor », « Er fragt dich », « Er macht es, du kannst widersprechen »). 6. Chaque objet de la carte et chaque résultat de simulation porte SES réglages, sur place. 7. Toujours « Übernehmen » et « Rückgängig », avec ce qui a changé, qui et quand. 8. Les droits existants restent.
## PRÉCISIONS DU CHEF (08:57Z) — la ville reste, elle devient un outil
1. La ville RESTE. Elle perd ce qui fait « jeu vidéo » : cubes sans objet, lueurs, effets. Elle devient sobre, précise et lisible.
2. Le REGELKREIS se lit d'un seul regard dans la ville, comme une boucle complète : Ziel → Abweichung en heures → Ursache → Maßnahme → Ergebnis, avec Störungen et Vorausschau. Aujourd'hui il est éparpillé (tour, gares, liste « Der Kreislauf »).
3. COMPRENDRE VITE, AGIR VITE : à côté de la carte, « Jetzt entscheiden » : les problèmes les plus importants, triés par heures en jeu ; ce qui se passe, pourquoi, qui, jusqu'à quand, la Maßnahme proposée, son effet, « Übernehmen ».
4. CHAQUE PROFIL a son jumeau adapté : sa boucle, son Ziel, son Ist, ses Störungen, ses Maßnahmen.
5. GESTION DE CRISE pour la Geschäftsführung : état, temps restant, plans comparés, décision, suivi de l'exécution.
6. Tout nombre a une unité, une source et une heure ; toute couleur a un seul sens.
## DÉCISION DU CHEF (09:00Z), prime : LA VILLE EST L'ÉCRAN PRINCIPAL
Le Regelkreis est l'anneau de la ville, la chaîne de l'heure sa grande artère à l'échelle, les 8 conditions les lieux qui l'alimentent, chaque bâtiment un profil ou une Baustelle réels (taille = heures, couleur = état). Le schéma plat reste comme seconde vue (« Stadt » / « Schema »). Mots : Regelkreis, Der Zwilling schlägt vor, Maßnahmen, Engpass.
