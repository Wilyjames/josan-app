# MA-1 · Meine Arbeit : tableau des écrans et des gestes

Lot 1 : `c4/ma-arbeit-1223` @ 7b837fe67ec. **Tête du Mitarbeiter, réunie : `c4/ma-tete-1223b`** (base h96g 309f79cdf0e) ; premier sha 1777595411. Vraie app compilée, monde inventé, 23.12.
Images : `inventaire/ma1/lot1-avant-apres-360.jpg` (avant / après à 360, noms inventés).

**D'où vient la liste :** `scripts/ma-arbeit-1223/inventar.mjs` la calcule depuis le code. Anmeldung : 16 gestes. Heute : 44 gestes, 75 repères. Plan : 50 gestes, 29 repères. Team : 61 gestes, 41 repères. Beaucoup ne se montrent que dans un cas précis : ceux que je n'ai pas vus sont écrits MANQUE plus bas.

**Lecture :** FAIT = ouvert, corrigé s'il le fallait, revu après, et rien ne reste ouvert. MANQUE = il reste ce qui est écrit. « CSS » : chaque écran a été mesuré aux largeurs notées sous le tableau ; tant que CSS-TELEFON n'a pas passé sur ces points, l'écran entier reste MANQUE.
**Personnes :** Schicht aujourd'hui (2), aucune cette semaine, nuit avec Unterkunft, conducteur avec véhicule et Tank, Ersatz, Schicht changée, Teamleiter, compte neuf.

## Écrans

| Écran | Ouvert à 360 | Juste ? | Compréhensible ? | Rapide ? | Console | CSS aux sept largeurs | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|---|---|---|---|
| Anmeldung | 12:09 et 13:25 | oui | oui | 0,5 s | 0 | 320, 390, 414, 768, 1024, 1440 : rien ne déborde ; Impressum, Datenschutz, App installieren font 30 de haut | aucun | images | FAIT |
| Passwort vergessen (P6) | 12:14 et 13:45 | oui avec P6 | oui avec P6 | oui | 0 | sept largeurs, rien ne déborde | P6 (aa630191bed) corrige « nur die Verbindung fehlt » ; **P6 n'est ni dans h96g ni dans la tête** : il se pose avec sa fonction serveur (COORD2) | trois messages relus sur P6 réuni | MANQUE : poser P6 |
| Ouverture (arrive sur Plan) | 11:52 | oui | oui | processeur ×4 : prochaine Schicht à 0,8 s, Plan à 3,1 s | 403 à chaque ouverture → 0 | mesuré | un Mitarbeiter demandait la liste du bureau `bautagebuch_liste` → 43c10c48925 | 27 passages, 0 refus | MANQUE : 3,1 s au lieu de 3 ; premier chargement en 4G environ 9 s |
| Heute | 11:52 | voir défauts 1 à 9 | oui | 2,6 s la première fois, 1,2 à 1,7 s ensuite | 0 | mesuré | défauts 1 à 9 | image et banc | MANQUE : CSS |
| Plan, semaine | 11:52 | voir 6, 10, 11 | oui | 0,3 à 0,4 s | 0 | mesuré | défauts 6, 10, 11 | image et banc | MANQUE : CSS |
| Semaine vide, compte neuf | 12:26 | oui | oui (« KW 52 · keine Einsätze ») | oui | 0 | 320, 360, 390, 414, 768, 1024, 1440 : rien ne déborde | aucun | mesuré, images à 320, 768 et 1440 | FAIT |
| Schicht ouverte | 11:54 | oui | oui | 0,3 s | 0 | 360 | « Treffpunkt » écrit deux fois → b0fb348bb10 | relu | MANQUE : CSS, autres largeurs |
| Nuit après minuit | 12:12 | la Schicht en cours s'appelait « bestätigt » | oui | oui | 0 | 320, 360, 390, 414, 768, 1024, 1440 : rien ne déborde | 11 → b0fb348bb10 ; deux de plus → ad4a85e5b5a | images à 320 et 1440 | FAIT |
| Team | 12:08 | « Alles erledigt » alors que le Plan attend | oui | 0,9 à 1,2 s, puis 0,4 à 0,5 s | 0 | mesuré | 12 → 43c10c48925 | relu | MANQUE : CSS |
| Teamleiter : Heute, Plan, Schicht | 12:26 et 13:20 | la question « Ich komme? » au conducteur ; noté absent, son collègue lisait « Anwesenheit gemeldet » | la partie « Zeiterfassung, mein Team » garde ses mots du bureau : A2 | oui | 0 | mesuré | 13 → 77d34f939b4 ; 16 → f3f041199d5 | image et banc | MANQUE : les mots de la Zeiterfassung (A2) |

