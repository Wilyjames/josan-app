# A5 · Ce qui ferme chaque sorte de cloche

Lu dans le code de l'app (69db723a635) et dans les migrations, 23.12.2026. « Fermée » veut dire : retirée chez tout le monde parce que l'affaire est réglée. Une cloche seulement lue reste dans la liste.
Les deux premières tables sont vérifiées à la main. La dernière liste vient d'une lecture automatique : elle peut se tromper, à relire avant toute correction.

## Rien ne la fermait, et elle demande quelque chose (fait au lot 12, clé éteinte)

| Sorte | Va à | Ce qui la ferme aujourd'hui | Ce qui la ferme maintenant |
|---|---|---|---|
| Absage d'une Schicht (`ma_absage`) | Einsatzleitung | seulement si la personne supprime son message | **lot 12** : la personne n'est plus sur cette Schicht, elle l'a confirmée après coup, le jour est passé, ou elle supprime son message |
| Problem auf der Baustelle (`ma_problem`) | Einsatzleitung | rien | **lot 12** : la Disposition a répondu à la personne, ou elle supprime son message (aucun dossier « Problem » avec un état n'existe dans l'app) |
| Abwesenheit kollidiert mit Zuweisung (`abwesenheit_konflikt`) | Einsatzleitung et la personne | rien ; elle porte pourtant l'identifiant de la Schicht | **lot 12** : la personne n'est plus au plan ce jour-là, le jour est passé, ou le cas est « entschieden ». Chez la personne : seulement quand le jour est passé, pour qu'elle puisse lire « du musst nicht antreten » |
| AU eingegangen (`au_eingegangen`) | bureau | rien | **lot 12** : la Verwaltung a ouvert la pièce, ou l'Antrag est tranché après son arrivée (aucun geste « AU geprüft » n'existe) |
| Belegverlust zurückgenommen (`kraftstoff_belegverlust`) | la personne (« der Tankbeleg wird wieder erwartet »), pas Kraftstoff comme écrit d'abord | rien | **lot 12** : le Tankbeleg est déposé, ou la perte est de nouveau reconnue |
| QM-Freigabe (`qm_freigabe`) | selon l'étape | rien | **lot 12** : l'étape suivante du même modèle |
| Foto im Baustellen-Postfach (`postfach_eingang`) | Einsatzleitung | rien | **lot 12** : l'Einsatzleitung a ouvert cette Baustelle dans le Postfach |

## Rien ne la ferme, et c'est une simple information

| Sorte | Proposition |
|---|---|
| Réponse au Wochenplan (`zuweisung_status`), 4 232 ouvertes | une « Zusage » n'a rien à demander : dans le résumé du matin. Une « Absage » : comme `ma_absage` |
| Tankfreigabe erteilt (`kraftstoff_freigabe`), 1 341 | résumé du jour, à Kraftstoff seul |
| Unterkunft zugewiesen, geändert, beendet ; Entscheidung (`unterkunft_*`), 923 | chez la personne : fermée par la suivante du même logement ; au bureau : résumé |
| Antrag entschieden, entfallen, gelöscht (`antrag_*`), 302 | fermée quand la personne ouvre son Antrag |
| Statistique (`statistik_*`, sauf Befund et Alarm), 207 | résumé |
| Protocole de véhicule (`fz_protokoll`), 118 | fermée quand la personne a ouvert le protocole |
| Dokument gelöscht, gesendet, unterschrieben (`dokument_*`) | résumé |

Pour ces sortes, une règle suffit : une information n'attend pas de réponse. Le lot 1 de C2-BLOCKADEN (a41696f4a9f) la pose déjà dans le Planspiel ; l'app la connaît (`istOffen`, `notifications/logic.js`).

## Fermée quand l'affaire est réglée

| Sorte | Ce qui la ferme |
|---|---|
| Schicht bestätigen, erinnern | la réponse de la personne, ou un changement de la Schicht |
| Baustelle storniert | la Baustelle reprise |
| Nachricht (Baustelle, Abteilung, groupe, Alle) | le lecteur ouvre le fil, ou l'auteur retire le message |
| Message d'un Mitarbeiter à la Disposition (lot 9, clé éteinte) | le bureau ouvre le fil, ou la personne supprime le message |
| Neuer Antrag, Rückfrage, Tausch | la décision, ou le retrait de l'Antrag |
| AU fehlt | l'AU arrivée (serveur) |
| Dokument läuft ab, Prüfung, Unterlage angefordert | le document renouvelé ou reçu |
| Einsatz-Freigabe | la décision |
| Aufgabe eskaliert, Erinnerung | la tâche finie |
| Tankbeleg fehlt, Mahnung, eingereicht, doppelt | le reçu arrivé, vérifié ou tranché |
| Kraftstoff-Anfrage | la décision |
| LN eingereicht, Klärung, angefordert, abrechenbar | la décision sur le LN |
| Lohn-Freigabe, Klärung, Abzug | la décision |
| Material : Rückgabe, Bestand, Verlust, Prüfung | le retour, le stock remonté, la décision |
| Fahrzeug : TÜV, Führerschein, Versicherung, Anfrage, Bedarf, ohne Übergabe | la date remise à jour, la demande tranchée |
| Fahrgemeinschaft : Fahrer fehlt, Problem, Vorschlag, Absage | un conducteur posé, le problème réglé, la proposition tranchée |
| Unterkunft : Problem, Zahlung, Vertrag, Kapazität, Leerstand, Bedarf, doppeltes Bett | la cause disparue |
| Bewertung, Stellungnahme | la décision, la réponse |
| Ist-Abweichung, Zeitbefund | la décision (clés `zeitbefund:*_glocke_1121`). C2 a vu que l'écart d'heures ne se retire plus depuis le 30.11. : la clé est dans la carte de production, la cause reste à trouver |
| Nachtrag, LV-Alarm, Machbarkeit | la décision, le contrat revenu sous la limite |
| Aushang | l'Aushang retiré |

