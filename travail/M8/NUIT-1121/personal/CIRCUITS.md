# M8.personal — circuits Disposition ↔ travailleurs (nuit 20→21.11)
Mise à jour : 2026-11-21T02:13:51Z. Bases : 5e218490a6, puis 3858760959 pour les lots neufs.

## Lots
| lot | branche @ tête | état |
|---|---|---|
| chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @ 10391eacb7 | RENDU (+ complément hors ligne), VIVANT (ChatFil ouvert par « Alle Funktionen ») |
| vw17-lesefehler-inert | m8/nuit-vw17-lesefehler-inert-1121 @ abcf6c72cf | RENDU (règle du miroir de M6) — lot SEUL, OUI de M3 |
| dokument-angefordert-glocke | m8/nuit-dokument-angefordert-glocke-1121 @ 2a4b6e9469 (base 3858760959) | RENDU, VIVANT |
| dokument-angefordert (complément) | même branche @ 26cd800231 | RENDU : sous clé verwaltung:anforderung_erledigt_1121 AUS |
| anforderung-karte-bleibt | m8/nuit-anforderung-karte-bleibt-1121 @ 9768f54608 (base 3858760959) | RENDU, VIVANT, clé ma:anforderung_karte_bis_dokument_1121 AUS, LAUF 4 entière |
| chat-ruecknahme-glocke (complément) | même branche @ 871521c8b1 | RENDU : sous clé chat:ruecknahme_glocke_1121 AUS (n°7) |
| dok-pruefung-glocke | m8/nuit-dok-pruefung-glocke-1121 @ 06feb43f83 (contient n°29) | RENDU, pris par M6 (n°43, N2), clé verwaltung:pruefung_glocke_erledigt_1121 AUS |
| dok-wiederhergestellt-glocke | m8/nuit-dok-wiederhergestellt-glocke-1121 @ a4b02be053 (empilé sur 06feb43f83) | RENDU, pris par M6 (n°49, N2), clé verwaltung:wiederhergestellt_glocke_1121 AUS |
| vw17 (fusion) | m8/nuit-vw17-lesefehler-inert-1121 @ 8d0067923d (contient a4b02be053) | RENDU ppju, lot SEUL après N2, OUI de M3 attendu |
| mitteilung-loeschen-glocke | m8/nuit-mitteilung-loeschen-glocke-1121 @ 482128f816 | RECTIFIÉ : écran MsgsView NON MONTÉ → à retirer de la file (message jx5w) |
| R9 verwaltung:lesefehler_nicht_planbar | r9-lesefehler/ (24 captures) | ÉCHEC à la base (clé inerte), correctif = lot vw17 |
| R9 abwesenheit:zurueck_frisch | r9-zurueck-frisch/ (14 captures) | PASS |
| ENQUÊTE abwesenheit:zurueck_frisch | message jxb7 | rendue |

