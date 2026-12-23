# MA-TELEFON : tableau des défauts

Le téléphone du Mitarbeiter, 360 × 780. Avant = base 3ad4ba9ac80, après = `c4/app-ma-1223`. Banc : monde inventé, vraie app compilée.

| # | Défaut | Correction | Preuve avant → après | État |
|---|---|---|---|---|
| 1 | Une saisie faite sans réseau sur un dossier jamais ouvert (messages, présence…) était refusée au retour du réseau | Elle s'ajoute à ce que le serveur a déjà ; rien n'est retiré | PGlite : 3 rouges → 4 verts | FAIT |
| 2 | « Ich bin vor Ort / Feierabend » sans réseau : le geste échouait | Il attend dans le téléphone, l'écran le dit, il part seul avec la vraie heure | 13 verts PGlite ; à l'écran sans réseau ; l'arrivée au serveur depuis l'app n'est pas montrée (le profil du banc n'a pas d'identifiant serveur) | FAIT, migration à poser |
| 3 | Sans réseau, des écrans restaient vides alors que l'app gardait les données. Tank disait « Keine anstehende Schicht gefunden » : demande impossible | Les lectures se servent de la copie du téléphone | 2 rouges → 2 verts ; image Tank | FAIT |
| 4 | Le bandeau « Kein Netz » cachait le nom de l'écran, « Zurück », la cloche et des messages du chat | L'écran commence sous le bandeau | images Heute, Anträge | FAIT |
| 5 | Le haut des fenêtres (Material « Zurückbringen ») passait sous le bandeau | Même mesure | haut à 0 → 80, bandeau de 80 | FAIT |
| 6 | « Meine Anträge » disait « Eingereicht » pour une demande encore dans le téléphone ; période écrite deux fois | « ⏳ wartet auf Netz », période une fois | test + écran | FAIT |
| 7 | Tank : pareil, la liste disait « eingereicht » | « ⏳ wartet auf Netz », puis « eingereicht » à l'arrivée | écran : sans réseau puis avec | FAIT |
| 8 | Tank : « Diese Schicht wählen » cochait une ligne hors de l'écran | L'écran va à la ligne choisie | image Tank | FAIT |
| 9 | Tank : chiffre illisible sur le badge ; message d'attente dit deux fois | Chiffre blanc ; message raccourci | couleur lue ; 6 verts | FAIT |
| 10 | Un écran dont la feuille de style manque disait « Aktion fehlgeschlagen, Admin informieren » | « Keine Verbindung », et il se répare seul | écran : ancien message → nouveau, puis la page revient seule | FAIT |
| 11 | Un message écrit sans réseau a dit une fois « Ein anderes Gerät war schneller — nicht gespeichert » | Une coupure pendant l'envoi n'est plus prise pour un conflit | **vu une seule fois, jamais reproduit ; le test passe aussi sur l'ancien code** | PAS PROUVÉ |
| 12 | « Quelle fehlt … » reste environ 15 s après le retour du réseau | Chez COORD2 | vu sur les deux versions | MANQUE |
| 13 | Dispo-Faden : le message envoyé n'est pas amené à l'écran, la notification cache le champ | | vu | MANQUE |
| 14 | « Guten Morgen » cache des boutons à l'ouverture ; le titre passe sur deux lignes pendant le chargement | | vu | MANQUE |
| 15 | Feuille Urlaub : étiquettes décalées, jour répété ; Verfügbarkeit en 4 + 3 colonnes | Pour CSS-TELEFON | vu | MANQUE |
| 16 | Le bandeau compte « 2 Änderungen » pour une seule demande | | vu | MANQUE |

**Vérifié, pas de défaut** : photo de Krankmeldung sans réseau (elle attend et arrive) ; coupure de 5 minutes avec messages à 2, 4 et 5 minutes (tous arrivent) ; écrans du Mitarbeiter préchargés pour le hors-réseau.

**Pas encore essayé** : rechargement avec une file pleine, coupure de 8 s, réseau annoncé mais mort, vitesse en 4G et processeur lent, mode sombre, et les gestes Kann nicht, Vorschuss, Tausch, photo LN, Arbeitsunfall, Tag nachmelden, Panne, PSA, Präsenz, Profil/Abrechnungen, cloche.
