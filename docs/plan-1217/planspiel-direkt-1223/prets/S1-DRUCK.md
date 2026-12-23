# S1-DRUCK : impressions et PDF (réserve)

- Branche `c4/druck-pdf-1223` @ 437c82053b0 (**ne pas prendre 2a6e49d6d59** : il changeait le bulletin de paie), posée sur `c4/app-entiere-tete-1223` @ 6e4abeff5d9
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

## MANQUE
- Regardés, sans défaut de page trouvé : Abwesenheiten, Quartal, Finanzen (11 pages ; pas de bouton « Drucken »).
- Pas encore vus : « Plan als PDF », Lohnabrechnung, Stundennachweis, Leistungsnachweis, Fahrzeugprotokoll, Audit-Mappe, Projektierung, Netzbericht, QR-Code. À imprimer avec de longues listes.
- Pas vu : le Plan en vue « Übersicht », impression depuis le téléphone, Safari et Firefox.
- La page Lohn automatisch charge ses derniers blocs tard : imprimée trop tôt, « Monatsabschluss » manque sur le papier (vu deux fois dans le banc).

## Tests
Tous les fichiers qui nomment App.jsx (1052 demandés, 1016 joués, UTC), joués sur 2a6e49d6d59 : 19 rouges, contre 16 sans moi. Les 3 de plus venaient du bulletin de paie ; ce test et ceux de la réception sont verts sur 437c82053b0 (52). La série entière n'a pas été rejouée après ce retrait. Un fichier de plus ne démarrait pas dans la série (`abmelden-nur-dieses-geraet`) ; joué seul, il est vert.

Export, Dokumente, Dokumentation, Audit, Fuhrpark, Arbeitsunfall, Statistik, Wochenplan, Komponenten et styles : 3956 verts, 7 rouges, en UTC et à Berlin. Les 7 mêmes rouges existent sur la base sans moi (rejoués) : `c-stat-01` (5), `archivieren-kollision` (1), `ma-telefon-schaden-ohne-netz` (1) ; `c-stat-04` et `c-stat-09` ne démarrent pas, là non plus. Grande série pas jouée.

Images : `S1-druck-plan-vorher.jpg`, `S1-druck-plan-nachher.jpg`. Rejouer : `scripts/druck-1223.mjs`.
