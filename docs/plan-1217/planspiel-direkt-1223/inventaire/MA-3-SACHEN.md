# MA-3 · Meine Sachen : tableau des écrans et des gestes

Branche `c4/ma-sachen-1223` @ e64743534d0, construite sur la tête du Mitarbeiter `c4/ma-tete-1223` @ 6e64e5631b2. Les lignes 1 à 35 ont été jouées sur le lot 1 (05e0694e241) ; les lignes 36 à 41 sur la tête réunie. Vraie app compilée, monde inventé, 23.12.
Image avant/après à 360 : `docs/plan-1217/compte4/captures/ma-sachen-1223/lot1-avant-apres-360.jpg` (noms inventés).

**D'où vient la liste :** `scripts/ma-sachen-1223/inventar.mjs` la calcule depuis le code. Profil 41 boutons et 17 champs ; Anträge 44 et 18 ; Tank 41 et 9 ; Fahrzeug 12 et 16 ; Chat 54 et 8 ; Suche 3 et 1 ; Glocke 3 et 0. Les gestes ci-dessous regroupent ces boutons ; un geste absent du tableau vaut MANQUE.
**Lecture :** FAIT = ouvert, corrigé s'il le fallait, revu après, rien ne reste ouvert. MANQUE = il reste ce qui est écrit.
**Personnes :** Schicht aujourd'hui (Enno), aucune cette semaine (Kira), nuit avec Unterkunft (Elif), conducteur avec véhicule et Tank (Linus), compte neuf (Nele).
**Rapide ? :** changement d'onglet à 360, processeur ×4, réseau 9 Mbit/s et 60 ms, trois passages : Stunden 0,3 à 1,8 s ; Team 0,6 s ; Tank 0,3 s ; Anträge 0,2 s ; Profil 0,4 s ; pareil avant et après. **Le démarrage à froid n'est pas mesuré.** Le serveur du banc est local : la vraie base peut être plus lente.
**CSS :** Heute, Plan, Stunden, Team, Tank, Material, Anträge et Profil mesurés à 320, 360 (sombre), 390, 414, 768, 1024, 1440 (clair et sombre) : aucune page trop large. Les défauts de forme sont chez CSS-TELEFON ; tant qu'ils ne sont pas repris, l'écran reste MANQUE.
**Console :** sur la tête réunie, les gestes des lignes 36 à 41 sont sans erreur ; le 403 `bautagebuch_liste` n'y est plus. Reste le 403 à « Zusage zurückziehen » (ligne 27).
**Ordinateur :** à 1024 et 1440 les huit écrans sont ouverts et mesurés, mais les gestes n'y sont pas joués.

## Écrans

| # | Écran | Ouvert à 360 | Juste ? | Compréhensible ? | Rapide ? | Console | CSS sept largeurs | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Profil | oui | oui, après correction | oui | oui | 403 MA-2 | « Mein Fahrzeug » : colonne trop étroite ; Verfügbarkeit 4 + 3 colonnes | voir gestes | image, 1 334 tests | MANQUE : CSS |
| 2 | Anträge | oui | oui, après correction | oui | oui | 403 MA-2 | rien de trop large | Vorschuss et Tausch absents de la liste → une ligne chacun (a14846c274f) | image | MANQUE : gestes à 1024 et 1440 |
| 3 | Tank | oui | oui | oui | oui | 403 MA-2 | « SCHICHT » et « KM » collés à la valeur ; « Nach deinem Plan » touche « Neue Anfrage » | voir gestes | écran | MANQUE : CSS |
| 4 | Team (chat) | oui | oui | oui | oui | 403 MA-2 | micro sombre sur vert sombre | voir gestes | écran | MANQUE : CSS, gestes 30 à 32 |
| 5 | Suche | oui | oui, après correction | oui | oui | propre | rien vu | « Nichts gefunden. » pour Urlaub, Tank, Lohn, Passwort → les écrans se trouvent (a14846c274f) | image, 6 mots cherchés | MANQUE : gestes à 1024 et 1440 |
| 6 | Glocke | oui | oui, après correction | oui | oui | propre | rien vu | voir ligne 24 | écran | MANQUE : « Nicht stören », « Erinnerung » |
| 7 | Menü | oui | oui | « Tutorial » et « Diese Seite erklären » font la même chose | oui | propre | rien vu | remis à COORD4 | écran | MANQUE : décision |

## Gestes

