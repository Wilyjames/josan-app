# JUMEAU-1

## 0. ÉTAT LE PLUS RÉCENT (26.12., 18:55), il passe avant tout ce qui suit
| | Branche | Tête poussée |
|---|---|---|
| Page (déjà reprise par LOTS-VILLE, page finale `30a833949b7`) | `c4/jumeau1-ruhe-1224` | `80c2c50668ae10410060ba92df817e2176740d40` |
| App : l'arrêt pendant le film | `c4/jumeau1-loesen-1224` | `62cd8e5095cb70264e3351eba40115fcecd281ba` |

- **Fait** : tous les noms des maisons restent avec le Leitstand (`test-65` vert clé allumée). `offeneWochen` rend la main : plus long arrêt 1 483 → 283 ms.
- **Mesuré sur l'ancienne app** (un passage Jetzt chacun) : film et Leitstand éteints 167 ms, film seul 217 ms, les deux 767 ms. Le long arrêt vient avec la clé du Leitstand. En production, le même calcul part quand on règle une Rechnung manquante ; pas mesuré.
- **Film sur le 68** (af7aa2909ed + 62cd8e5095c) : tourne sans la page du Leitstand, 217 et 150 ms, 57 images/s, regardé à 390 et 1440.
- **En cours** : (1) tiers 2/3 de la suite sur `32ee7fc057b`, par tranches de 120 fichiers. `vitest list --shard` ignore le découpage : la part se calcule par sha1 du chemin. (2) Les trois écarts de SMART-2 dans la page : corrigés dans l'arbre, `test-97-leitstand-plan` 9/9 à 390 et 1440, essais voisins en cours, pas encore poussés.
- **Reste** : pauses de 200 à 283 ms sur téléphone lent ; un appui fait pendant le changement de page de la ville est-il perdu ; ville moins encombrée ; vrai téléphone jamais essayé.

## 0a. État de 15:30 (dépassé)
| | Branche | Tête poussée |
|---|---|---|
| Page réunie du Leitstand | `c4/jumeau1-ruhe-1224` | `bd774fcae30872326f7b1b7afcf5546d532b7eaa` |
| App réunie | `c4/jumeau1-loesen-1224` | `620c8d0d733c9fea9578642c2720b24ccfea1884` |

- **Fait** : A, B, C, E, G (JUMEAU-3 226683080f3), F (JUMEAU-2 81dd2253f64), D (moi), la voix (FONCTIONS-2 06a3ba16558) et les appuis rapides (4fd709e43b1) dans une seule page. Carte et panneau montrent les mêmes trois affaires (`smart-stadt.js`, `leit()`). Au téléphone, aucun panneau n'en couvre un autre ni la phrase, pour seize profils (`test-81`).
- **Essais** : 36 passages verts sur cette tête, 390 et 1440 ; `test-77-zeitfilm` 27/27 aux deux tailles sur 7d86a2da022 (joué seul). `test-82` clé allumée 11/11. `test-65` clé du Leitstand allumée est rouge exprès : il exige tous les noms, la partie D n'en montre que ceux des affaires.
- **Mesure** : page seule, processeur ÷ 4, 390 : appuis au-dessus de 200 ms, 24 sur 38 avant, 2 sur 57 après. App entière avec données : un seul passage (2 sur 54 ; avant 9 à 14). Les trois passages restent à faire sur la page finale.
- **Reste** : réunir après le 68 avec la base de LOTS-VILLE 10965657f90, SMART-3 (page 840ed51370e, app cfb3016b38f), SMART-2 f1726c40e66, JUMEAU-2 (page 09690d750b3, app bf1d44c0220) et la correction 15/26 de JUMEAU-3 ; puis mesure du film ; image au Chef avant la production ; vrai téléphone jamais essayé.
- **Pièges** : `kern.js` se rebâtit depuis l'app, jamais à la main. Dans un appui, ne rien mesurer. `--blh` se pose seulement sur #zeit, #meldung, #innen. Une charge forte rougit `test-77-zeitfilm` et des essais de l'app par délai : rejouer seul.

Écrit le 26.12.2026 vers 12:25 (heure de Berlin). Tout est poussé, mes deux arbres sont propres. Il y a deux arbres : l'**app** (dépôt normal) et la **page** (la ville, un programme à part, source dans `docs/plan-1217/planspiel-direkt-1223/seite/`).

