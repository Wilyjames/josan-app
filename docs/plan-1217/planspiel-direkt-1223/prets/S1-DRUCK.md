# S1-DRUCK : impressions et PDF (réserve)

- Branche `c4/druck-pdf-1223` @ 8c59751c809 (**ne pas prendre 2a6e49d6d59** : il changeait le bulletin de paie), posée sur `c4/app-entiere-tete-1223` @ 6e4abeff5d9
- Aucune clé, aucune migration. L'écran ne change pas : une partie est dans `@media print`, l'autre dans le fichier PDF. Dans App.jsx, une seule ligne : le fond du Einsatzplan garde sa couleur à l'impression. styles.js pas touché.

## FAIT
| Document | Avant | Maintenant |
|---|---|---|
| Plan, « Drucken » | 5 pages ; « Frage an Josan » en page 1, titre en dernière page, noms coupés (« Jori… »), personnes manquantes sur les cartes | 3 pages A4 paysage ; titre d'abord, chaque nom entier, le jour écrit dans chaque case |
| Lohn-Monat, « Drucken » | 8 pages | 4 pages, rien d'enlevé |
| Lohn automatisch, impression de la page | une personne coupée entre deux pages ; le tableau AZK perdait sa colonne de droite | lignes entières, toutes les colonnes |
| Tous les PDF du moteur commun (`export/pdf.js`) | la « Summe » générale au bas de chaque page, lue comme un sous-total ; lignes coupées ; un en-tête pouvait rester seul | la Summe une seule fois, à la fin ; lignes entières |

Éprouvé avec 300 lignes, une remarque plus haute qu'une page et 16 colonnes : rien ne se perd.
| Protokoll und Josan-PDF | un signe hors de l'alphabet du PDF s'imprimait faux ; un long texte sortait de la page | signes remplacés par un équivalent ; le texte continue page suivante |

**Bulletin de paie : inchangé, exprès.** Une garde (`m3-fix-tranche3`) le tient à l'octet près. J'avais ajouté la couleur d'impression, la garde a rougi, je l'ai retirée. Son bandeau sombre peut donc s'imprimer clair, selon le réglage du navigateur.

**Ajouté dans 8c59751c809** (regardé page par page, listes longues inventées) :
| Document | Avant | Maintenant |
|---|---|---|
| « Plan als PDF » | page suivante sans Baustelle ni jour ; une page presque vide par Baustelle | la Baustelle en haut de chaque page, un jour jamais coupé (8 pages, puis 7) |
| Simulationsbericht du Netz | 3 pages blanches ; titres de colonnes hachés, dates coupées | aucune page blanche, titres entiers, debout (5 pages, puis 2) |
| Audit-Mappe et tout PDF du moteur commun | la suite d'un tableau ne disait plus de quoi elle parle | « A-104 · … (Fortsetzung) » |

Regardés sans défaut : Stundennachweis (62 lignes), Nachweis Büro, Verlauf, Leistungsnachweis (deux modèles), Dokument de 60 personnes, 60 étiquettes QR, dossier de Projektierung (16 pages), Abwesenheiten, Quartal, Finanzen.

## MANQUE
- Pas vus : « Rechenweg drucken » (Projektierung), le Plan en vue « Übersicht », impression depuis un téléphone, Safari et Firefox.
- Le Simulationsbericht écrit ses dates « 2026-11-25 – 2026-12-23 », à l'écran et sur papier. Règle : TT.MM.JJJJ. Pas corrigé : deux gardes (`netz-steuerung-tempo-1204`) tiennent ce texte à l'octet près. À trancher.
- La page Lohn automatisch charge ses derniers blocs tard : imprimée trop tôt, « Monatsabschluss » manque sur le papier (vu deux fois dans le banc).

## Tests
8c59751c809 : Export, styles, Audit-Mappe et bancs des compléments, 589 verts ; Netz, 281 verts, plus son banc navigateur (UTC). Tous les fichiers qui nomment App.jsx (1709 fichiers, UTC) : 17 087 verts, 25 fichiers rouges. Ces 25 rejoués seuls, avec et sans les impressions (6e4abeff5d9, juste avant mon premier commit) : exactement les mêmes rouges. Berlin pas joué pour cette série.

Avant, sur les sha plus anciens :

Tous les fichiers qui nomment App.jsx (1052 demandés, 1016 joués, UTC), joués sur 2a6e49d6d59 : 19 rouges, contre 16 sans moi. Les 3 de plus venaient du bulletin de paie ; ce test et ceux de la réception sont verts sur 437c82053b0 (52). La série entière n'a pas été rejouée après ce retrait. Un fichier de plus ne démarrait pas dans la série (`abmelden-nur-dieses-geraet`) ; joué seul, il est vert.

Export, Dokumente, Dokumentation, Audit, Fuhrpark, Arbeitsunfall, Statistik, Wochenplan, Komponenten et styles : 3956 verts, 7 rouges, en UTC et à Berlin. Les 7 mêmes rouges existent sur la base sans moi (rejoués) : `c-stat-01` (5), `archivieren-kollision` (1), `ma-telefon-schaden-ohne-netz` (1) ; `c-stat-04` et `c-stat-09` ne démarrent pas, là non plus. Grande série pas jouée.

Images : `S1-druck-plan-vorher.jpg`, `S1-druck-plan-nachher.jpg`. Rejouer : `scripts/druck-1223.mjs`.

## Suite et fin : @ 4513d747fdd (deux commits de plus, sur 8c59751c809)

| Avant | Maintenant |
|---|---|
| « Rechenweg drucken » (Projektierung) imprimait toute la page | le calcul choisi seulement, deux pages, avec « Sicherungsplan … · Projektierung Version … » en tête (`lib/export/nurDrucken.js`) |
| Plan imprimé depuis un téléphone : une page blanche à la fin | trois pages, même texte à 360, 390, 768 et 1440 |

- Vues « Übersicht », « Detail » et « Tag » du Plan (« Tag » n'existe qu'au téléphone) : imprimées avant ce correctif, justes, rien d'autre à changer.
- Tests : Projektierung, export, styles et ceux qui nomment ces fichiers : 2609 verts, UTC et Berlin. `audit-schirm-rendu` ne démarre pas ici, pareil sans mes changements.
- Vu : le Plan dans l'app montée (monde inventé). Le Rechenweg avec son composant et la grande feuille de style, pas dans l'app montée. Pas essayé sur un vrai iPhone.
- Images : `compte4/captures/zwilling-1223/S1-druck-rechenweg.png`, `S1-druck-plan-telefon.jpg`.
