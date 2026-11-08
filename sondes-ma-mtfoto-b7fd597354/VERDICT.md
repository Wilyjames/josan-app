# ma-mtfoto-2 b7fd597354 (k64i) — REJETÉ : MJ-F1 maintenu (correctif sans effet dans l'app réelle)

Sonde mtf.mjs, en vrais taps, sur l'app réelle ; Übergabe factice injectée par stub-ueb.py dans un arbre jetable. Résultats dans sonde.log :
- « Scan_Lieferschein_Karlsruhe_Gbf_LKW7.pdf » : la carte va toujours jusqu'au bord droit 387 à 320×568 (identique à 62c1178498).
  « Einsatzbereit ▾ », × et « ✓ Alles annehmen » sont hors écran ; le tap sur × n'arrive pas (« PAS retirée »).
  Rouge à 320, 360 et 375, en clair comme en sombre.
- Nom de 72 car. : rouge de 320 à 414 en portrait, et à 568×320 ; carte jusqu'à 593 pour 320.

Cause : `.ma-mat-grid{grid-template-columns:1fr}` sur téléphone, soit `minmax(auto,1fr)`. L'article de la grille garde `min-width:auto`, donc la largeur min-content du nom (break-word ne la réduit pas) élargit la piste.
Le `min-width:0` posé sur le bouton ne suffit pas tant que la carte, elle, n'y est pas. Le banc navigateur de B.ma3 ne reproduit pas cette grille.

Essai par injection CSS, `.ma-mat-card{min-width:0}` (fix-essai.log) : vert aux 4 tailles les plus étroites, pour les deux noms ; × retiré et cartes dans l'écran.
L'unique rouge restant (Scan à 320) est un aléa du sélecteur de fichiers : il ne s'est pas ouvert, la carte n'a reçu aucun fichier, et la même taille passe avec le nom de 72 car.
Correctif suggéré : `.ma-mat-card{min-width:0}` ou `.ma-mat-grid>*{min-width:0}` (sans `anywhere`, ce qui respecte le banc ein-wort).
Banc : mesurer dans `.ma-mat-grid` sur téléphone.

Le reste est vert :
- m-F2 : le fond --st-ok-fl est présent. Contraste de la sous-ligne « bereit » 5.0, icône 5.52.
- Les captures preuves-mtfoto/ sont bien dans 528192db4c ; mon observation précédente est retirée.