## Qui fait quoi

C2-BLOCKADEN a annoncé le retrait automatique de neuf sortes : réponses au plan, Tankfreigabe, Unterkunft, Anträge, statistique, protocole, évaluation, Absage, Nachweis reçu. Je n'y touche pas.
Les sept de la première table sont faites au lot 12 (COORD4, 23.12.), clé `glocke:erledigt_sieben_1223` éteinte, fiche `docs/schalter/glocke-erledigt-sieben-1223.md`.
Pour toutes : la cloche doit nommer l'objet (identifiant fixe), sinon rien ne peut la retrouver ; les vieilles cloches de la production ne sont pas touchées sans le oui du Chef.

## À relire : la lecture automatique n'a pas trouvé de fermeture

Sortes déjà jugées plus haut enlevées.

`adresse_pruefen`, `assistent_wache_eingetreten`, `aufgabe_geloescht`, `aufgabe_organisation`, `aufgabe_organisation_ok`, `aufgabe_organisation_zurueckgezogen`, `aufgabe_zugewiesen`, `azk_einstellung`, `azk_korrektur`, `backup_erstellt`, `baustelle_geloescht`, `baustelle_storniert`, `beleg_fehlt`, `bericht_anlage_nachgereicht`, `bericht_gelesen`, `bericht_gemeldet`, `bestaetigung_zurueckgenommen`, `buero_geprueft`, `buero_pruefung`, `checkin_korrigiert`, `dashboards_zurueckgesetzt`, `dokumenttyp_wiederhergestellt`, `dossier_entschieden`, `ersatz_information`, `fahrzeug_entzogen`, `funktionen_bestaetigt`, `kosten_wiederhergestellt`, `kraftstoff_aufrechnung`, `kraftstoff_bewegung_storno`, `kraftstoff_fehlendes_geld`, `kraftstoff_lohnabzug`, `kraftstoff_rueckzahlung`, `krank_aus_durchfuehrung`, `krank_im_urlaub`, `ln_abgelehnt`, `ln_abgelehnt_eskalation`, `ln_akzeptanz_zurueck`, `ln_akzeptiert`, `ln_entkoppelt`, `ln_erwartung_bestaetigt`, `ln_erwartung_zurueckgenommen`, `ln_eskalation`, `ln_kw_geoeffnet`, `ln_kw_geschlossen`, `ln_phase`, `ln_unterwegs_reexamen`, `lohn_kondition`, `lohn_regel`, `lohn_sonderfall`, `material_baustelle_entfallen`, `material_mitgenommen`, `material_nicht_erhalten_zurueckgezogen`, `material_offen_nach_austritt`, `material_storno`, `material_uebergabe_fehlgeschlagen`, `material_verbrauch_abweichend`, `material_verbrauch_zurueckgenommen`, `material_vorschlag_entschieden`, `nachtrag_abrechenbar`, `nachweis_erzeugt`, `plan_import`, `psa_artikel_wiederhergestellt`, `psa_bestellung_wiederhergestellt`, `psa_lieferung_storniert`, `rechnung_bezahlt`, `rechnung_zugeordnet`, `recht_geaendert`, `schicht_aenderung`, `schicht_erfasst`, `schicht_kritisch`, `schicht_nicht_durchgefuehrt`, `schicht_problem`, `schicht_uhrzeit_geaendert`, `schulung_wiederhergestellt`, `tankbeleg_differenz`, `tankbeleg_korrektur`, `tankbeleg_wiederhergestellt`, `tankbeleg_zuordnung_freigegeben`, `urlaub_freigabe`, `urlaub_storniert`, `urlaub_uebertrag_verfall_aufgehoben`, `verfuegbarkeit_anfrage`, `verlauf_richtiggestellt`, `vorschuss`, `vorschuss_abgezogen`, `vorschuss_genehmigt`, `whatsapp_rueckmeldung`, `woerterbuch_entschieden`