| # | Geste | Juste ? | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|
| 8 | Lohnabrechnung voir, télécharger, fichier absent, jamais celle d'un autre | oui | aucun | écran (voir, fichier absent rejoués après) | FAIT |
| 9 | « Meine Dokumente » | silencieux si la lecture tombe | l'écran le dit | test rouge → vert | MANQUE : panne pas vue à l'écran |
| 10 | Startpunkt, Telefon, Geburtstag, Notfall « Speichern » | sans changement, aucune réponse | « Nichts geändert — es ist schon so gespeichert. » | écran, test rouge → vert | FAIT |
| 11 | Push allumer | « Aktivierung fehlgeschlagen », sans cause | la cause et quoi faire | écran, test | FAIT |
| 12 | Profilfoto mettre, enlever | oui | aucun | écran | FAIT |
| 13 | Passwort changer | oui | aucun | écran | FAIT |
| 14 | Anzeige sombre, A+, « Wie im Haus » | oui | aucun | écran | FAIT |
| 15 | Nachweis envoyer ; en effacer un | oui pour l'envoi | aucun | écran, avant correction | MANQUE : effacer pas essayé |
| 16 | Unterkunft lire, problème signaler | des images à la place des mots | Zeitraum, Adresse, Kontakt, Baustelle | image | FAIT |
| 17 | Panne melden, « Meine Meldungen » | la date manquait | 23.12.2026 | image, test | FAIT |
| 18 | Schaden melden avec photo | oui | deux dates l'une sur l'autre dans « Wann? » (CSS-TELEFON) | écran | MANQUE : CSS |
| 19 | Rückgabe / Protokoll | oui | aucun : sans protocole, la feuille s'ouvre sur « Übergabe », c'est voulu (deux tests le disent) | écran | MANQUE : signature pas jouée |
| 20 | Urlaub | « Bis-Datum liegt vor Von-Datum. » restait après correction | le rouge part | écran, test | FAIT |
| 21 | Krank, avec AU ; retirer | même défaut ; une Krankmeldung retirée demandait encore l'AU | le rouge part ; plus d'AU demandée | écran pour l'envoi et le retrait, test rouge → vert pour l'AU | MANQUE : juste après le retrait, « Eingereicht » reste à côté de « zurückgezogen » ; le banc n'a pas la mise à jour en direct, à revoir sur Staging |
| 22 | Vorschuss | « 1.250,50 » enregistré 1250,5 | jour de la demande ajouté | écran, écriture lue | FAIT |
| 23 | Schicht-Tausch demander | ni Schicht ni collègue dans la liste ; « Choose File » en anglais | les deux sont dits ; bouton allemand | image | FAIT |
| 24 | Tausch répondre | la cloche « deine Zusage fehlt » restait ouverte | elle se ferme avec la réponse (aecb7c4216c) | écran : 1 → vide ; test rouge → vert | FAIT |
| 25 | Tank : demande entière, sans demande (Notfall), corriger | deux boutons presque pareils | « Betrag korrigieren » et « Anfrage korrigieren » | écran | FAIT |
| 26 | Tank : retirer ; Beleg après paiement | retirer : oui, « Grund (freiwillig) (optional) » dit deux fois | « Grund (optional) » | écran, 896 tests | MANQUE : Beleg pas joué |
| 27 | Fahrgemeinschaft « Ich komme », « Doch nicht mitfahren » | oui ; la phrase demandait d'absagen sans bouton pour une Fahrt du bureau | la phrase renvoie au Team | écran | MANQUE : 403 au retrait de la cloche du conducteur (remis à A5) |
| 28 | Erklärung de chaque écran | « Ein Bereich dieser Seite … » | six écrans expliqués | écran, les six visites jusqu'au bout | FAIT |
| 29 | Chat : écrire, envoyer une photo | oui | aucun | écran | FAIT |
| 30 | Chat : voix, réaction, Archiv, « Neue Nachricht » | oui pour Archiv et Neue Nachricht | aucun | écran, avant correction | MANQUE |
| 31 | Unterschriften, Unterweisungen | listes vides vues | aucun | écran | MANQUE : liste pleine |
| 32 | Abmelden | oui | aucun | écran | FAIT |
| 33 | App installieren | seulement sur la page de connexion | aucun | aucune | MANQUE |
| 34 | Sprache | aucun choix de langue dans l'app du Mitarbeiter | aucun | écran | MANQUE : décision |
| 35 | Lectures lentes de `state:unterkunft`, `state:antraege` | non regardé | aucun | aucune | MANQUE |
| 36 | AU nachreichen, après une Krankmeldung sans AU | oui | aucun | écran | FAIT |
| 37 | Urlaub genehmigt : « Änderung beantragen », verkürzen | oui | aucun | écran | FAIT |
| 38 | Push aufs Handy, au Plan | « (kein_schluessel) » | la cause en mots simples | écran, test | FAIT |
| 39 | Kamera du scan | « (NotFoundError) » | code caché au Mitarbeiter, gardé au bureau | écran, test | FAIT |
| 40 | Chat : photo reçue, l'ouvrir en grand | oui | aucun | écran | FAIT |
| 41 | Check-in depuis Anträge | les autres jours sont grisés | aucun | écran ouvert | MANQUE : bouton pas appuyé |

**Compte : 21 FAIT, 20 MANQUE. Le lot n'est pas FINI.**

Pas encore ouverts dans la liste de MA-RECETTE : Gespräch avec dates proposées, Stellungnahme, Erklärung zur Qualität, Beleg Tank ouvert, Sprachnachricht, Umfrage et Termin, Vollbild (ordinateur), installation.
