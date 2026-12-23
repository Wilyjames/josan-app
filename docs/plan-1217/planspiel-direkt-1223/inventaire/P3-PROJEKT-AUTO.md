# P3-PROJEKT-AUTO · défauts trouvés (branche `c4/app-projekt-auto-1223` @ c4a45c68277)

| Nr | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Aucun déclencheur pour les projets | relevé avec les clés de production : 0 sur 38 | deux déclencheurs, `projekteAuto1223.js` | `projekt-auto.test.js` | FAIT |
| 2 | Le réglage « sans plafond » ignoré pour une partie des gestes (l'indice du tableau pris pour la clé) | plafonds 2 et 4 mélangés dans le relevé | lu à l'enregistrement ; Auftraggeber 2, Prüfung 3, paie 1 | même banc | FAIT |
| 3 | Ordres vides, qui échouent après 24 h | `dossierSpeichern` à 4 sans dossier | brouillon incomplet → aucun ordre | même banc | FAIT |
| 4 | Second Nachtrag ou seconde Dokumentation par une suite | l'objet reçu porte déjà projet et titre | une suite ne crée plus d'ordre, au plus une proposition de Freigabe | même banc | FAIT |
| 5 | Mehrleistung reprise sans être marquée ; Rückgängig incomplet | l'ancien geste n'écrit que le Nachtrag | marquée, puis rouverte au retour | même banc | FAIT |
| 6 | Deux postes exécutent le même ordre | lecture du code ; vu aussi par Z1 | réservation de Z5, 20261223205000 | `welt-pglite`, `vernetzung-einmal-1223` | FAIT ; autres domaines : clé `fix:vernetzung_einmal_1223` |
| 7 | Un poste sans le droit fait échouer l'ordre pour tous | lecture du code | l'ordre attend un poste qui a le droit | `projekt-auto.test.js` | FAIT, projets seulement |
| 8 | Un Los en LV-Alarm : l'app sonne, mais personne ne prépare le Nachtrag | bouton « Nachtrag beantragen » à la main seulement | brouillon chiffré après un Ja, `projekteLos1223.js` | `projekt-auto.test.js`, lot 2 | FAIT |
| 9 | Nachtrag qui dort (genehmigt non facturé, ou en attente) : calculé à l'écran, dit à personne | `nachtrag.js:295` | une proposition par état, `projekteLiegt1223.js` | `projekt-auto.test.js`, lot 3 | FAIT |
| 10 | Nachtrag sans Nachweis : dit à personne avant l'envoi | lecture du code | une ligne, `projekteHinweise1223.js` | `projekt-auto.test.js`, lot 4 ; app réelle | FAIT |
| 11 | Aushang non confirmé : aucun rappel | lecture du code | une ligne, 20261223423000 ; le rappel reste un geste humain | idem, `stufen-pglite` | FAIT |
| 12 | Behinderung : aucune proposition | lecture du code | une ligne, 14 jours | idem | FAIT |
| 13 | Source tombée pendant le Ja du LV-Alarm : liste vide prise pour « aucun Nachtrag », donc second Nachtrag possible (défaut de mon lot 2) | lecture de `sGet` | `sGetStand` sur les quatre sources, arrêt si une tombe | `projekt-auto.test.js`, lot 2 | FAIT |
| 14 | « Mein Zwilling » avec les clés de la production ne montre pas les ordres : ni Ja, ni Einspruch possibles | app réelle, 0 ordre visible | carte des projets, `MeinZwillingFokus.jsx` | app réelle ; `karte-projekte.test.jsx` | FAIT, sous la clé des projets |
| 15 | La carte dit « nicht gemessen » au lieu du nombre | image | nombre vrai, `ZwillingAuftraege.jsx` | image : 7 | FAIT, sans clé |
| 16 | Téléphone : texte écrasé à côté de deux boutons | image à 390 | boutons sous le texte | image à 390 | FAIT |
| 17 | Lignes avec identifiants techniques | image | mots lisibles | `karte-projekte.test.jsx` | FAIT, carte des projets |
| 18 | `register.js` cite une ligne décalée par h96d | `ueberwachung-r8` rouge | ligne 26 | vert | FAIT |