| | Branche | Tête (vérifiée sur origin) |
|---|---|---|
| App | `c4/jumeau1-loesen-1224` | `28a52ce004bef0878aa8d3468ee26c9f4ac40b45` |
| Page | `c4/jumeau1-ruhe-1224` | `92972920c35df5db72be39ad44f1ccd9b9ba1836` |

## 1. Qui je suis
Je suis JUMEAU-1, ouverte par COORD le 24.12. sur ordre du Chef. Ma mission : la ville et le Planspiel (« Digitaler Zwilling »), devant, derrière et CSS : les bâtiments et leur intérieur, les 16 profils, les neuf moteurs, simuler et « Übernehmen », la légende, le plein écran, la vitesse, le téléphone. Je corrige, je ne fais pas de rapport : « regarde l'écran et fais le geste, pas seulement le code. Rien d'inventé, rien d'anonymisé, jamais repartir de zéro. »

Je ne mets pas en ligne et je ne touche ni à la base ni aux clés : COORD le fait. LOTS-VILLE bâtit la page.

Tous les messages de COORD, avec les mots du Chef qu'ils citent, sont dans `passe/JUMEAU-1-MESSAGES-COORD.md`. La liste des ordres du Chef et leur état est en partie 14.

**Ma dernière priorité** (ordre du Chef, 26.12.) : le poste de pilotage (« Leitstand »), partie D, la carte. Concept : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`. Clé `zwilling:leitstand_1226`.

## 2. Fait et EN PRODUCTION
L'app : mes commits jusqu'à `5c1a8bcd231` sont dans `c4/zug66-stand-1050` (contrôlé avec `git merge-base --is-ancestor`), donc dans le train 66 en ligne d'après COORD. La page en ligne est, d'après LOTS-VILLE, celle du train 63 (app `d15356eb101`, page `4af83f3c5f9`). Je n'ai pas regardé la production moi-même aujourd'hui.

| Quoi | Commits principaux | Clé ou migration | Effet pour la personne |
|---|---|---|---|
| La rangée des trois onglets se cache quand la ville est ouverte | b5f9723e191 | aucune | plus de place, avec ou sans Vollbild |
| Ville calme | ca314e4403c, 387da908e3d et suivants | `zwilling:ruhe_1224` | moins de boutons et de mots à l'ouverture, rien perdu |
| « nicht gelesen » : de vraies lectures (distances, prix, paiement, qualifications, dernier envoi du plan) | d6fd6ee55a0, 374bbbaa655, 649b0abcc7d, a6861b532cf, 4bdcc3b3809 | `zwilling:wege_messen_1224` | une valeur à la place de « nicht gelesen » |
| L'app retient quand une personne a ouvert son plan, et le lui dit | 500725f1202, df569b63a32, a973e0bd525 | migration 20261224009600 | le bureau voit l'heure d'ouverture |
| Un mot, un nombre : ville = Lage = Wochenplan | d953ed3fe08, 34b4e8174c0, c9f910360d9, 8a9b71fa904, d75dea8c832 | aucune | mêmes nombres partout ; 375:00 et plus 397:30 |
| « Zwilling löst » : le contrat, le registre, le canal page ↔ app, les causes `beleg` et `ln` | 1fef253245f, aaf858e7986 et suivants | `zwilling:loest_alles_1224` ; migration 016000 de Z1 | « 6 Personen jetzt erinnern », un appui, avec « Rückgängig » |
| Noms des neuf moteurs, fenêtres de cause, Smart sur la carte | 16fe2e96810, page dans `seite/motoren-*.js`, `smart-stadt.js` | `zwilling:dossier_1225` | mots choisis par le Chef ; les trois premières affaires portent leur numéro |
| Les 11 onglets de la « Zwilling-Steuerung » du 17.12. sont de retour | dans le train 48 ou 49 (non revérifié) | aucune | l'écran d'avant est revenu |
| « Vom Ziel zum Plan » refait en trois temps | cdb0097e491, 0e416111e63 | aucune | question, étapes, un bouton « So machen » |
| La règle « Planen darf nur die Einsatzleitung » est retirée | 8059974d41b | aucune | chaque métier garde ses boutons |
| Le film de la ville, partie app | 2e5d6258a06, 58f6f52a4c9, 4c0a2ae0d25, f07694f15be, e6377c0e6b4 | `zwilling:zeitfilm_1225` **éteinte** ; migration 20261224022800 (pose non vérifiée par moi) | rien tant que la clé est éteinte |
| « Letzte 5 Stunden » | app f95ffc89e9d, page 9aee8a4571b | film éteint : le bouton lance le rejeu ancien | on revoit les cinq dernières heures |
| Moins d'arrêts à l'arrivée des données | app 4ed4fed0b11, 5c1a8bcd231 | aucune | 948 → 250 ms au banc |

## 3. Fait, PAS encore en ligne
### a) Vitesse du film et des appuis
- App : `b45451580aa`, `700d6c2d5e7`, `c3b88a4eef1`, `ed14aa55398`. Ces commits sont **déjà réunis** dans l'app de LOTS-VILLE `6323843515f7a30fc47fb4950d776828ffde3ef8` (contrôlé). Aucune clé, aucune migration. Essais : smart/kern 1210 verts, wilyPlattform 229 verts, planspielFassung 2031 verts et 2 rouges anciens, réparés depuis par LOTS-VILLE.
- Page `481e90a2074` et avant (film) : **déjà** dans la page `e4a81cc77f7` de LOTS-VILLE.
- Page `b8fd5711038f7f0f2a7f3ff6b6a0ae0d9e7836f1` (les appuis ne mesurent plus la page avant de dessiner) : **pas** dans `e4a81cc77f7` ; elle est dans `bba7a2ce63b` (tête de LOTS-VILLE) et dans ma tête.
- **LOTS-VILLE attendait ma mesure « 3 + 3 avec gestes ». La voici** (page b8fd5711038, banc, 390, processeur ÷ 4, 5 minutes par passage, 54 vrais appuis et des données qui arrivent) :
  - page en « Jetzt » : 52,5 / 52,8 / 54,1 images/s ; en « Wiedergabe » : 50,8 / 53,1 / 53,3 ;
  - appuis de plus de 200 ms : 12 / 13 / 9 et 14 / 6 / 12, le plus long 400 ms ;
  - figures : 60 images/s, plus long écart 93 ms sur les six passages.
  - Sans gestes (page 481e90a2074) : Wiedergabe 58,8 / 59,1 / 58,6 et 0 arrêt de plus de 200 ms ; Jetzt 59,2 / 59,1 / 58,8 et 0 / 0 / 2 arrêts (267 et 250 ms, aucun code derrière).
- **Décision de COORD, 26.12., 11:36** : « Tranché pour le film : les personnages ne s'arrêtent jamais […] ; la demande du Chef est tenue. J'allume zwilling:zeitfilm_1225 au TEST dès que ta page y est, puis en production. » **La page b8fd5711038 peut donc être posée, et la clé allumée après.**
- Une série de b8fd571 (avant sa réunion avec 8c44f3ced6) : 390 vert partout ; 1440 vert sauf test-91 (images par seconde, machine lente, rouge aussi sur l'ancienne page).

### b) Leitstand, base commune (la clé)
- App `f4c063d754bdee2322cd9e906d48a7f3c20c8769` : `src/modules/planspielFassung/direkt/leitstandSchalter.js`, `host/buehne.js` envoie `ZUSATZ.leitstand1226`, fiche `docs/schalter/zwilling-leitstand-1226.md`. 72 essais verts.
- Page `32885fcf3ce` : `ruhe-grund.js` donne `LEIT.an` et la classe `leit` sur `<html>`. **Toutes les parties du Leitstand se branchent là, personne ne refait la clé.**
- Clé `zwilling:leitstand_1226`, livrée ÉTEINTE. Aucune migration.

### c) Leitstand, partie D : la carte
- App `28a52ce004bef0878aa8d3468ee26c9f4ac40b45` : `src/lib/zwilling/fallWeg1226.js` (pur, avec essai) donne le chemin d'une affaire `{ ursache, weiter }` ; `stadtListe1225.js` l'ajoute à chaque affaire (`weg`).
- Page `92972920c35df5db72be39ad44f1ccd9b9ba1836` : `leitstand-karte.js`, `stil-zz9-zz-tt-leitstand-karte.css`, petits crochets dans `smart-stadt.js`, `teile/a3-karte.js`, `film-gruppen.js`, `film-gesten.js`, `ruhe-grund.js`, `reihenfolge.txt` ; essai `abnahme/test-81-leitstand-karte.mjs`.
- Effet, clé allumée : seuls les lieux touchés par les trois premières affaires portent leur nom. Les autres gardent leur signe ; le nom vient au survol, au clavier et en zoom. L'affaire choisie (sinon la première) montre « Ursache » → « Betroffen » → « Du entscheidest » ou « Liegt hier ». Personne ne roule sur ce chemin. Les nombres ne restent qu'aux lieux de l'affaire montrée et là où des personnes travaillent ; un vrai changement montre son nombre cinq secondes. La carte ne saute plus toute seule pendant qu'elle montre une affaire.
- Base : page `bba7a2ce63b`, app `6323843515f`.
- Images avant et après, 1440 et 390 : `outils/JUMEAU-1/images/`. Celles nommées « weg » montrent des affaires **inventées pour l'essai**, « echt » celles du banc. Dans l'image « leit-nach-390-weg », le schild « Administrator » dépasse à droite ; c'est corrigé après l'image dans `a3-karte.js`, et test-81 (rien ne sort de l'image) était vert ensuite.

**Essais** (`outils/JUMEAU-1/mesures/r219.txt`, page 92972920c35, tous avec la clé éteinte sauf test-81) :
- 1440 : direkt 140/140, 81 16/16, 50 13/13, 24 43/43, 71 30/30, 73 14/14, 09 83/83, 36-innen 3/3, 15 54/54, 65-schilder 6/6, 27-proben 15/15, 28-menues 64/64, 62 32/32, 23 16/16, 39 152/152, 77-zeitfilm 27/27 joué seul (26/27 sous charge : un trait au curseur en 93,6 ms au lieu de 50).
- 390 : direkt 88/88, 77-zeitfilm 27/27, 73 11/11, 33-handy 12/12, 71 27/27, 61 19/19, 39 152/152, 17 24/24.
- **Deux rouges à 390, pas éclaircis :**
  1. `test-81` 15/16 : « mit der Tastatur kommt der Name ». Le même essai avait donné 16/16 peu avant, sur le même code. Cause probable, non prouvée : un nouveau dessin enlève le bouton pendant l'essai, machine chargée.
  2. `test-65-schilder` 3/4 : « Telefon, ganze Stadt: mindestens acht Profile tragen ihren Namen (tl: 7 | uk: 7) ». La clé du Leitstand est éteinte dans cet essai, donc je pense que la cause est plus ancienne. **Non vérifié** : je n'ai pas joué l'essai sur `bba7a2ce63b`.
- App : fallWeg, wilyPlattform, host et direkt : 1752 verts. `src/lib/zwilling` : un rouge, `motor-id-1217` ③ (« Files: Lauf »), ancien et connu de COORD, pas de moi. Dans une grande passe chargée il y avait un deuxième rouge que je n'ai pas identifié ; il n'est pas revenu quand j'ai rejoué ces dossiers séparément.

## 4. À MOITIÉ FAIT
Aucun fichier à moitié écrit, donc pas de branche « halb ». Ce qui est commencé et pas fini :
1. **Partie D du Leitstand** : elle marche, il manque les deux rouges à 390 ci-dessus, la vue en vrai avec plusieurs profils (je n'ai regardé que l'Administrator), l'app montée avec un cas qui touche de vrais chantiers (le banc n'a qu'une affaire ; j'ai injecté des affaires inventées), et la ligne de la page dans « À poser » : je l'ajoute avec ce passé, avec ces réserves.
2. **Appuis sous 200 ms** : pas fini. Les plus lents : fermer les Ebenen (300 à 400 ms, aucun code derrière), première ouverture d'une maison (230 à 400), premier passage en Simulation (250 à 340) et en Verlauf (environ 260), Legende (200 à 260, dont 120 à 170 dans `showModal` du navigateur), moteurs 1 et 5.
3. **Table `AUDIT-JUMEAU-1.md`** : les mesures avec gestes, la décision du film et la partie D n'y sont pas ; elles sont ici.

**Pas suivant exact** : sur `92972920c35`, jouer seul, rien d'autre en marche : `eine.sh <dossier> test-65-schilder 390` puis `test-81-leitstand-karte 390` ; la même chose test-65 sur `bba7a2ce63b` pour savoir si le rouge est ancien.

## 5. À FAIRE ENSUITE, dans l'ordre
1. Poser le film : page avec b8fd5711038, clé `zwilling:zeitfilm_1225` au TEST puis en production (décidé par COORD). Fin : une image ou vidéo de la production, et la mesure sur TEST.
2. Éclaircir les deux rouges à 390. Fin : verts trois fois, machine calme.
3. Réunir la partie D avec A, B, E (JUMEAU-3), C, G (SMART-3), F (JUMEAU-2) et le look de CSS-BUERO. La carte lit la liste de `SMARTTAFEL` ; si « Jetzt entscheiden » de JUMEAU-3 vient d'ailleurs, brancher la carte sur la même fonction. Fin : la première décision du panneau et le numéro 1 de la carte sont toujours la même affaire.
4. Regarder la carte avec chaque profil, à 1440 et 390, et une affaire avec plusieurs chantiers. Fin : une personne qui ne connaît pas l'app trouve la première décision en 5 secondes.
5. Appuis sous 200 ms (liste en partie 4). Fin : trois passages de `lauf11.sh` sans appui au-dessus de 200 ms, ou la preuve que le reste vient du navigateur.
6. Verlauf, Vorschau et Simulation sur le même film que « Jetzt ». Pas commencé.
7. Trois pauses de 230 à 262 ms vues à 1440 : cause inconnue. À remesurer sur un vrai appareil.
8. Fermer les lignes encore OUVERT dans `prets/AUDIT-JUMEAU-1.md`.

## 6. Décisions et raisons ; ce qui ne marche pas
- **Une affaire sans lieu** (par exemple un droit qui manque) porte son numéro à sa cause. Sinon la carte était muette.
- **La suite** est « Du entscheidest » quand le dossier n'est encore chez personne (`liegtBei` vide). On ne devine jamais un service.
- **Cause d'une personne qui manque** = le bâtiment Mitarbeiter ; un droit ou un compte = Administrator ; sinon le service donné par `dienstVon`, la même règle que les boutons.
- **La première affaire montre son chemin sans appui** : une carte qui attend un appui ne raconte rien.
- **Les sept étapes de la chaîne** gardent leur chiffre, sans nom : avec leur nom elles prenaient la place libérée.
- **Le film dans une surface à part, avec une seule horloge** : l'ancienne boucle par événements s'arrêtait à chaque dessin. Ne pas y revenir.
- **Ce qui coûtait** n'était pas l'animation, mais mesurer la page juste après l'avoir changée. Mesurer avant d'écrire, ou une image plus tard.
- Essayé et abandonné : `c4/leben-vorlauf-1225` (MAQUETTE) ; ma première façon d'endormir les figures (celle de LOTS-VILLE est restée) ; appeler `act()` pour mesurer un appui (ce n'est pas un appui réel).

## 7. Pièges
- La ville est un cadre `stadt.html` **double** : un nouveau cadre se construit caché (classe `kommt`), le visible a `className === ''`. Un script doit lire le visible et recommencer s'il est remplacé.
- Dans un essai de page, `$`, `DEIN`, `SZ`, `LEIT` ne sont pas visibles : seuls les noms de la liste GLOB et ceux posés sur `window` (`LEITK`, `SMARTSTADT`, `DOSSIER`…). Utiliser `document.getElementById`.
- La barrière CSP interdit `eval` : passer par `frame.evaluate`.
- L'app se déconnecte après environ 30 minutes : redémarrer le banc avant chaque mesure.
- Une seule série lourde à la fois. Rougissent sous charge : 77-zeitfilm, 90, 91, 76, 17. Les rejouer seuls.
- Un fichier de page neuf doit être dans `reihenfolge.txt` **et** ajouté à git avant de bâtir, sinon le banc ne le voit pas.
- `App.jsx` et `MaPlan.jsx` ont un sha contrôlé par un essai. `daten-1224.test.js` liste chaque fichier chargé avec Smart : un import de plus le rougit.
- `reihe-nur.sh` demande un dossier neuf à chaque fois (utilisés : r216 à r219).
- Durées : bâtir app et page 2 à 3 minutes ; une série de 17 essais environ 6 ; `lauf11.sh` environ 35.

## 8. Outils : `outils/JUMEAU-1/`
Les scripts contiennent l'ancien chemin `/tmp/claude-0/s/992484331454/scratchpad` : le remplacer partout. L'arbre de la page se trouve dans `<scratchpad>/ruhe`, l'app dans `/home/user/josan-app`. Je les ai copiés sans les rejouer ailleurs.

| Fichier | À quoi ça sert, commande |
|---|---|
| `nurbau.sh` (avec `bau17.sh`, `bau-r.sh`, `dist17.vite.mjs`) | bâtit l'app et la page pour le banc : `bash nurbau.sh`, attend « GEBAUT » |
| `neu.sh` (avec `p5start.sh`, `pilot4.mjs`, `mig.js`, `oe.js`) | redémarre le banc et ouvre la ville : `KK=$PWD/karte6.tsv bash neu.sh master` |
| `karte5.tsv`, `karte5-aus.tsv`, `karte6.tsv` | clés du banc : film allumé ; film éteint ; film et Leitstand allumés |
| `p5.sh`, `p5l.sh` | joue un petit script dans la page ouverte : `bash p5.sh a fichier.js` (4 min au plus ; `p5l.sh` : 15) |
| `zeig.sh`, `bild.js`, `probe3.js` | image de la carte : `bash zeig.sh 1440 900 echt nom.png` ; à la place de `echt`, `f1` ou `""` = affaires inventées |
| `lk1.js`, `lk3.js` | ce que le Leitstand sait et montre |
| `r0.js`, `r1.js` | passe en « Jetzt » ou en « Wiedergabe » |
| `m9.js`, `lauf9.sh`, `z9.py` | 5 minutes sans gestes, trois et trois passages, puis le résumé |
| `m11.js`, `lauf11.sh`, `z11.py` | la même chose avec 54 vrais appuis et des données qui arrivent |
| `gest2.js`, `cpu8.js`, `trr.js`, `heap.js`, `gib.js`, `wach.js` | quel code coûte, par appui ; trace ; mémoire |
| `reihe-nur.sh` | essais de page sur un commit, lancé depuis l'arbre de la page : `bash reihe-nur.sh <commit> <dossier neuf> 1440 test-81-leitstand-karte …` ; puis `<dossier>/eine.sh <dossier> <essai> 390` ; `P=1` : un à la fois |

## 9. Questions ouvertes ; ce qui n'est pas vérifié
- Aucune question au Chef.
- Non vérifié : la vitesse sur un vrai téléphone et sur TEST ; le film avec les vraies données ; la partie D dans l'app avec les autres profils ; les deux rouges à 390 ; la pose de la migration 20261224022800 ; la réunion de la partie D avec les autres parties.
- Le temps d'une première ouverture de maison varie beaucoup au banc : mes chiffres d'appuis sont ceux d'une machine sans carte graphique.

## 10. Rendez-vous et tâches programmées
Aucun. Je n'ai créé aucune tâche programmée.

## 11. Ce que j'ai appris
- **Le Chef** juge à l'écran, souvent au téléphone et avec un réseau faible. Il écrit peu et veut dire beaucoup : « très mal fait » visait un écran qui montrait tout en même temps. Il veut des réponses courtes, en français simple, avec une image.
- **La ville** ne recalcule pas ce que l'app sait : elle reçoit une lecture. Presque chaque « nicht gelesen » était une donnée que l'app avait déjà, et que personne n'envoyait à la page.
- **Deux nombres différents** viennent presque toujours de deux règles différentes, pas d'une erreur de calcul. Il faut choisir une règle, puis la lire des deux côtés.
- **Une carte pleine ne dit rien.** Avant la partie D, tout avait le même poids (COORD a compté environ 45 étiquettes). Le changement utile n'était pas de mieux dessiner, mais de se taire là où il ne se passe rien.
- Le premier jour, j'aurais voulu savoir : la page se remplace en entier à chaque nouvelle donnée ; LOTS-VILLE est seule à la bâtir ; un essai rouge sous charge ne prouve rien.

## 12. Mes erreurs
| Erreur | Cause | Coût | Comment ne plus la refaire |
|---|---|---|---|
| J'ai annoncé « Wiedergabe 55,9 images/s, 0 arrêt » | le rejeu durait 75 secondes, le reste des 5 minutes était du direct | une fausse bonne nouvelle, corrigée | contrôler que l'état mesuré dure pendant toute la mesure |
| « À 1440, plus de 40 ms nulle part » | trace coupée et mal filtrée | corrigé ; la cause des trois pauses reste inconnue | compter les événements de la trace avant de conclure |
| Un progrès annoncé (54,3 images/s) qui était du hasard | une seule mesure | une correction | trois passages au moins |
| b45451580aa poussé avec mon propre essai rouge | poussé avant la fin de l'essai | un commit de plus | lire le résultat, puis pousser |
| Appuis mesurés avec `act()`, puis avec un bouton ajouté à chaque appui | ma sonde changeait ce qu'elle mesurait | deux séries perdues | un vrai appui sur un élément qui était déjà là |
| La règle « Planen darf nur die Einsatzleitung » posée partout | ordre relayé trop largement ; je l'ai poussée jusque dans chaque bouton | colère du Chef, retrait le même jour | ne jamais enlever à un métier les boutons de son travail |
| Aujourd'hui : essais de page et essais de l'app en même temps | j'ai voulu gagner du temps | un rouge de vitesse faux, et deux rouges à 390 que je ne peux pas expliquer à l'arrêt | une série à la fois |

Trouvé chez d'autres et réglé avec eux : une facture impayée disait « Leistungsnachweis fehlt » ; « Person fehlt 2 » restait au-dessus d'un problème réglé ; la clé de la ville calme existait deux fois.

## 13. Les interdits
La liste commune est dans `INTERDITS.md`. Ceux qui touchent mon travail :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- « Ne touche ni à l'entête, ni aux onglets, ni au menu, ni à la barre du bas, ni aux droits. »
- « L'animation doit représenter un événement réel […]. Ça ne doit pas être des animations inventées. » Aucune figure sans source.
- `autopilot:geld_1214` ne s'allume jamais ; Lexoffice n'est jamais automatique ; ne jamais appuyer sur « An Lexoffice senden » pour essayer.
- Ne pas remettre : « Deine Schritte nach Profil », les liens « Direkt zu », le dessin de « Mein digitaler Zwilling » pour le Mitarbeiter, les onglets séparés « Mein Zwilling » et « Planspiel », le bandeau « Löschung unterbrochen », les grandes cartes en haut de la Lage.
- Les cartes du Zwilling en bas (`css:neu_unten_1221`) restent en bas.
- Lohn, Anträge et santé restent fermés dans la ville : seulement « Vorgang », sans nom ni motif.
- Aucun `data-do` ne disparaît ni ne change de nom. Aucun lookbehind (casse Safari).
- **Cassent si on y touche :** `App.jsx`, `MaPlan.jsx`, `PlanspielTor.jsx`, `einstieg/Direkt.jsx`, `host/band.js`. Ne jamais commettre `seite/kern/kern.js`, `echt/`, `probe-h96.html` : LOTS-VILLE bâtit le kern.
- **À ne pas prendre :** 95417eed533 seul, 8cac6dbe4ac et 89b7b40d651 (la planification fermée aux métiers ; 8059974d41b les retire), b45451580aa sans 700d6c2d5e7.

## 14. Les instructions du Chef que j'ai reçues
De lui directement :
| Quand | Mot pour mot | État |
|---|---|---|
| 24.12., vers 14:40 | « Quand le zwilling est ouvert l entete doiz automatiquement se ausblenden..qur ca soit en vollbild ou pas » | faite, b5f9723e191 |
| 24.12., vers 20:10 | « continu » | faite |

Par COORD (texte complet dans `JUMEAU-1-MESSAGES-COORD.md`) :
| Quand | Mot pour mot, ou l'ordre comme COORD l'a rapporté | État |
|---|---|---|
| 24.12., 14:32 | le CSS des jumeaux refait en profondeur, tout montrer sans encombrer, intuitif, premium (texte complet : `CHEF-MOT-POUR-MOT.md`, n° 15) | en cours : ville calme en ligne, Leitstand en route |
| 24.12., 16:19 | « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire..que ca soit le jumeau ou le josan assistant » | faite pour la ville, de 34 phrases à 4 ; reste non revérifié |
| 24.12., 16:24 | « c'est interdit de se donner des limites […] » | suivie |
| 24.12., 17:xx | l'assistant s'appelle Wily, avec une voix d'homme | faite pour mes textes |
| 24.12., 23:08 | chaque problème du Zwilling a ses boutons, un appui suffit ; « 6 Personen jetzt erinnern » ; « Pareil pour les Leistungsnachweise. » | faite, en ligne |
| 25.12., 00:34 | « les mots ici sont très vagues et pas très explicatifs, donne un vocabulaire plus professionnel et en même temps explicatif » | faite |
| 25.12., vers 07:45 | « utilise plutôt encore machbarkeit, mais bestplan et reserve doivent changer » | faite |
| 25.12., matin | « Les écrans cassés et masqués doivent être revenus comme c'était avant » | faite pour la Zwilling-Steuerung |
| 25.12., 12:45 | sur le moteur inversé : « très mal fait… même pas un peu compréhensif », et « Woche » ne va pas | faite, « Vom Ziel zum Plan » |
| 25.12., 14:55 | on n'enlève à personne les droits de son travail | faite, serrures retirées |
| 25.12., 15:30 | « Que vraiment le feeling ressemble à un feeling réel. […] Les animations ne doivent pas être interrompues. […] Les animations doivent aller en temps réel. » | faite, pas allumée |
| 25.12., 16:17 | « L'animation doit représenter un événement réel qui se passe en temps réel sur l'application. Ça ne doit pas être des animations inventées. L'animation doit correspondre à ce qui se passe en temps réel dans toute l'application. » | faite, pas allumée |
| 25.12., vers 22:30 | « Dans le jumeau, comme tout est en live et que rien ne se passe, tout semble être immobile. Je pense qu'on doit pouvoir également voir ce qui s'est passé les 5 dernières heures. » et « Sur le live on doit pouvoir rentrer sur les 5 dernières heures » | faite |
| 26.12. (dit par COORD) | « allume l'animation dès qu'elle ne saccade plus au téléphone » | décidée par COORD, à allumer |
| 26.12., vers 11:35 | « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » | en cours, partie D prête à réunir |
| 26.12., 11:48 et 12:13 | arrêter, pousser, écrire son passé, avec ce qu'on a appris, les erreurs, les interdits, toutes les instructions et les stratégies | faite avec ce fichier |

## 15. Mes stratégies
**Ce qui marche**
- Ouvrir l'écran, faire une image avant, corriger, refaire la même image. La moitié des défauts de la partie D ne se voyaient que là (noms qui se chevauchent au téléphone, chantier écrit deux fois).
- Mettre la règle dans un petit fichier pur avec son essai, et ne laisser à la page que le dessin.
- Livrer d'abord la pièce que les autres attendent (contrat, clé), puis son propre travail.
- Pour la vitesse : trouver la fonction avec une trace, corriger une chose, remesurer trois fois, avec une page vide à côté pour connaître la part de la machine.

**Ce qui fait perdre du temps**
- Deux séries à la fois. Chercher la cause d'un rouge avant de l'avoir rejoué seul.
- Corriger des phrases une par une quand il manque une lecture.
- Bâtir la page dans plusieurs fenêtres.

**Ma recommandation** : poser d'abord le film, que le Chef attend depuis le 25.12. Ensuite réunir le Leitstand en un seul écran et le regarder en entier avant d'ajouter quoi que ce soit : le risque est que chaque partie soit bonne seule et que l'ensemble soit de nouveau trop plein.

## 16. Ajout, 26.12., 12:30 : message de JUMEAU-3, lu après l'arrêt (rien n'est encore fait)
JUMEAU-3 tient `seite/leitstand.js` (la phrase en haut, le panneau). Quand `LST.an` est vrai, `LST.jetzt()` rend les trois affaires à éclairer, dans l'ordre de ses cartes. **Ma carte lit encore `SMARTTAFEL`.** À la réunion :
1. Dans `leitstand-karte.js` (`fall()`) et `smart-stadt.js` (`faelle()`), prendre `LST.jetzt()` quand il existe. La forme exacte de ce qu'il rend n'est pas vérifiée. Fin : la première carte du panneau et le numéro 1 de la ville sont la même affaire.
2. JUMEAU-3 signale que la bulle du bas et le lieu allumé montrent encore l'ancien cas (`S.fall`). Ma carte remplace le lieu allumé quand elle connaît le chemin de l'affaire ; la bulle du bas (`#meldung`), je ne l'ai pas changée.
3. La clé a été branchée deux fois dans l'app : `3abcaf628e4` (JUMEAU-3) et `f4c063d754b` (moi), toutes deux dans `host/buehne.js`, avec le même nom `ZUSATZ.leitstand1226`. N'en garder qu'une.