**Largeurs mesurées par script** (Heute, Plan, Team) : 320, 390, 414 avec trois personnes ; 360 avec neuf ; 768, 1024, 1440 avec trois. Aucune page plus large que l'écran, 0 erreur. Certaines photos de Heute sont parties trop tôt : ses chiffres CSS sont à refaire. Mode sombre : pas essayé.

## Gestes

« Base » = l'écriture est arrivée dans la base du banc.

| Geste | Essayé à | Ce qui se passe | État |
|---|---|---|---|
| Schicht bestätigen (Plan) | 12:06 | écrit, la pastille baisse | FAIT |
| Wochenplan bestätigen | 12:06 | « Alle offenen Schichten bestätigt ✓ » | FAIT |
| Noch unsicher | 12:06 | « Als unsicher gespeichert » | FAIT |
| Ablehnen, avec raison | 11:54 | écrit ; Heute, Plan et pastille passent de 3 à 2 (avant : 3) ; la carte garde ses heures | FAIT, corrigé |
| Kann nicht (Schicht confirmée) | 11:57 | « Absage gemeldet 06:00 · die Einsatzleitung plant um » reste sur la carte (avant : rien) | FAIT, corrigé |
| Autre semaine : « KW 53: 4 Schichten warten auf deine Antwort » | 11:54 | ouvre la semaine | FAIT, nouveau |
| Demande d'Ersatz : cloche, « Öffnen » | 12:12 | la bonne Schicht s'ouvre avec les trois réponses | FAIT |
| Vor Ort depuis Plan, Heute et Team | 11:54 | les trois écrans disent la même chose (avant : redemandé) | FAIT, corrigé |
| Unterwegs, Feierabend | 11:30 et 12:14 | écrit ; refusé si « Vor Ort » a été posé par le Teamleiter : la phrase dit maintenant quoi toucher | FAIT ; la phrase vérifiée au banc seulement |
| Problem melden, envoyé | 12:12 | « Problem gemeldet — Einsatzleitung & Cockpit sind informiert » | FAIT |
| PSA bestätigen depuis Heute | 12:28 | la bonne partie s'ouvre, écrit, la tâche disparaît | FAIT |
| Message à la Disposition | 12:28 | « Gesendet (Allgemein) » | FAIT |
| Heute : 28 boutons touchés un à un | 12:02 | chacun ouvre quelque chose ; Route part vers la carte (bloquée au banc) | FAIT |
| Team : 22 boutons touchés un à un | 12:08 | chacun ouvre quelque chose | FAIT |
| Fahrt : Ich komme, Kann nicht mitfahren | 13:05 | écrit ; chez le conducteur « kommt mit » disparaît, « … fährt doch nicht mit » le remplace. Aucun droit changé | FAIT, corrigé |
| Wecker laden, Push aufs Handy | 12:06 | fichier chargé ; Push ouvert, pas activé | MANQUE : Push |
| Notfall : Standort senden | 13:19 | « Standort an die Einsatzleitung gesendet », écrit | FAIT |
| Abweichung melden, envoyée | 13:18 | « Abweichung gemeldet. Die Qualitätsstelle sieht sie. », écrit | FAIT |
| Verhinderung, Rückfrage | 13:16 | ouvrent la liste des Anträge et le Team ; l'envoi est chez MA-3 | FAIT pour l'ouverture |
| Erinnerung et « Alle als gelesen » dans la cloche | 13:19 | « ⏱ 2 Std. » posé ; tout lu, avec « zurücknehmen » ; reste après rechargement | FAIT |
| Entzogene Schicht | 13:23 | à la réouverture elle a disparu, le nombre suit (3 → 2). Écran resté ouvert : pas essayé, la banque n'a pas le temps réel | FAIT à la réouverture |
| Schicht changée | 13:43 | Plan et Heute : « 07:00 – 15:00 → 09:00 – 17:00 · Bestätigung bleibt gültig » | FAIT |
| Teamleiter : anwesend / abwesend | 13:14 | écrit, reste après rechargement ; la personne lit « vom Sakra als abwesend gemeldet » | FAIT, corrigé |
| Zeiten erfassen | 13:16 | « Ist-Zeit gespeichert — Einsatzleitung prüft » | FAIT |
| Leistungsnachweis hochladen (Sakra) | 13:36 | « hochgeladen ✓ », avec « entfernen » | FAIT |
| Team : Mein Status, Suche, Archiv, pièce jointe | 13:21 à 13:44 | statut écrit ; la recherche trouve ou dit « Nichts gefunden » ; 23 archivés ouverts ; photo envoyée | FAIT |
| Schicht-Tausch, Sprache | | dans Anträge et Profil : chez MA-3 | chez MA-3 |

