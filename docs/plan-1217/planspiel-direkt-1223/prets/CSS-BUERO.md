# CSS-BUERO · écrans du bureau, 768 à 1906

## PRÊT, lots 1 à 11 : `c4/app-css-buero-1223` @ fc4713ef7f3
**Prendre ce sha, plus 77d5d5af2f2** : il corrige un rouge du lot 1 que ma première liste de tests ne contenait pas (`v10.ein-wort-bricht-nicht-in-der-mitte`).
Base : `c4/app-css-socle-1223` @ 7614daafc8d (contient `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80). **À réunir après CSS-SOCLE.**
Aucune migration, aucune clé, aucune donnée, aucun code d'écran : des feuilles seulement, des lignes ajoutées, rien d'enlevé.

**Lot 1, visible (sans clé : défauts certains)**
1. Wochenplan : les noms se lisent en entier. À 1440 on lisait « Linus Tan… », « Dario … ». Les cartes gardent toutes la même taille (204 de haut au lieu de 176 à 1440).
2. Projektierung : « Zur Schicht » était hors de l'écran à 768 ; la liste des dossiers tient à 1440 ; à 1024 elle glisse, ses boutons restent visibles.
3. Stammdaten : « Bearbeiten » n'est plus coupé.
4. Digitaler Zwilling, 1440 : « Entscheidungen » tient dans sa tuile.
5. Fuhrpark : « Verbunden », « Bearbeiten » et « Löschen » sur une ligne. Projekte : cartes décollées.

**Lot 2, visible (sans clé)**
1. Anträge : « Genehmigen » faisait 306 de haut et l'aperçu s'écrivait une lettre par ligne. L'aperçu a sa ligne sous les boutons.
2. Durchführung, Präsenz-Kontrolle : à 768 les heures étaient coupées (« 07:0 ») et l'état passait sous les boutons. Tout se lit ; au-dessus de 1200, titres et lignes sont sur les mêmes colonnes.
3. Lage : le bandeau va jusqu'au bord ; la place du bouton J n'est plus réservée deux fois.
4. Koordination, Meine Aufgaben : cartes et notes décollées, le lieu et son repère sur une ligne.

**Lot 3, visible (sans clé)** : Tagesübersicht (icônes au milieu, « ablehnen » à côté de « bestätigen »), Kosten-Zuordnung et Kostenmodell (valeur choisie entière, libellés alignés), Wirtschaft (champ « Frist » avec son cadre, textes pâles lisibles), Audit-Mappe (tableau entier à 1024), Verlauf, Mein Konto, Übergabe-Protokolle.

**Lot 4, visible (sans clé)** : Datencenter (les gestes d'un document étaient coupés à droite à 1440), Abwesenheiten (« Krankmeldung ohne AU » tombait mot par mot), Dokumentation, Dokumente & Befähigungen, Abweichungen, Kosten & Erlöse, Fahrgemeinschaft.

**Lot 5, visible (sans clé)** : Auto ↔ Mitarbeiter, Fahrten, Kosten, Zahlen-Cockpit, Rentabilität, Überwachung, Notation ; la carte du Zwilling ne colle plus à la carte du dessus, partout où je l'ai vue coller.

**Lot 6, visible (sans clé), tablette** : « Zuordnen » tient dans le tableau d'Auto ↔ Mitarbeiter à 768 ; le nom et le lieu du matériel se lisent et « × » reste visible ; « Marge » garde son retrait.

**Lot 7, visible (sans clé)** : l'éditeur d'une Baustelle (Wochenplan, clic sur une carte) prenait la largeur de son contenu : 1695 dans un écran de 768. Sa droite était coupée, à 1024 aussi. Il tient à toutes les largeurs. Dans son tableau : nom entier, un seul cadre autour de la fonction, avis de contrat en petit texte, puce de l'Unterkunft plus recouverte. À 768 et 1024 les deux tableaux glissent encore un peu dans leur cadre.

**Lot 8, visible (sans clé)** : Kraftstoff en sombre, « Tag » était illisible (texte clair sur or) ; Fahrzeugpostfach en sombre, l'icône de « Postfach öffnen » se voit ; TÜV & Wartung, la date reste sur sa ligne ; Alle Aufgaben, les champs du filtre ont la même hauteur.

**Lot 9, visible (sans clé)** : « Stunden ohne Person » (Zeiterfassung) avait son titre et « Schließen » cachés sous la barre du haut, à 768 et à 1440 ; Ziele, « Weitere Empfänger » : cases et noms se mélangeaient, chaque case est maintenant avec son nom ; Abweichungen, les listes de choix avaient deux cadres.

**Lot 10, visible (sans clé)** : Urlaub, « bearbeiten » : l'avis « laut Register » recouvrait le champ « Genommen », tout se lit, et « Speichern » reste visible à 768 ; Stammdaten, Kombinationen : le Kürzel se lit en entier à 768 ; Material-QR : « Zurück » sur une ligne.

**Lot 11, visible (sans clé), tablette** : ce qui passe à la ligne dans l'en-tête d'une carte garde le retrait du titre (Bestätigungen, Auto ↔ Mitarbeiter, Material-QR) ; Lohn (automatisch) : le montant et son « € » restent ensemble.

**Images avant et après** (`inventaire/css-1223/`) : `buero-urlaub-bearbeiten-1440`, `buero-stunden-ohne-person-768`, `buero-editeur-baustelle-768`, `buero-wochenplan-1440`, `buero-stammdaten-1440`, `buero-zwilling-1440`, `buero-projektierung-768`, `buero-antraege-1440`, `buero-praesenz-768`, `buero-tagesuebersicht-1440`, `buero-kostenmodell-1440`, `buero-auditmappe-1024`, `buero-datencenter-1440`, `buero-au-fehlt-1440`, `buero-rentab-1440` (`-avant-apres.jpg`), et `buero-projektierung-liste-1440-apres.jpg` (deux dossiers inventés, posés à la main dans la page).

**Tests joués** : 214 fichiers voisins, 3850 verts, 2 rouges. L'un venait de moi (lot 1) : corrigé, puis rejoué avec ses voisins, 251 verts. L'autre est déjà rouge sur la base : `kraftstoff/kommentar-label-chromium`, « ablehnen, seul 320×800 » (téléphone, pas à moi). eslint propre.
**Lots 6 et 7** : 273 fichiers, 4652 verts, 1 rouge : le même `kommentar-label-chromium`, corrigé chez CSS-SOCLE (5358793d0e8), absent de ma base. Réunion à blanc avec CSS-SOCLE @ 1798456ce18 et avec CSS-TELEFON @ fe950c9cab1 : aucun conflit (chacune seule, pas les trois ensemble).
**Lots 8 et 9** : 300 fichiers, 4982 verts, 3 rouges. Un est le même `kommentar-label-chromium`. Deux venaient de moi (`contrastes-coordinateur`, cadre des champs QM) : corrigés, puis rejoués avec leurs voisins, 276 fichiers, 3576 verts.
**Lot 10** : 5356 verts, 13 rouges : le même `kommentar-label-chromium`, et 12 dans `hint-rot-urlaub-zahlfeld-chromium` (ma règle ôtait le cadre rouge du message d'erreur). Corrigé, puis les 99 fichiers voisins rejoués : 1460 verts, seul reste `kommentar-label-chromium`.
**État final (lots 1 à 11)** : 328 fichiers, 5368 verts, 1 rouge, toujours `kommentar-label-chromium`.
**Pas joués** : la suite entière ; 34 bancs de navigateur de ma liste, que le dépôt tient hors suite (`serveur-ausschluss-1219.json`) ; Safari ; un vrai écran.
**Regardé** : tous les écrans du bureau en clair à 1440, chacun chez un seul profil. 768 et 1024 : tous mesurés et regardés (haut de page), en clair. Sombre : tous mesurés à 768, 1024 et 1440, tous regardés à 1440. Fenêtres et formulaires ouverts : 35 écrans, quelques fenêtres chacun, à 768 et 1440 en clair ; pas toutes les fenêtres de l'app. Tous les écrans de tous les profils : mesurés à 1440 en clair ; sombre à 1906 : les 37 écrans qui manquaient, mesurés et regardés. Détail : `inventaire/CSS-BUERO.md`.

**Erreur de ma part, réparée** : la première image `buero-stammdaten-1440` (commit précédent du bus) montrait trois prénoms des comptes de démonstration de l'app. Elle est remplacée. L'ancienne reste dans l'historique du bus : je ne réécris pas l'historique. À savoir pour toutes les fenêtres : l'écran Stammdaten du banc montre ces comptes ; ne pas publier cette partie.
