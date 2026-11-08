# MA-DESIGN-B1 · B1-r6 (porte brute, team.png / dk-team.png)

Horloge : coque-team.cjs fixe 2026-11-09T05:30:00Z avec timezoneId Europe/Berlin = 06:30 local (= Paris) : même état « vor » que la référence. Références lues sur origin/coord/uebergabe (maquettes/palette/ecrans/, absentes de ma branche).
Références vérifiées au sha256 (c1b28f29… / 83af2d39…, identiques à ref-palette/ de coord/preuves-k4). Base fcb152fd5a fusionnée (LIENS-LAUF-4.json : version de la base).
Porte BRUTE, app réelle, bandes 120 + tol3 : 390 **13,28 % → 7,06 %** ; bureau 1268×825 (dk-team ÷1,083, app découpée à 825) **11,99 % → 7,06 %** → toujours ROUGE (> 5 %).

## (a) corrigé, B1 (team-b1.css, banc ⑤ + contre-preuve rouge sur l'ancien CSS EXIT=1)
- héros : surtitre en casse normale/blanc atténué, lieu en graisse normale, pilules 37 px, hauteur 233→222 px (image 217) ;
- dégradé du héros foncé→clair (110°) : 12,44 → 7,56 % à 390 ;
- pied : compteur en disque blanc à chiffre vert, 53 px ; maison pleine et verte sur « Ich bin da » ;
- panneau « Wähle einen Chat » (bureau) : pastille verte 56 px.
Complément de B (09:10Z), fait : cloche du bandeau retirée au téléphone (visible au bureau, comme dk-team) ; onglets à icônes bulle/étoile/cloche au bureau (police 12 px pour tenir) ; colonne liste 450 → 414 px ; pastille « Wähle einen Chat » 56 px ; héros : titre 24,7 px, « Archiviert » 17 px normal ; lignes 78 px au téléphone (padding 14).
Réserve sous la liste : NON réduite à 3 px comme demandé. Sur team.png le FAB ne recoupe PAS la liste : il loge dans ≈125 px de blanc sous « Verwaltung », avant la barre (b1r7 de B l'a lu à l'envers). Réserve calée à 124 px (140 avant) ; à 3 px la mesure montait (7,8 %). La page de l'image (1654 px css) tient avec la barre ; l'écart de 2434 vs 2248 de C.rel-k4 vient du reste de la page, pas de cette réserve.
Sombre réel (html[data-theme=dark]) : « Einschalten » 1,9 → 9,1:1 (texte --auf-akzent) ; surtitre 4,2 → 6:1 (blanc 92 %) ; pilule et disque du pied blancs, chiffre vert (la version intermédiaire flaeche les rendait illisibles, 1,75:1, corrigé) ; lieu et titre ≥ 5,4:1. Banc werkzeug/kontrast-dunkel.cjs : EXIT 0 ; sur l'ancien CSS EXIT=1 (Einschalten 1,88, badge 1,75, « Ich bin da » 1,75). Compteurs d'onglets 1,93:1 : jeton d'A1 (voir b-12).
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
12. Compteurs d'onglets `.mx-tseg i` : blanc sur --mx-team-zahl (vert vif) = 1,93:1 en clair comme en sombre · ma-app.js L1256 (A1). Texte sombre ou fond plus profond à choisir par A1 ; le banc de contraste les ignore volontairement.
13. Typographie : titres de ligne (17 px, 700) et hero ont la LARGEUR de l'image à 1 % près (« BS-014 Nordring » 136,9 contre 135,7 px) → pas d'échelle --mx-fs fautive ; seul le titre du héros était 5 % trop grand (corrigé dans team-b1.css).
11. Pane vide (bureau), fond blanc attendu · jeton 1 ; fin de page : rien ne diffère de façon mesurable dans les bandes.

## Bancs
maTeamB1 + ma-design + maDesign2 : 171/171 (maTeamB1 : 83 + ⑤ + ⑥) ; contre-preuve sur l'ancien CSS : ④ ⑤ ⑥ rouges, EXIT=1. Borne « < 80 règles » de team-ma-jetons TENUE sans la toucher : 79 (fusion de sélecteurs). tap-team 28/28. ESLint 0.
**droits-fuites : objets touchés = team-b1.css, bancs maTeamB1 (team-b1-keine-rohen-px) ; aucune table, RPC ni droit ; App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés ; bancs-gardes = EXIT 0 (voir message).**

## Suite 09:56Z (décision A dn3f)
- Fusionné : coque f1147cd749 puis base 8af76ac805 (seul conflit : LIENS-LAUF-4.json, version de la base). Invariants 22520 / 1901 / 21440.
- Banc de la coque : src/modules/ma-design/__tests__/kontrast-dunkel.test.js (autre fichier que mon werkzeug/kontrast-dunkel.cjs : pas de conflit, rien supprimé). Mon banc juge maintenant AUSSI les compteurs en sombre ; option « hell » pour le relevé en clair.
- Dégradé : la coque garde b→a (ma-app.js L1257, ex-L1254) → ma surcharge (a→b, 110°) est CONSERVÉE.
- Étiquette « Heute · 07:00–16:00 » : le fichier est TeamChats.jsx (pas de MaTeamHeld.jsx). Casse normale et blanc 92 % déjà dans e52ce1643f ; filigrane maison ajouté (fond SVG blanc 12 %, à droite, sans règle de plus : 79 règles). Capture app : b1r6-held-app390.png (image de référence non versée).
- Mesure : sombre réel : compteurs 5,02:1 (1,93 avant), Einschalten 9,14, surtitre 5,97, lieu/titre/pied ≥ 5,4 ; banc EXIT 0. Clair : compteurs 1,93 (jeton de l'image, relevé seulement), Einschalten 5,99, surtitre 5,97.
- Porte BRUTE : 390 **6,87 %** ; bureau **7,05 %** → toujours ROUGE (> 5 %) ; le reste est le thème clair d'A1/1b (liste b).
