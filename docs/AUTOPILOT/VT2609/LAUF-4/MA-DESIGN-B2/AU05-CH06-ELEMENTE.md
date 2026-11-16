# AU-05 · CH-06 — éléments de la maquette, côté MA

Source : `coord/uebergabe` @ 78c2eecb84, `maquettes/team.html#ma` (groupe `g-unt`, rendu dans Chromium à 390×844) et `maquettes/ma-mitarbeiter-app.html` v22 (`SCHUL`, Profil).
Captures : `maquette-gruppe-liste-390.png`, `maquette-gruppe-fil-390.png`, `maquette-gruppe-info-390.png`. Données : `src/modules/maTabbarB2/demoDaten.js`.

| # | Élément (maquette) | Geste (`data-a`) | Source dans le code | État |
|---|---|---|---|---|
| G1 | Ligne du groupe dans « Chats » : nom, « Gestern », aperçu « Disposition: … », pastille 2 | `w-open=g-unt` | `gruppenServer.meine()` → `team_gruppen_meine` | données OK ; écran MANQUE |
| G2 | En-tête du fil : retour, nom, « Gruppe · 6 Mitglieder », bouton Info | `w-back`, `w-ginfo` | `gruppenServer.lesen(g)` → `team_gruppe_lesen` | données OK ; écran MANQUE |
| G3 | Bandeau « Gruppe der Disposition. Alle Mitglieder sehen diese Nachrichten. » | — | texte fixe | écran MANQUE |
| G4 | Séparateur de jour « GESTERN », ligne système « … erstellt · Unterweisung » | — | `team_gruppe_lesen` (messages + typ) | écran MANQUE |
| G5 | Carte Unterweisung : titre, « Mo. 09.11. », texte, groupe, 16:05, bouton « Gelesen & verstanden » | `w-todo=x44\|Gelesen & verstanden` | `gruppenServer.bestaetigen(id)` → `team_gruppe_bestaetigen` (pglite ⑦) | données OK ; écran MANQUE |
| G6 | Réactions sur un message | `w-rxopen`, `w-emot` | `team_reaktion_setzen` (203100) | hors carte B2 (B1) |
| G7 | Composer : pièce jointe, photo, envoyer | `w-sheet=att`, `w-photo`, `w-go` | `gruppenServer.senden` — **le MA écrit-il dans un groupe Unterweisung ?** | À CONFIRMER (A) |
| G8 | Fiche « Info » : nom, « Gruppe · Unterweisung », « 6 MITGLIEDER », liste (Kürzel, nom, rôle ; « Du » en premier) | `w-sheetx` (fermer) | `team_gruppe_lesen` (mitglieder) | données OK ; écran MANQUE |
| G9 | « Gruppe verlassen » | `w-gleave=g-unt` | **aucune RPC** (grep vide) | MANQUE SERVEUR → étape 4 |
| U1 | Profil · « Meine Unterweisungen & Schulungen » : 4 lignes, « Lesebestätigung offen » + lien « lesen und bestätigen › » vers le groupe | `teamOpen=g-unt` | `team_gruppen_meine_nachweise` ; `GruppenNachweise` non monté (D8) | lecture OK ; écran C1 (Profil) |
| U2 | Après confirmation : cloche « Unterweisung bestätigt · steht jetzt in Meine Nachweise » | `bellAdd` (démo) | cloche : **source à confirmer** (pas de typ `gruppe_bestaetigt` relevé) | À CONFIRMER |
| U3 | Tâche Heute « Unterweisung lesen und bestätigen · bis Di., 10.11. » | `teamOpen` | `team_gruppen_meine_nachweise` (offen) | écran A1 (Heute) |

Questions pour A (une à la fois, par B) : G7 (le MA écrit-il dans un groupe Unterweisung ?), U2 (la cloche existe-t-elle côté serveur ?).