## Les défauts

| # | Ce que lisait le Mitarbeiter | Maintenant |
|---|---|---|
| 1 | « Vor Ort » dit dans Plan, et Heute redemande « Ich bin vor Ort » | un seul état pour Heute, Plan et Team |
| 2 | un Nachweis encore valable « ist abgelaufen » | « läuft bald ab » |
| 3 | « Alles unterschrieben » sans aucun document | rien n'est dit |
| 4 | « Treffpunkt: Treffpunkt Musterstadt » | « Treffpunkt: Musterstadt » |
| 5 | « Arbeitsstand: Real festgestellt » | « Aus deinem echten Plan » |
| 6 | une Schicht refusée comptait encore « à confirmer » | elle ne compte plus |
| 7 | « Ich komme? bis heute Abend » pour une voiture de 07:00 | « bis 07:00 » |
| 8 | « 2026-12-23 » dans deux questions | « 23.12.2026 » |
| 9 | une erreur 403 à chaque ouverture | plus aucune |
| 10 | pastille rouge 4 sur Plan, rien à confirmer à l'écran | la semaine et le nombre, à toucher |
| 11 | « Kann nicht » sans trace ; nuit en cours « bestätigt » | trace visible ; « läuft · bestätigt » |
| 12 | Team : « Alles erledigt · Nichts offen für dich » avec 4 réponses en attente | « Alles erledigt im Team · Deine Schichten bestätigst du im Plan. » |
| 13 | le conducteur recevait « Ich komme? » sans bouton pour répondre : tâche sans fin | la question ne va qu'aux passagers |
| 14 | l'après-midi, Heute compte 3 Schichten et le Plan 2 (une Schicht finie non confirmée) | le même nombre à toute heure |
| 15 | « Kann nicht » offert sur une Schicht déjà finie | plus offert |
| 16 | noté absent par le Teamleiter, Heute disait « noch nicht vor Ort gemeldet · Anwesenheit gemeldet » | « vom Sakra als abwesend gemeldet » |
| 17 | le conducteur lisait « Fahrgemeinschaft geändert · 2026-12-24 » sans savoir qui ne vient plus | « … fährt doch nicht mit · 24.12.2026 » |
| 18 | après « Kann nicht », aucun retour possible | « Ich kann doch kommen » : écrit, cloche au bureau, l'ancienne retirée |
| 19 | à 13:15, le Zwilling parlait déjà de demain | la Schicht du jour reste jusqu'à sa vraie fin |
| 20 | un même Nachweis compté deux fois | une fois |
| 21 | « Ich bin vor Ort » dès 09:00 pour une nuit de 22:00 (Heute, Plan, Team, Anträge) | 3 heures avant ; l'heure est dite |
| 22 | **plan pas chargé : « Heute frei », « keine Einsätze », « 0:00 h » à une personne en Schicht** | « Dein Plan konnte gerade nicht geladen werden », le dernier plan connu avec son heure, « Erneut laden » |

