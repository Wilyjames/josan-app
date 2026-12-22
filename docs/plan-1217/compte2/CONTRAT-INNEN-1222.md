# Contrat commun des nouveaux intérieurs (COORD2, 22.12.2026) — pour travailler à plusieurs sans conflit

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

Clé unique : `planspiel:innen_modell_1222` (AUS = octet identique). Référence des défauts : INVENTAIRE-PLANSPIEL-1222.md.
## Fichiers
- SOCLE (C2-PS-INTERIEURS-3 seule) : `src/modules/planspiel1215/lesen/innen/modell1222/` → `_vertrag.js`, `bild/` (dessin, fiche, liens, retour), `register.js`, + `einsatzleitung.js`. Elle pousse `_vertrag.js` et `register.js` EN PREMIER.
- CHAQUE DOMAINE : un seul fichier `modell1222/domaenen/<domaene>.js` + `__tests__/<domaene>.test.js`. Fonction PURE, aucune lecture, aucun dessin. Un besoin du socle se demande à INTERIEURS-3, on ne modifie pas ses fichiers.
## Forme rendue par un domaine : `modell({ gelesen, heute, kw, rechte }) →`
- `frage` : la question métier du lieu en une phrase allemande (« Steht die Woche? »).
- `achse` : { art: "zeit" | "ort" | "fluss" | "zustand", stufen: [{ id, name }] } — le sens du placement.
- `objekte[]` : { id, art, name, stufe, zustand: "ok"|"offen"|"blockiert"|"ohne", grund, verantwortlich, frist, stunden, links: [ids de lieux ou d'objets], bedingungen: [{ id, name, zustand }], fuenf: { geplant, getan, beweise, fehlt, geste }, gesten: [{ id, name, ziel }] }
- `art` : person | schicht | baustelle | fahrzeug | bett | material | beleg | dokument | antrag | nachricht | rechnung | signal | pruefung | projekt (chacune a sa forme dessinée dans le socle).
- `nichtGelesen[]` : sources non lues, nommées en mots simples.
## Règles
Gestes : seulement ceux possibles dans l'ÉTAT de l'objet. Rien d'inventé : non lu = `null` + `nichtGelesen`. Pas de mot technique à l'écran. Dates TT.MM.JJJJ. Pas de vrai nom ni montant dans commits et captures. Lohn : comme aujourd'hui.
## Répartition
| Fenêtre | Domaines |
|---|---|
| INTERIEURS-3 | socle, Einsatzleitung, Teamleiter, Zentrale / Der Zwilling et ses organes |
| INNEN-W1 | baustelle, baustellen, wochenplan, berichte (+ LN-Management), mitarbeiter, sakra, projekte |
| INNEN-W2 | fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft, material |
| INNEN-W3 | antraege, finanzen, kommunikation, verwaltung, qm, signale, statistiker, chefin, projektmanager, administrator |
