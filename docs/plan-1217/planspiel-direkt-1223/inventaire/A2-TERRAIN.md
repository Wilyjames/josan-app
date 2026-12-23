# A2-TERRAIN : Durchführung, Zeiten, Tagesbericht, Checkliste, QM, Arbeitsunfall (23.12.2026)

**Depuis : n° 65 à 71 (Rechnung et Quality Manager), le QM est en réception chez C4-ABNAHME-2.** **Bilan d'avant, 23.12., lots 1 à 31 : 64 points. 53 réglés (dont 1 gardé tel quel, voulu), 11 derrière leur clé éteinte (n° 40 en partie seulement), 0 chez d'autres. Journée du Teamleiter : jouée. Image « 1 Person fehlt · 2 unbestätigt » faite à 1440 et 390 (3 prévus, 1 absent, 2 sans réponse ; `l13-person-fehlt-und-unbestaetigt.jpg`). Les 11 points derrière une clé attendent qu'on l'allume. Ce qui n'a pas pu être prouvé ici est en bas.**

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
| 15 | Heute du Mitarbeiter : un refus 403 du Bautagebuch pour chaque ouverture | Vu ; rouge avant | La question n'est plus posée ; ses droits ne changent pas. **Rectifié : le lot 3 ne suffisait pas (mon test employait un profil qui n'existe pas) ; vraiment corrigé au lot 6, vérifié à l'écran** | FAIT, lot 6 |
| 16 | Verbandbuch : les boutons BG se touchaient et recouvraient le champ de date | Vu | Écart entre chaque geste | FAIT, lot 4 (vu, sans test) |
| 17 | Ursachenanalyse : cinq champs « Warum? » identiques | Vu | « 1. Warum? » à « 5. Warum? » | FAIT, lot 4 (vu, sans test) |
| 18 | Zeiterfassung : très longue, état affiché deux fois | Vu | Au bureau, gardé : la pastille porte l'état, la liste à côté ne porte pas de couleur (règle de la maison) ; la longueur est le vrai mois, avec ses filtres et un affichage au défilement. Chez le Sakra, le double est retiré (lot 11) | VOULU / FAIT |
| 19 | QM : l'âge des Urlaube est « — » | Vu | Cause : le serveur cache la date de la demande aux profils sans la vue Anträge (décision du 11.11). Droit inchangé ; l'écran dit « Antragsdatum für dein Profil nicht sichtbar » | FAIT, lot 8 (sans test propre) |
| 20 | Audit-Kennzahlen : « Quelle nicht gelesen » pour des données qui n'existent pas | Vu ; rouge avant | Trois phrases : pas encore saisi dans l'app, pas compté ici, pas lu | FAIT, lot 8 |
| 21 | Unfall : la Baustelle est à taper alors que la Schicht du jour est connue | Vu, clé allumée et éteinte | Bouton « Heute: … », jamais rempli d'office ; clé `arbeitsunfall:baustelle_heute_1223`, ÉTEINTE | LIVRÉ, lot 10 |
| 22 | Sakra à 360, « mein Team » : trois phrases de bureau en tête | Vu (signalé par MA-2) ; rouge avant | Retirées pour lui ; le bureau les garde | FAIT, lot 5 |
| 23 | Trois listes déroulantes pour trois personnes | Vu ; rouge avant | Cachées sous 6 personnes, pour lui seulement | FAIT, lot 5 |
| 24 | « Vor dem Abschluss zu erfassen 3 » pendant la Schicht | Vu ; rouge avant | « Nach der Schicht zu erfassen » ; le compte ne change pas | FAIT, lot 5 |
| 25 | « Uhrzeit wähl… » coupé | Vu ; rouge avant | « von » et « bis » | FAIT, lot 5 |
| 26 | Le Sakra ne trouvait plus le Bautagebuch sur Heute | Vu | Bouton remis sur Heute | FAIT, lot 6 |
| 27 | Bautagebuch au téléphone : la feuille cachait son bouton « Speichern » | Vu | Feuille entière, Wetter qui se replie | FAIT, lot 6 |
| 28 | QM, « Dossier schließen » demandait une exception que le serveur refuse toujours | Vu ; testé | L'écran dit ce qui manque d'abord (Wirksamkeit) | FAIT, lot 7 |
| 29 | Audit : période de 23 jours choisie, « 118 von 118 Tagen » compté, sans explication | Vu ; rouge avant | Le calcul reste (décision du 11.11) ; l'écran dit la période comptée | FAIT, lot 8 |
| 30 | Audit : « 2026-12-23 » dans les phrases et le paquet | Vu ; rouge avant | 23.12.2026 | FAIT, lot 8 |
| 31 | Lohn, « Abrechnen » restait gris tant que le curseur était dans le texte | Vu | Il se libère pendant la frappe | FAIT, lot 9 |
| 32 | Lohn : ce qui manque au formulaire ne se lisait qu'au survol | Vu | Écrit sous le bouton | FAIT, lot 9 |
| 33 | Checkliste : 26 semaines écrites à la suite pour choisir une A-Nummer | Vu | « 13.07.2026 – 08.01.2027 · 130 Einsatztage » | FAIT, lot 9 (vu, sans test) |
| 34 | Checkliste : « Gearbeitete Tage » pour des jours encore à venir | Lu à l'écran | « Einsatztage laut Plan » | FAIT, lot 9 (sans test) |
| 35 | Übergabe : la première note, encore vide, parlait d'« archivieren » | Vu | « Schreib zuerst die Notiz, dann kannst du speichern. » | FAIT, lot 9 |
| 36 | Zeiterfassung du Teamleiter : mots du bureau (demande de MA-1 et COORD4) | Vu | « Anders als geplant », « Abwesend, Grund fehlt », « Stunden für den Lohn », « trägt das Büro ein ». La colonne des heures reste : décision du 18.11 | FAIT, lot 11 |
| 37 | Un onglet du LN-Management ne s'ouvrait pas sans Leistungsnachweis précis (demande de COORD4) | Testé | L'onglet voyage seul, depuis l'app et depuis le Planspiel | FAIT, lot 12 |
| 38 | Lage, 06:00 : une personne malade comptée comme présente et « bestätigt » | Vu | « 1 Person fehlt » ; la nuit d'hier est jugée au jour de son début | FAIT, lot 13 |
| 39 | Lage : un appui sur une Baustelle ouvre le haut du Wochenplan, pas sa carte | Vu | La bonne carte s'ouvre | Clé ÉTEINTE `lage:baustelle_oeffnet_karte_1223`, lot 13 |
| 40 | « Alle offenen als durchgeführt bestätigen » prend un malade reconnu avec les autres, sans le dire | Vu | La boîte et la ligne le nomment. Avec la clé, il reste ouvert et se constate seul | FAIT, lot 14 ; exclusion derrière la clé ÉTEINTE `durchfuehrung:masse_ohne_abwesende_1223` |
| 41 | Même geste : les Schichten refusées ou sans réponse restent sans paie, l'Einsatzleiter ne le sait pas | Vu | La boîte nomme qui, et quel jour | FAIT, lot 14 |
| 42 | Durchführung : « 5 vollständig » et « 24 beendet » sans unité | Vu | « Schichten » en haut, « Einsätze dieser Woche, je Person gezählt » en bas | FAIT, lot 14 |
| 43 | « Tag fertig » sur un jour sans texte : « ✓ Gespeichert », mais le jour reste « offen » | Vu | « Gespeichert, aber der Tag bleibt offen: Schreib noch einen Satz … » | FAIT, lot 15 |
| 44 | Mein Tagesbericht : « Heute ist dir keine Aufgabe zugeordnet » à côté de deux étapes à faire | Vu | La phrase parle du champ du Tagesbericht, plus des tâches | FAIT, lot 15 |
| 45 | Clôturer une Kontrolle : deux questions de suite | Vu | Une seule, qui nomme les non contrôlés et dit ce qui est verrouillé | Clé ÉTEINTE `durchfuehrung:abschluss_eine_frage_1223`, lot 16 |
| 46 | QM-Übersicht : « Gelesen: … nichts offen » alors qu'un Schein expiré est planifié. Le catalogue du Zwilling donne ces cas à d'autres profils | Vu et lu | « 4 Fälle liegen bei anderen Profilen, nicht bei dir. » Le nombre seul, aucun nom | FAIT, lot 17 |
| 47 | Durchführung : l'écran commence par des listes, la cause et la suite ne sont dites nulle part | Vu | Une phrase, puis une ligne par cause, avec les sept réponses et la liste exacte | Clé ÉTEINTE `durchfuehrung:lage_zuerst_1223`, lots 18 et 21 |
| 48 | Zeiterfassung : même défaut | Vu | Même forme ; trois causes au banc, chaque Personentag dans une seule | Clé ÉTEINTE `zeiterfassung:lage_zuerst_1223`, lots 19 et 21 |
| 49 | « Leistungsnachweise öffnen », « anfordern », « Korrektur nachfassen » : la Baustelle n'est pas à l'écran (ABNAHME-3) | Rejoué | Le lien nomme la Baustelle, l'écran LN amène sa carte sous les yeux | FAIT, lot 20 |
| 50 | LN dont le fichier est introuvable : compté comme lu, « Akzeptieren » s'ouvre (MA-TELEFON) | Lu ; après : vu | « Akzeptieren » reste fermé, « Ablehnen » s'ouvre, la ligne dit pourquoi | FAIT, lot 20 |
| 51 | Lage : une Baustelle avec un absent et un non confirmé ne montre que l'absent (RECETTE) | Lu | « 1 Person fehlt · 1 unbestätigt » | FAIT au code, lot 20 ; pas vu en image |
| 52 | « Fehlend » : une Baustelle dont tous les jours ont leur LN accepté compte encore « ohne LN » | Vu (KW 51, Musterstadt) ; 2 tests rouges sur 4 | Tous les jours acceptés : la carte aussi | FAIT, lot 22 |
| 53 | « Akzeptieren » de la carte entière d'une Baustelle ne demande pas d'ouvrir le fichier (la ligne, elle, le demande) | Vu | « Dateien ansehen (0 von 2 gelesen) » ouvre chaque fichier, puis « Akzeptieren » s'ouvre. Tranché par COORD4 | Clé ÉTEINTE `ln:box_datei_zuerst_1223`, lot 27 |
| 54 | QM-Übersicht : « nichts offen » alors qu'une Abweichung attend son évaluation | Vu : 0 même après 90 s | Ce que l'écran a lu lui-même se montre dès l'ouverture | FAIT, lot 23 |
| 55 | QM-Übersicht : pas de première vue qui dise quoi faire | Vu | Une phrase, puis une ligne par cause (7 au banc) | Clé ÉTEINTE `qm:lage_zuerst_1223`, lot 23 |
| 56 | Verbandbuch : l'accident dont la décision BG manque n'est pas mis devant | Vu | Une phrase, puis au plus deux lignes, la Frist de trois jours en tête, sans détail de santé | Clé ÉTEINTE `arbeitsunfall:lage_zuerst_1223`, lot 24 |
| 57 | Tagesbericht : les jours oubliés ne se voient que jour par jour dans la semaine ; ceux de la semaine passée, seulement en changeant de vue | Vu | Une phrase, une ligne pour les jours manquants (chacun s'ouvre), une par Ablauf-Schritt | Clé ÉTEINTE `tagesbericht:lage_zuerst_1223`, lot 25 |
| 58 | QM : « Nachweis läuft ab » et « Pflicht vor Einsatz » montrent les deux mêmes personnes, donc deux lignes pour une cause, et le total les compte deux fois | Vu : 14 cas | 12 cas : même personne, même Nachweis, même jour = un cas, rouge gardé, les deux phrases dites. À l'écran QM seulement, la file du Zwilling est intacte (conseil de SRV2) | FAIT, lot 29 |
| 59 | Zeiterfassung et Verbandbuch, première vue (mes lots 19 et 24) : « freigeben · dran: Einsatzleitung », alors qu'elle n'en a pas le droit ; « dran: Verwaltung », alors que Lohn le peut aussi | Vu, Teamleiter et Einsatzleitung à 18:00 | « dran: Lohnbuchhaltung oder LN-Management » ; sans le droit, la ligne propose « Öffnen und ansehen » ; « Verwaltung oder Lohn » | FAIT, lot 26 |
| 60 | Zwilling : fermer une semaine du Postfach sans savoir s'il reste des LN ouverts (COORD2). La porte refuse bien et rien n'est écrit, mais le Zwilling annonce « fait » ; de même pour les six autres gestes du Postfach et leurs retours | Test rouge, avec la vraie porte ; clé `vernetzung:wirkung_ln_1217` allumée en production | Un refus est un échec, avec sa raison | FAIT, branche à part `c4/ln-kw-schliessen-1223` @ baa97e17981 |
| 61 | LN : une carte avec un LN refusé et rien de neuf laisse « Akzeptieren » ouvert : le jour refusé serait accepté sans nouveau LN. (Correction : j'avais écrit « tous refusés » ; la carte vue, KW 52, Probeheim, a un LN accepté et un refusé.) | Vu | Fermé, avec le nombre vrai : « Alle abgelehnt, neuer Leistungsnachweis fehlt » (tranché par COORD4) ou « 1 abgelehnt, … » (ajouté par moi) | Clé ÉTEINTE `ln:box_datei_zuerst_1223`, lot 28 |
| 62 | Zwilling : Dossiers, Wörterbuch et Faden archivieren annoncent aussi « fait » après un refus | 2 tests rouges | Un refus est un échec, avec sa raison ; un Faden déjà archivé reste un succès | FAIT, branche à part `c4/zwilling-nein-1223` @ d28437ab09d |
| 63 | Cockpit du Teamleiter : « Jetzt zuerst : Abwesenheit ungeklärt · Jetzt öffnen », alors qu'il ne décide pas des absences | Vu ; rouge avant | Cockpit, « Heute zuerst », « Deine Aufgaben » et « Ziele des Tages » : son travail d'abord. L'absence reste visible, avec « entscheidet: Einsatzleitung oder Geschäftsführung ». Droits inchangés ; même règle pour tout profil qui voit les absences sans les écrire | FAIT, lot 31 |
| 64 | Teamleiter, « Nachweis öffnen » (Mein Zwilling, clé `zwilling:nach_planspiel_1223`) : le Wochenplan file tout en bas, la Baustelle est 1700 px plus haut (vu par ABNAHME-3) | Vu : -1651 px à 390, -1106 px à 1440 ; rouge avant | Le nom de la personne, affiché avant la Baustelle, retenait la page. Le mot le plus précis gagne maintenant dès qu'il arrive : la Baustelle est à 442 px (390) et 482 px (1440) du haut | FAIT, lot 30 |
| 65 | « Rechnung fehlt » ne dit pas quelle semaine | Vu ; rouge avant | Les semaines sont nommées | FAIT, `c4/h98-rechnung-1223` @ c6ba7a3a31e |
| 66 | « 5 Leistungsnachweise dieser Woche fehlen · Do 24.12. » : la date était l'échéance, pas un jour qui manque | Vu ; rouge avant | La ligne dit l'échéance comme une échéance | FAIT, même branche |
| 67 | Quality Manager : pas d'écran qui réponde à « Läuft alles so, wie es soll? » (ordre du Chef, 18:59) | Vu : 882 mots à 360 | Une réponse en une phrase, cinq lignes, le reste fermé dessous : 147 mots ; mêmes cas dans la QM-Übersicht, « Mein digitaler Zwilling » et la ville | Clé ÉTEINTE `qm:lage_zuerst_1223`, `c4/qm-1223` |
| 68 | La bande « ZWILLING · QM : Punkte warten 0 · ruhig » au-dessus de dizaines de cas | Vu | Sous la clé, la bande se tait sur cet écran | FAIT, même clé |
| 69 | Le nom d'un document médical sortait chez le QM et entrait dans le registre (ABNAHME-2) | Rouge avant | « Ein Nachweis », garde commune de Z0 ; dans le registre, pour tous les profils | FAIT, même branche |
| 70 | La feuille « Bei … nachfassen? » n'avait pas de fond (LOTS-VILLE) ; la feuille « Abweichung » s'ouvrait trop bas à 360 | Vu | Les deux se lisent, la seconde dit ce qu'il reste à choisir | FAIT, même branche |
| 71 | Kontrollen et Audit : l'app comptait toutes les semaines, la ville 12 | Vu : 117 et 62 Schicht-Tage pour la même Baustelle | La même fenêtre, et « Seit KW … » écrit | FAIT, même branche |

**Au téléphone (390) :** Einsatzleiter, sept écrans, et QM, cinq : rien ne déborde. Les avertissements du oui en lot ont leur paragraphe. Au bureau, joués aussi : répondre à un message, clôturer une Kontrolle. « Plan senden » : la boîte dit que tous l'ont déjà reçu, donc l'envoi n'a pas été joué.
**Tranché par COORD4 (23.12.) :** la QM garde le nombre ; la liste seulement avec ses droits d'aujourd'hui. Aucun droit changé.
**Pour d'autres :** Z : Tagesbericht de la QM, « Alle messbaren Ziele erreicht » au-dessus de « LN fehlt · 3 Fälle ». S5 : « LN fehlt · 3 » ouvre l'onglet « Zu prüfen », pas « Fehlend » (6).

**Une journée de l'Einsatzleiter, 23.12., 06:00 → 18:00, à 1440 (réserve) :** joués jusqu'au bout : Lage, Krankmeldung confirmée, Ersatz (étape 1 « erledigt »), Durchführung en lot, « Situation bestätigen », Mein Tagesbericht jusqu'à « ✓ Büro ». Ouverts seulement : Bestätigungen, messages, Wochenplan du soir. Pas joué : envoyer le plan.
**Transmis :** à A1, la feuille « Ersatz vorbereiten » (choix non marqué, bouton suivant sous 11 noms, mots techniques) et « 5/5 bestätigt » pour un malade ; à S5, « Tagesplan öffnen » qui ouvre le Wochenplan, « Frist heute: Rechnung fehlt » qui ramène à la Lage, « 0 unbesetzte Schichten » contre « Schicht ohne Besetzung 4 ».
**Retiré de mes notes :** « le message rouge présent deux fois » venait de mon script.

**Vérifié, et juste :** déclarer un Arbeitsunfall au téléphone jusqu'au Verbandbuch de la Verwaltung, avec l'alerte BG. Präsenz : « anwesend », « abwesend » avec motif obligatoire, garde à la clôture, une Ist changée passe la carte en « Abweichung gemeldet · +1:30 ». Tagesbericht : Tag, KW, Monat, Jahr, « Tag fertig ». QM : Ursachen et Sofortmaßnahme s'enregistrent.

**Écarté :** « le Verbandbuch vise la mauvaise ligne avec un dossier archivé ». Le serveur ne rend jamais les archivés.

**Pour d'autres :**
- CSS : « RESSORT · 0 MODULE » au-dessus de Tagesbericht · Stand. `ZentraleBand.jsx` est gardé sans retouche par deux bancs (`ressourcen-css-1222`, `v2-revue-1222`) : j'ai essayé, puis retiré. Et une erreur dans la feuille Unfall écrase le bouton « Unfall melden » sur deux lignes.
- P1 / P4 : « Rechnung fehlt » le 23.12. pour une Schicht du 25.12., pas encore faite. À juger.
- SRV1 : 403 `netz_cockpit_teil` pour les profils QM et LN-Bearbeitung au Tagesbericht ; 403 `verbandbuch_lesen` pour QM (déjà corrigé chez vous ? pas dans ma base).
- Zwilling (Z) : « Punkte warten 0 · ruhig » alors que des Schichten attendent, et à côté d'une BG-Anzeige ouverte ; identifiants bruts dans la carte « Organisation ».
- A6 : « blitz » peut aussi s'afficher dans `EntscheidungsSicht.jsx` (112, 255) : lu, pas vu.
- MA-TELEFON : « Bitte bestätige deine Schicht » pour le 24.12. alors que le Plan dit « bestätigt ». À vérifier.

- A5 : à l'ouverture de la Durchführung par la direction, l'état des cloches est relu 5 fois (`state:notifstatus`).
- CSS-BUERO / A1 : deux bancs rouges dans la base du 23.12 matin, pas de moi : `ma-optionen-1219`, `audit-g2/g2-app-quelle` (à relire sur la nouvelle tête).
- Zwilling (Z) : dans la QM-Übersicht, « Frist heute: Rechnung fehlt » et « Frist morgen: Rechnung fehlt » ne nomment pas le chantier.

**Journée d'un Teamleiter (mêmes personnes, 06:00 à 18:00 ; Cockpit à 06:00, 12:00, 18:00 à 390 et à 12:00 à 1440 ; gestes à 1440) :** Cockpit, Chat, Durchführung, confirmation en lot, clôture d'une Kontrolle, Zeiterfassung, Abweichungen, Tagesbericht : les gestes s'enregistrent, les nombres de mes premières vues sont ceux de leurs listes à 09:00 et 18:00. Trouvé : n° 59. La QM-Übersicht n'est pas dans ses droits, il voit « Abweichungen » ; un lien direct vers elle le laisse où il est, sans un mot (App, pour A1). À l'ouverture du Tagesbericht, le serveur refuse une lecture du Netz (403) : voulu, rien de faux à l'écran. Annonce d'un malade et échange du matin, essayés ensuite à 06:20 et 06:30 : il n'en a pas le droit. Le Wochenplan lui dit « Nur Lesen », et la Krankmeldung nomme qui décide (Einsatzleitung, Geschäftsführung, Administrator). Aucun droit changé.

**Vu ensuite (sans correction) :** mode sombre de la Durchführung et de la QM-Übersicht, lisible. Zeiterfassung : « Freigeben » et « Stunden abrechnen » sont gris pour l'Einsatzleitung, avec la raison au survol ; les droits sont ceux d'aujourd'hui.
**Regardé ensuite, et juste :** Lohn : « Freigeben » et « Stunden abrechnen » jusqu'à l'enregistrement ; Kontrolle : clôture, puis réouverture avec motif ; Abwesenheit, Vertretung et Übergabe-Notiz enregistrées ; Diktat sans micro et pièce d'un type interdit : message clair ; Checkliste : Akte créée, un point coché, Entwurf déposé ; Abweichung de l'évaluation à la clôture ; Audit : les six étapes ; Bautagebuch du Sakra visible au bureau.
**Vitesse (machine d'essai, réseau local, app déjà ouverte) :** Durchführung 1,3 s la première fois, 0,4 s ensuite ; Lohn-Monat 2,9 s puis 0,9 s ; Tagesbericht 0,9 s ; Audit 0,4 s ; Baustellen-Postfach 1,3 s. Rien à corriger dans mon bloc.
**Pas revu :** « noch nicht geprüft » juste après un « anwesend » suivi d'une clôture : essayé de nouveau, ne se reproduit pas.
**Pas prouvable ici :** l'envoi d'une vraie pièce jointe (la machine d'essai n'a pas de dépôt de fichiers ; l'échec est dit clairement) ; un vrai téléphone ; la vraie base.