## Circuits
| module | circuit | état |
|---|---|---|
| chat | MA écrit (chantier / Abteilung / privé) → cloche Dispo ou collègue → lecture solde la cloche | vérifié sain (portes) |
| chat | MA retire son message (30 min) → cloche du destinataire | défaut → lot chat-ruecknahme-glocke |
| chat | MA corrige son message → la cloche garde l'ancien aperçu | non corrigé (hors lot, décision M6) |
| chat | Dispo écrit (dispoSenden) → cloche MA | portes lues, saines ; ATTENTION : DispoChatFaeden / DispoPosteingang vivent dans le portail mort d'App.jsx l.5810 — le chemin vivant est dispoteam/komm (M8.planung) |
| mitteilungen | MsgsView (Mitteilungen Dispo → MA, 🗑/✎) | écran NON MONTÉ (anfrZiel jamais posé) — constat envoyé |
| mitteilungen | warteschlange.js / useAnfragen (file des Anfragen, montée dans dispoteam/komm/AnfragenTeam.jsx et MitteilungenZentrale) | lu : sain (sources, attente, jour de Berlin ; audits 11.11 et 13.11 visibles) |
| notifications | cloche « Neue Mitteilung » non soldée quand le MA lit le fil Disposition (maTeamB1/DispoFaden.jsx) | non corrigé, passé à M8.planung |
| notifications | balayage aufraeumen.js (familles antrag, beleg-fehlt, schicht-zuweisung, funktionen-bestaetigt) | lu : chat et mitteilung n'y sont pas, d'où les retraits unitaires des lots |
| notifications | lu / non lu, « Alle gelesen » et son retour (repository.js tables.markAlleGelesen, lesemarkierungOffen.js) | lu : sain — un geste = une ligne de journal, le retour ne s'offre que s'il y a un lot |
| notifications | toutes les cloches posées chez un Mitarbeiter par les modules du périmètre (31 émissions relevées) : y a-t-il un retrait quand le fait se défait ? | lu une par une : défauts → lots chat, dokument-angefordert, dok-pruefung, dok-wiederhergestellt ; sains : Antrag supprimé/restauré (même id, remplacée), Rückfrage (retirée avec l'Antrag, antraege/repository.js:204), Schulung, Funktionen |
| verwaltung | réclamation de pièce (dokumentAnfordern) → cloche + carton profil MA → pièce enregistrée | défaut → lot dokument-angefordert-glocke |
| verwaltung | carton « Dokument angefordert » fermé par simple lecture de la cloche (ProfilMaquette.jsx:308) | défaut → lot anforderung-karte-bleibt |
| verwaltung | lecture tombée de state:verwaltung → verdict planbar | défaut (clé inerte) → lot vw17 |
| verwaltung | Schulungen : annonce / annulation / retour (schulungAvis.js, schwesternRaeumen) | lu : sain, l'annulation prévient et range ses cloches |
| verwaltung | contrôle d'une pièce (dokumentPruefen) : refus → cloche MA → verdict repris | défaut → lot dok-pruefung-glocke |
| verwaltung | pièce retirée du dossier → cloche MA → pièce restaurée | défaut → lot dok-wiederhergestellt-glocke |
| verwaltung | échéances (dok-ablauf-ma, ablaufBestand.js, logic.js:537), PSA (cloches au bureau seulement) | lu : sain — les cloches d'échéance périmées sont retirées par lot |
| verwaltung | Einsatz-Freigabe reprise : nouvelle cloche « wird erneut geprüft » (id einsatzfreigabe-zurueck-<id>), l'ancienne « genehmigt » (einsatzfreigabe-ma:<id>) reste à côté | constat mineur, non corrigé (l'homme est prévenu par la seconde) |
| abwesenheit | MA retire sa demande (zurueckziehen) | R9 PASS ; constats M3 : bouton absent du détail Team › Gesendet ; course deletedAt (zeilenSchreiber ne regarde pas deletedAt) à vérifier |
| abwesenheit / antraege | demande → décision → cloche du MA (wirkung.js:293, antraege/repository.js:602/1006) | lu : sain — id déterministe par Antrag, la révision remplace la cloche ; Krankmeldung reprise remplace la cloche critique |
| ma (écran Anträge hérité) | ligne d'un Antrag à 390 px avec « ↩ Antrag zurückziehen » : texte écrasé en colonne d'un caractère | défaut CSS signalé (pour M8.css-mobile), capture r9-zurueck-frisch/an-weg-390-hell.png |
| koordination / todo | Aufgaben, Ziele, Entscheidungen entre profils du bureau (cloches aufgabe:, ziel:, entscheidung:) | survolé : circuits internes au bureau, retrait unitaire présent (koordination/repository.js:129) ; pas lu en détail |
| postfachDomaenen | boîte par domaine (Kraftstoff, Material, Lohn) : logik.js lu en entier | lu : sain (interne au bureau, source muette ≠ zéro) |
| todo | Aufgabe attribuée dans Team (teamAufgabe.js), rappel d'échéance (erinnerungsWaechter.js) | lu : sain ; un Mitarbeiter de chantier ne reçoit pas d'Aufgabe du module (chat seul, voulu) |
| zeitbefund | Sakra signale un absent → cloche « Anwesenheit gemeldet — bitte qualifizieren » → l'Einsatzleitung tranche | DÉFAUT : cloche jamais retirée (repository.js:405, qualifizieren l.425) → DEMANDE 70q5, OUI de M3 attendu, rien écrit |
| zeitbefund | cloche « ist-abweichung:<case> » après validation de l'Ist | même famille, signalé dans 70q5 |
| zeitMeldung | Nachmeldung / Reklamation du MA → Antrag → décision (Dispo / Lohn) | lu : passe par la porte d'Antrag ; constat : « mes demandes » filtrées par NOM (logic.js:113), famille homonyme, signalé |
| lohn (lecture) | bulletin déposé → cloche « Deine Lohnabrechnung ist da » → profil MA | lu : 2 constats → DEMANDE al63 (pastille « neu » jamais allumée : typ lohn_abrechnung émis, lohn_verfuegbar lu ; bulletin supprimé : la cloche reste avec le nom du fichier). OUI de M3 attendus, rien écrit |
| rechte | droit donné à UNE personne (RechteJeKonto.jsx), mot de passe (neuesPasswort.js, zuruecksetzen.js) | lu : sain — le serveur juge, cloche « Recht geändert » neutre |
| konto | nameLeerHinweis.js | lu : sain |
| ma-suche | recherche du MA (MaC2Suche → maSuchTreffer) | lu : sain — ses Schichten (par nom), son matériel, ses Anträge ; aucune donnée d'un autre |
| ma-profil | meineDokumente.js (RPC meine_dokumente) ; carton réclamation | lu ; défaut du carton → lot ci-dessus |
| suche | ziel.js ; clés de droits de la loupe (suche:antraege_recht, ma_privat_nur_stamm, rechnungen_nur_recht) | lu : allumées en prod et staging, rien à signaler |
| stammdaten | le MA change Startpunkt / Telefon (ProfilMaquette updMe → mutiereStammdaten, cloche « Startpunkt geändert ») ; eintritt.js | lu : sain — sa ligne seule, rejouée sur l'état frais, refus dit |
| smart / assistent | actions préparées « avec oui » (assistent/handeln.js, handelnTueren.js) | lu (échantillon) : rien ne part sans le oui, les portes sont celles de l'hôte avec ses droits (darf, hatRecht) ; rien à signaler sur les circuits Dispo ↔ MA |
| koordination | Aufgaben / Ziele / Entscheidungen entre profils du bureau | lu (survol + cloches) : interne au bureau, retraits présents (repository.js:129, KoordinationWaechter) ; une seule émission vers ma: (logic.js:2235) |

