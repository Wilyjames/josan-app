# Relevé AVANT — hotfix:entlasten_1215 (15.12.2026, REPRISE · couloir U)

Demande de la propriétaire (verbatim) : « Avec l'allumage de toutes les clés, le Wochenplan est devenu surchargé, même la
Lage est surchargée. Il n'y a plus d'accueil (le Guten Tag). Il y a des écrans très longs, il faut pouvoir scroller. Il y a
des écrans qu'on doit pouvoir déplier et replier. L'app est bonne mais surchargée. »

## Monde du relevé
- Base : `reprise/train-1215` @ 2cfbe7e8a3. App réelle en vite dev, harnais `?dev=dispo` (profils Geschäftsführung,
  Einsatzleitung) et `?dev=ma` (Mitarbeiter inventé du monde factice). Chromium, Inter, horloge figée mardi 15.12.2026
  14:30 Europe/Berlin. Aucune requête hors 127.0.0.1.
- Carte des clés : la carte de prod (`carte-prod-zpkey-plus5.json`, 1617 clés ; copie de banc :
  `src/__tests__/entlasten-1215/fixtures/`) + les clés du train (`hotfix:machbarkeit_paar_1215`, `hotfix:lesbar_1215`,
  `hotfix:regler_messung_1215` = an). Les clés interdites y sont « aus » ou absentes ; aucune n'a été allumée.
- Seul écart : `rechte:menue_erst_nach_tabelle` retirée — le monde factice n'a pas de table `role_permissions` ; sans cela
  le menu de l'Einsatzleitung se réduit à mein_zwilling / projektierung / konto (en prod la table est lue).
- Scripts : `scripts/entlasten-1215/scroll-scan.mjs` (défilement, chaque vue du menu), `scripts/entlasten-1215/captures.mjs`.

