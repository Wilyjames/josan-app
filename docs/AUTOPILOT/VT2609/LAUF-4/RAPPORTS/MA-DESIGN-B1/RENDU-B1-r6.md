# MA-DESIGN-B1 · B1-r6 (porte brute, team.png / dk-team.png)

Horloge : coque-team.cjs fixe 2026-11-09T05:30:00Z avec timezoneId Europe/Berlin = 06:30 local (= Paris) : même état « vor » que la référence. Références lues sur origin/coord/uebergabe (maquettes/palette/ecrans/, absentes de ma branche).
Porte BRUTE, app réelle, bandes 120 + tol3 : 390 **13,28 % → 7,40 %** ; bureau 1268×825 (dk-team ÷1,083) **11,99 % → 8,51 %** → toujours ROUGE (> 5 %).

## (a) corrigé, B1 (team-b1.css, banc ⑤ + contre-preuve rouge sur l'ancien CSS EXIT=1)
- héros : surtitre en casse normale/blanc atténué, lieu en graisse normale, pilules 37 px, hauteur 233→222 px (image 217) ;
- dégradé du héros foncé→clair (110°) : 12,44 → 7,56 % à 390 ;
- pied : compteur en disque blanc à chiffre vert, 53 px ; maison pleine et verte sur « Ich bin da » ;
- panneau « Wähle einen Chat » (bureau) : pastille verte 56 px.
Essayé et retiré (aucun gain) : avatar 52 px.

## (b) hors B1 : sélecteur · attendu (team.png) · mesuré · propriétaire
1. `.maapp`, `.mx-tph` fond · rgb(254,254,254) · rgb(250,248,244) · jeton de fond, A1/1b (ma-app-tokens.js).
2. `.mx-tseg button[aria-pressed=false]` fond · ≈ rgb(239,240,242), texte gris · rgb(241,236,226) · ma-app.js L482-484, A1.
3. `.mx-team-push .mx-btn` (Einschalten) · ≈ rgb(29,123,236) · rgb(60,101,152) (--st-info #3C6598) · jeton A1.
4. `.mx-team-push` fond · ≈ rgb(235,243,254) · rgb(232,237,243) · jeton A1. Cloche `.mx-team-push-ic` : absente au 390 de l'image, présente (disque blanc) ; croix fine grise attendue, mesurée épaisse/foncée · A1.
5. `.mx-ub.mx-team-dringend` fond · ≈ rgb(229,1,54) · rgb(162,51,47) (--st-gefahr #A2332F) · jeton A1.
6. `small.mx-team-neu` (heure) · vert ≈ rgb(18,141,110), graisse normale · rgb(55,110,68) (--st-ok), 600 · jeton A1 (ma règle team-b1.css L39 le lit).
7. `.mx-cav svg`, icône Archiviert, coches : icônes PLEINES sur l'image, contour dans l'app · icônes de la palette (Ikon, A1).
8. Filigrane maison du héros : absent de l'app · décor A1 (.mx-hero).
9. Badge BS-014 : image 1, app 3 · décision A/B (6ak0), non touché.
10. Règle ma-app.js L1254 : dégradé du héros inversé (b→a) ; je le surcharge dans team-b1.css, A1 peut le corriger à la source puis je retire ma ligne.
11. Pane vide (bureau), fond blanc attendu · jeton 1 ; fin de page : rien ne diffère de façon mesurable dans les bandes.

## Bancs
maTeamB1 84/84 (83 + ⑤), contre-preuve sur l'ancien CSS : ⑤ rouge, EXIT=1.
**droits-fuites : objets touchés = team-b1.css, bancs maTeamB1 (team-b1-keine-rohen-px) ; aucune table, RPC ni droit ; App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés ; bancs-gardes = EXIT 0 (voir message).**
