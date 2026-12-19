# Annexe 2 — les 814 lignes `**Rückweg**` ajoutées aux fiches du compte 1 (patch 03)

Chaque ligne est la COPIE mot pour mot d'une phrase déjà écrite dans la fiche (numéro de ligne d'origine, avant le patch). Rien n'est reformulé.
Règle de choix (première trouvée, hors blocs de code) : **R0** une ligne qui commence par « Rückweg / Retour / Retour en arrière / Zurück / Rollback » suivi de « : » ; **R1** une phrase qui commence par AUS / clé absente / Schlüssel fehlt et dit l'effet (identique, inchangé, à l'octet, wie heute, rien, nichts…) ; **R2** une phrase « retour : … », « Inverse : … » ou un chemin `rollback/…_inverse.sql`.
La ligne est placée après le paragraphe (ou la liste, ou le tableau) qui contient la phrase. `ETAT-CIBLE.md` (document d'ensemble, pas une fiche de clé) est laissé tel quel.

Répartition : R0 258 · R1 426 · R2 130.

| # | Fiche | l. | Règle | Ligne ajoutée (après « **Rückweg** : ») |
|---|-------|----|-------|------|
| 1 | `abschluss-durchfuehrung-pflicht.md` | 20 | R2 | `… value — — '{"abschluss.durchfuehrung_pflicht":"an"}'::jsonb …` ; retour : `value - 'abschluss.durchfuehrung_pflicht'`. |
| 2 | `abschluss-erzwungen-mit-notiz.md` | 22 | R2 | `… value — — '{"abschluss.erzwungen_mit_notiz":"an"}'::jsonb …` ; retour : `value - 'abschluss.erzwungen_mit_notiz'`. |
| 3 | `abschluss-laufender-monat-zu.md` | 22 | R2 | `… value — — '{"abschluss.laufender_monat_zu":"an"}'::jsonb …` ; retour : `value - 'abschluss.laufender_monat_zu'`. |
| 4 | `abschluss-lohnkosten-beim-abschluss.md` | 10 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — Der Monatsabschluss ist wie heute. |
| 5 | `abschluss-monat-veraendert-hinweis.md` | 19 | R1 | AUS** — rien : aucune relecture de plus — l'app d'aujourd'hui, **octet pour octet** |
| 6 | `abwesenheit-aenderung-nach-genehmigung.md` | 10 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute. |
| 7 | `abwesenheit-au-fehlt-server-1130.md` | 16 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : `au_fehlt_server_ticken` liest nichts und schreibt nichts (`{"lauf":"aus"}`). |
| 8 | `abwesenheit-entscheid-glocke-weg-1130.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 9 | `abwesenheit-rueckzug-glocke-1130.md` | 12 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 10 | `abwesenheit-waechter-nicht-beim-lesen-1121.md` | 31 | R0 | Zurück : `update public.app_config set value = value - 'abwesenheit:waechter_nicht_beim_lesen_1121' where key = 'read_from';` |
| 11 | `abwesenheit-zurueck-ehrlich.md` | 4 | R1 | AUS :** `abwesenheitTor.zurueckziehen` comme la base : sur un refus non nommé de l'écrivain, le retour porte `antrag: neu` (storniert) alors que rien n'est écrit. |
| 12 | `abwesenheit-zurueckziehen-maid-1122.md` | 24 | R0 | Retour en arrière : `value - 'abwesenheit:zurueckziehen_maid_1122'`. |
| 13 | `anforderungen-antwort-vor-ort.md` | 23 | R2 | `… value — — '{"anforderungen.antwort_vor_ort":"an"}'::jsonb …` ; retour : `value - 'anforderungen.antwort_vor_ort'`. |
| 14 | `anforderungen-austritt-filter.md` | 20 | R2 | `… value — — '{"anforderungen.austritt_filter":"an"}'::jsonb …` ; retour : `value - 'anforderungen.austritt_filter'`. |
| 15 | `anmeldung-speicher_voll_raeumen.md` | 13 | R1 | AUS (défaut)** : l'adaptateur ne retire RIEN et laisse remonter le refus du navigateur — exactement comme s'il n'était pas là. |
| 16 | `anschlaege-anforderung-aus-aushang-1130.md` | 8 | R1 | AUS : kein Knopf, nichts ändert sich. |
| 17 | `anschlaege-anforderung-schliessen-1130.md` | 8 | R1 | AUS : nichts wird gelesen oder geschrieben. |
| 18 | `anschlaege-nur-besetzte-rollen.md` | 5 | R1 | AUS = la prod d'aujourd'hui, au bit près (`besetzteRollen` rend `null`, la boucle des rôles est inchangée). |
| 19 | `anschlaege-version-signiert-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Unterschrift ist ein ISO-Zeitstempel. |
| 20 | `antraege-gespraech-teamleiter.md` | 53 | R0 | Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement). |
| 21 | `antraege-gespraech-termin-1130.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte ; nichts wird geladen. |
| 22 | `antraege-gespraech-termin-2-1201.md` | 11 | R1 | AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 23 | `antraege-gespraech-termin-3-1201.md` | 22 | R0 | Zurück.** `update public.app_config set value = value - 'antraege:gespraech_termin_3_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000200_gespraech_termin_3_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an` ; rend les trois portes de 20261130235100 à l'octet ; retire les quatre fonctions neuves. À jouer avant l'inverse de 20261130235100. |
| 24 | `antraege-gespraech-termin-ma-1130.md` | 11 | R1 | AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 25 | `antraege-motiv-nur-entscheider.md` | 7 | R1 | AUS (défaut, clé absente) : chaque lecture et chaque écriture de `state:antraege` comme avant, à l'octet (banc ⓪ : comparé à la lecture faite AVANT de jouer la migration, pour les 15 profils, avec et sans « eigene »). |
| 26 | `antraege-ohne-maid-name-eindeutig-1122.md` | 4 | R2 | Inverse : `supabase/rollback/20261122140000_hf_antraege_ohne_maid_name_eindeutig_inverse.sql`. |
| 27 | `antraege-sonstige-tabelle-garde.md` | 4 | R1 | AUS** (défaut, absente ou toute autre valeur que `ein`) : la prod, octet pour octet — le déclencheur sort à sa première instruction et rend la ligne inchangée. |
| 28 | `antraege-vorschuss-storno-gleicher-monat.md` | 10 | R1 | AUS (Standard, kein Eintrag) : wie heute — die Rücknahme verschiebt die Fälligkeit auf den 15. des Folgemonats ; der korrigierte Abzug im Monat M wird abgelehnt (« fällig erst im Lohn M+1 »), er geht erst einen Monat später. |
| 29 | `app-fix-tranche1-1208.md` | 54 | R0 | Retour en arrière : ```sql update public.app_config set value = value - 'app:fix_tranche1_1208' where key = 'read_from'; ``` |
| 30 | `app-fix-tranche3-1208.md` | 44 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — l'app d'avant : chaque site garde sa branche d'hier (`ft3()?neu:alt`, `alt` = le texte de la base). |
| 31 | `app-fix-tranche4-1208.md` | 53 | R0 | Zurück (der Schlüssel bleibt der Rückweg): ```sql update public.app_config set value = value - 'app:fix_tranche4_1208' where key='read_from'; |
| 32 | `app-state-datei-waise-eng.md` | 18 | R1 | Sous AUS, il ne fait rien (sa première ligne lit l'interrupteur). |
| 33 | `app-state-fileindex-dispo-eng.md` | 57 | R1 | `app_state_eigen_schreiben` sous AUS, par une session Dispo : même code 42501 qu'aujourd'hui (message différent : « ne s'écrit pas ainsi » au lieu de « n'a pas de part »). |
| 34 | `arbeitsunfall-foto.md` | 13 | R1 | AUS, c'est l'écran du 12.11 **octet pour octet** : le repli décidé par M1 après l'audit FAUTE-ARBEITSUNFALL-01 reste en vigueur tant que la clé est éteinte. |
| 35 | `assets-ohne-luecke.md` | 19 | R1 | `"aus"` (défaut) : comme avant. |
| 36 | `assistent-verfuegbarkeit-antwort-glocke-1130.md` | 28 | R0 | retour : `value - 'assistent:verfuegbarkeit_antwort_glocke_1130'`. |
| 37 | `assistent-verfuegbarkeit-fenster-1130.md` | 22 | R0 | retour : `value - 'assistent:verfuegbarkeit_fenster_1130'`. |
| 38 | `audit-kennzahlen-schirm.md` | 22 | R1 | fehlt (Standard) — **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| 39 | `audit-nk-abschluss-ma.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : wie heute, Byte für Byte — kein neues Feld, keine neue Glocke. |
| 40 | `audit-parcours-gefuehrt.md` | 9 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert, Karte unlesbar):** die Audit-Mappe von heute, unverändert (Titelfeld, vier Abschnitte). |
| 41 | `auth-konto-ohne-akte-hinweis.md` | 19 | R1 | AUS** — rien : le texte nu d'aujourd'hui, **octet pour octet**, et aucune entrée nulle part |
| 42 | `auth-ma-sitzung-id.md` | 13 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : die Akte wird über den Namen gefunden. |
| 43 | `auth-passwort-zehn.md` | 10 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : mindestens 6 Zeichen, Meldung « Passwort: mindestens 6 Zeichen ». |
| 44 | `autopilot-geld-1214.md` | 5 | R1 | L'une ou l'autre AUS = l'app d'aujourd'hui, bit pour bit. |
| 45 | `autopilot-komm-1214.md` | 58 | R1 | AUS** (l'une des deux clés ≠ "an") : le tic rend `{"an": false}` sans rien lire ni écrire ; l'écran `{"an": false}`. |
| 46 | `autopilot-planung-1214.md` | 11 | R1 | Les deux AUS = l'app d'aujourd'hui, à l'octet. |
| 47 | `autopilot-res-1214.md` | 4 | R0 | autopilot:res_1214 (oder zwilling:autopilot_1214) auf AUS, oder die Stufe des Bereichs „res“ unter 4 (S112 schon unter 1) — sofort die App von heute. |
| 48 | `autopilot-verw-1214.md` | 6 | R1 | Les deux AUS = l'app d'aujourd'hui, bit pour bit. |
| 49 | `berliner-tag.md` | 16 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — `server_heute()` = `current_date`: genau wie heute. |
| 50 | `bestaetigung-abgelehnt-ohne-ersatz-1130.md` | 4 | R0 | Rollback : `supabase/rollback/20261130101000_l1_abgelehnt_ohne_ersatz_inverse.sql`. Banc : `src/__tests__/l1-plan-1130/v2-abgelehnt-ohne-ersatz-pglite.test.js`. |
| 51 | `bestaetigung-erfassen-nach-conf2-1118.md` | 24 | R0 | Retour en arrière : supprimer l'entrée. |
| 52 | `bestaetigung-erinnern-glocke-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « ⏰ Alle erinnern » (Bestätigungen › Unbestätigt-Board) schreibt je erreichbarem Mitarbeiter eine App-Mitteilung und erhöht die Stufe — **keine Glocke**. |
| 53 | `bestaetigung-gehalten-chatzeile-1121.md` | 26 | R0 | Retour en arrière : supprimer l'entrée. |
| 54 | `bestaetigung-gehalten-glocke-erledigt-1121.md` | 28 | R0 | Retour en arrière : supprimer l'entrée (les soldes retenus sur un appareil ne sont alors plus rejoués). |
| 55 | `bestaetigung-gehalten-verlauf-1121.md` | 30 | R0 | Retour en arrière : supprimer l'entrée. |
| 56 | `bestaetigung-gehalten-woche-glocke-1121.md` | 27 | R0 | Retour en arrière : supprimer l'entrée. |
| 57 | `bestaetigung-kollision-gehalten-1121.md` | 31 | R0 | Retour en arrière : supprimer l'entrée. |
| 58 | `bestaetigung-plan-tor-1121.md` | 25 | R0 | Retour en arrière : supprimer l'entrée. |
| 59 | `bestaetigung-planungsfaelle-alle-1130.md` | 8 | R1 | AUS : nichts wird gelesen, das Board ist wie bisher. |
| 60 | `bestaetigung-planungsfall-erinnerung-1130.md` | 6 | R1 | État livré** ÉTEINT (clé absente) : le job tourne à vide (`{lauf:"aus"}`), rien n'est écrit. |
| 61 | `bestaetigung-schicht-ohne-ende-1201.md` | 17 | R0 | Zurück.** `update public.app_config set value = value - 'bestaetigung:schicht_ohne_ende_1201' where key = 'read_from';` |
| 62 | `bestaetigung-stellvertretend-nur-app.md` | 14 | R1 | AUS — tout porteur de `plan.write` que la garde g6 laisse passer (les planificateurs `plan.anlegen` : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter) — aujourd'hui |
| 63 | `bestaetigung-woche-ablehnung.md` | 12 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten byte-gleich wie bisher. |
| 64 | `bestaetigung-woche-nur-gezeigt-1213.md` | 19 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten byte-gleich wie bisher. |
| 65 | `bestaetigung-zellname-fiche-1121.md` | 24 | R0 | Retour en arrière : supprimer l'entrée (les réponses écrites sous la fiche restent en base, plus lues). |
| 66 | `bestaetigung-zuruecknehmen-refus-bleibt-1121.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Wocheneintrag wird ganz gelöscht. |
| 67 | `boot-auto-neu-laden.md` | 18 | R1 | AUS (défaut) : l'écran et son bouton, à l'identique. |
| 68 | `buero-datev-vermerk-monat.md` | 20 | R2 | `… value — — '{"buero:datev_vermerk_monat":"an"}'::jsonb …` ; retour : `value - 'buero:datev_vermerk_monat'`. |
| 69 | `buero-monat-uebernehmen-sammel.md` | 20 | R2 | `… value — — '{"buero:monat_uebernehmen_sammel":"an"}'::jsonb …` ; retour : `value - 'buero:monat_uebernehmen_sammel'`. |
| 70 | `business-bg-unfallanzeige-frist-1213.md` | 10 | R0 | Retour** : `read_from["business:bg_unfallanzeige_frist_1213"]` ≠ « an » ; inverse `supabase/rollback/20261213200200_n3_bg_frist_inverse.sql` (refuse tant que la clé est AN). |
| 71 | `business-fz-panne-werkstatt-1213.md` | 11 | R0 | Retour** : la clé ≠ « an ». Sans migration ; les véhicules déjà en `werkstatt` y restent jusqu'à un changement à la main ou à la clôture de leur panne. |
| 72 | `business-fz-tuev-sortie-1213.md` | 12 | R0 | Retour** : la clé ≠ « an ». Inverse `supabase/rollback/20261213200400_n3_fz_tuev_sortie_inverse.sql` : il retire le job et la fonction, ne rouvre et n'efface aucune cloche, et refuse tant que la clé est AN. |
| 73 | `business-ln-kw-fehlt-alle-modi-1213.md` | 19 | R0 | Retour** : la clé ≠ « an ». Inverse `supabase/rollback/20261213200600_n3_ln_kw_fehlt_alle_inverse.sql` : il retire le job et les fonctions, n'efface ni ne rouvre aucune cloche, et refuse tant que la clé est AN. |
| 74 | `business-lv-alarm-server-1213.md` | 10 | R0 | Retour** : `read_from["business:lv_alarm_server_1213"]` ≠ « an ». |
| 75 | `business-lv-verbrauch-alarm-1213.md` | 14 | R0 | Retour** : `read_from["business:lv_verbrauch_alarm_1213"]` ≠ « an ». |
| 76 | `business-nachweis-abgelaufen-sperre-1213.md` | 12 | R0 | Retour** : la clé ≠ « an ». Aucune migration. |
| 77 | `business-rechnung-fehlt-alle-wochen-1213.md` | 11 | R0 | Retour** : `read_from["business:rechnung_fehlt_alle_wochen_1213"]` ≠ « an ». |
| 78 | `business-rechnung-ueberfaellig-1213.md` | 11 | R0 | Retour** : `read_from["business:rechnung_ueberfaellig_1213"]` ≠ « an ». |
| 79 | `business-stunden-ohne-lv-position-1213.md` | 14 | R0 | Retour** : la clé ≠ « an ». Aucune migration. |
| 80 | `c15-e19-01-chat-abteilung-schreiben.md` | 10 | R1 | AUS (défaut, `scharf = false`) : mot pour mot comme aujourd'hui (banc ① : chaque lecture et écriture = celles d'avant la migration, à l'octet, 15 profils + MA + un compte à deux profils). |
| 81 | `chantier-foto-eigen.md` | 18 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : jedes Dispo-Profil jedes Bild ; der Mitarbeiter nur seines. |
| 82 | `chantier-ln-anfrage-empfaenger.md` | 16 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : wer `ln.select` hat (master, chefin, teamleiter, statistiker, lnb, qm). |
| 83 | `chantier-ln-gf-pruefen.md` | 16 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `ln.bearbeiten` (Administrator, LN-Manager). |
| 84 | `chantier-spiegel-fest.md` | 14 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : jedes Profil mit dem Recht (10 bzw. 15 Dispo-Profile) — auch Löschen und Fälschen des Archivs. |
| 85 | `chantier-spiegel-lesen-wie-kv.md` | 11 | R1 | Tafel — AUS (**Standard**) = heute — `"an"` |
| 86 | `chat-abteilung-gesten-eigene.md` | 14 | R1 | AUS (défaut) : rien ne change. |
| 87 | `chat-alle-entfernen-leitung.md` | 25 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : die Geste wird NICHT angeboten, und der Schirm ändert sich um kein Zeichen. |
| 88 | `chat-bearbeitung-glocke-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: korrigiert jemand seine Nachricht (✎, 30-Minuten-Fenster), zeigt die Blase den neuen Text, die Glocke « Neue Nachricht: … » aber weiter die ALTE Vorschau. |
| 89 | `chat-glueckwunsch-selbst-1119.md` | 27 | R0 | Retour : `value - 'chat:glueckwunsch_selbst_1119'`. |
| 90 | `chat-nebendaten.md` | 13 | R1 | Schalter AUS (Standard, kein Eintrag): die Funktion prüft Recht und Paare, ändert nichts, antwortet `{aus: true}`. |
| 91 | `chat-ruecknahme-glocke-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Rücknahme ruft `raeumeNachrichtGlocken` nicht auf, keine Glocke wird gelesen oder angefasst. |
| 92 | `chat-tabellen-schutz.md` | 15 | R1 | Fehlt → AUS (Standard): wie bisher. |
| 93 | `chat-teamchat-id-drossel.md` | 13 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : `neueGruppenNachrichtId()` rendet `"g_" + <Zeit in 36> + "_" + <acht Zeichen>` — die Form von heute, Zeichen für Zeichen. |
| 94 | `cockpit-metier.md` | 21 | R1 | fehlt (Standard) — **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| 95 | `concept-ablaeufe-v2-1216.md` | 4 | R0 | Retour en arrière : clé absente ou différente de "an" → le Planspiel lit la v2 d'aujourd'hui (`profilVerteilungV2.json`) à l'octet. Le banc ⑤ compare la sortie complète de `quellenFuer` avec et sans la clé. La clé n'a d'effet que là où `concept:planspiel_1215` est « an », puisque sans Planspiel aucun lecteur ne tourne. |
| 96 | `concept-band-premium-reste-1214.md` | 20 | R1 | AUS** (absente, toute autre valeur, carte illisible) : la bande premium d'aujourd'hui, à l'octet (md5 de la scène relevé sur 46145857ee, banc ①), et rien ne part de la bande premium. |
| 97 | `concept-dispo-nach-stunden-1214.md` | 4 | R0 | clé absente ou ≠ "an" → Dispoteam › Anfragen d'aujourd'hui, au caractère près (banc ①). |
| 98 | `concept-impakt-vor-speichern-1214.md` | 4 | R0 | clé absente ou ≠ "an" → rien rendu, rien calculé (banc ①). |
| 99 | `concept-jumeau-ablaeufe-1216.md` | 4 | R0 | Retour (Rückweg)** : clé absente ou différente de "an" → chaque lecteur du jumeau reçoit de la porte l'ancien catalogue (`profilVerteilungV2.json`, le même objet) et aucun signal de plus : l'app est identique à l'octet (banc « fonctions » `src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js`, partie AUS). |
| 100 | `concept-kette-im-leitstand-1214.md` | 4 | R0 | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; HTML comparé, maillons 5, 7 et un maillon qui perd des heures ouverts). |
| 101 | `concept-konto-ohne-akte-1214.md` | 3 | R1 | Geliefert AUS** — AUS = der Leitstand von gestern, aufs Byte (nichts wird gelesen, kein Aufruf). |
| 102 | `concept-leitstand-kette-reste-1214.md` | 4 | R0 | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ①). |
| 103 | `concept-lv-waechter-1214.md` | 7 | R1 | AUS** : l'app d'hier à l'octet. |
| 104 | `concept-plan-unterkunft-1214.md` | 20 | R0 | Retour** : clé absente ou ≠ « an » → l'écran d'hier ; rien n'est écrit, rien à défaire. |
| 105 | `concept-planspiel-1215.md` | 4 | R0 | clé absente ou ≠ "an" → « Mein Zwilling » d'aujourd'hui, au caractère près (banc ①, HTML comparé ; navigateur : aucun onglet, aucun style posé, aucune variable de la ville). |
| 106 | `concept-signale-v2-1216.md` | 4 | R0 | Retour (Rückweg)** : clé absente ou différente de "an" → l'app est identique à l'octet (banc ⑥ et ⑧ de `src/modules/signale1216/__tests__/signalPlan-1216.test.js`, qui compare la sortie complète de `quellenFuer` avec et sans la clé). Côté serveur, les migrations SIGNALE sont inertes tant que la clé n'est pas « an », et chacune a son inverse dans `supabase/rollback/`. |
| 107 | `concept-v2-ausfuehrung-1216.md` | 6 | R0 | clé absente ou ≠ "an" → les portes de `src/modules/v2/ausfuehrung/tore.js` rendent `aus` pour toute opération ; aucun écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 108 | `concept-v2-autonomie-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/autonomie/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `autonomie/__tests__/zulaessigkeit.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 109 | `concept-v2-dossier-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/dossier/` ; aucun écran n'importe ce module (banc de pureté `dossier/__tests__/reinheit.test.js`), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 110 | `concept-v2-l0-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/l0/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `l0/__tests__/messung.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 111 | `concept-v2-personal-1216.md` | 6 | R0 | clé absente ou ≠ "an" → les quatre entrées de `src/modules/v2/personal/index.js` rendent `null` ; aucun écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 112 | `concept-v2-propagation-1216.md` | 25 | R0 | Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_propagation_1216"] = "aus"`) ; rien n'a été écrit, rien n'est à défaire. Retrait complet : supprimer `src/modules/v2/propagation/` et `src/modules/v2/recette/`. |
| 113 | `concept-v2-resilienz-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/resilienz/` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 114 | `concept-v2-ressourcen-1216.md` | 27 | R0 | Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_ressourcen_1216"] = "aus"`) ; aucune donnée n'a été écrite, il n'y a rien à défaire. Retrait complet : supprimer `src/modules/v2/ressourcen/`. |
| 115 | `concept-v2-szenario-1216.md` | 6 | R0 | clé absente ou ≠ "an" → les 21 entrées de `src/modules/v2/szenario/index.js` rendent `null` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 116 | `concept-v2-zeit-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/zeit/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `zeit/__tests__/zeit.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 117 | `concept-v2-ziel-1216.md` | 6 | R0 | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/ziel/` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 118 | `concept-verhalten-rest-1214.md` | 16 | R1 | Clé AUS : codiert faux et la phrase d'hier, au caractère près. |
| 119 | `concept-vernetzung-1217.md` | 16 | R0 | Retour en arrière** : clé absente → rien ne change. La migration s'enlève par son inverse (deux `drop function`). |
| 120 | `concept-zeitbefund-ln-1214.md` | 23 | R0 | Retour** : clé absente ou ≠ « an » → la file et la boucle d'hier ; rien n'est écrit, rien à défaire. |
| 121 | `concept-ziel-hebel-klick-1214.md` | 6 | R0 | Schlüssel auf AUS — sofort die Karte von gestern (die Hebel wieder als stille Markierungen); nichts zurückzuspielen. |
| 122 | `d2-runbook.md` | 24 | R2 | Das ist richtig und kein Grund zum Rückweg. |
| 123 | `dateien-postfach-eingang-baustelle-name.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der durchgereichte Name wird nicht benutzt, die Glocke nennt Woche und Rang. |
| 124 | `datum-streng.md` | 26 | R0 | Retour : rebuild sans la variable et redéployer. Ce qui a été enregistré pendant EIN ne revient pas tout seul. |
| 125 | `db-pflichten.md` | 23 | R1 | Altzeile « RE ohne LN » (unter AUS entstanden) : andere Felder ändern, Woche unverändert neu schreiben — geht — geht (nicht angefasst, gezählt) |
| 126 | `demo-werksreset-uk-probleme-1122.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 127 | `diag-fehler-zaehler.md` | 18 | R1 | Le serveur répond `{zaehler: "aus"}` et n'écrit rien. |
| 128 | `dispo-g-projektnr-1211.md` | 8 | R1 | AUS : l'import d'hier, octet pour octet (banc : mêmes sorties que 6568faac3b sur les deux classeurs du dépôt et sur l'onglet synthétique, `sid` aléatoires masquées). |
| 129 | `dispo-import-alias-aus-daten.md` | 62 | R0 | `an` auf `false` setzen oder die Zeile entfernen → AUS → die Konstanten, Wort für Wort. |
| 130 | `dispoteam-glocke-hintergrund-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: `senden` wartet auf die Glocke(n) an die Konten der Empfänger, `reagieren` auf `sende` / `zurueckziehenAlle`. |
| 131 | `doku-fix-gros2-1208.md` | 50 | R1 | AUS (absent, Standard, Prod) : les quatre écrans rendent l'app d'avant octet pour octet (banc `src/__tests__/m3-fix-gros2-1208/aus-md5.test.jsx`, mêmes md5 sur b27562e58a et sur la branche). |
| 132 | `dokumente-archiv-nachholen.md` | 35 | R2 | Elle ne rattrape pas l'arriéré : les 529 versions déjà dépassées partent par le passage de lot existant (`dokumente_vorversionen_auslagern`, comme `prod-4s-1` du 31.10, avec sa sauvegarde et son `rueckweg`) — geste de déploiement, pas de code. |
| 133 | `dokumente-ketten-filter-vorher.md` | 94 | R0 | Rollback** : couper l'interrupteur (§4) suffit, puisqu'AUS = 431340. Sinon, rejouer la fonction de 431340. |
| 134 | `dokumente-ma-beteiligt-schluessel.md` | 79 | R0 | Retour : inchangé (l'interrupteur). La pose reste CONDITIONNELLE (§ en tête). |
| 135 | `dokumente-work-mem-1216.md` | 16 | R2 | `supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql` (`RESET work_mem`, mêmes fonctions). |
| 136 | `duplikat-nach-speichern.md` | 30 | R0 | Retour : rebuild sans la variable et redéployer. |
| 137 | `durchfuehrung-abschluss-pruefung.md` | 22 | R2 | `… value — — '{"durchfuehrung.abschluss_pruefung":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.abschluss_pruefung'`. |
| 138 | `durchfuehrung-befehl-ueberschreibungen.md` | 21 | R2 | `… value — — '{"durchfuehrung.befehl_ueberschreibungen":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.befehl_ueberschreibungen'`. |
| 139 | `durchfuehrung-haken-mit-grund.md` | 20 | R2 | `… value — — '{"durchfuehrung.haken_mit_grund":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.haken_mit_grund'`. |
| 140 | `durchfuehrung-kontrolle-cadenas.md` | 25 | R0 | Retour : `update public.app_config set value = value - 'durchfuehrung.kontrolle_cadenas' where key='read_from'`. |
| 141 | `durchfuehrung-krank-zurueck-melden.md` | 3 | R1 | AUS par défaut** : tout reste comme aujourd'hui. |
| 142 | `durchfuehrung-masse-gesehen.md` | 21 | R2 | `… value — — '{"durchfuehrung.masse_gesehen":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.masse_gesehen'`. |
| 143 | `durchfuehrung-plan-tor-1121.md` | 24 | R0 | Retour en arrière : supprimer l'entrée. |
| 144 | `durchfuehrung-wiederoeffnen-mit-grund.md` | 24 | R2 | `… value — — '{"durchfuehrung.wiederoeffnen_mit_grund":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.wiederoeffnen_mit_grund'`. |
| 145 | `eigen-eintrag-chats-autor.md` | 30 | R0 | Zurück : `update public.app_config set value = value - 'eigen_eintrag.chats_autor' where key = 'read_from';` — sofort. Rollback der Migration : `drop trigger if exists trg_18_fuelreq_chats_garde on public.app_state; drop function if exists public.app_state_fuelreq_chats_garde(); drop function if exists public.fuelreq_chats_garde_an();` |
| 146 | `eigen-eintrag.md` | 17 | R1 | Schalter AUS (Standard, kein Eintrag): die neue Tür ruft die alte, unverändert. |
| 147 | `eigen-lesen-viele.md` | 12 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — wie heute: unter 16 kB der alte Weg. |
| 148 | `einladung-ms-1203.md` | 31 | R0 | Schalter aus (sofort Supabase/Brevo wie heute). |
| 149 | `einreichen-krank-datum-de-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 150 | `einsatzsteuerung-avis-eine-pro-woche-1204.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 151 | `einsatzsteuerung-avis-nur-offen-1128.md` | 8 | R1 | absente / autre — l'app d'aujourd'hui : la cloche « Neue Schicht zugewiesen — N Schichten, bitte bestätigen » posée par « Plan senden » porte toutes les Schichten de l'homme, déjà confirmées comprises ; rien n'est lu en plus |
| 152 | `einsatzsteuerung-entfernt-wieder-senden-1121.md` | 24 | R0 | Retour en arrière : supprimer l'entrée. |
| 153 | `entscheidungen-nur_recht.md` | 12 | R1 | Schalter AUS (Standard, kein Eintrag): die Liste wie bisher. |
| 154 | `entscheidungen-quelle-label.md` | 11 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 155 | `f2-gruppe8-lohn-buero.md` | 100 | R2 | Ein anderes Bild ist ein BEFUND: STOPP und Rückweg. |
| 156 | `f2.md` | 12 | R2 | # — Gruppe (Domänen D) — Vorbedingung (nur lesend) — 1 · Spiegel — 2 · Form — 3 · Lesen — Rückweg (jederzeit) — erwartete Parität |
| 157 | `fahrgemeinschaft-adresse-gilt-ab.md` | 25 | R1 | AUS** — `ma.start`, le champ courant, quel que soit le jour — la ligne d'avant, mot pour mot. |
| 158 | `fahrgemeinschaft-handfahrten-ma.md` | 11 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 159 | `fahrgemeinschaft-plaetze-deckel.md` | 10 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 160 | `fahrgemeinschaft-register-recht.md` | 23 | R0 | Zurück: Wert entfernen — sofort wieder heute. Kein gespeicherter Wert ändert sich. |
| 161 | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | 10 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 162 | `fahrzeug-notiz-eng.md` | 44 | R2 | ```sql update public.app_config set value = value — — '{"fuhrpark:fahrzeug_notiz_eng":"an"}'::jsonb where key = 'read_from' returning value->>'fuhrpark:fahrzeug_notiz_eng' as v; -- AN update public.app_config set value = value - 'fuhrpark:fahrzeug_notiz_eng' where key = 'read_from'; -- retour : grant select on fahrzeuge to authenticated ``` Sonde après chaque geste : `relacl` de fahrzeuge. |
| 163 | `fix-abschluss-ln-dokumente-1213.md` | 11 | R0 | Retour** : `read_from["fix:abschluss_ln_dokumente_1213"]` ≠ « an ». |
| 164 | `fix-eine-abwesenheit-1217.md` | 4 | R0 | clé AUS → `zwilling_konto_abwesend` et `tagesbericht_abwesend_am` rendent ce que rendaient leurs corps d'avant (banc ①) ; |
| 165 | `fix-glocke-prioritaet-zusage-au-1213.md` | 10 | R0 | Retour** : `read_from["fix:glocke_prioritaet_zusage_au_1213"]` ≠ « an » ; inverse `supabase/rollback/20261213200300_n3_au_prioritaet_inverse.sql`. |
| 166 | `fix-kein-falscher-null-1213.md` | 30 | R0 | Retour** : `read_from` sans la clé. Aucune migration. |
| 167 | `fix-ks-glocken-badge-1213.md` | 14 | R0 | Retour** : `read_from["fix:ks_glocken_badge_1213"]` ≠ « an ». Inverse `supabase/rollback/20261213200500_n3_ks_badge_inverse.sql` : il rend les deux corps d'origine à l'octet et refuse tant que la clé est AN. |
| 168 | `fix-leser-akteur-1218.md` | 11 | R1 | AUS** (absente, ≠ « an ») : comme aujourd'hui — acteur inconnu, l'appel part au même tour. |
| 169 | `fix-ma-suche-ersatz-1218.md` | 20 | R0 | Retour** : clé AUS (aucun état serveur). |
| 170 | `fix-material-gsmr-1218.md` | 25 | R0 | Retour** : clé AUS (aucun état serveur). |
| 171 | `fix-netz-lesen-ohne-stamm-1213.md` | 18 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 172 | `fix-nur-hauptprofil-1213.md` | 71 | R0 | Retour** : `read_from` sans la clé ; inverse serveur (remet les corps d'hier, ferme les deux portes neuves, n'efface rien) : `supabase/rollback/20261213121300_zwilling_nur_hauptprofil_inverse.sql`. |
| 173 | `fix-planungspanel-1218.md` | 33 | R0 | Retour** : clé AUS (aucun état serveur). |
| 174 | `fix-profile-alle-1217.md` | 4 | R0 | clé AUS → `profileZeile()` rend "" et la phrase sous le titre de « Mein digitaler Zwilling » est celle d'hier, à l'octet (banc ①). Aucune migration. |
| 175 | `fix-profile-sicht-1216.md` | 24 | R2 | Inverse SQL : `supabase/rollback/20261217200000_fix_profile_sicht_inverse.sql` (corps d'avant à l'octet, la fonction de clé reste, inerte ; aucun DROP, aucune donnée). |
| 176 | `fix-rechnung-bezahlt-eine-quelle-1213.md` | 13 | R0 | Retour** : `read_from["fix:rechnung_bezahlt_eine_quelle_1213"]` ≠ « an » ; inverse SQL `supabase/rollback/20261213200100_netz_n3_rechnung_eine_quelle_inverse.sql`. |
| 177 | `fix-refus-vorab-1218.md` | 30 | R0 | Retour** : clé AUS (aucun état serveur). |
| 178 | `fix-stundenkette-wahrheit-1213.md` | 29 | R0 | Retour** : `read_from` sans la clé. Aucune migration. |
| 179 | `fix-traeger-profil-1217.md` | 4 | R0 | clé AUS → `zwilling_profil_traeger_setzen` et `zwilling_traeger_lesen` se comportent comme hier (la lecture est identique au caractère, banc ①). Inverse SQL : `supabase/rollback/20261217200200_fix_traeger_profil_inverse.sql` (les deux corps de 20261213121300 à l'octet, fonctions du lot retirées, aucune ligne touchée). |
| 180 | `fix-unterkunft-lesen-1217.md` | 4 | R0 | clé AUS → `fix_unterkunft_1217_gesperrt()` rend faux et les policies restrictives `fix_g7_lesen` laissent tout passer (la lecture d'hier, banc ①). Inverse SQL : `supabase/rollback/20261217200300_fix_unterkunft_lesen_inverse.sql` (policies et fonctions retirées). Aucun droit n'est retiré de `role_permissions`, aucune ligne touchée. |
| 181 | `fix-vertretung-recht-1217.md` | 4 | R0 | clé AUS → `rollen_von` rend, pour chaque compte, ce que rendait le corps de 20261031123730 (c14) (banc ①) ; une ligne du journal ne donne alors aucun droit ; |
| 182 | `fix-vertretung-vorschlag-1217.md` | 4 | R0 | clé AUS → `zwilling_vertretung_vorschlag_anwenden()` n'écrit rien (réponse `angewendet: false`). Une fois appliquée, l'inverse `supabase/rollback/20261217200100_fix_vertretung_vorschlag_inverse.sql` remet à vide chaque ligne écrite par la proposition et que personne n'a changée (aucun DELETE) ; la Leitung peut aussi changer chaque ligne dans l'écran Verteilung. |
| 183 | `fix-wochenplan-gleichzeitig-1218.md` | 29 | R0 | Retour en arrière (AUS) : `value - 'fix:wochenplan_gleichzeitig_1218'`. |
| 184 | `flotte-fuelwk-treffpunkt.md` | 22 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — genau wie heute: Basisadresse des Blocks, Verbrauch ungeprüft (leer → 0 l, 0 €). |
| 185 | `fuhrpark-abzug-glocke-zurueck-1121.md` | 10 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 186 | `fuhrpark-adac-frist-1204.md` | 26 | R2 | Inverse** : `supabase/rollback/20261204200120_fuhrpark_adac_frist_inverse.sql` (rend le corps de 20261129901500 à l'octet). |
| 187 | `fuhrpark-audit-fix-1208.md` | 9 | R1 | Point — AUS (écran d'hier) — AN |
| 188 | `fuhrpark-bussgeld-abzug.md` | 29 | R0 | Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm und die heutige Lohnrechnung. |
| 189 | `fuhrpark-d3-16-1123.md` | 16 | R0 | Retour : `value - 'fuhrpark:d3_16_1123'`. |
| 190 | `fuhrpark-fiche-fassung.md` | 5 | R1 | EIN und AUS) und `src/__tests__/verw-c-konflikt/verw-c-08-pr-ein.test.js` (der Bank von chef-profils-2, unverändert, unter EIN: vorher rot, danach grün). |
| 191 | `fuhrpark-fuehrerschein-60-server-1204.md` | 22 | R2 | Inverse** : `supabase/rollback/20261204200110_fuhrpark_fuehrerschein_60_server_inverse.sql`. |
| 192 | `fuhrpark-fuehrerschein-d2-1204.md` | 26 | R1 | Clé AUS : `t15Gruppen` et `drahtKatalogT15` rendent le MÊME objet (banc t15-draht ①) : appels et catalogue d'hier. |
| 193 | `fuhrpark-fuehrerschein-nur-lesen.md` | 10 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 194 | `fuhrpark-fuehrerschein-tl-el.md` | 19 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — Lesematrix und Dispo-Spec von `state:fuhrpark` sind genau die heutigen (in `fuhrpark_fs_vorher` gesichert). |
| 195 | `fuhrpark-fz04-tuev-grenzen.md` | 20 | R1 | AUS : comme avant), `ba05-tagestakt.test.js`. |
| 196 | `fuhrpark-gf11-reparatur-freigabe.md` | 26 | R1 | AUS : le cycle d'aujourd'hui). |
| 197 | `fuhrpark-glocke-lot2-1205.md` | 22 | R1 | Éteindre la clé (AUS = hier à l'octet). |
| 198 | `fuhrpark-glocke-lot3-1205.md` | 18 | R1 | Éteindre la clé (AUS = hier à l'octet). |
| 199 | `fuhrpark-rf2-archiv.md` | 12 | R1 | fehlt / `aus` / jeder andere Wert → AUS (Standard) : R-F2 Wort für Wort wie heute. |
| 200 | `fuhrpark-schaden-handfahrt-zaehlt-1121.md` | 13 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. „Schaden / Unfall melden“ kennt als genutztes Fahrzeug: zugewiesen, Zuordnung, Protokoll, bestätigte Fahrgemeinschaft. |
| 201 | `fuhrpark-schaden-monat-zu-warnung-1121.md` | 14 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 202 | `fuhrpark-schaden-nur-eigenes-fahrzeug.md` | 9 | R1 | AUS** (défaut) : rien ne change, l'écriture directe passe comme aujourd'hui. |
| 203 | `fuhrpark-team-sicht.md` | 8 | R0 | Retour : `update public.app_config set value = value - 'fuhrpark:team_sicht' where key='read_from'`. |
| 204 | `fuhrpark-tuev-60-server-1204.md` | 30 | R2 | Inverse** (jamais joué d'office) : `supabase/rollback/20261204200100_fuhrpark_tuev_60_server_inverse.sql` (job et 2 fonctions ; aucune ligne effacée). |
| 205 | `fuhrpark-tuev-sperre-server-1130.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute (nur der Browser verweigert). |
| 206 | `funktion-sas-infrago-1213.md` | 21 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 207 | `gate-sweep-refus-am-zustand-1122.md` | 18 | R1 | AUS** (défaut ; variable absente ou autre que `an`) — la mesure d'aujourd'hui, cellule pour cellule ; l'empreinte `KRITERIEN` est inchangée (le registre en place reste valide) |
| 208 | `geld-sicht.md` | 5 | R1 | AUS heißt: Verhalten wie heute, byte-gleich (Bank: „AUS = vorher“, Konto für Konto). |
| 209 | `geraet-berechtigungen.md` | 14 | R1 | AUS** (Standard) : nichts ändert sich. |
| 210 | `gf-abteilung-steuerung-unten-1122.md` | 9 | R0 | Retour :** unten_1122 → AUS remet la leiste en tête. Pour qu'elle ne s'affiche plus du tout : abteilung_steuerung_1119 → AUS. |
| 211 | `glocke-dm-zurueckziehen.md` | 9 | R1 | Fehlt → AUS (Standard): wie bisher. |
| 212 | `glocke-empfaenger-schutz.md` | 9 | R1 | Fehlt / anderer Wert → AUS (Standard): wie bisher. |
| 213 | `glocke-erinnerung-homonym-refus.md` | 33 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : die Adresse des ersten Namensgleichen, Byte für Byte wie heute — mit dem Fehler. |
| 214 | `glocke-frisch-1123.md` | 15 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"AN"`, `true` — jeder andere Wert als `"an"`) : wie heute. |
| 215 | `glocke-keine-auferstehung-1064.md` | 47 | R0 | Rollback: set the value to `"aus"` with the same kind of UPDATE (`value — — '{"glocke:keine_auferstehung_1064": "aus"}'::jsonb`), never remove the key, never DELETE. Full rollback: the inverse file `supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql` (played on staging 23.11 19:27Z). |
| 216 | `glocke-keine-auferstehung-upsert-1124.md` | 5 | R1 | Any other value or a missing key gives AUS (today's behaviour, unchanged). |
| 217 | `glocke-meneurs-keine-auferstehung-1130.md` | 19 | R1 | AUS (Standard, Eintrag fehlt, jeder andere Wert als `"an"`) : Byte für Byte wie vorher. |
| 218 | `glocke-panel-v2.md` | 17 | R1 | AUS (défaut) : le panneau d'avant, à l'identique. |
| 219 | `glocke-push-noetig-1208.md` | 37 | R1 | Clé push AUS : la cloche de `glocke:noetig_1208` à l'octet (banc `glocke-konto-streng-lesen.test.js`). |
| 220 | `glocke-retrait-attend-envoi-1121-df64-uk212.md` | 13 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute. |
| 221 | `glocke-retrait-attend-envoi-1121.md` | 15 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute. |
| 222 | `glocke-stichtag-accuse-knopf.md` | 29 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute, Zeichen für Zeichen — mit seinem Fehler. |
| 223 | `glocke-team.md` | 17 | R1 | Fehlt → AUS (Standard): wie bisher, Wort für Wort. |
| 224 | `glocke-uebernehmen-keine-auferstehung-1201.md` | 14 | R0 | Zurück.** `update public.app_config set value = value - 'glocke:uebernehmen_keine_auferstehung_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000300_glocke_uebernehmen_1064_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le corps de 20261106140200 à l'octet. |
| 225 | `glocke-union-nur-offen-1210.md` | 10 | R0 | Retour.** `... jsonb_build_object('glocke:union_nur_offen_1210','aus') ...` **Paie.** Aucun calcul touché (client, lecture de la cloche seulement). **Banc.** `src/modules/notifications/__tests__/glocke-union-nur-offen-1210.test.js` (AUS = avant ; AN fermé = pas de lecture ; AN ouvert = lecture). |
| 226 | `heute-fg-abgefahren-weg.md` | 9 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**. |
| 227 | `hotfix-abdeckung-1214.md` | 6 | R0 | Schlüssel auf AUS — sofort die Karte von heute; nichts zurückzuspielen. |
| 228 | `hotfix-chiffres-c-1217.md` | 4 | R0 | clé AUS → chaque écran rend ce qu'il rend aujourd'hui, à l'octet (banc ①). |
| 229 | `hotfix-chiffres-c5-1217.md` | 4 | R0 | clé AUS → la formule rend ce qu'elle rend aujourd'hui, à l'octet (banc ①). |
| 230 | `hotfix-chiffres-einsatz-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` ② : rendus et sorties comparés à la base 68cdb3a561 (cea39e9d30 + hotfix:gewohnheit_ruhig_1215), valeurs éteintes : absente, « aus », « AN », « true », « », « ein »). Aucune donnée à reprendre, aucun stockage. |
| 231 | `hotfix-chiffres-lage-1215.md` | 4 | R0 | clé absente ou ≠ "an" → la Lage d'aujourd'hui, à l'octet (banc, bloc AUS : empreintes md5 de la Lage premium semaine / Vorwoche / KW suivante / sans plan, du Beobachter (2 scènes), du Vorausblick et des Ziele, relevées sur la base cea39e9d30). |
| 232 | `hotfix-dark-inline-1112.md` | 35 | R0 | Retour** : annuler le commit (git revert) dans un train. |
| 233 | `hotfix-du-std-1216.md` | 15 | R2 | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 234 | `hotfix-einsatz-ruhig-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling et ZwillingBefund rendus contre leur version de la base 44cd4f079a, sous la carte de prod du 15.12, 5 mondes, 4 valeurs éteintes). Aucune donnée à reprendre, aucun stockage, aucune migration. |
| 235 | `hotfix-entlasten-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : chaque fichier touché rendu contre sa version de la base 2cfbe7e8a3, sous la carte de prod, clé absente / « aus » / « AN » / vide). Aucune donnée à reprendre : le seul état est le choix ouvert / replié de chaque bloc, gardé sur l'appareil (`v2:entlasten_1215:falten`, un oui / non par bloc). |
| 236 | `hotfix-gewohnheit-ruhig-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx de la base cea39e9d30, sous la carte de prod du 15.12 après la pose d — einsatz_ruhig AN —, 5 mondes, 4 valeurs éteintes). Aucune donnée à reprendre, aucun stockage, aucune migration. |
| 237 | `hotfix-glossar-1216.md` | 16 | R2 | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 238 | `hotfix-guten-tag-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : Lage, MaKopfTor et EntlastenFalte rendus contre leur version de la base fbbaf09671, sous la carte de prod du 15.12 où `hotfix:entlasten_1215` = « aus »). Aucune donnée à reprendre, aucun stockage. |
| 239 | `hotfix-kette-kopf-1215.md` | 4 | R0 | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; 16 rendus — fermé et chaque maillon ouvert, avec et sans les clés de détail — identiques octet pour octet à la base 32e078af07). |
| 240 | `hotfix-lager-zuordnen-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : rattachement nom → article, noms à vereinheitlichen, calcul du Lager et rendu de l'onglet Lager-Abgleich contre la prod 68cdb3a561, 4 valeurs éteintes, même avec des `zugeordneteNamen` déjà posés). Les noms gardés restent sur l'article, inertes clé AUS ; pour les retirer : « Zuordnung lösen » clé AN. Aucune migration. |
| 241 | `hotfix-leitstand-schnell-1214.md` | 6 | R0 | Schlüssel auf AUS — sofort der Leitstand von gestern; nichts zurückzuspielen. |
| 242 | `hotfix-lesbar-1215-erledigt.md` | 5 | R0 | clé absente ou ≠ "an" → les écrans d'hier, à l'octet (bancs : chaque cas AUS ; la Lage bureau comparée à l'octet). |
| 243 | `hotfix-lesbar-1215.md` | 48 | R0 | Retour arrière : clé à « aus » (ou absente) — l'app d'aujourd'hui, à l'octet ; aucune donnée écrite, aucune migration. |
| 244 | `hotfix-lexoffice-vorschau-1214.md` | 6 | R1 | AUS (absente)** : la prod d'hier, à l'octet. |
| 245 | `hotfix-machbarkeit-paar-1215.md` | 6 | R0 | Schlüssel auf AUS — sofort das Verhalten von heute; nichts zurückzuspielen. |
| 246 | `hotfix-neue-baustelle-paar-1215.md` | 6 | R0 | Schlüssel auf AUS — sofort die Rechnung von gestern (Summe der freien Tage); nichts zurückzuspielen. |
| 247 | `hotfix-projekte-lv-zuordnung-1214.md` | 4 | R0 | clé absente ou ≠ "an" → la carte « ZWILLING · PROJEKTE » d'aujourd'hui, au caractère près (banc ①). |
| 248 | `hotfix-ruhe-wochengrenze-1215.md` | 6 | R0 | Schlüssel auf AUS (entfernen oder „aus“) — sofort das Verhalten von heute; nichts zurückzuspielen. |
| 249 | `hotfix-rund-um-die-uhr-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet : `tagesDeckung` est celle de schichtSpuren.js (banc ② : 4 000 jours tirés au sort, 4 valeurs éteintes, résultats identiques) ; dans App.jsx, la branche AUS de chaque ligne complétée est la ligne d'aujourd'hui (banc ② : App.jsx sans ses 3 compléments = 8483d8f83e à l'octet). Aucune donnée, aucun stockage, aucune migration. |
| 250 | `hotfix-stunden-einmal-1215.md` | 4 | R0 | clé absente ou ≠ "an" → les tuiles du Leitstand d'aujourd'hui, à l'octet (banc ① ; sorties de `bedingungenMessen`, `ausnahmen` et `zustandKacheln` comparées à l'octet avec la base ce5534b662, clés voisines AUS et AN). |
| 251 | `hotfix-tank-ma-premium-1214.md` | 7 | R1 | AUS** : aucun attribut, aucune classe neuve ; le balisage d'hier octet pour octet (vérifié sur les quatre cas : vide, abgelehnt, offen, solde > 0, avec et sans Fahrt dans la semaine). |
| 252 | `hotfix-texte-1214.md` | 4 | R1 | Livrée **AUS** : rien n'est appelé, l'app d'aujourd'hui bit pour bit (vérifié au banc). |
| 253 | `hotfix-uhrzeit-lesen-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : `splitUhrzeit` contre celui de la base 68cdb3a561 sur toutes les heures de l'audit et ~10 000 formes, 4 valeurs éteintes ; PlanZwilling rendu à l'octet). Aucune donnée réécrite, aucun stockage, aucune migration : le texte de l'heure dans le plan ne change pas, seule sa lecture change. Éteindre la clé rend la lecture d'aujourd'hui. |
| 254 | `hotfix-wahre-worte-1216.md` | 14 | R2 | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 255 | `hotfix-wirkung-datum-1215.md` | 45 | R1 | AUS : à l'octet (empreinte md5 de 5 cas relevée sur la base). |
| 256 | `hotfix-wochenplan-karten-1215.md` | 4 | R0 | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx de 8483d8f83e, 6 mondes, 2 cartes de clés, 4 valeurs éteintes : 48 rendus identiques). Aucune donnée, aucun stockage, aucune migration. |
| 257 | `hotfix-zahlen-1215.md` | 4 | R0 | clé absente ou ≠ "an" → la feuille « Vor dem Senden prüfen » d'aujourd'hui, à l'octet (banc `src/__tests__/zahlen-1215/hotfix-zahlen-1215.test.jsx` : 11 scènes — Lexoffice, Kalender, Lage — dont l'empreinte md5 a été prise sur la base 2cfbe7e8a3, `fixtures/hotfix-zahlen-1215-aus.json` ; clé absente, « aus », « AN », « true », « », « ein »). |
| 258 | `josan-antrag-arten.md` | 9 | R1 | AUS** (absente ou ≠ `ein`) : l'Assistant lit les phrases comme hier (aucun ajout de grammaire demandé) ; le brouillon Urlaub et la porte `antragVorbereiten` sont rendus au bit près comme avant. |
| 259 | `josan-arbzg-tor.md` | 18 | R1 | AUS** : `arbzgZelle` rend `{ erlaubt: true }` sans rien juger ; |
| 260 | `josan-assistent-premium-1213.md` | 52 | R1 | Relevé au banc local (clé AUS, 1007 clés de prod sur « an ») : le HTML de `.ja.ja-gross` du build prod et du build de cette branche est identique sur les cinq onglets, à 390 et 1440 px (seule l'heure d'une réponse diffère). |
| 261 | `josan-deutsch_zuerst.md` | 35 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 262 | `josan-dimensionen.md` | 11 | R1 | Avec AUS, l'assistant se comporte comme avant, octet pour octet : pas d'interception, aucun composant monté. |
| 263 | `josan-eine-skala-1213.md` | 25 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): Josan wie bisher, Zeichen für Zeichen. |
| 264 | `josan-handeln.md` | 10 | R1 | AUS** (absente, ou toute autre valeur que `ein`) : un ordre reconnu par l'assistant s'affiche exactement comme aujourd'hui (même objet `befehl`, banc) ; aucun appel de plus. |
| 265 | `josan-katalog-ziel-1214.md` | 6 | R0 | Schlüssel auf AUS — sofort der Katalog und Josan von gestern, Bit für Bit; nichts zurückzuspielen. |
| 266 | `josan-ma_heute.md` | 40 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 267 | `josan-voll-handeln-1213.md` | 54 | R2 | Profil : les heures de la chaîne de l'heure (cette semaine et la précédente) qui passent par ses maillons, sa Vertretung, ses conditions ; puis la LECTURE `zwilling_szenario_vorschau("vertretung", {abwesend:[profil], vertretung:{}})` complète la réponse (lignes du catalogue sans destinataire, charge des autres profils), avec le geste « Als Szenario speichern » (au « Ja » : `zwilling_szenario_speichern`, « entwurf » pour Geschäftsführung et Administrator, « training » sinon ; retour : `zwilling_szenario_verwerfen`). |
| 268 | `josan-vorwarnen.md` | 9 | R1 | AUS** : la carte rend `null` sans rien calculer ; la Lage est au bit près celle d'avant. |
| 269 | `josan-wissen-voll-1213.md` | 19 | R0 | Retour** : `read_from["josan:wissen_voll_1213"]` ≠ « an ». |
| 270 | `josan-zustaendig.md` | 9 | R1 | AUS** : `mitZustaendig` rend le relais TEL QUEL (même référence) ; l'écran est au bit près celui d'avant. |
| 271 | `kasten-kraftstoff-betrag.md` | 23 | R0 | Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm. |
| 272 | `ketten-bestaetigung-nach-senden-1130.md` | 27 | R0 | retour : `value - 'ketten:bestaetigung_nach_senden_1130'`. Aucun texte neuf hors du mot de la précondition. |
| 273 | `ketten-ersatz-abgelehnt-1130.md` | 31 | R0 | retour : `value - 'ketten:ersatz_abgelehnt_1130'`. |
| 274 | `ketten-ja-an-ersatz.md` | 24 | R2 | `… value — — '{"ketten.ja_an_ersatz":"an"}'::jsonb …` ; retour : `value - 'ketten.ja_an_ersatz'`. |
| 275 | `ketten-spaete-lesung-verworfen-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Zähler wird mitgezählt, aber nie gelesen. |
| 276 | `ketten-vorbereitet-nicht-laeuft.md` | 21 | R2 | `… value — — '{"ketten.vorbereitet_nicht_laeuft":"an"}'::jsonb …` ; retour : `value - 'ketten.vorbereitet_nicht_laeuft'`. |
| 277 | `komm-abwesenheit-maske.md` | 23 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute, Zeichen für Zeichen. |
| 278 | `komm-alle-sehen.md` | 8 | R1 | AUS (défaut, clé absente) : la règle d'avant, à l'identique. |
| 279 | `komm-anfragen-nur-mit-recht.md` | 15 | R1 | AUS (Standard, kein Eintrag) : wie heute — die Ansicht genügt. |
| 280 | `komm-antraege-ansicht.md` | 13 | R1 | Schalter AUS (Standard, kein Eintrag) : wie heute — jeder sieht die Rubrik. |
| 281 | `komm-konto-inaktiv-zu.md` | 11 | R1 | Fehlt → AUS (Standard): wie bisher. |
| 282 | `komm-nur-eigene-nachrichten.md` | 15 | R1 | AUS (Standard, kein Eintrag) : wie heute, bitgenau (E2 von MsgsView unverändert). |
| 283 | `komm-quittung-einmal-1130.md` | 16 | R1 | AUS (Standard, kein Eintrag) : wie heute, bitgenau — `setMsgs` wird direkt gerufen. |
| 284 | `komm-tl-ohne-dispo-faden.md` | 15 | R1 | AUS (Standard, kein Eintrag) : wie heute — der Teamleiter sieht die Nachrichten der Mitarbeiter an die Disposition. |
| 285 | `komm-zuruecknehmen.md` | 25 | R0 | Zurück : `update public.app_config set value = value - 'komm:zuruecknehmen' where key = 'read_from';` — sofort ; keine Daten nachzuspielen. |
| 286 | `konto-gueltig.md` | 47 | R1 | Si la porte revient à AUS (`konto_gueltig_sperre_setzen(false)`), ces 265 lignes `akzeptiert` deviennent fausses : relire le manifeste de production (`node scripts/db-manifest.mjs produktion --schreiben`) et les retirer dans le même passage. |
| 287 | `konto-name-leer-hinweis.md` | 3 | R1 | AUS par défaut.** Éteint, l'écran d'hier à l'octet. |
| 288 | `koordination-anhang-glocke-wie-bericht.md` | 11 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 289 | `koordination-aufgaben-garde.md` | 52 | R0 | Retour : `update public.app_state_c15_schalter set scharf = false where tuer = 'e18_01'`. Retour complet de la migration : ROLLBACK de son en-tête (corps 160200, puis drop de `koord_t1_urteil(text, text, text, text)` ; la ligne `e18_01` reste, sans effet). |
| 290 | `koordination-befund-wiederkehr.md` | 64 | R0 | Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement). Le journal déjà écrit reste en place et ne gêne pas : sous AUS il n'est plus lu. |
| 291 | `koordination-eskalation-ab-uebergabe-1130.md` | 14 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, die Frist zählt ab `createdAt`. |
| 292 | `koordination-eskalation-episode-1130.md` | 13 | R1 | AUS (Standard) : Kennungen wie bisher. |
| 293 | `koordination-eskalation-server-1130.md` | 8 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute. |
| 294 | `koordination-frist-pflicht-auftrag.md` | 60 | R0 | Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement). |
| 295 | `koordination-loeschen-nur-poseur.md` | 12 | R1 | AUS (Standard, kein Eintrag): wie bisher. |
| 296 | `koordination-uebergabe-am-garde-1130.md` | 54 | R2 | Vollständig : ERST die Inverse von 198700 (`supabase/rollback/20261130198700_g4fix_uebergabe_am_neutralisieren_inverse.sql` → Körper 198300, die Garde, die ablehnt), DANN die von 198300 (Prod-Körper 4344a038). |
| 297 | `kraftstoff-alarm-server.md` | 33 | R0 | Retour AUS** : la fonction rend `{"aus":true}`. Les cloches déjà posées restent, et l'écran reprend la main. |
| 298 | `kraftstoff-anfrage-glocke-weg-1121.md` | 10 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 299 | `kraftstoff-anfrage-korrektur.md` | 61 | R1 | migration et sous AUS = aujourd'hui ; |
| 300 | `kraftstoff-beleg-ablehnen.md` | 8 | R1 | absente / autre — l'app d'aujourd'hui : aucun bouton ; la porte `kraftstoff_beleg_ablehnen_protokollieren` refuse (55000) ; les gardes sont inertes |
| 301 | `kraftstoff-beleg-geldfelder-fest.md` | 12 | R1 | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute. |
| 302 | `kraftstoff-beleg-stellvertretend.md` | 8 | R1 | absente / autre — l'app d'aujourd'hui : aucun bouton, aucune liste ; la porte `kraftstoff_beleg_stellvertretend_protokollieren` refuse (55000) ; les gardes sont inertes |
| 303 | `kraftstoff-beleg-zuschneiden-1208.md` | 52 | R1 | AUS: unverändert gestern, Byte für Byte. |
| 304 | `kraftstoff-chat-zuruecknehmen-knopf-1121.md` | 32 | R0 | Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen_knopf_1121' where key = 'read_from';` — sofort ; bereits zurückgenommene Nachrichten zeigen dann wieder ihren Text (die Marke bleibt). |
| 305 | `kraftstoff-chat-zuruecknehmen.md` | 36 | R0 | Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen' where key = 'read_from';` — sofort. |
| 306 | `kraftstoff-design-1211.md` | 8 | R1 | AUS : l'écran d'hier — aucun attribut posé, aucune règle neuve ne s'applique, balisage identique (le « — » du motif reste). |
| 307 | `kraftstoff-geld-einsatzleitung-maske.md` | 16 | R1 | absente (posé par la migration : rien) / toute valeur ≠ `"an"` — **AUS** : `app_state_eigen_spec_von` rend exactement ce qu'elle rendait, pour toutes les clés et les 16 rôles (banc ②, essayé avec `AN`, `ein`, `true`) |
| 308 | `kraftstoff-konto-verwaist-1119.md` | 7 | R1 | AUS** (absente, autre valeur) — comme aujourd'hui : le nom vient des Anfragen/Bewegungen/Konten, aucun marquage |
| 309 | `kraftstoff-lexoffice-ersetzt-pruefen-1206.md` | 39 | R1 | Zurück: Schlüssel entfernen oder `"aus"` (sofort wirksam, nächste Prüfung). |
| 310 | `kraftstoff-lexoffice-schon-da-1208.md` | 34 | R2 | Funktionen), Inverse `supabase/rollback/20261208032000_kraftstoff_lexoffice_schon_da_inverse.sql` (55000 bei AN; |
| 311 | `kraftstoff-lexoffice-status-frisch-1206.md` | 31 | R1 | AUS: Verhalten von gestern belegt (eine Lesung pro Minute, nichts nach Prüfung/Freigabe), Rendering mit/ohne `beleg` identisch. |
| 312 | `kraftstoff-lexoffice-streng-1208.md` | 38 | R1 | (AUS: Zustand zurück, wie gestern); |
| 313 | `kraftstoff-lexoffice-tab-1212.md` | 31 | R2 | Retour : `'aus'`. Paie : rien. |
| 314 | `kraftstoff-lexoffice-testlauf-rueckzug-1206.md` | 27 | R1 | Zurück: Schlüssel entfernen oder `"aus"`. |
| 315 | `kraftstoff-lexoffice-tick-trocken-1206.md` | 39 | R1 | Zurück: Schlüssel entfernen oder `"aus"`. |
| 316 | `kraftstoff-ma-doppel-lesen.md` | 12 | R1 | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute. |
| 317 | `kraftstoff-mehrere-belege-1201.md` | 26 | R0 | Retour** : remettre la clé AUS ; les Belege à Teile déjà posés restent lisibles et décidables. |
| 318 | `kraftstoff-motiv-pflicht.md` | 19 | R1 | absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) — **AUS** : rien ne change (bancs ⑤ serveur, ④ porte) |
| 319 | `kraftstoff-notfall-beleg-uebernehmen.md` | 16 | R1 | absente / autre — l'app d'aujourd'hui : Tankbeleg « fehlt », réclamé au Mitarbeiter |
| 320 | `kraftstoff-offline-vorbehalt-1121.md` | 27 | R0 | Zurück : `update public.app_config set value = value - 'kraftstoff:offline_vorbehalt_1121' where key = 'read_from';` |
| 321 | `kraftstoff-rueckzahlung-nur-genehmigt.md` | 12 | R1 | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute (Client und Server). |
| 322 | `kraftstoff-server-eingang.md` | 13 | R1 | absente / toute valeur ≠ `"an"` — **AUS** : la valeur écrite est identique (banc ②, essayé avec `AN`, `ein`) |
| 323 | `kraftstoff-start-abweichung-grund-1210.md` | 9 | R1 | AUS : l'écran d'avant, rien d'exigé, rien d'envoyé, rien d'affiché. |
| 324 | `kraftstoff-tag-absage-grund.md` | 19 | R1 | AUS** — le formulaire d'aujourd'hui — comme aujourd'hui : aucun champ neuf écrit, même si l'appel en porte un ; le déclencheur rend la main tout de suite — cloche et écrans d'aujourd'hui |
| 325 | `kraftstoff-tage-vor-annehmen.md` | 18 | R1 | AUS** — celle d'aujourd'hui, **octet pour octet** : le choix ne paraît qu'après le clic |
| 326 | `kv-spiegel-azkeinstellungen.md` | 12 | R0 | Retour en arrière : retirer l'entrée de `kv_spiegel`. |
| 327 | `kv-still-ergaenzt-sagen.md` | 13 | R1 | fehlt / `aus` / jeder andere Wert (auch `EIN`, `true`) → AUS (Standard) : Wort für Wort wie heute. |
| 328 | `kvs-dispomsgs.md` | 30 | R1 | AUS (der Schlüssel fehlt heute in `read_from`) = `kv` : der Schirm von heute, Zeichen für Zeichen. |
| 329 | `l2-fristen-glocken-server-1130.md` | 41 | R2 | Complet : `supabase/rollback/20261130110000_l2_fristen_glocken_server_inverse.sql`. |
| 330 | `leerstand-eine-regel.md` | 32 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — beide Hälften wie heute : zwei Lesungen, und die Übersicht nennt den Unterschied. |
| 331 | `lesen-fehler-gnade.md` | 13 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : jeder Leseausfall (online, mit Profil) geht sofort ans Band. |
| 332 | `lesen-frische-15s.md` | 11 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : jede Lesung geht zum Server ; der Kopf teilt nur die Lesung im Flug (a/l-storage). |
| 333 | `lesen-spiegel-konto-marke.md` | 21 | R0 | `update public.app_config set value = value - 'lesen:spiegel_konto_marke' where key = 'read_from';` — der Client liest `read_from` alle 5 Minuten neu. Die Marke bleibt liegen und schadet nicht. Wert, den der Code liest : `"an"` (`git grep "lesen:spiegel_konto_marke"`). ETAT-CIBLE-Zeile : bei A.mig anzulegen. |
| 334 | `lexoffice-schluessel-app-1202.md` | 7 | R2 | Migration `20261202000700_lexoffice_schluessel_app.sql` (nur neue Funktionen, keine Tabelle, kein Recht auf Bestehendes), Inverse `supabase/rollback/20261202000700_lexoffice_schluessel_app_inverse.sql`. |
| 335 | `lexoffice-tankbeleg-1201.md` | 182 | R0 | Zurück: Schlüssel auf `aus` — sofort: keine neue Zeile, kein Abholen, kein Aufruf. |
| 336 | `ln-anforderung-schliessen.md` | 6 | R1 | AUS (Standard, kein Eintrag): nichts ändert sich — die Anforderung « Leistungsnachweis senden » bleibt offen. |
| 337 | `ln-anmahnen-bestaetigen-1122.md` | 19 | R1 | AUS, autre valeur, carte illisible, AN annulé, AN confirmé, rien à envoyer, fiche). |
| 338 | `ln-anschreiben-sperre.md` | 24 | R2 | Retour : retirer la clé — rien n'est écrit, rien n'est à défaire. |
| 339 | `ln-audit-fix-1208.md` | 25 | R1 | AUS = le refus « Mehrere Büro-Projekte: bitte zuordnen » d'hier (08.12, coordinatrice : changement de comportement, pas un bug) |
| 340 | `ln-auf-kommando.md` | 10 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — wie heute: der Wochenplan (planFolger, `lib/dokument/planFolger.js`) legt LN-Vorbereitung und Checkliste je Baustelle von selbst an; das Anlegen einer Akte legt die Checkliste an (`PhaseCSchirme.jsx#checklisteMitAkte`). |
| 341 | `ln-buero-kopf-1212.md` | 42 | R1 | Schlüssel AUS (sofort) : neue Entwürfe wie gestern. |
| 342 | `ln-design-1211.md` | 12 | R1 | AUS : la tafel d'hier à l'octet (empreinte au banc) ; la feuille est chargée mais aucune règle ne s'applique. |
| 343 | `ln-digital-ohne-dokument-zaehlt-nicht-1208.md` | 25 | R2 | Migration `supabase/migrations/20261208025500_ln_digital_ohne_dokument_korrektur.sql` (UPDATE seul, idempotente, trace `log_event` `ln.digital_korrektur_1208`), inverse `supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql`. |
| 344 | `ln-dossier-monatssperre.md` | 13 | R1 | AUS (Standard, kein Eintrag): nichts ändert sich. |
| 345 | `ln-entfernen-reihenfolge-1121.md` | 10 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — fichier, puis ligne. |
| 346 | `ln-gesten-ehrlich-1121.md` | 12 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — sur un refus, mois clos, la ligne `ln_entfernt` part comme avant, octet pour octet. |
| 347 | `ln-in-korrektur-glocke-1130.md` | 11 | R1 | AUS : arguments, écran et cloches d'hier. |
| 348 | `ln-klaerung-frist-1130.md` | 26 | R2 | `update public.app_config set value = value - 'ln:klaerung_frist_1130' where key = 'read_from';` — ou `supabase/rollback/20261130121000_l3_klaerung_fristen_glocken_inverse.sql`. |
| 349 | `ln-ma-digital.md` | 20 | R1 | Standard AUS: der Server bleibt wie heute, und der Client bietet den Knopf **nicht** an (`lnMaDigitalErlaubt()` = false, auch wenn die Migration fehlt). |
| 350 | `ln-mail-einrichtung-1204.md` | 35 | R2 | Inverse `supabase/rollback/20261204001200_ln_mail_dienst_inverse.sql` nur, wenn der Vault wieder den service_role-Schlüssel trägt (Geste der Eigentümerin). |
| 351 | `ln-mail-ms-1203.md` | 14 | R2 | Migration `20261203001200_ln_mail.sql` (Inverse `supabase/rollback/…_inverse.sql`, nie automatisch): neues Recht `sonder.ln_mail_senden` (lnb, chefin, master; einmal gesät), Tabellen `ln_mail_absender`, `ln_mail_einstellungen` (Projekt oder `*` = Standard: zuständig/Vertretung, An/CC/BCC, Betreff/Text, Zeitplan jsonb, aktiv), `ln_mail_einstellungen_verlauf` (wer, wann, vorher, nachher), `ln_mail_versand` + `_versand_ln` (Idempotenz: eine Sendung je Inhalt (Projekt — Periode — LN:Version), jede LN-Version einmal; |
| 352 | `ln-mail-signatur-pflicht-1204.md` | 7 | R2 | Inverse `supabase/rollback/20261204202020_ln_mail_signatur_1204_inverse.sql`. |
| 353 | `ln-mail-verlauf-1204.md` | 5 | R2 | Inverse `supabase/rollback/20261204202010_ln_mail_verlauf_1204_inverse.sql`. |
| 354 | `ln-nummer-geburt-rolle-1204.md` | 8 | R2 | Inverse `supabase/rollback/20261204202030_…_inverse.sql` (Körper von 20261204000100). |
| 355 | `ln-ordre-unterschrift.md` | 17 | R1 | Sous AUS : `versenden` seul, appel identique. |
| 356 | `ln-postfach-design-1212.md` | 34 | R2 | Retour : `'aus'` (ou retirer la clé). Paie : rien (aucun fichier lohn, aucun calcul). |
| 357 | `ln-projekt-buero-1203.md` | 43 | R0 | zurück. `papierkorbLesen` liest zusätzlich `daten->>ln_modus` / `daten->>unterschrift_vor_freigabe` (sonst null); |
| 358 | `ln-rechnung-aufheben-nr-1206.md` | 28 | R1 | AUS = die Argumente von gestern (JSON identisch) → 0 Verlaufszeilen; |
| 359 | `ln-rechnung-rueckweg.md` | 6 | R2 | Code : `src/modules/ln/rechnungRepository.js` (`zuruecksetzen` @rueckweg, `lnRechnungRueckwegAn`), `src/modules/ln/rechnungInsPlan.js` (1 ligne). |
| 360 | `ln-signatur-konto.md` | 46 | R0 | Retour AUS** : les signatures gardent leur champ `konto`, inerte. ROLLBACK complet (en tête de la migration) : `drop trigger trg_41b_ln_signatur_konto on public.app_state; select public.dokumente_probe_wachen_angleichen();` |
| 361 | `ln-struktur-1203.md` | 39 | R1 | (h) Clé repassée AUS sur un onglet neuf : retour à l'onglet de départ d'hier (« Ohne LN (Zeitraum) », ou « Nach Tag » sous ln:ordre_reiter). |
| 362 | `ln-versand-vorschau-voll-1212.md` | 9 | R0 | Zurück: Wert entfernen (Cache der App: ≤ 5 min; Edge: sofort). |
| 363 | `ln-vorbereitet-nur-auf-wunsch.md` | 39 | R1 | Sous AUS : MOT POUR MOT la prod (une photo passe comme aujourd'hui ; pas de blocage avant l'allumage). |
| 364 | `lo-setzen-nur-schreiber.md` | 14 | R1 | fehlt / jeder andere Wert (**Standard, AUS**) — wie heute: alle Profile mit der Ansicht sehen „übernehmen“ und „LO setzen ✓“. |
| 365 | `lot-l-antraege-eigen-strikt.md` | 36 | R0 | Schalter entfernen (AUS = Körper von vorher, Wort für Wort) ; ganz zurück: den Block `app_state_ma_antraege_sicht` aus `20261103172100` neu einspielen. |
| 366 | `lot-l-sicherheit.md` | 33 | R1 | Alle fünf: AUS (kein Eintrag) = Verhalten von heute, Wort für Wort. |
| 367 | `ma-anforderung-karte-bis-dokument-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute — die Karte zeigt nur Anforderungen, deren Glocke der Mitarbeiter noch nicht gelesen hat. |
| 368 | `ma-antraege_per_id.md` | 5 | R1 | AUS (absent, défaut)** : rapprochement par le nom, identique à avant. |
| 369 | `ma-arbeitsunfall.md` | 9 | R1 | AUS** (Standard, kein Eintrag): die App wie heute. |
| 370 | `ma-audit-fix-1208.md` | 9 | R1 | fehlt / alles außer `"an"` — wie bisher (Rückweg) |
| 371 | `ma-buerotage-anzeige.md` | 9 | R1 | AUS** — comme aujourd'hui : pas « en part » (`kvEigen.eigenSchluessel`), la RLS rend 0 ligne, la liste reste `[]` — pas de bloc Bürotage — aucun jour Büro (diffère de celui du bureau) |
| 372 | `ma-homonym-kein-namensrueckfall.md` | 14 | R1 | AUS (défaut)** — rien ne change, ni à l'écriture ni à la lecture. |
| 373 | `ma-homonym-rest-maid-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « Deine Lage » (Heute / 7 / 30 Tage) und die Mappe « Heute » suchen die Schichten **nach dem Namen** (`nextShifts`), « bin ich Sakra? » ebenso (`istSakra`). |
| 374 | `ma-lohn-neu-marke-1121.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte — dieselbe Abfrage (zwei Typen), dieselbe Marke. |
| 375 | `ma-meine-meldungen.md` | 13 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 376 | `ma-nachreichen-unklar-1130.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute — kein Knopf auf einem geprüften Nachweis ; die Datei einer Zeile ohne Netz geht wie bisher (`qualisDateiNachgereicht`). |
| 377 | `ma-nur-ansicht-ohne-tuer.md` | 11 | R1 | AUS** (Standard, kein Eintrag): der Bildschirm von heute. |
| 378 | `ma-plan-nur-echter-storno.md` | 17 | R1 | AUS (Standard, kein Eintrag) : wie heute, Byte für Byte (Bank : AUS ändert nichts). |
| 379 | `ma-plan-pastille-n1-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: die Pastille « Plan » der unteren Leiste zählt nur die Schichten der LAUFENDEN Woche, die auf die Antwort warten. |
| 380 | `ma-psa-unterschrift-streng.md` | 20 | R2 | `… value — — '{"ma.psa_unterschrift_streng":"an"}'::jsonb …` ; retour : `value - 'ma.psa_unterschrift_streng'`. |
| 381 | `ma-refus-glocke-msgs-1121.md` | 13 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : die Glocke wie heute, keine Zeile. |
| 382 | `ma-sakra-aushang-maid-1122.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute, Byte für Byte: `istSakra(data,name)` — nach dem **Namen**. |
| 383 | `ma-sakra-maid-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « bin ich der Sakra dieses Kastens? » und « LN fehlt » werden **nach dem Namen** entschieden. |
| 384 | `ma-stunden-nach-fiche-1121.md` | 21 | R0 | Retour en arrière : supprimer l'entrée. |
| 385 | `ma-wochenplan-knopf-ehrlich-1121.md` | 12 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — le bouton suit le compteur. |
| 386 | `mae-fiche-mehrdeutig-streng.md` | 24 | R2 | `… value — — '{"mae:fiche_mehrdeutig_streng":"an"}'::jsonb …` ; retour : `value - 'mae:fiche_mehrdeutig_streng'`. |
| 387 | `maheute-homonym-maid-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « Heute » des Mitarbeiters (Schichten des Tages, Wochenband, Team) liest « meine » Schicht am Namen allein. |
| 388 | `material-ausgabe-ablage-foto.md` | 11 | R1 | AUS (défaut) : comme aujourd'hui — « Ausgeben » bucht tout de suite, en main propre (`uebergabeArt` « direkt »), sans champ neuf. |
| 389 | `material-ausgabe-lot.md` | 5 | R1 | EIN und AUS) und `src/__tests__/verw-c-konflikt/verw-c-02-pr-ein.test.js` (der Bank von chef-profils-2, unverändert, unter EIN: vorher rot, danach grün). |
| 390 | `material-bestand-niedrig-server-1204.md` | 30 | R2 | Inverses** (jamais d'office) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql` (si la clé Miete est aussi éteinte) puis `supabase/rollback/20261204200140_material_bestand_niedrig_server_inverse.sql`. |
| 391 | `material-bestand-streng.md` | 10 | R1 | AUS (défaut, pas d'entrée) : comme aujourd'hui — 5,5 Stk, un Gesamtbestand sous ce qui est dehors, un champ vide (= 0) passent. |
| 392 | `material-charge-glocke-1121.md` | 15 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke bei diesen vier Gesten. |
| 393 | `material-entwurf-veraltet-pruefen.md` | 10 | R1 | AUS (défaut) : l'enregistrement d'aujourd'hui. |
| 394 | `material-fehlschlag-wache-nur-schreiber.md` | 9 | R1 | AUS (défaut) : l'écran d'aujourd'hui. |
| 395 | `material-fiche-fassung.md` | 5 | R1 | EIN und AUS) und `src/__tests__/verw-c-konflikt/verw-c-01-pr-ein.test.js` (der Bank von chef-profils-2, unverändert, unter EIN: vorher rot, danach grün). |
| 396 | `material-inventarfeld-recht.md` | 23 | R0 | Zurück: Wert entfernen — sofort wieder der heutige Zustand. |
| 397 | `material-miete-ende-server-1204.md` | 25 | R2 | Inverses** (jamais d'office, dans cet ordre) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql` (si la clé Bestand est aussi éteinte) puis `supabase/rollback/20261204200130_material_miete_ende_server_inverse.sql`. |
| 398 | `material-miete-formular-zeigen.md` | 11 | R1 | AUS (défaut) : comme aujourd'hui — « ✎ Bearbeiten » ouvre le formulaire en haut de la page, parfois hors de la fenêtre. |
| 399 | `material-miete-menge-spalte.md` | 9 | R1 | AUS (défaut) : la table d'aujourd'hui. |
| 400 | `material-miete-zeilen.md` | 50 | R2 | Client vor Migration, Schalter schon `"an"` (Fehlbedienung) oder Schalter nach einem Rückweg noch im Browser-Cache: die Tür antwortet 22023 „Teil miete unbekannt“, der Client nimmt den heutigen Weg (ganzer Wert). |
| 401 | `material-rueckgabe-pruefung-glocke-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Glocke hat keine eigene Kennung und wird nie zurückgezogen. |
| 402 | `material-rueckgabe-runbook.md` | 57 | R0 | Rückweg (AUS = der Wert fehlt): ```sql update public.app_config set value = value - 'material:rueckgabe_nachholen' where key = 'read_from'; ``` Prüfen: `select value -> 'material:rueckgabe_nachholen' from public.app_config where key = 'read_from';` ergibt `"an"` oder `null`. |
| 403 | `material-rueckgabe-server-1130.md` | 6 | R1 | État livré** ÉTEINT (clé absente) et famille hors de `waechter_uhr.uebernommen` : rien ne change à la pose. |
| 404 | `material-stueck-familien.md` | 22 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute (Tabelle oben). |
| 405 | `material-tagesnachricht-schreibrecht.md` | 23 | R0 | Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm. |
| 406 | `material-teilannahme-fehlt.md` | 29 | R0 | Zurück: Wert entfernen — neue Teilannahmen wieder wie heute. Schon gesperrt gebuchte Reste bleiben gesperrt, bis das Lager entscheidet (kein gespeicherter Wert wird umgeschrieben). |
| 407 | `material-transfer-grau-mit-grund.md` | 9 | R1 | AUS (défaut) : l'écran d'aujourd'hui. |
| 408 | `material-uebergabe-nur-empfaenger.md` | 9 | R1 | AUS** (défaut, clé absente, ou toute valeur autre que `an`) : identique à avant. |
| 409 | `material-uebergabe-tuer.md` | 49 | R1 | Schalter AUS (Schlüssel entfernen): sofort der heutige Weg (höchstens 5 Minuten Cache im Browser). |
| 410 | `material-verlust-entscheid-glocke-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Meldung trägt kein Feld `maId`, nach der Entscheidung wird keine Glocke gesendet, die Glocke an das Büro behält die Priorität « hoch ». |
| 411 | `mitarbeiter-delete-zu.md` | 8 | R1 | AUS** (défaut) — clé absente de `app_config.read_from` (ou toute valeur ≠ `ein`) — policy restrictive `mitarbeiter_delete_zu` = `true` : exactement aujourd'hui |
| 412 | `mitteilungen-ma-schutz.md` | 12 | R1 | Fehlt → AUS (Standard): wie bisher. |
| 413 | `n3-q2-reste-1213.md` | 3 | R1 | AUS** (défaut) : le comportement d'hier, à l'octet. |
| 414 | `nav-ordnung-premium-1214.md` | 76 | R0 | Zurück.** `update public.app_config set value = value - 'nav:ordnung_premium_1214' where key = 'read_from';` |
| 415 | `netz-antrag-art-1204.md` | 4 | R2 | Inverse: `supabase/rollback/20261204200200_netz_antrag_art_inverse.sql`. |
| 416 | `netz-anwenden-zu-1205.md` | 4 | R2 | Migration `20261205100800_netz_steuerung_anwenden_zu.sql`, Inverse `supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql` (nie automatisch). |
| 417 | `netz-app-config-wache.md` | 24 | R2 | `… value — — '{"netz:app_config_wache":"an"}'::jsonb …` dans `read_from` ; retour : `value - 'netz:app_config_wache'` (la mémoire de l'appareil s'efface à la lecture suivante). |
| 418 | `netz-cockpit-1202.md` | 68 | R2 | ⏸ Automatik pausieren — Bestätigung → `netz_steuerung_zurueck(p_version = jüngste Version mit testmodus=true ≠ aktuelle, p_grund = 'Im Cockpit pausiert')` — „Steuerung des Netzes“ → Zurücksetzen (Fiche netz-echt-anwenden-1202, „Rückweg“) |
| 419 | `netz-cockpit-alle-1204.md` | 39 | R2 | Inverse `supabase/rollback/20261204201100_netz_cockpit_teil_inverse.sql` (nie automatisch; verweigert 55000, solange der Schlüssel « an » ist): entfernt die zwei Funktionen des Loses. |
| 420 | `netz-dossier-profil-aktuell-1208.md` | 5 | R2 | Migration `20261208023000_netz_dossier_profil_aktuell.sql`, Inverse `supabase/rollback/20261208023000_netz_dossier_profil_aktuell_inverse.sql`. |
| 421 | `netz-echt-alles-1202.md` | 212 | R1 | AUS: alles Byte für Byte wie vorher. |
| 422 | `netz-echt-anwenden-1202.md` | 4 | R2 | Migration `20261202000500_netz_echt_anwenden.sql`, Inverse `supabase/rollback/20261202000500_netz_echt_anwenden_inverse.sql`. |
| 423 | `netz-echtbetrieb-freigabe-1201.md` | 42 | R0 | Retour : inverse `supabase/rollback/20261201004100_netz_testmodus_freigabe_inverse.sql` (55000 tant qu'une clé `netz:*` est « an »), à jouer AVANT celui de 003900. |
| 424 | `netz-ende-fakten-1208.md` | 5 | R2 | Lieferzustand = AN** (Regel der Inhaberin 08.12 : nichts wird ausgeschaltet geliefert — der Schlüssel bleibt der Rückweg). |
| 425 | `netz-frist-mindest-1208.md` | 112 | R1 | Schlüssel AUS → Ketten-Aufgaben und neue Vorgänge wie vorher (sofort). 2. |
| 426 | `netz-geld-stufe1-1204.md` | 16 | R0 | zurück: der Motor **schlägt vor**, die Leitung klickt « Ja, machen » / « Nein ». |
| 427 | `netz-kette-start-d2-1204.md` | 5 | R2 | Inversen: `supabase/rollback/20261204200210_…_inverse.sql`, `20261204200230_…_inverse.sql`. |
| 428 | `netz-kunde-stufe3-1204.md` | 4 | R2 | Migration `supabase/migrations/20261204200310_netz_kunde_stufe3.sql`, Inverse `supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql` (**nie automatisch**). |
| 429 | `netz-leitstand-1201.md` | 54 | R2 | Vollständig : danach `supabase/rollback/20261201002000_netz_leitstand_inverse.sql` — JAMAIS JOUÉ D'OFFICE ; verweigert (55000), solange `netz:leitstand_1201` = "an" ; entfernt nur die Funktion. |
| 430 | `netz-leitung-entscheid-1201.md` | 20 | R1 | `tagesbericht:netz`): AUS = „Vorschläge des Netzes“ wie gestern, Byte für Byte, kein Aufruf. |
| 431 | `netz-motor-1201.md` | 57 | R2 | Migrationen `20261201001300_netz_motor_schutz_stufen.sql`, `20261201001400_netz_motor_lauf_reserven.sql` (nach 001200), Inversen `supabase/rollback/…001300…_inverse.sql`, `…001400…_inverse.sql` (NIE automatisch; verweigern 55000, solange ein Schlüssel `netz:*` an ist; geben die Körper von B Byte für Byte zurück; zuerst 001400, dann 001300). |
| 432 | `netz-paie-schritt-1204.md` | 5 | R2 | Migration `supabase/migrations/20261204200300_netz_paie_schritt.sql`, Inverse `supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql` (**nie automatisch**, Handgriff von M3). |
| 433 | `netz-pause-fragt-1204.md` | 41 | R2 | Inverse `supabase/rollback/20261204201110_netz_pause_fragt_inverse.sql` (nie automatisch): verweigert 55000, solange der Schlüssel « an » ist ODER eine Pause läuft; entfernt die fünf Funktionen; die zwei Tabellen (Journal) bleiben, inert. |
| 434 | `netz-profil-empfang-1206.md` | 5 | R2 | Migration `20261206120500_netz_profil_empfang.sql`, Inverse `supabase/rollback/20261206120500_netz_profil_empfang_inverse.sql`. |
| 435 | `netz-profil-teile-1206.md` | 43 | R1 | Schlüssel `netz:profil_teile_1206` AUS → vorher. 3. |
| 436 | `netz-profil-verteilung-1207.md` | 76 | R1 | AUS (Schlüssel fehlt): wie bisher — Karte nicht montiert, jede Funktion 55000. |
| 437 | `netz-qe-saisie-1202.md` | 124 | R2 | Inverse `supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql` (nie automatisch): **55000**, solange der Schlüssel „an“ ist; entfernt nur die zwei Funktionen. |
| 438 | `netz-qv-vorschlaege-1203.md` | 4 | R2 | Migration `20261203000050_netz_qv_vorschlaege.sql`, Inverse `supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql` (nie automatisch). |
| 439 | `netz-schritt-ende-1204.md` | 4 | R2 | Migration `supabase/migrations/20261204200400_netz_schritt_ende.sql`, inverse `supabase/rollback/20261204200400_netz_schritt_ende_inverse.sql` (jamais jouée d'office). |
| 440 | `netz-schritt-ende-greffe-1204.md` | 22 | R1 | AUS : le relais d'hier (qui finissait `hinfaellig`). |
| 441 | `netz-schritt-profil-1207.md` | 17 | R0 | zurück. Batterie (meine, Erledigt von Träger / Mitglied / Fremdem, Teile, Lohn, zwei Motor-Läufe) mit und ohne Migration gleich: Rümpfe ohne « -- lot SP » `8798652972170cf27e61b42746997da1` = Basis; Batterie (Schlüssel fehlt) mit = ohne Migration `319e81a8cff63a71f8dddb5e4b171181` (UTC und Europe/Berlin; « aus », « AN », « true » ebenso gleich). |
| 442 | `netz-schutz-erweitert-1202.md` | 180 | R1 | Ohne diesen Schlüssel (AUS) gilt die Entscheidung nicht: Standard 1, nichts auf 3 (000510 R6). |
| 443 | `netz-signal-einmal-1204.md` | 36 | R1 | Schlüssel auf `"aus"` (sofort : Client und Trigger geben alles unverändert zurück). |
| 444 | `netz-signal-kanal-1204.md` | 6 | R2 | Migration `20261204200800_netz_signal_kanal.sql` (Bereich 20261204200800–200890), Inverse `supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql` (nie automatisch). |
| 445 | `netz-signale-server-plan-1204.md` | 20 | R1 | AUS (clé absente)** : le groupe « plan » du Netz, `tagesbericht_netz_ereignisse_plan()`, exécute son corps d'hier à l'octet. |
| 446 | `netz-steuerung-1201.md` | 16 | R1 | AUS (Schlüssel fehlt)**: die vier RPC antworten 55000, sonst wird nichts gelesen. |
| 447 | `netz-stufe3-vorschlag-1204.md` | 4 | R2 | Migration `supabase/migrations/20261204200320_netz_stufe3_vorschlag.sql`, Inverse `supabase/rollback/20261204200320_netz_stufe3_vorschlag_inverse.sql` (**nie automatisch**). |
| 448 | `netz-stufen-1201.md` | 27 | R2 | Inverse: siehe `netz-motor-1201.md`. |
| 449 | `netz-testmodus-1201.md` | 18 | R2 | Inverse: siehe `netz-motor-1201.md`. |
| 450 | `netz-urlaub-storno-ende-1204.md` | 11 | R1 | AUS**: `netzLauf` wie gestern (kein Bezug), B05 schlägt nur vor, wenn das Objekt zufällig gleich ist. |
| 451 | `netz-verteilung-1204.md` | 60 | R1 | Schlüssel wieder AUS (Schlüssel löschen oder « aus »): alle Aufrufe 55000, App wie gestern. |
| 452 | `netz-vorgang-eindeutig-1208.md` | 31 | R0 | Zurück**: `netz_vorgang_eindeutig_zurueck(p_lauf)` (gleiche Wache) öffnet **genau** die journalisierten Zeilen wieder (nur solche, die noch von diesem Geste geschlossen sind), `grund` von vorher. |
| 453 | `netz-vorschlaege-folgen-1202.md` | 4 | R2 | Migration `20261202000900_netz_vorschlaege_folgen.sql`, Inverse `supabase/rollback/20261202000900_netz_vorschlaege_folgen_inverse.sql` (nie automatisch). |
| 454 | `netz-vorschlag-eindeutig-1208.md` | 14 | R2 | Inverse: `supabase/rollback/20261208014700_netz_vorschlag_eindeutig_inverse.sql`. |
| 455 | `netz-zurueck-garde-1205.md` | 4 | R2 | Migration `20261205100700_netz_steuerung_zurueck_garde.sql`, Inverse `supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql` (nie automatisch). |
| 456 | `nk-keine-doppel-massnahme.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 457 | `nk-zweite-meldung.md` | 58 | R1 | Après retour AUS, sa part redevient celle d'aujourd'hui : il ne voit plus ses Meldungen rangées. |
| 458 | `notation-abzug-nach-grund.md` | 9 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 459 | `notation-bewertet-schliesst.md` | 7 | R1 | AUS = la prod d'aujourd'hui, au bit près (la lecture étroite ne porte pas `bewertet` ; la carte est inchangée). |
| 460 | `notation-bitte-zur-karte.md` | 6 | R1 | AUS = la prod d'aujourd'hui, au bit près : `ziel = {tab:"antr", modal:"gespraech"}` (n°205). |
| 461 | `notation-dispo-zusammenfassung.md` | 14 | R1 | À la pose : AUS, rien ne bouge. |
| 462 | `notation-hilfe-objektiv.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod: „Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente.“ |
| 463 | `notation-note-korrigieren-server.md` | 14 | R1 | AUS : le déclencheur rend la ligne telle quelle (la prod d'aujourd'hui). |
| 464 | `notation-objektiv-mit-punkten.md` | 6 | R1 | AUS = la prod d'aujourd'hui, au bit près : `objektivLive != null ? objektivLive : n.objektiv`. |
| 465 | `notation-relecture-attendue.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 466 | `notifications-postfach-ohne-ziel-kein-plan.md` | 19 | R1 | absente / tout sauf `"an"` (**Standard : AUS**) — **L'écran d'aujourd'hui, octet pour octet.** Dans la boîte d'un autre, un avis de Schicht SANS cible garde son bouton de repli « Im Plan öffnen ». |
| 467 | `notifications-purge-gelesen-1216.md` | 23 | R0 | Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100100_notifications_muster_index_purge_inverse.sql` (retire la tâche, les fonctions, l'index). Des lignes effacées par une purge allumée ne reviennent pas. |
| 468 | `notifications-schicht-ziel-teil-1122.md` | 20 | R1 | absente / tout sauf `"an"` (**Standard : AUS**) — **L'écran d'aujourd'hui, octet pour octet.** Un ziel partiel (`{view}`, `{tab:"plan"}`, `{view, weekTag, tag:null}`, `{weekTag}`) garde « Bestätigen / Neu bestätigen / Ablehnen ». |
| 469 | `notify-auto-taeglich-aushang-1130.md` | 8 | R1 | AUS : der Tageslauf wie gestern, Zeile für Zeile. |
| 470 | `notify-auto-taeglich-vertagung-1130.md` | 8 | R1 | AUS : der Tageslauf wie gestern, Zeile für Zeile. |
| 471 | `notify-auto-taeglich.md` | 45 | R0 | Retour AUS** : le cron passe toujours, mais rend `{lauf:"aus"}`. Les cloches déjà posées restent, lues comme les autres. |
| 472 | `notify-id-stabil.md` | 34 | R0 | Retour AUS** : les lignes déjà posées avec une clé `notify-rejeu:` restent, et sont lues comme toute autre. Un nouvel avis sans id reprend le comportement d'avant. |
| 473 | `notify-ohne-recht-nur-eigene.md` | 31 | R0 | Retour : `update public.app_config set value = value - 'notify.ohne_recht_nur_eigene' where key = 'read_from';` |
| 474 | `nummern-server.md` | 22 | R1 | fehlt / anderer Wert (**Standard, AUS**) — kein Aufruf, lokale Nummer wie heute, bytegleich — `{ok:false, grund:"aus"}`, schreibt nichts |
| 475 | `offline-ausstand_verfall.md` | 14 | R1 | AUS (défaut)** : le rejeu est EXACTEMENT celui d'aujourd'hui. |
| 476 | `offline_leiste-halt_online.md` | 11 | R1 | AUS (absent) : l'ordre du 16.10/22.10 reste inchangé ; en ligne, rien ne s'affiche. |
| 477 | `papierkorb-zeitbefund-monat-zu-1130.md` | 3 | R2 | Migration : `supabase/migrations/20261130140000_papierkorb_zeitbefund_monat_zu.sql` (rollback : `supabase/rollback/20261130140000_papierkorb_zeitbefund_monat_zu_inverse.sql`). |
| 478 | `perf-akte-nur-mit-recht.md` | 5 | R1 | AUS par défaut** = le comportement d'aujourd'hui, au bit près : on lit toujours. |
| 479 | `perf-datei-ansicht-merken.md` | 4 | R1 | AUS par défaut** = le comportement d'aujourd'hui, au bit près : `getFile(id)` à chaque montage. |
| 480 | `perf-dokumente-archiv-hinten-1216.md` | 21 | R2 | Retour : la remettre à « aus » (ou l'ôter). |
| 481 | `perf-huelle-leitstand-1123.md` | 16 | R1 | AUS** (défaut ; variable absente ou autre que `an`) — `HUELLE_DAZU` d'aujourd'hui, à l'identique : même découpage, mêmes morceaux |
| 482 | `perf-koepfe-ganz-geraet.md` | 4 | R1 | AUS par défaut** = le comportement d'aujourd'hui : chaque démarrage à froid rappelle la porte des têtes. |
| 483 | `perf-lauf-worker-1218.md` | 19 | R2 | Retour : `'aus'`. Aucune migration. |
| 484 | `perf-ma-heute-wartet.md` | 24 | R2 | en base : `… value — — '{"perf:ma_heute_wartet":"an"}'::jsonb …` ; retour : `value - 'perf:ma_heute_wartet'`. |
| 485 | `perf-ma-katalog-marke-sofort.md` | 4 | R1 | AUS par défaut** = le comportement d'aujourd'hui, au bit près : la première lecture passe par les portes d'avant. |
| 486 | `perf-profil-merken-5min.md` | 5 | R1 | AUS par défaut**, et AUS veut dire : le comportement d'aujourd'hui, au bit près. |
| 487 | `perf-sicherung-nur-kopf-1119.md` | 23 | R2 | En base : `… value — — '{"perf:sicherung_nur_kopf_1119":"an"}'::jsonb …` ; retour : `value - 'perf:sicherung_nur_kopf_1119'`. |
| 488 | `perf-sichtbar-ruhe.md` | 4 | R1 | AUS par défaut** = le comportement d'aujourd'hui : chaque retour au premier plan invalide toutes les racines des tables. |
| 489 | `perf-smart-ruhe-lesen-1119.md` | 4 | R1 | AUS par défaut** (absente, autre valeur, carte illisible) = le comportement d'aujourd'hui : chaque passage de `laden()` (espacé de 60 s par onglet ouvert) réécrit les deux listes du compte SMART, même inchangées. |
| 490 | `perf-stamm-ma-zeilen.md` | 4 | R1 | AUS par défaut** = le comportement d'aujourd'hui : toutes les lignes du tableau Mitarbeiter sont posées à l'ouverture. |
| 491 | `perf-start-nach-laden.md` | 26 | R2 | en base : `… value — — '{"perf:start_nach_laden":"an"}'::jsonb …` ; retour : `value - 'perf:start_nach_laden'`. |
| 492 | `perf-vendor-export-1216.md` | 26 | R0 | Retour : retirer la variable / la ligne et rebâtir (dist redevient celui d'avant, octet pour octet). Rien à faire côté base. |
| 493 | `perf-wochenplan-impakt-1216.md` | 19 | R2 | Retour : la remettre à « aus » (ou l'ôter) ; effet au prochain chargement de la carte, rien à nettoyer (les gardes vivent en mémoire de l'onglet). |
| 494 | `perf-zwilling-schnell-1216.md` | 19 | R2 | Retour : la remettre à « aus » (ou l'ôter) ; effet au prochain chargement de la carte, rien à nettoyer (la garde vit en mémoire de l'onglet). |
| 495 | `personal-lese-reprise-1122.md` | 56 | R1 | AUS : inchangé, rien de ce code n'est appelé. |
| 496 | `personal-medizin-dokument-maske.md` | 21 | R1 | AUS = la vue d'hier, à la référence près. |
| 497 | `pflichten-medizin-unbewertet.md` | 6 | R1 | AUS (Standard, abwesend oder jeder andere Wert als `"an"`)**: alles wie heute. |
| 498 | `pflichten-umfang0-ohne-plakette.md` | 6 | R1 | AUS (Standard: abwesend oder jeder Wert außer `"an"`)**: wie heute — gelesene Quellen, keine Pflicht → grüne Plakette « gedeckt » neben « Umfang: 0 ». |
| 499 | `plan-ersatzliste-ausblenden-1212.md` | 6 | R0 | Retour** : remettre la clé à « aus ». |
| 500 | `plan-kandidat_lohn_nur_recht.md` | 8 | R1 | Profil — AUS (aujourd'hui) — AN |
| 501 | `plan-kopie-nur-eigene.md` | 39 | R2 | `… value — — '{"plan:kopie_nur_eigene":"an"}'::jsonb …` ; retour : `value - 'plan:kopie_nur_eigene'`. |
| 502 | `plan-krank-offen-hinweis-1130.md` | 10 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts. |
| 503 | `plan-nicht-gesendet-hinweis.md` | 3 | R1 | AUS = l'écran d'aujourd'hui : le dépliant « Plan senden » reste fermé et aucun signal n'est posé en haut. |
| 504 | `plan-sakra-gsmr-auto-1203.md` | 10 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts, Plan und LN wie bisher. |
| 505 | `plan-schicht-entfernt-maid-1122.md` | 26 | R1 | AUS:** exakt die `details` von heute (dasselbe Objekt, kein Feld `maId`). |
| 506 | `plan-schreiben-eine-lesung.md` | 26 | R2 | En base : `… value — — '{"plan:schreiben_eine_lesung":"an"}'::jsonb …` ; retour : `value - 'plan:schreiben_eine_lesung'`. |
| 507 | `plan-senden-hinweis.md` | 13 | R1 | AUS** — celui d'aujourd'hui, **octet pour octet** : ni phrase, ni `title` |
| 508 | `plan-sicht-pro-zelle.md` | 13 | R1 | AUS (Standard, kein Eintrag) : wie heute, Byte für Byte der Richter von 20261107138000 (Bank ① : gleiche Antwort mit und ohne 433810, mit und ohne Liste). |
| 509 | `plan-storno-grund-pflicht.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : der Status bleibt, Verlauf und Glocke gehen ohne Grund. |
| 510 | `plan-treffpunkt-nur-uk-kraft.md` | 33 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 511 | `plan-woche-archivieren.md` | 14 | R1 | mais répond `{ok:false, grund:"aus", meldung:"Archivierung ist ausgeschaltet"}` et n'écrit rien ; |
| 512 | `plan-wochenplan-ohne-griff.md` | 7 | R0 | Retour arrière : remettre la clé à autre chose que « an » dans la carte. Aucun déploiement. |
| 513 | `plansperre-je-funktion.md` | 5 | R1 | AUS heißt: Verhalten wie heute, byte-gleich (Bank ①). |
| 514 | `planspiel-autopilot-netz-1217.md` | 4 | R0 | Retour : clé absente ou différente de "an" → aucune ligne ajoutée et aucune lecture de plus (`autopilot_stufen_lesen` n'est pas appelé) : la ville d'hier, à l'octet. N'agit que là où `concept:planspiel_1215` est « an ». |
| 515 | `planspiel-seit-blick-1218.md` | 35 | R0 | Retour** : clé AUS (aucun état serveur). |
| 516 | `planspiel-soll-gesten-1217.md` | 4 | R0 | Retour : clé absente ou différente de "an" → l'onglet « Einstellen » d'un Bahnhof est celui d'hier, à l'octet (aucune ligne ajoutée ; `sollZusatz` rend `[]`). N'agit que là où `concept:planspiel_1215` est « an » (sans Planspiel, l'hôte ne se charge pas). |
| 517 | `planung-arbzg-streng.md` | 46 | R0 | Retour AUS** : le plan s'écrit comme avant. Les traces d'exception restent en lecture seule : elles ne sont jamais retirées. |
| 518 | `planung-arbzg_nacht.md` | 6 | R1 | AUS (défaut) : rien ne change, au bit près. |
| 519 | `planung-bestaetigte-schicht-schutz-1119.md` | 33 | R0 | Retour en arrière : supprimer l'entrée. |
| 520 | `planung-duplikat_neu_zuordnen.md` | 3 | R1 | Absente = AUS (l'app d'aujourd'hui). |
| 521 | `planung-edit-monat-zu.md` | 13 | R1 | AUS (Standard, kein Eintrag): nichts ändert sich; die beiden Gesten sind die von ee18deeb2c. |
| 522 | `planung-ersetzt-hinweis-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: nichts. |
| 523 | `planung-fahrer-kandidaten.md` | 21 | R1 | absente / tout sauf `"an"` (**défaut : AUS**) — `fahrerKandidaten` reste vide — l'infobulle est **exactement** celle d'aujourd'hui, au mot près. |
| 524 | `planung-fond-lesen-ohne-cas-1204.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 525 | `planung-globale-demo-kv.md` | 16 | R0 | Retour arrière : retirer la valeur (le cache se relit toutes les 5 minutes). |
| 526 | `planung-index-vereinigen-1206.md` | 22 | R0 | Retour en arrière : supprimer l'entrée. |
| 527 | `planung-lokaler-flag-nur-ohne-team.md` | 22 | R1 | de plus et n'attend rien : sous AUS, ni requête ni délai en plus. |
| 528 | `planung-rt-lesefehler-behalten-1206.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 529 | `planung-schreiben-eine-in-flug-1122.md` | 15 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — wie heute, Byte für Byte. |
| 530 | `planung-tag-mit-personen-sichtbar-1119.md` | 66 | R2 | `read_from["planung:tag_mit_personen_sichtbar_1119"] = "an"` ; retour : retirer la clé (relue toutes les 5 minutes, sans déploiement). |
| 531 | `planung-uebertragen-material-index-1206.md` | 24 | R0 | Retour en arrière : supprimer l'entrée. |
| 532 | `postfach-domaenen.md` | 18 | R1 | absente / tout sauf `"an"` (**Standard : AUS**) — Comme aujourd'hui. |
| 533 | `postfach-lohn.md` | 13 | R1 | AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`) : kein Reiter, nichts ändert sich. |
| 534 | `postfach-unterkunft.md` | 12 | R1 | AUS** (Standard) : kein Reiter, nichts ändert sich. |
| 535 | `projekte-dokumentation-1214.md` | 78 | R1 | AUS** : l'app exactement comme avant — la section n'est pas montée, aucun fichier du module n'est chargé (import paresseux), aucune lecture ; les 3 RPC répondent 55000. |
| 536 | `projekte-fix-gros3-1208.md` | 14 | R1 | AUS (standard, aucune entrée) : les écrans d'avant, octet pour octet (banc md5 contre la base). |
| 537 | `projekte-ln-stand-massgeblich-1211.md` | 23 | R1 | AUS : la légende d'hier à l'octet. |
| 538 | `projekte-lv-summe-tracker-1204.md` | 12 | R1 | Tracker AUS oder Rechenfehler : wie gestern. |
| 539 | `projekte-nachtrag-motiv-server-1203.md` | 4 | R2 | Migration `20261203004200_nachtrag_motiv_server.sql`, Inverse `supabase/rollback/20261203004200_nachtrag_motiv_server_inverse.sql` (nie automatisch). |
| 540 | `projekte-nachtrag-premium-1213.md` | 38 | R0 | Retour** : `read_from` sans la clé. Aucune migration. |
| 541 | `projekte-nachtrag-terrain-1208.md` | 81 | R1 | AUS unverändert (jede Pforte verweigert vor jedem Lesen). |
| 542 | `projekte-nachtrag-tracker.md` | 120 | R0 | Retour arrière** : éteindre. antragDatum et nrKunde restent sur les Nachträge, ignorés ; rien n'est perdu. Aucune migration. |
| 543 | `projekte-soll-lv-gruppen-1212.md` | 33 | R2 | Retour : `'aus'` (ou retirer la clé). Aucune migration, aucune donnée réécrite. |
| 544 | `projektierung-abschnitt1-offen.md` | 28 | R0 | Retour en arrière** : retirer la clé. |
| 545 | `projektierung-fa-abschnitt1.md` | 24 | R0 | Retour en arrière** : retirer la clé. |
| 546 | `projektierung-km-dreistellig.md` | 12 | R0 | Retour en arrière** : retirer la clé. |
| 547 | `projektierung-lf-abschnitt1.md` | 28 | R0 | Retour en arrière** : retirer la clé. |
| 548 | `projektierung-pruefer-person-glocke-1130.md` | 8 | R1 | AUS : keine Auswahl, die Glocke geht an die Profile wie bisher. |
| 549 | `projektierung-vier-augen-server-1130.md` | 34 | R0 | Retour arrière : `supabase/rollback/20261130122000_projektierung_vier_augen_kopie_text_inverse.sql` remet le corps de 120000. La table du secret reste, inerte. |
| 550 | `psa-ausgabe-signatur-1130.md` | 39 | R1 | Unter AUS tut der Befehl nichts** (`{"lauf":"aus"}`) : den Job zu setzen schaltet nichts ein. |
| 551 | `psa-ausgabe-storno-bestand-1201.md` | 14 | R1 | fehlt / alles außer `"an"` (**Standard : AUS**) — Wie heute, Byte für Byte : kein Knopf « Stornieren », keine Abbuchung ; |
| 552 | `psa-storno-glocke-sofort-1201.md` | 14 | R0 | Zurück.** `update public.app_config set value = value - 'psa:storno_glocke_sofort_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000100_psa_storno_glocke_sofort_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le storno de 20261130235200 à l'octet et retire la fonction neuve. À jouer avant l'inverse de 20261130235200. |
| 553 | `pwa-update-pruefung-bfcache-1206.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 554 | `qm-erklaerung-glocke-faellt-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Aufforderung bleibt nach der Antwort stehen. |
| 555 | `qm-kontrolle-je-besuch.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 556 | `qm-massnahme-ma-glocke-1130.md` | 8 | R1 | AUS (Standard, jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 557 | `qm-nk-bewertung-offen.md` | 9 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 558 | `qm-nk-eigene-glocke.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 559 | `rechnung-bezahlt-1130.md` | 12 | R1 | AUS : la porte refuse ; le Tracker lit son champ comme hier. |
| 560 | `rechnung-register-v5.md` | 61 | R2 | ``` Après un retour : les lignes fusionnées restent dans `state:rechnreg` (champs en plus ignorés par les lecteurs d'avant) ; les numéros en plus d'une Schicht (`nrs`) restent stockés mais ne comptent plus (seul `nr` compte, comme avant). |
| 561 | `rechte-gesundheit-lesen-katalog-1122.md` | 22 | R1 | AUS (défaut)** — catalogue du code d'hier, octet pour octet ; |
| 562 | `rechte-je-konto.md` | 42 | R0 | Zurück : `update public.app_config set value = value - 'rechte.je_konto' where key = 'read_from';` (die Zeilen bleiben, ohne Wirkung ; ganz zurück : der ROLLBACK oben in der Migration nimmt die Pfropfen weg, md5(prosrc) wieder wie vorher.) |
| 563 | `rechte-ma-eigene.md` | 59 | R0 | Retour : rebuild sans la variable (ou `aus`) et redéployer. Une table partielle gardée ne sert jamais une session qui lit tout (l.111). |
| 564 | `rechte-matrix-sicher-1122.md` | 28 | R1 | AUS (défaut)** — l'écran d'hier, octet pour octet (aucun aria-label rendu, `laeuft` à un droit, recherche brute, pas de garde « weg », liste `modiFuer` seule) |
| 565 | `rechte-menue-erst-nach-tabelle.md` | 31 | R0 | Zurück : Wert entfernen (Karte alle 5 min). Keine Daten werden geändert. |
| 566 | `rechte-modul-kein-gemeinsam.md` | 12 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : wie heute, mot pour mot. |
| 567 | `rechte-rt-sitzung.md` | 41 | R0 | Retour** : supprimer la variable (ou mettre `aus`) et redéployer. Dans un banc : `rechteRtSitzungSetzen(true — false)`. Ce réglage ne peut pas passer par `app_config.read_from` : `app_config` ne se lit qu'avec une session (`src/data/backendFlag.js`), or la question se pose justement avant la connexion. |
| 568 | `rechte-rt-wieder-lesen-1204.md` | 19 | R1 | AUS (défaut)** — comme avant : aucune lecture de plus au retour du canal |
| 569 | `rechte-verdienst-eigen-leer.md` | 46 | R0 | Retour : retirer la valeur ; la carte se relit toutes les 5 minutes, sans redéploiement. |
| 570 | `rollen-loehne_nur_saetze_lesen.md` | 11 | R1 | Profil — AUS (aujourd'hui) — EIN |
| 571 | `sakra-conf2-team-projektion-1122.md` | 18 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — la part d'aujourd'hui, octet pour octet (banc ③) |
| 572 | `sakra-empfaenger-nur.md` | 13 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `ln.kanal.select`, der Autor, und **jedes Konto mit Mitarbeiter-Fiche — auch Nachrichten, die an einen anderen gerichtet sind** (Leck). |
| 573 | `sakra-grund-neutral-1122.md` | 19 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — la part d'aujourd'hui, octet pour octet (banc ③, n°81 AUS et AN) |
| 574 | `sakra-ist-projektion-1122.md` | 48 | R1 | AUS** (Standard): die Ausgabe von heute, Byte für Byte (Bank ①). |
| 575 | `schreib-ohne-lesen.md` | 11 | R1 | fehlt / jeder andere Wert (**Standard, AUS**) — wie heute, bytegleich: die Version wird nachgelesen und der CAS darauf gesetzt (B1 — der Wert wurde nie auf dem Serverstand aufgebaut); ein Schlüssel „à part“ (`EIGEN_SCHLUESSEL`) geht als nackter `upsert` raus (B2). |
| 576 | `schulung-zuweisung-glocke-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: Disposition › Team › Postfach › ⋮ Aktionen › « ＋ Schulung » › « Zuweisen » schreibt die Schulung auf dem Server (`team_schulung_zuweisen`), der Schirm sagt « Schulung zugewiesen » — beim Mitarbeiter kommt **nichts** an. |
| 577 | `smart-auftragsbuch-server.md` | 16 | R1 | AUS** (absente, ou toute autre valeur que `ein`) : `geraeteSpeicher()` (`src/modules/smart/speicher.js`) rend le localStorage lui-même, au bit près comme aujourd'hui ; les deux portes serveur `smart_konto_lesen` / `smart_konto_schreiben` refusent (42501), rien n'est rangé. |
| 578 | `smart-band-sieben.md` | 7 | R1 | AUS (défaut) : la bande « Josan denkt mit » est celle d'hier, LE MÊME objet (banc : 15 profils × 10 écrans). |
| 579 | `smart-bilanz-lesen-recht.md` | 11 | R1 | AUS** (absente, ou toute autre valeur que `ein`, `EIN` compris) : chaque chemin de lecture rend, octet pour octet, ce qu'il rend aujourd'hui. |
| 580 | `smart-bilanz-luecke.md` | 15 | R1 | AUS (défaut) : rien ne paraît, l'écran est celui d'aujourd'hui. |
| 581 | `smart-erfahrung-verbunden.md` | 10 | R1 | AUS (défaut, aucune entrée) : rien ne change. · le volet Verbunden d'une Baustelle / d'un LN juge les leçons sous `{ kunde: null }` (comme hier) ; · la fin de chantier garde ses cinq étapes (contexte d'hier, octet pour octet) ; · l'Akte n'a pas de section « Erfahrung ». |
| 582 | `smart-kein-modell.md` | 15 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Wie heute: versteht die lokale Maschine einen Satz nicht, geht er pseudonymisiert an `assistent-ki` (nur Umformulierung). |
| 583 | `smart-kette-kompass.md` | 13 | R1 | AUS (par défaut, aucune entrée)** : la file des décisions, le Kompass et la Lage sont ceux d'avant, au bit près (banc « AUS : rien ne change »). |
| 584 | `smart-ki-knopf.md` | 21 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Wie heute : kein Knopf (DOM byte-gleich), `smart_ki_setzen` → 42501 für alle, `read_from` bleibt unberührt. |
| 585 | `smart-ma-pastille.md` | 12 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Der Knopf des MA bekommt `zahl={null}` wie heute: keine Zahl, Titel „noch nicht gelesen“. |
| 586 | `smart-morgen-abend.md` | 11 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Die Lage ist die von heute, Zeichen für Zeichen (Bank ③: EIN ohne den neuen Abschnitt = AUS). |
| 587 | `smart-radar-lage.md` | 11 | R1 | AUS** (absente, ou toute autre valeur que `ein`) : aucun appel (l'Akte ne range rien), aucune carte Radar dans la Lage, menu SMART à trois entrées — au bit près comme aujourd'hui. |
| 588 | `smart-staffelstab-lage.md` | 11 | R1 | AUS** (absente, ou toute autre valeur que `ein`) : le relais part et revient par la cloche comme aujourd'hui ; aucun appel de plus (assistant, Planungspanel, cloche), aucune carte dans la Lage ; les trois portes serveur refusent (42501). |
| 589 | `smart-verbunden-alle.md` | 7 | R1 | AUS (défaut, aucune entrée) : rien ne change. |
| 590 | `smart-vorschau-kette.md` | 14 | R1 | AUS (par défaut)** : la Lage d'avant, au bit près (pas de clé `fristKetten`, pas de bloc). |
| 591 | `smart-ziele-44.md` | 11 | R1 | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Nichts wird gesetzt: beide Schirme wie heute. |
| 592 | `smart-zwilling-woche.md` | 14 | R1 | AUS (par défaut)** : rien de neuf. |
| 593 | `staging-pruefung-of2-of3.md` | 19 | R1 | 10 — OF-3 AUS — Verwaltung: Test-Konto einladen — E-Mail kommt wie heute (Supabase/Brevo), Antwort `delivery: smtp_accepted` |
| 594 | `stamm-faul.md` | 19 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : alles wird beim Öffnen gesetzt und gelesen. |
| 595 | `stamm-fix_gros1_1208.md` | 15 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie vorher, Byte für Byte (Bank: md5 der gerenderten Lohn-Schirme = Basis). |
| 596 | `stamm-rechte-zu.md` | 12 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : die drei Abschnitte sind offen und montiert ; |
| 597 | `stammdaten-adresse-nur-recht.md` | 14 | R1 | fehlt / jeder andere Wert → AUS (Standard) : `app_state_feld_halt` urteilt Wort für Wort wie vorher (Fassung 20261111400200). |
| 598 | `stammdaten-eintritt-fix-1211.md` | 8 | R1 | AUS : la cellule d'avant, octet pour octet (branche de repli dans StammdatenSchirm.jsx). |
| 599 | `stammdaten-loehne-entfernen-lohn.md` | 13 | R1 | fehlt / `aus` / jeder andere Wert (auch `EIN`, `true`) → AUS (Standard) : Wort für Wort wie heute. |
| 600 | `stammdaten-schreiben-ohne-plan.md` | 41 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 601 | `stammdaten-umbenennen-plan-melden-1123.md` | 30 | R0 | Retour en arrière : supprimer l'entrée. |
| 602 | `statistik-aktion-wartet-relesen.md` | 20 | R2 | `… value — — '{"statistik.aktion_wartet_relesen":"an"}'::jsonb …` ; retour : `value - 'statistik.aktion_wartet_relesen'`. |
| 603 | `statistik-befund-abschluss-besitzer-1130.md` | 20 | R2 | `… value — — '{"statistik:befund_abschluss_besitzer_1130":"an"}'::jsonb …` ; retour : `value - 'statistik:befund_abschluss_besitzer_1130'`. |
| 604 | `statistik-befund-nach-abschluss.md` | 16 | R2 | Chemin de retour : `befundZuruecknehmen` reste permis pour un Befund `nachAbschluss` ; |
| 605 | `statistik-eingang-gedeckelt.md` | 20 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute. |
| 606 | `statistik-entscheidung-frist-pflicht.md` | 21 | R2 | `… value — — '{"statistik.entscheidung_frist_pflicht":"an"}'::jsonb …` ; retour : `value - 'statistik.entscheidung_frist_pflicht'`. |
| 607 | `statistik-ergebnis-gemerkt.md` | 21 | R2 | `… value — — '{"statistik.ergebnis_gemerkt":"an"}'::jsonb …` ; retour : `value - 'statistik.ergebnis_gemerkt'`. |
| 608 | `statistik-fix-nur-bezahlte-monate.md` | 17 | R2 | ST-05 avait réparé l'inverse : `k.ts` est réécrit à chaque modification de la condition, donc une condition retouchée en novembre effaçait de la Statistik les fixes de janvier à octobre. |
| 609 | `statistik-korrektur-nur-geaendert.md` | 20 | R2 | `… value — — '{"statistik.korrektur_nur_geaendert":"an"}'::jsonb …` ; retour : `value - 'statistik.korrektur_nur_geaendert'`. |
| 610 | `statistik-lohn-unbekannt-export.md` | 29 | R2 | `… value — — '{"statistik.lohn_unbekannt_export":"an"}'::jsonb …` ; retour : `value - 'statistik.lohn_unbekannt_export'`. |
| 611 | `statistik-lohnkosten-server.md` | 38 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — `lohnkosten_je_baustelle` gibt nichts zurück. |
| 612 | `statistik-monat-ist-1121.md` | 9 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « Monat & Statistik » zeigt nur die Stunden aus dem Plan (« Netto h »). |
| 613 | `statistik-nachtrag-periode.md` | 18 | R1 | AUS** — tous les Zeiträume, et la phrase du bas qui le dit — le bandeau d'aujourd'hui, **octet pour octet** |
| 614 | `statistik-perioden-berlin-1122.md` | 24 | R2 | `… value — — '{"statistik:perioden_berlin_1122":"an"}'::jsonb …` ; retour : `value - 'statistik:perioden_berlin_1122'`. |
| 615 | `statistik-perioden-berlin-tag.md` | 21 | R2 | `… value — — '{"statistik.perioden_berlin_tag":"an"}'::jsonb …` ; retour : `value - 'statistik.perioden_berlin_tag'`. |
| 616 | `statistik-quartal-sprung.md` | 17 | R2 | `… value — — '{"statistik.quartal_sprung":"an"}'::jsonb …` ; retour : `value - 'statistik.quartal_sprung'`. |
| 617 | `statistik-regeln-lesen.md` | 11 | R1 | fehlt / `"aus"` / jeder andere Wert → AUS (Standard) : dieselben Zeilen wie heute. |
| 618 | `statistik-teil-ablage-ehrlich-1122.md` | 15 | R1 | fehlt / alles außer `"an"` (`"aus"`, `"AN"`, `"ein"`, `true` …) — wie heute, Byte für Byte : keine Zeile wird markiert, die Schlussrechnung gibt dasselbe Objekt zurück. |
| 619 | `storage-mem-version-geparkt-1121.md` | 30 | R0 | Zurück : `update public.app_config set value = value - 'storage:mem_version_geparkt_1121' where key = 'read_from';` — sofort (die Karte wird beim nächsten Lesen übernommen). |
| 620 | `suche-antraege-recht.md` | 6 | R1 | Profil — AUS (aujourd'hui) — AN |
| 621 | `suche-antraege_nur_antr.md` | 13 | R1 | Schalter AUS (Standard, kein Eintrag): wie bisher. |
| 622 | `suche-ma_privat_nur_stamm.md` | 8 | R1 | Profil — AUS (aujourd'hui) — AN |
| 623 | `suche-rechnungen_nur_recht.md` | 16 | R1 | Schalter AUS (Standard, kein Eintrag): wie bisher. |
| 624 | `tagesbericht-ablauf-sicht-1207.md` | 25 | R0 | Zurück.** `update public.app_config set value = value - 'tagesbericht:ablauf_sicht_1207' where key = 'read_from';` |
| 625 | `tagesbericht-ablauf.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` (die Funktionen fallen, die Tabelle `tagesbericht_ablaeufe` bleibt mit ihren Vorlagen). |
| 626 | `tagesbericht-anhang.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261127120000_tagesbericht_anhang_inverse.sql`. |
| 627 | `tagesbericht-aufbewahrung-loeschen.md` | 16 | R0 | ** Wert `"aus"` per `UPDATE`, **nie** ein Entfernen des Schlüssels. |
| 628 | `tagesbericht-auftrag.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql`; für die Auskunft `supabase/rollback/20261125340000_tagesbericht_auftrag_auskunft_inverse.sql`. |
| 629 | `tagesbericht-datenschutz.md` | 111 | R0 | Stufen-Schlüssel auf `"aus"` (Auskunft ohne Stufen, Schwärzen der Stufen 42501). Geschwärztes kommt nicht zurück. |
| 630 | `tagesbericht-dialog.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` (Funktionen weg, `tagesbericht_themen_am` zurück auf den Körper von 20261124210000, Tabellen und Zeilen bleiben). |
| 631 | `tagesbericht-diktat-online.md` | 23 | R1 | Nur bei **AUS** (Diktat nur auf dem Gerät, `tagesbericht:diktat` allein) gilt weiter die Zustimmung pro Gerät (`localStorage["tagesbericht:diktat"] = "ja"`, Fiche `tagesbericht-diktat.md`), unverändert. |
| 632 | `tagesbericht-erinnerung.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261124230000_tagesbericht_erinnerung_inverse.sql`. |
| 633 | `tagesbericht-fristen.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126120000_tagesbericht_fristen_inverse.sql`. |
| 634 | `tagesbericht-josan.md` | 50 | R1 | Wert `"aus"` (oder Schlüssel entfernen): die Karte verschwindet beim nächsten Lesen der Karte; was die Person übernommen hat, ist ihr Text und bleibt. |
| 635 | `tagesbericht-kompakt.md` | 38 | R2 | Entwurf, Senden, Demo-Schreiben/Lesen) · `kompakt-pglite.test.js` (Migration: AUS bit-gleich, Schreiben/Lesen, Rückweg mit `cmp`-Gleichheit der Körper). |
| 636 | `tagesbericht-lernen.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql`. |
| 637 | `tagesbericht-modul.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql`, `supabase/rollback/20261124220000_tagesbericht_import_inverse.sql`. |
| 638 | `tagesbericht-rueckgabe.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`. |
| 639 | `tagesbericht-stand-letzte-7-tage-1201.md` | 14 | R0 | Zurück.** `update public.app_config set value = value - 'tagesbericht:stand_letzte_7_tage_1201' where key = 'read_from';` |
| 640 | `tagesbericht-stand-monat-erster-1201.md` | 14 | R0 | Zurück.** `update public.app_config set value = value - 'tagesbericht:stand_monat_erster_1201' where key = 'read_from';` |
| 641 | `tagesbericht-uebergabe.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql`. |
| 642 | `tagesbericht-uebergabe_quittung.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`. |
| 643 | `tagesbericht-vertretung.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql`. |
| 644 | `tagesbericht-vorrat.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql`. |
| 645 | `tagesbericht-vorrat_ruhe.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126110000_tagesbericht_vorrat_ruhe_inverse.sql` (3 Funktionen weg, sonst nichts). |
| 646 | `tagesbericht-vorschlag.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql`. |
| 647 | `tagesbericht-ziele.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` (Funktionen weg, Tabellen und Spalten bleiben). |
| 648 | `tagesbericht-zielgespraech.md` | 8 | R2 | Rückweg komplett (nie von selbst gespielt, VOR den Rückwegen von E und B):** `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` (Funktionen weg, Tabellen und vereinbarte Entwicklungsziele bleiben). |
| 649 | `team-alle-testkonto-hinweis.md` | 27 | R0 | Retour : `value - 'team:alle_testkonto_hinweis'`. |
| 650 | `team-antwort-im-thema-1130.md` | 8 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 651 | `team-dispofaden-glocke-gelesen-1121.md` | 11 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**, la cloche n'est pas touchée. |
| 652 | `team-entwurf-je-person.md` | 10 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** (clé `konv:<id>`). |
| 653 | `team-machat-glocke-gelesen-1121.md` | 13 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : der Effekt kehrt sofort zurück — keine Lesung der Glocke, kein Abonnement, die Darstellung wie heute. |
| 654 | `team-pastille-vollstaendig-1121.md` | 12 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — rien n'est lu en plus, mêmes chiffres. |
| 655 | `team-verwalter-wirksam.md` | 10 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten wie bisher, Byte für Byte. |
| 656 | `todo-fremde-abteilung-sperre.md` | 7 | R1 | AUS = la prod d'aujourd'hui, au bit près (`fremdeAbteilungGesperrt` rend `false` sans lire autre chose). |
| 657 | `todo-team-person-allein.md` | 8 | R1 | AUS = la prod d'aujourd'hui, au bit près (`nurDiePerson` rend `false`). |
| 658 | `ueberwachung-kosten-abteilung-1122.md` | 10 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — la vue Überwachung d'aujourd'hui, **à l'octet** (banc : empreinte sha256 du rendu de la base bc4cd2320d, teamleiter / chefin / master) ; le bloc n'est pas monté, aucune de ses requêtes n'existe |
| 659 | `ueberwachung-kosten-material-1123.md` | 10 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — le bloc « KOSTEN JE ABTEILUNG » d'aujourd'hui, **à l'octet** (banc : empreinte sha256 du bloc mesurée sur la base b2c249406d) : les 4 lignes Kraftstoff, Unterkunft, Schulung, Fuhrpark, les mêmes totaux ; aucune requête de plus (`useQueries` reçoit une liste vide, rien n'entre dans le cache) |
| 660 | `ui-abgelehnt-grund-server-1119.md` | 14 | R1 | AUS** — comme aujourd'hui — « … — keine Berechtigung. |
| 661 | `ui-barrierefrei.md` | 10 | R1 | fehlt / jeder andere Wert → AUS (Standard) : alle Helfer geben `{}` → das HTML ist Byte für Byte wie heute. |
| 662 | `ui-bereich-pastille-ziel-fahrgemeinschaft.md` | 8 | R1 | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 663 | `ui-bereich-pastille-ziel.md` | 30 | R1 | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : `ersterReiterIn`, genau wie heute, und die Pastille zeigt dieselbe Zahl. |
| 664 | `ui-chat-avatar-proportion-1119.md` | 23 | R1 | AUS** — 28 × 44 (souris), 44 × 44 sous la bulle (toucher) — comme aujourd'hui — glisse de côté à 835 (« Alle ») |
| 665 | `ui-entete-alle-1123.md` | 35 | R2 | Retour : la valeur `"aus"`. Rien à réparer : aucune donnée n'est écrite. |
| 666 | `ui-entete-modell-1123.md` | 35 | R2 | Retour : `value - 'ui:entete_modell_1123'`. Rien à réparer : aucune donnée écrite. |
| 667 | `ui-fuenf-maengel-1201.md` | 16 | R0 | Zurück.** `update public.app_config set value = value - 'ui:fuenf_maengel_1201' where key = 'read_from';` |
| 668 | `ui-fzteam-leer-klartext-1119.md` | 9 | R1 | AUS** — aucune — « Kein Mitarbeiter im Team. » (mot pour mot comme aujourd'hui) |
| 669 | `ui-iphone17-1208.md` | 44 | R0 | Zurück.** `update public.app_config set value = coalesce(value, '{}'::jsonb) - 'ui:iphone17_1208' where key = 'read_from';` (effet au rechargement). |
| 670 | `ui-kaskade-leiste-kompakt.md` | 50 | R1 | Sous AUS, ou avec une seule entrée, rien n'est observé et rien ne change. |
| 671 | `ui-material-woche-verbrauch-1119.md` | 34 | R0 | Retour : `update public.app_config set value = value - 'ui:material_woche_verbrauch_1119' where key = 'read_from';` |
| 672 | `ui-mein-zwilling-premium-1205.md` | 24 | R0 | Zurück.** `update public.app_config set value = value - 'ui:mein_zwilling_premium_1205' where key = 'read_from';` |
| 673 | `ui-monat-zu-klartext-1119.md` | 24 | R0 | Retour en arrière : supprimer l'entrée. |
| 674 | `ui-qm-freigabe-sperre-1121.md` | 22 | R0 | Retour en arrière : supprimer l'entrée. |
| 675 | `ui-responsive-gesamt.md` | 3 | R1 | Position par défaut : AUS.** Sous AUS, le rendu est EXACTEMENT celui d'aujourd'hui, mesuré, pas déduit (voir « Preuve »). |
| 676 | `ui-ressort-zwilling-1205.md` | 23 | R0 | Zurück.** `update public.app_config set value = value - 'ui:ressort_zwilling_1205' where key = 'read_from';` |
| 677 | `ui-toast-ohne-doppel-1210.md` | 4 | R2 | Retour : `'aus'`. Paie : aucun calcul touché. |
| 678 | `ui-ze-team-desktop.md` | 59 | R1 | AUS, 390 / 1024 / 1280 / 1440 / 1920** : l'écran d'hier (carte en une pile, colonne étroite à ≥ 1280). |
| 679 | `ui-zentrale-kopf-fuhrpark.md` | 9 | R0 | `update public.app_config set value = value - 'ui:zentrale_kopf' where key='read_from'`. |
| 680 | `ui-zentrale-kopf.md` | 10 | R1 | fehlt / jeder andere Wert → AUS (Standard) : kein Kopf, Wort für Wort wie heute. |
| 681 | `ui-zwilling-menue-oben-1206.md` | 24 | R0 | Zurück.** `update public.app_config set value = value - 'ui:zwilling_menue_oben_1206' where key = 'read_from';` |
| 682 | `umzug-kern.md` | 49 | R1 | Unter AUS blockiert eine Altzeile nichts, weil der Nachzieh-Auslöser ohne einen Schalter `schreib_zeile.*` = „ein“ sofort zurückkehrt. |
| 683 | `umzug-u5.md` | 101 | R1 | Bei AUS bleibt das Verhalten unverändert; die Bank „Schalter AUS“ prüft das. |
| 684 | `umzug-u9.md` | 365 | R0 | Rollback : je Migration im Kopf. |
| 685 | `unterkunft-kaution-schluessel.md` | 5 | R1 | Éteint (AUS, par défaut)** : l'app d'aujourd'hui. |
| 686 | `unterkunft-monat-garde.md` | 13 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : der Server prüft den Monat nicht (nur die App). |
| 687 | `unterkunft-plan-kreis-1208.md` | 12 | R1 | AUS (absente, autre valeur, carte illisible) = la base, à l'octet (prouvé par les bancs). |
| 688 | `urlaub-jahreswechsel-18h.md` | 21 | R1 | AUS : la lecture d'aujourd'hui, mot pour mot. |
| 689 | `urlaub-kontojahr-anzeige.md` | 25 | R1 | Clé AUS : identique à la base. |
| 690 | `urlaub-nicht-negativ-1201.md` | 14 | R0 | Zurück.** `update public.app_config set value = value - 'urlaub:nicht_negativ_1201' where key = 'read_from';` |
| 691 | `urlaub-op-gedaechtnis-1122.md` | 17 | R0 | Retour arrière :** mettre la clé à AUS (ou la retirer) dans la carte. Effet immédiat, sans redéploiement. Le champ `urlaubOpsNr` reste sur les comptes, inerte sous AUS. Aucune correction par SQL : la paie se corrige par l'app. |
| 692 | `verlauf-akteur-ma-id.md` | 12 | R1 | AUS** — celui d'avant, **octet pour octet** — aucun champ `maId` ; les clés sont exactement `drole, droles, email, name, rolle` |
| 693 | `verlauf-antraege-wie-bildschirm.md` | 98 | R2 | GF liest 8; eigene Zeile und Zeuge bleiben · ③ Lohn-Maske 431350 unverändert unter AUS und AN · ④ Rückweg · ⑤ anon → 42501 · ⑥ künftige Partition. |
| 694 | `verlauf-archiv-tabelle.md` | 41 | R0 | Retour AUS** : éteindre ne suffit pas une fois le geste fait. L'app relirait des renvois dans `app_state`. Il faut d'abord remettre les valeurs (ROLLBACK sans perte, en tête de la migration) : `update public.app_state a set value = e.value from archiv.eventlog_kv_tage e where e.key = a.key and a.value like '{"t20_ausgelagert"%';` Avant le geste, éteindre suffit. |
| 695 | `verlauf-lohn-verdeckt-kv-1122.md` | 24 | R1 | absente / toute valeur sauf `"an"` (**défaut : AUS**) — la lecture d'aujourd'hui, octet pour octet, chaque compte, chaque chemin (banc ②) |
| 696 | `verlauf-lohnsatz-maske.md` | 48 | R1 | AUS (Schlüssel fehlt, Produktion):** Ablehnung mit dem bisherigen Satz „Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen.“; der Bildschirm bietet „richtigstellen“ wie bisher an (`!erlaubt`). |
| 697 | `vernetzung-admin-tuer-1217.md` | 24 | R0 | Retour** : retirer la clé. Les gestes reviennent au prochain chargement. Aucune donnée n'est à reprendre. |
| 698 | `vernetzung-ausfuehrer-1217.md` | 24 | R1 | clé AUS : `stufeHandeln` ne lit rien, n'appelle rien et rend `{ lief: false, grund: "aus" }`. |
| 699 | `vernetzung-auto-max-1217.md` | 21 | R0 | Retour** : `supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql` d'abord, puis `supabase/rollback/20261217202100_auto_max_katalog_inverse.sql`, puis `supabase/rollback/20261217202000_auto_max_inverse.sql`. Ensemble, elles remettent EXACTEMENT les lignes d'avant (niveau, source, auteur, date, motif), puis retire le trigger, la fonction et les tables du lot. |
| 700 | `vernetzung-entwurf-objekt-1217.md` | 32 | R0 | Retour** : retirer la clé. Les ordres déjà posés gardent leur `json` ; sans la clé, leur geste n'a plus d'exécuteur et l'ordre se ferme « ohne_ausfuehrer ». Rien n'est à reprendre. |
| 701 | `vernetzung-ereignis-1217.md` | 17 | R1 | Clé AUS : `{ aus: true }`, rien n'est écrit. |
| 702 | `vernetzung-ich-1217.md` | 19 | R0 | Retour** : retirer la clé. Les gestes reviennent au prochain chargement ; rien n'est à reprendre. |
| 703 | `vernetzung-leser-1217.md` | 24 | R0 | Retour en arrière** : clé absente → les chemins d'avant V2. Migration : l'inverse de V2 d'abord, puis celui de V1. |
| 704 | `vernetzung-luecken-1217.md` | 22 | R0 | Retour en arrière** : clé absente → rien de V8 pour ce domaine. L'inverse rend le corps de V7 avec la seule garde « luecke is null » ; tables et colonnes restent. |
| 705 | `vernetzung-schutz-regler-1217.md` | 41 | R1 | AUS = corps d'avant V3, même avec des plafonds montés ; |
| 706 | `vernetzung-wirkung-1217.md` | 58 | R0 | Retour en arrière** : clé absente. Aucune migration, rien n'est écrit en plus. |
| 707 | `vertrag-komma.md` | 52 | R0 | Retour : rebuild sans la variable (ou `aus`) et redéployer. |
| 708 | `verwaltung-anforderung-erledigt-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentSpeichern` ruft `anforderungErledigen` nicht auf, keine Glocke wird angefasst. |
| 709 | `verwaltung-av02-bestandsschutz-erneuerung.md` | 35 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Gesetzte Marken bleiben am Dokument, werden aber unter AUS nicht gelesen. |
| 710 | `verwaltung-av17-schulung-monat-zu.md` | 30 | R0 | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 711 | `verwaltung-einsatzfreigabe-glocke-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke wird zurückgezogen, die Glocken-Tür wird nicht gerufen. |
| 712 | `verwaltung-konten-hotfix-1213.md` | 20 | R2 | Die Funktionen : `supabase/rollback/20261213680000_konten_hotfix_akte_verknuepfen_inverse.sql` (löscht keine Daten ; verknüpfte/deaktivierte Konten bleiben, jeder Schritt steht im Verlauf). |
| 713 | `verwaltung-konto-fix-1208.md` | 19 | R1 | AUS : Text wie bisher, aufs Byte. |
| 714 | `verwaltung-kosten-archiviert.md` | 13 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute: keine Checkbox, nur aktive Baustellen. |
| 715 | `verwaltung-lesefehler-nicht-planbar.md` | 36 | R1 | fehlt / alles außer `"ein"` (**Standard: AUS**) — Genau wie heute : die gefallene Lesung geht als leeres Dossier durch. |
| 716 | `verwaltung-loehne-nicht-purgen.md` | 24 | R1 | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute : der Blob wird wie bisher ohne die Lohnfelder abgelegt. |
| 717 | `verwaltung-medizin-name-bewahren.md` | 22 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `entmaskiert` gibt das EMPFANGENE Objekt zurück, Byte für Byte, maskierter Name eingeschlossen. |
| 718 | `verwaltung-nachweis-eingang-glocke-1130.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte — keine Glocke. |
| 719 | `verwaltung-nicht-planbar-rueckzug-1204.md` | 19 | R1 | AUS (défaut)** — comme hier : aucun appel, la cloche reste jusqu'au prochain changement de régime |
| 720 | `verwaltung-papierkorb-spur.md` | 16 | R1 | fehlt / alles ausser `"an"` (**Standard : AUS**) — das Dokument bekommt nur `deletedAt`, wie heute. |
| 721 | `verwaltung-plansperre-zelle-auf-stand-1119.md` | 13 | R1 | AUS** (absente, autre valeur, carte illisible) — comme aujourd'hui : le type envoyé par l'écran est écrit tel quel. |
| 722 | `verwaltung-pruefung-glocke-erledigt-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentPruefen` ruft `pruefungGlockeErledigen` nicht auf, keine Glocke wird angefasst. |
| 723 | `verwaltung-pruefung-nach-aenderung.md` | 49 | R0 | Zurück: das Feld `pruefungOffenSeit` bleibt stehen, wird aber AUS nicht gelesen. |
| 724 | `verwaltung-uk11-betten-gesperrt-1119.md` | 10 | R1 | AUS** (absente, autre valeur, carte illisible) — comme aujourd'hui : pas de champ `bettenGesperrt`. |
| 725 | `verwaltung-urlaub-saisie-fest.md` | 5 | R1 | AUS heißt: Verhalten wie heute, byte-gleich (Bank, Block [AUS]: die drei Fehler unten als « comportement prod (faute connue) »). |
| 726 | `verwaltung-urlaub-unter-minimum.md` | 3 | R1 | AUS par défaut.** Éteint, rien n'est rendu, rien n'est calculé. |
| 727 | `verwaltung-wiederhergestellt-glocke-1121.md` | 11 | R1 | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentWiederherstellen` ruft `entferntGlockeErledigen` nicht auf, keine Glocke wird angefasst. |
| 728 | `waechter-glocke-nur-mit-recht.md` | 10 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: jedes Dispo-Konto schreibt jede Glocke. |
| 729 | `wirtschaft-marge-rechnung.md` | 18 | R1 | AUS (Standard) — wie heute, byte-gleich: `margeRechnungAnwenden` gibt dasselbe Objekt zurück. |
| 730 | `ze-sakra-rolle-knoepfe.md` | 18 | R1 | Fehlt / anderer Wert → AUS (Standard): wie heute, Wort für Wort. |
| 731 | `zeile-lesen.md` | 11 | R1 | Standard ist AUS: fehlt der Wert oder steht etwas anderes, liest der Browser den Blob, byte-gleich wie heute. |
| 732 | `zeit-checkin-korrektur-glocke-1121.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 733 | `zeit-ist-hinweis-strikt.md` | 3 | R1 | AUS par défaut** : la phrase d'aujourd'hui. |
| 734 | `zeit-lnw-pause-deklariert-1122.md` | 9 | R1 | AUS** : la pause de la RÈGLE du Nachweis (30 min jusqu'à 10 h, 60 au-delà), comme aujourd'hui, à l'octet. |
| 735 | `zeit-lohn-pause-deklariert-1122.md` | 11 | R1 | AUS** : la pause de la RÈGLE (Schichtmodell, sinon la Pausenregel `pauseMinFor`), comme aujourd'hui, à l'octet (21:00–09:45 → 60 retenues, 11 h 45 payées). |
| 736 | `zeit-schicht-fahrt-nachtrag.md` | 3 | R1 | AUS par défaut** : tout reste comme aujourd'hui. |
| 737 | `zeit-zf-mineurs.md` | 3 | R1 | AUS par défaut** : tout reste comme aujourd'hui. |
| 738 | `zeitbefund-anwesen-folgt-person-1121.md` | 23 | R0 | Retour en arrière : supprimer l'entrée. |
| 739 | `zeitbefund-ba03-abzb1.md` | 5 | R1 | Schlüssel — Datei — AUS (heute) — `"an"` — Art — Bank |
| 740 | `zeitbefund-ba03-l25.md` | 6 | R1 | Schlüssel — Datei — AUS (heute) — `"an"` — Art — Bank |
| 741 | `zeitbefund-durchfuehrung-erwartet-pflicht-1121.md` | 9 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : wie heute, Byte für Byte. |
| 742 | `zeitbefund-ist-abweichung-glocke-1121.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 743 | `zeitbefund-ist-glocke-rueckwirkend-sammeln.md` | 14 | R1 | fehlt / alles ausser `"an"` (**Standard: AUS**) — genau wie heute: eine Glocke je Zelle. |
| 744 | `zeitbefund-qualifiziert-glocke-1121.md` | 11 | R1 | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 745 | `zeitbefund-zf06-restrisiken.md` | 23 | R1 | AUS** — rien : `ist_zeiten` n'est pas même lu, aucune entrée au Verlauf |
| 746 | `zeiten-ist-offen-bis-antwort.md` | 10 | R1 | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — la saisie se ferme au tap si les deux heures se lisent ; une heure illisible la laisse ouverte. |
| 747 | `zwilling-ablauf-kontrolle-1213.md` | 29 | R0 | Retour** : clé ≠ "an". Inverse (ferme la porte, n'efface rien) : `supabase/rollback/20261213080000_zwilling_ablauf_kontrolle_inverse.sql`. |
| 748 | `zwilling-admin-voll-1205.md` | 9 | R1 | AUS** : `tagesbericht_dialog_gf(uuid)` = le corps de 20261125220000 à l'octet. |
| 749 | `zwilling-alle-sinne-1213.md` | 7 | R1 | AUS** : l'app d'hier à l'octet. |
| 750 | `zwilling-alt-rueckbau-1213.md` | 15 | R0 | Retour** : `read_from["zwilling:alt_rueckbau_1213"]` ≠ « an ». |
| 751 | `zwilling-autopilot-1214.md` | 5 | R1 | Toute autre valeur, ou clé absente = AUS = l'app d'aujourd'hui, à l'octet. |
| 752 | `zwilling-bilanz-gemessen-1213.md` | 21 | R1 | fehlt / jeder andere Wert → AUS: die Karte von gestern (Fälle), nichts zusätzlich gelesen. |
| 753 | `zwilling-cockpit-fuenf-offen-1214.md` | 22 | R0 | Retour** : `read_from["zwilling:cockpit_fuenf_offen_1214"]` ≠ « an ». |
| 754 | `zwilling-concept-reste-1213.md` | 53 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 755 | `zwilling-digzw-premium-1213.md` | 50 | R0 | Retour arrière** : retirer la valeur (aucune migration, rien d'écrit). |
| 756 | `zwilling-echo-still-1216.md` | 28 | R0 | Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql` (remet les quatre corps d'hier, retire les déclencheurs et les deux fonctions neuves ; aucune donnée effacée). |
| 757 | `zwilling-ein-zustand-1213.md` | 27 | R0 | Retour** : clé ≠ "an" ; inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213050000_zwilling_ein_zustand_inverse.sql`. |
| 758 | `zwilling-eine-seite-rueckbau-1213.md` | 22 | R0 | Retour** : `read_from["zwilling:eine_seite_rueckbau_1213"]` ≠ « an ». |
| 759 | `zwilling-eine-verteilung-1213.md` | 25 | R1 | Clé AUS** : `zwilling_katalog_stand()` rend sa sortie d'hier à l'octet, `stand.js` ne lit ni ne garde `meine` : `empfangsProfile` rend exactement ce qu'il rendait. |
| 760 | `zwilling-einheitlich-ensemble-1217.md` | 20 | R0 | Retour : la remettre à « aus » (ou l'ôter) ; effet immédiat, rien à nettoyer. Inverse SQL : `supabase/rollback/20261217100000_zwilling_einheitlich_ensemble_inverse.sql` (corps de 20261216100200, fonction de clé retirée). |
| 761 | `zwilling-eskalation-1204.md` | 5 | R2 | Migration `20261204100050_netz_eskalation.sql` (Bereich 20261204100050–20261204100070), Inverse `supabase/rollback/20261204100050_netz_eskalation_inverse.sql` (nie automatisch). |
| 762 | `zwilling-eskalation-verantwortung-1204.md` | 85 | R1 | AUS / ohne Zeilen / nichts eingestellt: `'{}'` — die Antwort von gestern. |
| 763 | `zwilling-f2b-fristen-1213.md` | 24 | R1 | AUS** — `fristenKatalog()` rend `FRISTEN_KATALOG` lui-même (les 11 d'hier, même objet) ; aucun lecteur ne change. |
| 764 | `zwilling-fokus-premium-1213.md` | 27 | R0 | Retour** : `read_from` sans la clé. |
| 765 | `zwilling-freigabe-vorab-1216.md` | 29 | R0 | Rollback** : clé AUS (aucun état serveur). |
| 766 | `zwilling-fristen-wirken-1213.md` | 42 | R0 | Retour** : `read_from` sans la clé. |
| 767 | `zwilling-funktion-regler-1204.md` | 5 | R2 | Migration `20261204200900_netz_funktion_last.sql`, Inverse `supabase/rollback/20261204200900_netz_funktion_last_inverse.sql` (nie automatisch). |
| 768 | `zwilling-gleichlauf-signal-weg-1204.md` | 31 | R1 | AUS → **dieselbe Promise wie gestern** (dasselbe Objekt). |
| 769 | `zwilling-grenzen-l7-1213.md` | 31 | R0 | Rollback** : clé AUS. Serveur : `supabase/rollback/20261213760000_l7_frist_rejeu_inverse.sql` (remet les deux fonctions dans leur corps de 731200, n'efface aucune donnée). |
| 770 | `zwilling-impakt-mehr-1213.md` | 16 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): die drei Formulare wie bisher, Zeichen für Zeichen. |
| 771 | `zwilling-katalog-ueberall-1213.md` | 65 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an"). Inverse serveur (n'efface rien : rattachements et contrôle restent, corps d'hier remis, porte des cloches fermée) : `supabase/rollback/20261213110000_zwilling_katalog_ueberall_inverse.sql`. |
| 772 | `zwilling-katalog-verteilung-1213.md` | 34 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. Inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213030000_zwilling_katalog_verteilung_inverse.sql`. |
| 773 | `zwilling-kette-premium-1213.md` | 27 | R0 | Retour** : `read_from` sans la clé. |
| 774 | `zwilling-leitstand-premium-1213.md` | 27 | R0 | Retour** : retirer la clé de `read_from`. Rien côté serveur. |
| 775 | `zwilling-leitstand-reste-1214.md` | 4 | R0 | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; rendu comparé à l'octet avant / après). |
| 776 | `zwilling-leitstand-voll-1213.md` | 62 | R0 | Retour** : `read_from` sans la clé. |
| 777 | `zwilling-ma-erweitert-1208.md` | 50 | R0 | Zurück** : `update public.app_config set value = value - 'zwilling:ma_erweitert_1208' where key = 'read_from';` |
| 778 | `zwilling-material-lehren-1213.md` | 16 | R1 | AUS** : le formulaire d'hier, aucune lecture. |
| 779 | `zwilling-material-objekt-1213.md` | 19 | R1 | AUS** : objekt_art null pour un article, comme hier. |
| 780 | `zwilling-mein-fokus-1208.md` | 4 | R2 | Migration `20261208034000_zwilling_mein_fokus.sql`, Inverse `supabase/rollback/20261208034000_zwilling_mein_fokus_inverse.sql`. |
| 781 | `zwilling-mein-profil-schritte-1208.md` | 4 | R2 | Migration `20261208021500_zwilling_mein_profil_schritte.sql`, Inverse `supabase/rollback/20261208021500_zwilling_mein_profil_schritte_inverse.sql`. |
| 782 | `zwilling-mein-zwilling-1205.md` | 27 | R0 | Zurück** : `update public.app_config set value = value - 'zwilling:mein_zwilling_1205' where key = 'read_from';` Inverse de la migration : `supabase/rollback/20261205112300_tagesbericht_mein_zwilling_inverse.sql` (55000 sous la clé). |
| 783 | `zwilling-mein-zwilling-ma-1205.md` | 26 | R0 | Zurück.** `update public.app_config set value = value - 'zwilling:mein_zwilling_ma_1205' where key = 'read_from';` |
| 784 | `zwilling-messung-1203.md` | 4 | R2 | Migration `20261203000100_netz_messung.sql`, Inverse `supabase/rollback/20261203000100_netz_messung_inverse.sql` (nie automatisch). |
| 785 | `zwilling-messung-alles-1213.md` | 19 | R0 | `read_from["zwilling:messung_alles_1213"]` ≠ « an ». Inverses : `supabase/rollback/2026121363*_inverse.sql` (droits retirés / fonctions d'objectif rendues muettes ; aucune donnée effacée). |
| 786 | `zwilling-modul-band-1213.md` | 32 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. Aucune migration. |
| 787 | `zwilling-modul-verhalten-1213.md` | 74 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an"). Une migration additive (20261213710000, inverse `supabase/rollback/20261213710000_zwilling_vorhersage_schliessen_inverse.sql`, sans DELETE) : elle ne dépend pas de la clé et reste en place. |
| 788 | `zwilling-notation-im-rang-1213.md` | 25 | R0 | Retour** : retirer la clé de `read_from`. |
| 789 | `zwilling-ort-im-rang-1213.md` | 18 | R0 | Retour** : `read_from` sans la clé. |
| 790 | `zwilling-plan-wirkung-1213.md` | 23 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): `planWirkungMerken` kehrt sofort zurück — nichts gemerkt, nichts eingehängt, nichts geladen, nichts gelesen. |
| 791 | `zwilling-profil-regelkreis-1213.md` | 21 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 792 | `zwilling-q1-konzept-1213.md` | 61 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 793 | `zwilling-q2-konzept-1213.md` | 270 | R0 | Retour** : retirer la clé de `read_from`. Rien côté serveur. |
| 794 | `zwilling-q3-konzept-1213.md` | 125 | R0 | Retour** : retirer la clé de `read_from`. |
| 795 | `zwilling-q5-t7-1213.md` | 88 | R0 | Retour** : clé ≠ "an". Une seule migration (ligne 348), additive, avec son inverse ; non appliquée. |
| 796 | `zwilling-q6-konzept-1213.md` | 17 | R0 | Retour** : retirer la clé de `read_from`. Rien côté serveur. |
| 797 | `zwilling-raccord-36-1213.md` | 65 | R0 | Retour** : `read_from` sans la clé (ou ≠ "an"). |
| 798 | `zwilling-regler-1213.md` | 28 | R0 | Retour** : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213090000_zwilling_regler_inverse.sql`. |
| 799 | `zwilling-regler-eine-seite-1213.md` | 21 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): die Übersicht wie bisher, Zeichen für Zeichen. |
| 800 | `zwilling-regler-premium-1213.md` | 41 | R0 | Retour** : retirer la clé de `read_from`. Rien à défaire côté serveur. |
| 801 | `zwilling-regler-schnell-1216.md` | 25 | R0 | Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql` (corps d'hier, retrait de la fonction de clé). |
| 802 | `zwilling-rejeu-global-1204.md` | 48 | R1 | Unter AUS unverändert « Verwerfen ». |
| 803 | `zwilling-rejeu-reglage-1203.md` | 118 | R1 | Unter AUS: nichts geändert (keine Karte). |
| 804 | `zwilling-schliessen-katalog-1213.md` | 26 | R0 | Retour** : `read_from` sans la clé ; inverse serveur (ferme la porte, n'efface rien) : `supabase/rollback/20261213100000_zwilling_schliessen_inverse.sql`. |
| 805 | `zwilling-schritt-steuerung-1204.md` | 6 | R2 | Migration `20261204201000_netz_schritt_steuerung.sql`, Inverse `supabase/rollback/20261204201000_netz_schritt_steuerung_inverse.sql` (nie automatisch). |
| 806 | `zwilling-signal-regler-1204.md` | 7 | R2 | Migration `20261204200700_netz_signal_regler.sql`, Inverse `supabase/rollback/20261204200700_netz_signal_regler_inverse.sql` (nie automatisch). |
| 807 | `zwilling-signal-regler-t6abis-1204.md` | 8 | R2 | `supabase/rollback/20261204202210_netz_signal_regler_waechter_tage_inverse.sql` (55000 sous la clé ; retire la fonction). |
| 808 | `zwilling-signal-schwelle-1204.md` | 14 | R0 | zurück: der Motor versucht es beim nächsten Lauf (alle 15 min), `netz_vorschlaege_folgen` zählt « bleibt » (bestehende Rotation). |
| 809 | `zwilling-stufe5-1213.md` | 48 | R0 | Retour** : `read_from` sans la clé ; inverse serveur (corps d'hier rendus, portes fermées, rien d'effacé) : `supabase/rollback/20261213775000_zwilling_stufe5_inverse.sql`. |
| 810 | `zwilling-stundenkette-1213.md` | 25 | R0 | Retour** : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213060000_zwilling_soll_inverse.sql`. |
| 811 | `zwilling-uploads-verbunden-1214.md` | 46 | R0 | Retour** : clé ≠ "an". Inverse serveur : `supabase/rollback/20261214200000_zwilling_uploads_verbunden_inverse.sql`. Il retire le déclencheur et les fonctions ; les faits restent, et ceux encore ouverts sont fermés (`zu = inverse`). Rien n'est effacé. |
| 812 | `zwilling-verlauf-ehrlich-1213.md` | 7 | R1 | AUS** (absente, ≠ « an », carte illisible) : rendu d'hier, à l'octet (prouvé par les bancs `*-verlauf-ehrlich-1213*`). |
| 813 | `zwilling-vorwoche-uebung-1213.md` | 21 | R1 | fehlt / jeder andere Wert → AUS (Standard, Prod): der Leitstand wie bisher, keine Karte. |
| 814 | `zwilling-warum-erstes-1213.md` | 29 | R1 | AUS** : la bande et le volet d'hier, au caractère près ; aucune lecture de plus. |