## 1. L'accueil « Guten Tag » : où il est parti
- `git log -S "Guten Tag"` : d060927532, c9334481e5, 3aa0db1282, 58240b4442, 09b64c2725, bbff0284e4, fc1288c985,
  2304559561, 0be508b285, cfe92246c2, 71bfc00cbe, 04740d1c87, dd400c899c — aucun ne retire le salut.
  `git log -S "Guten Morgen"` : même constat (dont 82eb0c5f7f « die Startseite sagt den Tag », qui l'a posé).
- Le salut vit dans l'en-tête de la Lage (`Lage.jsx` l.415, `header.lage-kopf` → `lage-gruss` « Guten …, <Vorname> »).
  **Cause** : la clé `ui:entete_alle_1123` (commit 32a1424481, 23.11, « n°1058-c : LN et Lage sur le modèle de
  Personal »), « an » en prod : `enteteVueAn("lage")` remplace cet en-tête par rien — le salut part avec lui.
- Restent : `WelcomeSplash` (toast de 2,4 s à la connexion, App.jsx l.960 : transitoire) ; côté Mitarbeiter, le salut
  vit sur l'onglet « Heute » (MaKopfTor), mais l'app démarre sur « Plan » (décision du 03.11, sans clé) dont la petite
  ligne ne dit que la date.

## 2. La Lage (Geschäftsführung), clé AUS — hauteur de page
| largeur | hauteur du document |
|---|---|
| 390 | 16 211 |
| 1440 | 10 466 |
| 2560 | 9 690 |

Blocs à 1440 (hauteur, clé qui l'amène) :
| bloc | hauteur | clé |
|---|---|---|
| Leitstand premium (héros, Kette, 4 tuiles, détail) | 3 966 | zwilling:leitstand_voll_1213, zwilling:leitstand_premium_1213, hotfix:kette_kopf_1215, concept:kette_im_leitstand_1214 |
| · dont Sonderfälle / profils / conditions (raster) | 1 055 | zwilling:leitstand_reste_1214 |
| · dont reste de la Kette | 835 | concept:kette_im_leitstand_1214 |
| · dont « Die langsamen Takte » | 704 | zwilling:steuerung_tempo_1204 |
| Übung mit der Vorwoche | 289 | zwilling:vorwoche_uebung_1213 |
| Monat | 610 | (Lage d'avant) |
| Mein Regelkreis (ProfilZieleVoll) | 828 | zwilling:profil_regelkreis_1213 / leitstand_voll_1213 |
| Heute zuerst | 142 | (Lage d'avant) |
| Heute im Einsatz / Jetzt erledigen (sx-raster) | 546 | (Lage d'avant) |
| Deine Aufgaben | 571 | (Lage d'avant) |
| Ablauf-Kontrolle | 205 | zwilling:ablauf_kontrolle_1213 |
| Die nächsten 4 Wochen (Vorausblick) | 690 (+ 391 o2, 201 prognose) | zwilling:ablauf_kontrolle_1213 |
| Ketten | 171 | (Lage d'avant) |
| Fristen, die eine Kette brauchen | 501 | (Lage d'avant) |
| Wartet auf dich (Relais) | 105 | (Lage d'avant) |
| Compliance-Radar | 173 | smart.radar_lage |
| Mehr | 58 | (Lage d'avant, déjà un dépliant) |

## 3. Le Wochenplan (Einsatzleitung), clé AUS
| largeur | hauteur du document |
|---|---|
| 390 | 10 345 |
| 1440 | 7 726 |
| 2560 | 7 669 |

À 1440, la grille de la semaine (`.wm`) ne commence que vers 2 000 px : bande « Digitaler Zwilling » (187,
zwilling:modul_band_1213), Abdeckung, Ablauf (469), Auffällig (67), barre d'outils, « Diese Woche prüfen », « Frage an
Josan » (161), Planungsqualität, Matrix, Planungsassistent (594), Reihenfolge (170), Optimierbar, Unterkunft-Fälle,
Plan/Ist, panneaux Zwilling des modules (zwilling:modul_verhalten_1213), Plan senden, Vorschau. Les panneaux `DispoFalte`
ne se replient qu'au téléphone (<details>) ; au bureau, tout est ouvert.

## 4. Défilement (clé AUS) : aucun blocage reproduit
- Chaque vue du menu, Geschäftsführung à 1440 et 2560 (70 vues chacune) : le document défile partout où le contenu
  dépasse (scrollTop effectif), `scrollWidth = innerWidth` partout, aucun conteneur `overflow:hidden/clip` qui rogne du
  contenu (> 40 px). Résultats 390 et Einsatzleitung : section 6.
- Molette testée : Lage et Wochenplan à 2560, Wochenplan à 390 — la page défile.
- Défilements internes voulus : `nav.side-nav`, `ul.jd-liste.lage-liste` (520 / 1737 jusqu'à 3490), `pa2-koerper`,
  `wm-inhalt-liste`, la barre de navigation horizontale de la Zentrale à 390.
- iOS : chaque règle en `100vh` a sa reprise `100dvh` ; `.maapp:has(.mx-team-dk){height:100dvh;overflow:hidden}` est
  voulu (chat de l'équipe, la liste défile dedans).
- Conclusion : « il faut pouvoir scroller » se lit comme « les écrans sont trop longs » (16 211 px de Lage au téléphone) ;
  la réponse est de raccourcir par le pliage, et un banc de défilement (Chromium) garde la page défilante à 390 / 1440 /
  2560, clé AUS et AN.

## 5. Décisions (tranchées, à relire par REPRISE)
- Un seul composant de pliage, pour la Lage, le Wochenplan, les bandes et panneaux Zwilling ; rien retiré, un bloc
  replié garde sa ligne (titre, ses propres chiffres, « Mehr anzeigen »).
- Lage : ouverts = accueil, Leitstand (héros, Kette der Stunde en tête, 4 tuiles), Heute zuerst, Heute im Einsatz,
  Deine Aufgaben ; le reste replié. Le « détail » du Leitstand (Sonderfälle, Blockaden, profils, conditions) est replié
  sous une ligne qui dit les nombres.
- Wochenplan : la grille, la barre d'outils et « Plan senden » restent ; chaque panneau au-dessus est une ligne.
  Kosten : titre seul (aucun chiffre de paie relu dans la ligne).
- Accueil : « Guten Morgen / Tag / Abend, <Vorname> » + date, une ligne, à l'heure de Berlin, en tête de la Lage ;
  Mitarbeiter : sur la petite ligne de chaque onglet. `ui:entete_alle_1123` n'est pas touchée.

## 6. Défilement : chaque vue du menu (scroll-scan.mjs)
| profil, largeur, clé | vues | page qui ne défile pas alors qu'elle dépasse | scrollWidth > innerWidth | conteneur qui rogne |
|---|---|---|---|---|
| Geschäftsführung 390 × 844, AUS | 70 | aucune | aucune | aucun |
| Geschäftsführung 1440 × 900, AUS | 70 | aucune | aucune | aucun |
| Geschäftsführung 2560 × 1080, AUS | 70 | aucune | aucune | aucun |
| Einsatzleitung 1440 × 900, AUS | 37 | aucune | aucune | aucun |
| Geschäftsführung 390 × 844, AN | 70 | aucune | aucune | aucun |

Les écrans les plus longs au téléphone (AUS, 390) : Stammdaten 34 625, GF-Cockpit 32 436, Koordination 31 670,
Statistik-Zuordnung 25 652, Rentabilität 24 807 — ils défilent ; ils ne sont pas dans les 5 points (Lage, Wochenplan,
accueil) et ne sont pas touchés. Le scan mesure 2,2 s après l'ouverture de chaque vue (hauteurs indicatives ; les
hauteurs de référence de la Lage et du Wochenplan sont celles des captures, `docs/captures/entlasten-1215/mesures.json`).