## Reste

1. **Teamleiter :** les phrases du bureau dans la Zeiterfassung (« Lohn-Monat », « LNW-Vorbereitung ») : liste donnée à A2.
2. **« Feierabend » sur Heute : fait** (deuxième sha), offert après « Vor Ort » et une fois la Schicht commencée.
3. **« Ich bin vor Ort » : fait** (décision COORD4), offert 3 heures avant le début. Plus tôt, la carte dit « Beginn 22:00 · „Vor Ort“ ab 19:00 ».
4. **Vitesse :** Plan à 3,1 s (processeur ×4) sur h96e ; premier chargement mesuré sur h96g : 20 fichiers, 6,7 Mo compressés. Liste donnée à Z4.
5. **CSS :** les lots de CSS-TELEFON (c648b94e750) sont dans la tête. Aucune page plus large que l'écran à 320, 390, 414, 768, 1024 et 1440 (Heute, Plan, Team, Schicht ouverte). Contrastes et tailles de texte : pas remesurés sur cette tête.
6. **Push :** l'activation n'est pas essayée (pas possible au banc).

## D20 à D23 (MA-RECETTE), 23.12. · `c4/ma-tete-1223b` @ fb899a1099f

| n° | Avant | Après, vu dans l'app à 360 | État |
|---|---|---|---|
| D20 | sans réseau, arrivée = heure du Feierabend, 0 minute | la base reçoit 07:55 puis 16:09 (heure du toucher), 0 refus | FAIT |
| D21 | le Plan s'ouvre en juillet | « Dein Plan konnte gerade nicht geladen werden », dernier plan connu, bouton « Andere Wochen ansehen » | FAIT |
| D22 | confirmées redevenues « offen » | « Antwort nicht geladen », pas de « Ablehnen », pas de pastille sur Plan, Stunden « Nicht gelesen » | FAIT |
| D23 | « Dezember 2026 · abgeschlossen » | rien de clos tant que la clôture n'est pas lue | FAIT |

**En production (128bb9fb1a7), mesuré, même geste que D20 :** pas de 0 minute, mais le Feierabend est refusé au retour du réseau (« erst vor Ort melden ») et retiré de la file sans message ; `ma_checkin_status` reste vide et l'écran montre « ✓ Feierabend 16:09 ». La correction ci-dessus répare les deux. Pas mesuré : l'effet jusqu'à la paie.

Image : `ma1/d21-d22-360.jpg`.

## INFO-STANDARD, mes lignes · `c4/ma-info-1223` @ dd85f431bff (posé sur fb899a1099f, un seul commit, pour la suite)

Réponses comptées sur les sept de l'INFO-STANDARD (Was, Wen, Wann, Warum, Folge, Was tun, Woher).