Balayage « jour UTC au lieu du jour de Berlin » (toISOString().slice(0,10)) sur tout le périmètre : 20 sites lus, aucun défaut.
Méthode qui a payé : chercher les faits qui se DÉFONT (retrait, suppression, pièce arrivée) et vérifier que la cloche posée à l'aller est retirée ; puis vérifier que l'écran est MONTÉ avant d'écrire le banc.
Harnais navigateur : travail/M8/NUIT-1121/personal/outils-r9/ (LISEZMOI.md).

## Relève 2 — n°145
| module | circuit | état |
|---|---|---|
| verwaltung (Personal) | écran en squelette quand la lecture de state:verwaltung tombe (n°145) | MESURÉ (n145/MESURE.md, banc vert @0635d83a72) ; cause : 3 reprises 1·2·4 s de postgrest-js sur 503/520 ; proposition envoyée à M8, aucun correctif codé |
| lectures GET (client PostgREST) | n°202 : une reprise au lieu de trois | défaut → lot m8/nuit-lese-reprise-1121 @a2f1d1f1de, clé AUS netz:lese_reprise_einmal_1121, RENDU envoyé || écritures (storage / kvEigen) | n°203 : clé technique dans deux erreurs montrées à l'écran | défaut → lot m8/nuit-buero-fehlertext-1121 @2aea02ab51, texte seul, RENDU envoyé |
| bancs | n°204 : banc de mesure n°145 @0635d83a72 au train des bancs | rien à faire (M6) |
| abwesenheit / Team › Gesendet | n°151 : retrait de l'Antrag introuvable dans la coquille actuelle | défaut → lot m8/nuit-antrag-zurueckziehen-1121 @340ea42cd5, clé AUS team:gesendet_zurueckziehen_1121, RENDU envoyé |
| Team › Für dich / Tausch | n°301 : un 403 de team_tausch_lesen faisait dire « Prüfe die Verbindung » | défaut → lot m8/nuit-tausch-403-text-1121 @36069b731b, clé AUS team:tausch_403_text_1121, RENDU envoyé |
| Verwaltung › Einsatz-Freigabe → Mitarbeiter (Glocke) | n°155 : la reprise laissait « freigegeben » à côté de « wird erneut geprüft », et inversement | défaut → lot m8/nuit-einsatzfreigabe-glocke-1121 @ecb874bb20, clé AUS verwaltung:einsatzfreigabe_glocke_1121, RENDU envoyé |
| Einreichen › Krankmeldung (MA) → Anträge / Suche | n°156b : le détail Krank écrit ses dates en ISO, la recherche MA le montrait nu | défaut → lot m8/nuit-krank-datum-de-1121 @dfe35291c2, clé AUS einreichen:krank_datum_de_1121, RENDU envoyé |
| Dateien › Baustellen-Postfach → Einsatzleitung (Glocke) | n°156c : la cloche nommait la Baustelle par semaine · rang | défaut → lot m8/nuit-postfach-baustelle-name-1121 @cea5c28aac, clé AUS dateien:postfach_eingang_baustelle_name, RENDU envoyé |
| Bestätigung › réponse du Mitarbeiter (toasts du n°98) | n°256 : les 4 phrases tutoyaient | SANS CHANGEMENT (règle M3 : écrans MA en « du », les 4 phrases ne sont vues que du Mitarbeiter) ; branche m8/nuit-sie-texte-n98-1121 caduque, à ne pas poser |
| Schwarzes Brett › « gelesen & verstanden ✓ » | n°94 : signature comparée à deux horloges (bureau en avance → pas comptée) | lot m8/nuit-brett-version-signiert-1121 @645ae5452d, clé AUS anschlaege:version_signiert_1121 (version vue), RENDU envoyé |
