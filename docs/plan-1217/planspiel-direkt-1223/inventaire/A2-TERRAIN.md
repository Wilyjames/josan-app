# A2-TERRAIN : Durchführung, Zeiten, Tagesbericht, Checkliste, QM, Arbeitsunfall (23.12.2026)

**25 défauts trouvés chez moi, 21 corrigés en 5 lots, 4 restants. 10 signalés à d’autres. Le bloc n'est pas fini : la liste « Pas encore regardé » est en bas.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la production), base 3ad4ba9ac80. « Rouge avant » = le test échoue sur cette base et passe sur `c4/app-a2-terrain-1223`. Images : `compte4/captures/a2/`. Aucun calcul de paie touché.

| # | Défaut | Preuve avant | Correction | État |
|---|---|---|---|---|
| 1 | Durchführung : le motif d'absence s'affichait en code (« nicht_erschienen ») | Vu ; rouge avant | « Nicht erschienen (ohne Abmeldung) » | FAIT, lot 1 |
| 2 | « 8 Schichten genau wie geplant », dont 3 pas encore constatées | Vu ; rouge avant | « 5 » et « 3 Schichten sind noch nicht fertig festgestellt » | FAIT, lot 1 |
| 3 | « ABSCHLUSS — 66.67 % » | Vu ; rouge avant | 66 % | FAIT, lot 1 |
| 4 | Pendant la lecture, ou si elle tombe : des zéros et « Alle offenen bestätigen » | Rouge avant | Ni chiffre ni bouton ; « konnten nicht gelesen werden », « Erneut laden » | FAIT, lot 1 |
| 5 | Zeiterfassung : les jours à venir comptaient comme oubliés | Rouge avant | « kommt noch », boutons gris | FAIT, lot 1 |
| 6 | Bande des écarts : 20 « Abweichungen », dont 8 pour des jours à venir | Vu ; rouge avant | 12 | FAIT, lot 1 |
| 7 | QM : le mot « blitz » à la place du signe | Rouge avant | ⚡ | FAIT, lot 1 |
| 8 | QM : « nicht gelesen » et « nichts offen » se ressemblaient | Rouge avant | Deux phrases | FAIT, lot 1 |
| 9 | QM : « Werkstunden », numéros « AUFGABE 4 5 », longue liste de règles en première vue | Vu | « Arbeitsstunden », numéros retirés, règles sous « Mehr dazu » | FAIT, lot 1 |
| 10 | Präsenz-Kontrolle d'un jour à venir : « noch nicht gemeldet », bouton « anwesend » et champs d'heures offerts | Rouge avant | « kommt noch », sans « anwesend » ni heures ; une absence se note toujours | FAIT, lot 2 |
| 11 | Tagesbericht, Ziele : « 2. Rechnung fehlt / 3. Rechnung fehlt », sans dire où | Vu ; rouge avant | Chantier et jour, aussi dans la ligne reprise dans « Geplant » | FAIT, lot 2 |
| 12 | Unfall au téléphone : deux dates écrites l'une sur l'autre | Vu ; rouge avant | Une seule date | FAIT, lot 3 |
| 13 | Unfall : « Ja / Nein » larges de 14 px | Vu ; rouge avant | Boutons pleine largeur, taille du pouce | FAIT, lot 3 |
| 14 | Unfall : « Choose File · No file chosen », en anglais | Vu ; rouge avant | « Foto hinzufügen · optional » | FAIT, lot 3 |
| 15 | Heute du Mitarbeiter : un refus 403 du Bautagebuch pour chaque ouverture | Vu ; rouge avant | La question n'est plus posée ; ses droits ne changent pas | FAIT, lot 3 |
| 16 | Verbandbuch : les boutons BG se touchaient et recouvraient le champ de date | Vu | Écart entre chaque geste | FAIT, lot 4 (vu, sans test) |
| 17 | Ursachenanalyse : cinq champs « Warum? » identiques | Vu | « 1. Warum? » à « 5. Warum? » | FAIT, lot 4 (vu, sans test) |
| 18 | Zeiterfassung : très longue (17 000 px au bureau, 27 000 au téléphone), état affiché deux fois | Vu | | RESTE |
| 19 | QM : l'âge des Urlaube est « — » pour le profil QM ; la direction voit 176 | Vu | Cause pas prouvée | RESTE |
| 20 | Audit-Kennzahlen : presque tout « nicht gemessen », et « 0 von 0 » | Vu | | RESTE |
| 21 | Unfall : la Baustelle est à taper à la main alors que la Schicht du jour est connue | Vu | Proposer celle du jour (nouveau comportement, donc une clé) | RESTE |
| 22 | Sakra à 360, « mein Team » : trois phrases de bureau en tête | Vu (signalé par MA-2) ; rouge avant | Retirées pour lui ; le bureau les garde | FAIT, lot 5 |
| 23 | Trois listes déroulantes pour trois personnes | Vu ; rouge avant | Cachées sous 6 personnes, pour lui seulement | FAIT, lot 5 |
| 24 | « Vor dem Abschluss zu erfassen 3 » pendant la Schicht | Vu ; rouge avant | « Nach der Schicht zu erfassen » ; le compte ne change pas | FAIT, lot 5 |
| 25 | « Uhrzeit wähl… » coupé | Vu ; rouge avant | « von » et « bis » | FAIT, lot 5 |