| Ligne | Avant | Après | Réponses |
|---|---|---|---|
| Plan, semaine suivante | « KW 53: 5 Schichten warten auf deine Antwort » | + « Die erste: Mo. 28.12., 07:00. Ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst. » | 3 → 5 |
| Plan, Ist déclaré | « Ist wird geprüft » | « Einsatzleitung prüft deine Zeit · seit Di. 22.12. » | 1 → 3 |
| Heute, fonction | « 100 SI · A-9001 » | « Du bist Sicherungsposten (100 SI) · Auftrag A-9001 » | mêmes, mais lisibles |
| Schicht, numéros vides | « SAP-NR. — · SHARE-ID — » | Sakra : « fehlt noch » ; Sicherungsposten : la case n'est plus là | 0 → 1 |
| Heute, PSA | « Heute · 8 Punkte » | « Heute vor 07:00 · 8 Punkte · … · sonst fehlt dein Nachweis für diese Schicht » | 2 → 4 |
| Zwilling, pièce qui expire | « sonst fällt deine Schicht am weg » (jour perdu, défaut trouvé en regardant) | « … am Mo 04.01. weg » | 3 → 4 |

Égalité : pastille Plan 5 = « 5 Schichten » sur KW 52 = 5 sur KW 53. Touches : inchangées, une pour aller à KW 53, une pour ouvrir PSA. Aucun débordement à 360 et 390.
Images 390 avant et après : `ma1/info-vor-nach-390.jpg`. **Pas fait :** dix lignes au hasard (six comptées), image 1440, temps d'ouverture. « fehlt noch » dit maintenant qui saisit le numéro (fda4fdc78b3, vu à 320 et 1440).
« fällt … weg » suit encore la Sperre comme avant ; `c2/sperre-1223` change la phrase voisine de `maKette.js` : garder les deux côtés.

## Une source tombe, une par une · 23.12. · `c4/ma-union-1223` @ 15ca5eec40d

Téléphone neuf (mémoire vidée), un Sakra en Schicht à 10:00, 360 px, onze sources coupées l'une après l'autre ; Heute, Plan et Team comparés ligne par ligne à l'écran normal.

| Source coupée | Avant | Maintenant | État |
|---|---|---|---|
| présence (state:anwesen) | « Ich bin vor Ort » offert à quelqu'un déjà noté par l'équipe ; « 0 von 2 » | « Nicht geladen, ob dein Team dich schon „vor Ort“ gemeldet hat. » + « Erneut laden » ; « nicht geladen » | FAIT |
| Fahrgemeinschaft, Unterkunft | la ligne disparaît sans un mot | « Fahrgemeinschaft: nicht geladen » | FAIT |
| Team (points ouverts), Anträge | « Offene Punkte nicht geladen » | inchangé | déjà juste |
| Stammdaten | « Deine Daten konnten nicht geladen werden » | inchangé | déjà juste |
| ma_checkin_status, Termine, Dokumente (coupés ensemble) | Dokumente « noch nicht bekannt » ; la bande « Unterwegs » annonce « Kein Netz » alors que le réseau est là | « Die Dokumente lassen sich gerade nicht lesen, und auf diesem Gerät liegt keine Mappe von heute. » (f94a818cffb) | FAIT à 360 ; Dokumente coupés seuls |
| gros paquet du départ, Aushänge, chats, Ist, cloche | aucun texte faux vu ; le bandeau « Nicht alles geladen » | inchangé | rien à faire vu |

