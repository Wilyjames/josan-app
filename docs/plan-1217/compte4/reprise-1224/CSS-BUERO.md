# CSS-BUERO · reprise du 24.12., 12:07 (compte neuf) : ce qui suit est le plus neuf

**25.12., 00:45 · lots du bureau.** Chacun : une feuille + son importation (JosanBand.jsx l.30), regardé à 1440 clair et sombre.
| Lot | Branche | État |
|---|---|---|
| Kraftstoff, Durchführung, Aufgaben, Projektierung | c4/buero-arbeit-ruhig-1224 @ 0a3719f7e34 | dans zug42 |
| Controlling | c4/buero-geld-ruhig-1224 @ 8266dd92910 | dans zug42 |
| Koordination, Zahlen-Cockpit, Überwachung, Lage (blocs) | c4/buero-koord-ruhig-1224 @ 8f5483575c4 | PRÊT |
| Material, Fahrgemeinschaft, Unterkunft (dernières pastilles) | c4/buero-rest-ruhig-1225 @ 57b2635921a | PRÊT, contient le précédent |
| Ville : noms et couleurs des bâtiments | c4/buero-schilder-1224 @ 6a41f0cc2fd | chez LOTS-VILLE |
Jugements donnés : SMART-1 e1e9db455f1 OUI ; JUMEAU-3 l31, l32, l33, l35 OUI, l34 OUI avec deux retouches (nom au lieu de l'adresse e-mail, liste à 220 px).
Reste : juger les vrais boutons du Zwilling (LOTS-VILLE) et les images qui arrivent.

**24.12., 23:30 · Zwilling, la zone « Jetzt lösen » : PRÊT, `c4/buero-loesen-1224` @ 9f5272fd254** (sur c4/zug40-stand-2306, b4b08b21039). Images : `planspiel-direkt-1223/captures/loesen-1224/`.
Feuilles : la ville `seite/stil-zz9-zz-loesen.css`, l'app `src/modules/smart/loesen1224.css` (clair, sombre, 390). Mêmes classes aux deux endroits :
- `.loes` > `.loes-haupt` > un `button.loes-ja` (plein) + les autres `button.loes-weg` ; dessous `p.loes-w`, une phrase ; refus : `p.loes-w.nein`.
- fait, à la même place : `.loes.fertig[role=status]` > `i`, `p` > `b` (« 6 Personen erinnert, 23:12 ») + `small` (les noms), `button.loes-weg` « Rückgängig ».
- ligne : `div.loes-r` > la ligne d'aujourd'hui + `button.loes-z` ou, fait, `span.loes-s` « erinnert, 23:12 ». Pas de bouton dans un bouton. En cours : `aria-busy="true"`.
- place : juste sous « Dran: … ». « Schließen » reste en bas.

**PRÊT, dans « À poser » : `c4/bureau-tete-c-1224` @ e4b06f789d2** = 155e0d809b7 + 2caac606744 (Finanzen, la carte reste en haut) + production h176. Aucun conflit.
- Styles et parcours : 664 essais verts, 0 rouge (les trois règles récrites tiennent). Modules nommés : environ 18 500 verts, un rouge déjà en production (ma-optionen-1219).
- Fristketten de la Lage : plus de boîte au bureau, comme le 22.12. (COORD4). Dans le grand monde d'essai la liste est plus longue parce que l'app compte maintenant les Nachweise manquants : 464 Fristen au lieu de 35.
- Boîtes neuves au bureau contre le 22.12. : une seule, le Kompass du Zahlen-Cockpit (COORD4, jusqu'à Z0).
- Outil : `scripts/css-messung-1223/hoehen.mjs` (hauteur, place de chaque ancre, boîtes ; « --vergleich »).

**Deuxième lot, PRÊT : `c4/buero-listen-ganz-1224` @ 506e683255f** (Projektierung 10 → 55 lignes, Materialverfolgung 60 → 200).
69 écrans de la Chefin comparés au 22.12. à 1440 (hauteur, lignes visibles, boîtes, boutons « Alle anzeigen »). Pas mesuré : Anträge (trop grand dans le monde d'essai, à refaire avec « --klein »). Écrans nouveaux par choix, pas comparés ligne à ligne : Mein digitaler Zwilling, Entscheidungen, Lage (S5), Zahlen-Cockpit (S5, Z0). Fuhrpark : la carte du haut descend avec h168.
En cours : 768, 1024, 1906, autres profils, sombre.

**Les boîtes vues par COORD2 à 13:46, comparées au 22.12. (zug15, 14:20)** : `c4/buero-boxen-1224` @ 3f410d9a0fb.
| Page | 1440 | 360 |
|---|---|---|
| Stammdaten | les cinq boîtes sont celles du 22.12., même taille | Mitarbeiter : boîte neuve (page 71 808 → 5 962), ordre du Chef sur les longues listes |
| Anträge | deux, celles du 22.12. | une du 22.12., une neuve |
| Tagesübersicht | deux, celles du 22.12. | une du 22.12., « accueil » neuve ; la carte Zwilling corrigée |
| Wochen-Übersicht | une, celle du 22.12. | une, celle du 22.12. |
| Bestätigungen (unbest) | une, celle du 22.12. | deux, celles du 22.12. |
| Lage | le volet de droite, 866 sur 1 106 | six neuves, ordre du Chef sur les longues listes |

Au bureau, donc, rien n'a été ajouté : pas touché. Mesuré avec 30 lignes par liste.

**Troisième lot, PRÊT : `c4/buero-boxen-1224` @ 5f7887e1e10** (sur zug15). 576 vues mesurées à 768, 1024 et 1906, clair et sombre, chaque écran une fois : montants coupés, texte trop pâle et saut du Lohn-Monat corrigés.
Vu, pas corrigé : Lohn (automatisch) à 1024, « Kommt wieder » n'a que 153 px et les noms y prennent trois lignes (`lohnAutoZiele.css`, A5) ; Leitwerk, la page saute une fois quand les Dienste arrivent (`ReelModi.jsx`, Z1) ; Wochenplan à 1024, la ligne du matériel est coupée dans la carte ; « App installieren » (menu) à 4,27 de contraste, le menu ne se touche pas.
**Les treize autres profils à 768 et 1440, clair et sombre : 1 604 vues, fini.** Deux défauts corrigés : `c4/buero-boxen-1224` @ 457000850ad (Team › Anfragen, Mein digitaler Zwilling).
Reste : fenêtres ouvertes des autres profils à 1906 ; remesurer quand le train est en ligne.

Hauteurs avec le BON « avant » (a638160e5ba + CLES-AVANT-1222-CORRIGE.tsv), grand monde inventé, 22.12. → fbe13c6ac32 :

| | 1440 | 360 |
|---|---|---|
| Lage | 35 594 → 143 289 (dont Fristketten 118 533) | 58 560 → 31 891 |
| Finanzen | 11 537 → 11 737 | 17 358 → 3 437 |
| Rentabilität | 4 102 → 4 508 | 11 721 → 6 551 |
| Lohn-Kosten (monat) | 2 318 → 2 458 | 4 321 → 4 572 |
| Kosten | 2 080 → 2 174 | 3 325 → 3 329 |
| WhatsApp | 2 036 → 2 130 | 3 421 → 3 518 |
| Kosten-Zuordnung | 3 561 → 3 775 | 373 819 → 4 283 |
| Lohn (automatisch) | 3 869 → 4 171 | |
| Zahlen-Cockpit | 183 651 → 4 826 | 727 884 → 6 634 |

**Pour A5** : Lohn (automatisch), « Kommt wieder » a une boîte neuve au bureau (176 px pour 283, `lohnAutoZiele.css`, max-height 11rem) ; le mois commence à 1 347, le 22.12. à 1 113.
**Pour S5** : dans la Lage, « Wartet auf dich » et le Radar viennent après les Fristketten, donc très bas quand il y a beaucoup de Fristen.

Le tableau plus bas dans cette page vient de l'ancien « avant » : ne plus s'en servir.

---

# Reprise — CSS-BUERO (compte 4), 24.12.2026

**Mission** : tous les écrans du bureau (768, 1024, 1440, 1906), clair et sombre. Ordre du Chef du 24.12. : remettre dans tous les modules ce qui a été plié, descendu ou enfermé dans une boîte à défiler. L'en-tête, le menu et la barre du bas ne changent pas. Au téléphone, les longues listes gardent leur boîte.

## La branche à reprendre
**`c4/bureau-tete-c-1224` @ 155e0d809b7bdf49807f0eb1658553630ca9341a**, sur `coord2/buero-c-1224` @ c597a0bc2b8.
Contient : mes écrans remis (953a83997fc, 27031d035f8), Z2 (219cc10cf6a, 3121e648d96, e0b382da779), Prüfassistent d'A5 (9345b491965), Leitwerk de Z1 (af59a75ea23), Lage de S5 (2b33a491eca), Fahrten (11a2a822e80). Aucune migration, aucune clé.
`c4/bureau-tete-1224` est l'étape d'avant (sur h129) : remplacée.

## Fini
- Au bureau, les listes que `listenBox1224.js` enfermait sont entières. « Zurücksetzen » et « Nachfassen » passent avant l'information.
- K11, feuille plus rapide : `c4/k11-css-mitte-prod-1224` @ 83d08122181, dans FILE-LOTS, 0 différence de style sur 32 états. Pas dans la tête.
- Le saut de la Lage à 178 000 px : « Fristketten », toutes les Fristen ouvertes depuis h123.

Hauteurs en grand volume inventé, 22.12. → étape du sha ci-dessus :

| | 1440 | 360 |
|---|---|---|
| Finanzen | 12 401 → 12 545 | 18 641 → 3 354 |
| Rentabilität | 4 386 → 4 762 | 12 325 → 6 406 |
| Lohn-Monat | 2 288 → 2 362 | 4 251 → 3 049 |
| Lohn (automatisch) | 3 807 → 4 298 | 10 849 → 6 262 |
| Kosten | 1 971 → 2 004 | 3 635 → 3 379 |
| WhatsApp | 2 100 → 2 130 | 3 539 → 3 828 |
| Kosten-Zuordnung | 3 625 → 3 775 | 488 403 → 4 193 |
| Lage | 39 458 → 31 774 | 66 980 → 32 688 |

Zwilling-Steuerung : mesurée par Z2, pas par moi (7 217 → 8 565 à 360, 3 902 → 5 005 à 1440).

## À moitié fait
- **155e0d809b7 n'a pas encore passé les essais.** L'étape d'avant (54fcf3e17c8) : 16 692 verts, 5 rouges.
  - `css-has-eben` et `css-seitenweit` : trois règles trop larges (`kommRahmen.css`, deux dans `lohnAutoZiele.css`), récrites dans 155e0d809b7. À rejouer ; l'égalité des styles n'est pas encore mesurée.
  - `lernen-1219`, deux essais : un fichier `.tmp` d'un autre banc avait disparu pendant la lecture. Sans doute le hasard de l'ordre ; pas rejoués seuls.
  - `ma-optionen-1219` : rouge aussi sur la base.
- « Fahrten je Fahrzeug » fait 35 080 px à 360 avec 150 véhicules : 11a2a822e80 a enlevé la boîte aussi au téléphone, c'est écrit dans ce lot (Z3).
- Pas faits : 768, 1024 et 1906 après ces changements, les autres profils que chefin sur la tête, le sombre, les lignes « parties » du relevé.

## Prochain pas exact
1. Sur 155e0d809b7, jouer `src/styles src/__tests__/c2-tempo-1223 src/__tests__/css-seitenweit-1223 src/__tests__/c2-vitesse-1221 src/__tests__/c2-parcours-1222 src/modules/{statistik,audit,lohn,smart,ketten,v2,fuhrpark,dispoteam,kraftstoff}`.
2. Regarder Team et Lohn (automatisch) à 1440 : les trois règles récrites.
3. Mettre la ligne dans `prets/FILE-LOTS-1224.md` (elle n'y est pas), à la place de 4fe5c742190 et de 953a83997fc, puis le sha à COORD2, COORD4 et RECETTE.

## Pièges
- Deux listes gardent leur boîte au bureau. Le Kompass du Zahlen-Cockpit : tranché par COORD4 jusqu'au groupement par Z0. Les Fristketten de la Lage : mon choix, pas tranché ; entière, la liste fait 146 000 px.
- La Kette du Zahlen-Cockpit reste sur sa ligne : choix de COORD2.
- `zielEcht.jsx` : version de Z1, tranché par COORD4.
- Après chaque changement de feuille : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`. En conflit sur ce fichier `.gen.json` : prendre un côté, puis régénérer.
- `src/legacy/App.jsx` garde son nombre de lignes ; chaque ligne changée se nomme dans `c2-parcours-1222/_komplemente.js`.
- `css:info_unten_1223` est éteinte en production par ordre du Chef.
- Pas d'animation liée au défilement (`animation-timeline`) : elle bloquait un banc Chromium.

## J'attends
- S5 et Z0 : le Zahlen-Cockpit. COORD2 : la pose.

## Arrivé après l'arrêt, PAS FAIT (à faire avant les essais)
1. **Z2 : joindre 2caac60674431506c688d926dc5a2acc8e349467** (`c4/z2-finanzen-karte-1224`). La tête contient e0b382da779, qui descend la carte Zwilling de Finanzen ; COORD4 a tranché : elle reste EN HAUT, comme le 22.12. Sans ce commit, la tête va contre cette décision.
2. **COORD4 : les clés « avant » du 22.12. étaient mal lues** (509 clés ; « autre » pris pour éteint, 384 valent « ein »). Toutes mes hauteurs et comparaisons « 22.12. » de cette page viennent de l'ancienne liste : elles sont à refaire avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`. Ensuite, corriger `listenBox1224.js` si une liste avait déjà sa boîte au bureau le 22.12.

## 25.12.2026, 04:50 — état
- En ligne ou pris par COORD : 32466ec5fdf et 54e5b8890d2 (43), 6ffe25eaf9e (44, mots clairs : `MOTS-CLAIRS-1225.md`).
- À prendre : **fcc2330cd1f** (`c4/buero-dunkel-1280-1225`, base `c4/zug44-stand-0225`) : sombre et 1280, quatre essais rouges réparés, filtre « Blockiert » remis.
- OUI : JUMEAU-3 l36, l38, l42, l43 (d94701a7e04) ; JUMEAU-1 barre ; MAQUETTE Wily (8d17ee25186) ; LOTS-VILLE boutons (5 corrections) ; SMART-3 lot 6g, « Beweis » (3 corrections).
- Rouges anciens, pas réparés : 13 essais de `src/__tests__/lauf4` (registres en retard sur le code).
- Reste : la table du Datencenter glisse de côté à 1280 ; la suite entière n'a pas été jouée.
- J'attends : LOTS-VILLE (5 corrections), SMART-3 (3 corrections), les images de la ville refaite.

## 25.12.2026, 05:35 — état
- À prendre : **720ef1bc3a5** (`c4/buero-dossier-1225`, base 69a8ebe035f5). Il REMPLACE fcc2330cd1f, qui casse la construction une fois réuni avec le 44.
- Smart lit la semaine lui-même (avant : « Nicht gelesen: Wochenplan » tant que le Wochenplan n'était pas ouvert).
- Écrans du dossier regardés à 1500, 1280, 390 ; Datencenter entier à 1280 ; les 3 points de SMART-3 faits pour le bureau.
- Rouge pas de moi : kein-falsches-gruen-1219 ⑦ PlanWirkungBand.jsx (MAQUETTE prévenue). Les 13 de lauf4 : LOTS-RESTES.
- J'attends : JUMEAU-3 (bouton du dossier au téléphone), MAQUETTE a2aaa041066 (images), LOTS-VILLE (5 corrections).

## Suite — b70b7d8b3c1 puis 51d3dab780d (c4/buero-dossier-1225)
- b70b7d8b3c1 : Datencenter tient à 1280, « Mein digitaler Zwilling » aligné (gestes, dates, « Wieder offen » sous le titre).
- 51d3dab780d : QM au téléphone et à la tablette, plus de barre de couleur à gauche (chiffres, lignes, cartes d'Abweichung). Une seule feuille : schirm1225.css. Vu à 390 clair et sombre ; 194 tests liés verts ; suite entière non jouée.
- Z3 « zvh-fn-b » : forme acceptée (ligne à part, encre neutre) ; pas encore vue avec un vrai bouton dans mes images.
- 26a1c5a07c5 : volet de Wily au téléphone, « Andere Lösung » à gauche (ma règle le centrait). Vu à 390 clair, réuni avec MAQUETTE 81b43a11a4e.
- 36220533872 : QM, bouton de ligne « zvh-fn » au téléphone comme au bureau (44 px, rayon 8), « Begründung » au même bord, plus de trait de couleur en haut des trois cartes. Vu à 390 (clair, sombre) et 1440 clair, réuni avec MAQUETTE et Z3. Regardé : Z3 zvh-fn-b OUI ; JUMEAU-3 l48, l49 OUI.

## 25.12.2026 — démarrage : seulement le logo et « wird geladen » (2882dddff3c, c4/buero-dossier-1225)
- Réuni avec c1aa60c1260. Images AVANT/APRÈS : `bilder-start-1225/start-telefon.jpg`, `start-buero.jpg`.
- Vu au banc : 1440, 390, 360 ; réseau normal, lent, coupé, serveur muet, serveur en erreur ; premier appareil et déjà connecté.
- Retirés : « Profil wird geladen … », « Zuletzt gelesen … », la carte du jour et la coque avec onglets avant l'app, « Kein Netz » à la connexion, « Keine Verbindung zum Server », le bandeau « Abmelden », la pilule de mise à jour pendant le démarrage. Le logo ne bouge plus.
- Un seul bouton « Erneut versuchen » : appareil hors ligne depuis 4 s, serveur qui ne répond pas, ou 60 s sans fin.
- Les clés ma_schlank, ma:heute_block_1219, perf:ma_heute_sofort_1223, perf:ma_start_karte_1225 restent allumées mais ne montrent plus rien au démarrage.
- Suite entière non jouée ; trois rouges déjà présents sur c1aa60c1260 : c2-sicht-ma ⑤, praefixliste (warten1225.js), ma-telefon-ln-ohne-netz.

## 25.12.2026 — ② Wily « vorbereitet » et ③ « Bei dir » (c4/buero-dossier-1225)
- Réuni : stand 46 (86a36f87ab25) et MAQUETTE 1ed3ed361c83. Images AVANT/APRÈS : `bilder-premium-1225/`.
- ② une ligne par chose, son bouton à droite, un seul bouton plein ; les autres chemins derrière la ligne. Fini : la question répétée, « Die zweite », « Die dritte », la note longue.
- ③ titre sur une ligne, boutons de même largeur, nombres alignés, le champ ne cache plus la liste, « Bericht des Abends » seulement dès 14 h ou s'il s'est passé quelque chose, plus de bandeau « Wily denkt mit » sous la page de Wily, carte vide « Das hat Wily nicht verstanden » retirée. « TEST » n'est plus un lieu ; « … · Funktion … » coupé.
- La construction s'arrêtait après la réunion avec le 46 (css-start-1225 citait ma/heuteSofort.js) : corrigé.

## 25.12., 11 h · « nichts verstecken » : Entscheidungen, Lage, Wily, Lohn
Branche `c4/buero-dossier-1225` (base c4/zug47-stand-0810).
- « Entscheidungen » : tout ouvert comme avant, les cinq gestes visibles ; seule la typographie change.
- « Lage » : mêmes cartes, même ordre ; une largeur, une sorte de bouton, une sorte de carte. Images `bilder-premium-1225/lage-*.jpg` (avant à gauche, après à droite).
- Wily « Heute » : bilan du soir, formulaire « Dauerauftrag », bande de fin, « Im Digitalen Zwilling zeigen », « Das hat Wily nicht verstanden » remis.
- Lohn : voir ECRANS-REVENIR-1225.md.
- Outil de comparaison des trois versions : `css-buero-outils/reiter.mjs` et `vgl.py`.

## 25.12., 11 h 30 · « Einstellungen » de l'app (REGLER-100 n° 4)
Code : `src/modules/zwillingRegler/einstellungen1225/` (themen1225.js = sujets, laden1225.js = lire et écrire, EinstellungenThemen.jsx, css). Sha 9ef88fed9379. Détail dans REGLER-100-1225.md.

## 25.12., après-midi · les 15 modules du bureau, avant / après
Quatre petits sha sur c4/buero-dossier-1225 (tête e774445b636, contient le train 51) : c9cd5533c8f, 71af7805e8a, 4e49a5ae3af, e774445b636. Tableau dans ECRANS-REVENIR-1225.md. Aucune migration.
Essais : 2269 verts dans audit, koordination, abschluss, datencenter ; 465 fichiers voisins : 9 rouges, les mêmes sur le train 51 sans ce travail.

## Ronde de photos sur zug61-stand-0250 — 26.12.2026
**sha a9a4e7ccbce** · branche `c4/buero-runde-1226` (partie de 51f14caea47, trois commits)

16 profils, 1440 et 390, clair et sombre. Avec tous les onglets pour le Master ; la vue d'entrée de chaque écran pour les autres.
Le profil Mitarbeiter n'a pas ces écrans : il voit sa propre app, sans défaut sauf un (voir plus bas).

Réparé :
- Téléphone : une liste de cinq lignes ou plus est un tableau qui glisse, le nom reste à gauche (Lohn, Personal, Fuhrpark, Unterkunft). Moins de cinq lignes : comme avant.
- Lage : les Signale sont sur deux colonnes à côté de la Vertretung, le grand vide est parti.
- « Profil wählen » : la forme est là dès la première image ; les descriptions coupées se lisent en entier.
- Lohn : panneaux calmes, dates et listes jamais coupées, « Aufstockung 8 h » ne se coupe plus entre le nombre et l'unité.
- PSA et Verbandbuch : l'icône de titre est celle de la maison, plus un emoji.
- Listes vides : une phrase, icône lisible.

Pas touché : noms de boutons, en-tête, onglets, menu, droits, calculs. Aucun bloc retiré ni déplacé. Stammdaten, Anträge, Wochenplan : pas changés.

Reste : dans l'app Mitarbeiter, les initiales de certaines pastilles de collègues ont un contraste de 3,4 (à traiter par MA-TELEFON).

Contrôles : 764 fichiers d'essais, 8542 essais verts, 0 rouge (sha d181c3b5163) ; après la dernière retouche de style, 300 essais ciblés verts. css-kritisch à jour. Quatorze + trois essais comparaient l'ancien balisage : ils retirent maintenant mot pour mot ce changement voulu (`_kartenVorher1226.js`), le reste est toujours comparé.
Si un train réunit les commits : garder « Lohnabzüge » dans son propre commit, une garde de la paie lit les commits un par un.

Images avant / après : `prets/buero-runde-1226/`

## Frag Wily, cartes et boutons — 26.12.2026
**sha 3a097dfcee5** · branche `c4/wily-karten-1226` (posée sur dea47103023 de MAQUETTE, qu'elle contient). Style seulement.
- Team : deux ou trois réponses proposées passent à la ligne, plus de bouton coupé ; à partir de quatre, la rangée glisse.
- Team : « Ja, als Aufgabe aufschreiben » avait perdu sa forme de bouton ; elle est revenue, téléphone et bureau, clair et sombre.
- Wily : « Nein » seul est aligné avec le texte de la carte.
- Wily : une seule question proposée se lit en entier (règle posée, pas vue à l'image : le banc n'a pas montré cette ligne).
Images : `prets/wily-karten-1226/` (dans karten-390, la carte aux deux réponses est montée à la main avec les vraies classes). 411 essais verts.

## Deuxième ronde, tous les onglets des sept profils — 26.12.2026
**sha 2a14d3eda11** · branche `c4/buero-runde2b-1226`, posée sur `c4/zug63c-stand-0620` ; contient aussi 3a097dfcee5 (Frag Wily). Lage et taille seulement : aucun mot, bouton, onglet ou bloc changé.
- Téléphone : toute liste de lecture d'au moins cinq lignes glisse, le nom reste à gauche. Les listes courtes, celles avec des champs et les Stammdaten restent en cartes.
- Einsatzleitung : Ist-Zeiten sur une ligne à 1440 ; chiffres deux par deux ; Nachweis-Paket aligné ; WhatsApp « Tag zurücknehmen » sur une ligne ; l'encart « Dir wurde diese Aufgabe zugewiesen » n'est plus collé au bord.
- Lohn : AZK-Einstellungen, Klärung, Zeiterfassung ; Lohn-Monat avec un seul fond par ligne ; drapeau à côté de la Baustelle.
- Fuhrpark : Postfach et Ereignisse ne touchent plus le bord. Unterkunft : les neuf colonnes des Baustellen-Adressen tiennent à 1440, champs groupés au téléphone. Material : boutons des fiches QR sur un même bord, chiffres deux par deux. QM : Stammdaten, Wirtschaft, Baustellen-Pilotage.
- « als durchgeführt feststellen » : vu en 390 et 1440, clair et sombre, propre.
- Sakra-Kanal : l'écran est propre, clair et sombre. **Défaut du serveur trouvé** : si personne n'a encore écrit dans le canal (ligne state:sakrakanal absente), le serveur refuse le Sakra (42501) et l'app montre « Nur lesen ». Cause : sakra_kanal_zeile() crée la ligne avant de lever la garde. Avec la ligne présente, le message part. Dit à ZWILLING-SMART-4. Non vérifié : si la ligne existe en production.

Contrôles : 1203 fichiers d'essais, 13494 essais verts, 4 rouges. L'un (tailles de police) est réparé ensuite et vérifié à part ; les 3 autres sont déjà rouges sur zug63c seul : cycles-scenes-1219 (2, cycle wilyChat1225/fuerMich ↔ satz) et app-rechnung-aufheben-nr (1, empreinte d'App.jsx). css-kritisch à jour.
Pas repris en photo sur le dernier build : Unterkunft et Fuhrpark au téléphone (vus sur les builds d'avant), et la bande Smart après le changement de taille de police.
Vu, pas touché : « Netto-h » dans App.jsx (lignes 6353 et 17532), le mot de la maison est « Std. ».
Images avant / après : `prets/buero-runde2-1226/`

## 26.12. — « on doit mieux voir que c'est un Vorschlag » (mot du Chef, 07:37) : 0c69a770089

Branche `c4/vorschlag-sichtbar-1226`, base c4/zug63d-stand-0745.

- Une seule étiquette partout : « Vorschlag », la phrase « Im Plan ist noch nichts geändert. » (ou « Es ist noch nichts eingetragen / gemacht. ») et un cadre en pointillé. Après le Ja, plus rien de cela.
- Un seul temps : « könnte einspringen », « würde wechseln », « wäre alles besetzt », « bliebe offen ». Jamais « springt ein » avant le Ja.
- Posé sur : ligne au-dessus de « Plan senden », Ersatzpläne, Ersatzplan sofort, Ersatz jetzt entscheiden, Folgen (Anträge et les autres gestes), Weg zur Null, Entscheidungen (aussi Lohn), drei Pläne, fenêtre « bevor du sendest », Ersatz nach Wirkung, réponses de Wily (bester Plan, drei Pläne, Ersatz, Wege), Planspiel « Was wäre, wenn ».
- Boutons, onglets et ordre des blocs : inchangés. Les moteurs gardent leurs mots, seul l'affichage change (`src/lib/zwilling/alsVorschlag1226.js`, `src/modules/gemeinsam/VorschlagMarke1226.jsx`).
- La ville : dit à LOTS-VILLE (étiquette, temps, endroits vus), pas touchée ici.

Contrôles : 22 197 essais verts. Restent 7 rouges, les mêmes sur la base sans mes changements (App.jsx-empreintes 3, compte des migrations 2, cycles 2), et 1 (tailles de police) qui vient de la base et que 2a14d3eda11 répare déjà.
Pas photographié : Ersatzplan sofort, Ersatz jetzt entscheiden, Entscheidungen du Lohn, Ersatz nach Wirkung et Planspiel (essais seulement).
Images 390 et 1440 : `prets/vorschlag-1226/`

**À prendre : 40b17ccf22c** (`c4/vorschlag-sichtbar-zug65-1226`) = 0c69a770089 déjà fusionné sur c4/zug65-stand-0940. Un seul conflit (imports d'AntwortRuhig.jsx), réglé. Sur cette version : 2827 essais verts des modules touchés, 1 rouge déjà présent sur zug65 seul (motor-id-1217, fichier du serveur ≠ générateur).