**Vérifié, et juste :** déclarer un Arbeitsunfall au téléphone jusqu'au Verbandbuch de la Verwaltung, avec l'alerte BG. Präsenz : « anwesend », « abwesend » avec motif obligatoire, garde à la clôture, une Ist changée passe la carte en « Abweichung gemeldet · +1:30 ». Tagesbericht : Tag, KW, Monat, Jahr, « Tag fertig ». QM : Ursachen et Sofortmaßnahme s'enregistrent.

**Écarté :** « le Verbandbuch vise la mauvaise ligne avec un dossier archivé ». Le serveur ne rend jamais les archivés.

**Pour d'autres :**
- CSS : « RESSORT · 0 MODULE » au-dessus de Tagesbericht · Stand. `ZentraleBand.jsx` est gardé sans retouche par deux bancs (`ressourcen-css-1222`, `v2-revue-1222`) : j'ai essayé, puis retiré. Et une erreur dans la feuille Unfall écrase le bouton « Unfall melden » sur deux lignes.
- P1 / P4 : « Rechnung fehlt » le 23.12. pour une Schicht du 25.12., pas encore faite. À juger.
- SRV1 : 403 `netz_cockpit_teil` pour les profils QM et LN-Bearbeitung au Tagesbericht ; 403 `verbandbuch_lesen` pour QM (déjà corrigé chez vous ? pas dans ma base).
- Zwilling (Z) : « Punkte warten 0 · ruhig » alors que des Schichten attendent, et à côté d'une BG-Anzeige ouverte ; identifiants bruts dans la carte « Organisation ».
- A6 : « blitz » peut aussi s'afficher dans `EntscheidungsSicht.jsx` (112, 255) : lu, pas vu.
- MA-TELEFON : « Bitte bestätige deine Schicht » pour le 24.12. alors que le Plan dit « bestätigt ». À vérifier.

- Zwilling (Z) : dans la QM-Übersicht, « Frist heute: Rechnung fehlt » et « Frist morgen: Rechnung fehlt » ne nomment pas le chantier.

**Vu ensuite (sans correction) :** mode sombre de la Durchführung et de la QM-Übersicht, lisible. Zeiterfassung : « Freigeben » et « Stunden abrechnen » sont gris pour l'Einsatzleitung, avec la raison au survol ; les droits sont ceux d'aujourd'hui.
**À vérifier :** clôturer une Kontrolle une demi-seconde après le dernier « anwesend » affiche encore cette personne comme « noch nicht geprüft », alors que la carte la montre « anwesend » juste après. Vu une fois ; l'avertissement est de trop, rien n'est perdu.

**Pas encore regardé :** Ist « Freigeben » et « Abrechnen » avec le profil Lohn ; clôture d'une Kontrolle jusqu'au bout et réouverture ; Vertretung, Übergabe, Diktat et pièces jointes du Tagesbericht ; Bautagebuch écrit par un Sakra ; Checkliste ; Audit au-delà de l'étape 1 ; clôture d'une Abweichung ; mode sombre des autres écrans ; vitesse.