D20 depuis Plan et D22 (« Schichten warten », « Wochenplan bestätigen », compte d'Einsätze) : FAIT, MA-RECETTE BON sur 1d5b303d759.

## Largeurs, reprise du 23.12., 21:10 (tête d65535c8e25, monde inventé, 16:09)

Heute, Plan, Stunden, Team et une Schicht ouverte, pour un Mitarbeiter et un Sakra, à 320, 414, 768, 1024 et 1440 : rien ne déborde, aucun mot coupé (mesuré). Regardé en image pour le Sakra : les cinq écrans à 320, Heute et Plan à 1440, la Schicht à 768 et 1440, Heute à 768.
Un défaut vu : sous « Feierabend », le bouton de message tombait seul, collé à 768. Corrigé dans 5aa0ee07861, revu à 320, 360, 768 (images) et 1440 (mesure), pendant et après la Schicht.
MANQUE encore : ouverture (Z4, voir plus bas), P6, Push, un vrai téléphone.

## Nuit et semaine vide à toutes les largeurs (22:20)

Deux défauts vus à 01:30, corrigés dans ad4a85e5b5a : à 1440, la moitié droite du Plan ouvrait la Schicht de ce soir au lieu de celle qui court ; à 320, « Fahrgemeinschaft: … fährt » sur deux lignes mordait sur la ligne d'après. Revus en image.

## Ouverture, remesurée (22:35, processeur ×4, trois passages, sans la clé de Z4)

Schicht de la coque à 0,9 s ; Plan à 3,3 à 3,7 s (but 3 s) ; processeur normal : 0,3 s et 1,8 s.
Remesuré le 24.12. à 00:00 : 2,5 à 2,9 s sans attente réseau ; avec 150 ms par fichier, 2,9 à 3,6 s (les réglages de build de Z4 ne sont pas mesurés ; détail : prets/MA-1-ARBEIT.md).
**Défaut vu dans les images :** la carte de la Schicht part après 0,8 s. Viennent ensuite un écran blanc « Wird geladen … », puis le logo sombre une deuxième fois, puis le Plan.
Le remède existe chez Z4 : `perf:ma_heute_sofort_1223` (`c4/app-start-tete-1223`) garde la carte devant l'app. Je n'ai rien changé ; pas essayé par moi. À allumer avec sa tête.

## Une lecture manquée n'est pas « rien » (24.12., 05:30)

Joué au banc à 360, monde inventé, appareil sans copie, lectures en panne (503) ; Plan et cloche aussi refusés (403).

| Écran | Avant | Maintenant |
|---|---|---|
| Heute, Plan, Stunden, Team, plan pas lu | « Heute frei », « keine Einsätze », « 0:00 h » | « konnte gerade nicht geladen werden », « Erneut laden », dernier plan connu avec son heure |
| Stunden, confirmations ou heures pas lues | « Noch keine Einsätze », « 0:00 h » | « Deine Stunden konnten gerade nicht geladen werden. Sie sind nicht verloren. » |
| Stunden, Anträge pas lus | « Gutschrift 0:00 h » | « Nicht gelesen », ou « Wird geladen … » en attendant |
| Team, Gesendet et Für dich | « Gesendet · 0 », « Noch nichts gesendet » | la phrase de panne et le bouton, aucun zéro |
| Team, un fil pas encore arrivé | « Noch keine Nachrichten » | « Wird geladen … » |
| Heute, documents de la Schicht | « kein Dokument » | « wurden nicht gelesen » |
| Cloche | déjà juste : attente, puis « konnten nicht geladen werden » | inchangé |
| Nachweise et Schulungen (Profil) | déjà juste | inchangé |

FAIT le 24.12. : une ancienne copie du dossier dit maintenant de quand elle est (23580ae1ba2). Pas essayé : vrai téléphone, vraie base.

### Bureau, le 24.12.

| Écran | Avant | Maintenant |
|---|---|---|
| Personal, lecture refusée | « 0 von 0 Dokumenten vorhanden », « Heute gesperrt: 0 Personen » | « Personal konnte nicht geladen werden » et le bouton |
| Stammdaten refusées | « Keine Mitarbeiter », « keine Aufnahme offen » | « Konnte nicht geladen werden » et le bouton |
| Urlaub, Anträge ou Bürotage pas lus | « Genommen: 0 » | « — » |
| Verbandbuch, PSA-Ausgabe en panne | la phrase, sans bouton | la phrase et « Erneut laden » |
| Verlauf en panne | « 0 Einträge », « Keine Einträge » | « Der Verlauf ist gerade nicht geladen » et le bouton |
| Verlauf, deux appareils ouverts | la ligne de l'autre manquait | elle arrive en 30 s au plus |

MANQUE : Fuhrpark, Unterkunft, Projekte, Lohn, QM (en cours) ; les petits Verlauf dans Lohn, Dokumente et Fahrzeug, pas regardés.
