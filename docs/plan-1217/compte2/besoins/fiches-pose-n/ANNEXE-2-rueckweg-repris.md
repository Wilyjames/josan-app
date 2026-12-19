# Annexe 2 — les 589 lignes `**Rückweg**` du patch 03 (PRÊT 2)

Chaque ligne est la copie mot pour mot d'une phrase déjà écrite dans la fiche, placée après le paragraphe (liste, tableau) qui la contient.
Seule retouche de forme : quand la phrase commençait par une étiquette en gras (« **Retour** : »), le « ** » de fin d'étiquette est retiré, puisque la ligne porte déjà « **Rückweg** : ».
Contrôle par script (`v2` du filtre, voir LISEZ-MOI) : pas de « ** » orphelin, pas de « Profil » en tête, au moins 15 lettres, pas de « | » remplacé ni de bloc de code, pas de ligne de tableau. 41 lignes ont échoué : elles sont sorties du patch et passent à trancher (annexe 1).
Fiches de paie et de projets : exclues (LISEZ-MOI).

| # | Fiche | Ligne ajoutée (après « **Rückweg** : ») |
|---|-------|------|
| 1 | `abschluss-monat-veraendert-hinweis.md` | AUS — rien : aucune relecture de plus — l'app d'aujourd'hui, **octet pour octet** |
| 2 | `abwesenheit-aenderung-nach-genehmigung.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute. |
| 3 | `abwesenheit-au-fehlt-server-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : `au_fehlt_server_ticken` liest nichts und schreibt nichts (`{"lauf":"aus"}`). |
| 4 | `abwesenheit-entscheid-glocke-weg-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 5 | `abwesenheit-rueckzug-glocke-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 6 | `abwesenheit-waechter-nicht-beim-lesen-1121.md` | Zurück : `update public.app_config set value = value - 'abwesenheit:waechter_nicht_beim_lesen_1121' where key = 'read_from';` |
| 7 | `abwesenheit-zurueck-ehrlich.md` | AUS : `abwesenheitTor.zurueckziehen` comme la base : sur un refus non nommé de l'écrivain, le retour porte `antrag: neu` (storniert) alors que rien n'est écrit. |
| 8 | `abwesenheit-zurueckziehen-maid-1122.md` | Retour en arrière : `value - 'abwesenheit:zurueckziehen_maid_1122'`. |
| 9 | `anmeldung-speicher_voll_raeumen.md` | AUS (défaut) : l'adaptateur ne retire RIEN et laisse remonter le refus du navigateur — exactement comme s'il n'était pas là. |
| 10 | `anschlaege-anforderung-aus-aushang-1130.md` | AUS : kein Knopf, nichts ändert sich. |
| 11 | `anschlaege-anforderung-schliessen-1130.md` | AUS : nichts wird gelesen oder geschrieben. |
| 12 | `anschlaege-nur-besetzte-rollen.md` | AUS = la prod d'aujourd'hui, au bit près (`besetzteRollen` rend `null`, la boucle des rôles est inchangée). |
| 13 | `anschlaege-version-signiert-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Unterschrift ist ein ISO-Zeitstempel. |
| 14 | `antraege-gespraech-teamleiter.md` | Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement). |
| 15 | `antraege-gespraech-termin-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte ; nichts wird geladen. |
| 16 | `antraege-gespraech-termin-2-1201.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 17 | `antraege-gespraech-termin-3-1201.md` | Zurück. `update public.app_config set value = value - 'antraege:gespraech_termin_3_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000200_gespraech_termin_3_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an` ; rend les trois portes de 20261130235100 à l'octet ; retire les quatre fonctions neuves. À jouer avant l'inverse de 20261130235100. |
| 18 | `antraege-gespraech-termin-ma-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. |
| 19 | `antraege-motiv-nur-entscheider.md` | AUS (défaut, clé absente) : chaque lecture et chaque écriture de `state:antraege` comme avant, à l'octet (banc ⓪ : comparé à la lecture faite AVANT de jouer la migration, pour les 15 profils, avec et sans « eigene »). |
| 20 | `antraege-ohne-maid-name-eindeutig-1122.md` | Inverse : `supabase/rollback/20261122140000_hf_antraege_ohne_maid_name_eindeutig_inverse.sql`. |
| 21 | `app-state-fileindex-dispo-eng.md` | `app_state_eigen_schreiben` sous AUS, par une session Dispo : même code 42501 qu'aujourd'hui (message différent : « ne s'écrit pas ainsi » au lieu de « n'a pas de part »). |
| 22 | `arbeitsunfall-foto.md` | AUS, c'est l'écran du 12.11 **octet pour octet** : le repli décidé par M1 après l'audit FAUTE-ARBEITSUNFALL-01 reste en vigueur tant que la clé est éteinte. |
| 23 | `assets-ohne-luecke.md` | `"aus"` (défaut) : comme avant. |
| 24 | `assistent-verfuegbarkeit-fenster-1130.md` | retour : `value - 'assistent:verfuegbarkeit_fenster_1130'`. |
| 25 | `audit-kennzahlen-schirm.md` | fehlt (Standard) — **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| 26 | `audit-nk-abschluss-ma.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : wie heute, Byte für Byte — kein neues Feld, keine neue Glocke. |
| 27 | `auth-konto-ohne-akte-hinweis.md` | AUS — rien : le texte nu d'aujourd'hui, **octet pour octet**, et aucune entrée nulle part |
| 28 | `auth-passwort-zehn.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : mindestens 6 Zeichen, Meldung « Passwort: mindestens 6 Zeichen ». |
| 29 | `autopilot-planung-1214.md` | Les deux AUS = l'app d'aujourd'hui, à l'octet. |
| 30 | `berliner-tag.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — `server_heute()` = `current_date`: genau wie heute. |
| 31 | `bestaetigung-abgelehnt-ohne-ersatz-1130.md` | Rollback : `supabase/rollback/20261130101000_l1_abgelehnt_ohne_ersatz_inverse.sql`. Banc : `src/__tests__/l1-plan-1130/v2-abgelehnt-ohne-ersatz-pglite.test.js`. |
| 32 | `bestaetigung-erfassen-nach-conf2-1118.md` | Retour en arrière : supprimer l'entrée. |
| 33 | `bestaetigung-erinnern-glocke-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « ⏰ Alle erinnern » (Bestätigungen › Unbestätigt-Board) schreibt je erreichbarem Mitarbeiter eine App-Mitteilung und erhöht die Stufe — **keine Glocke**. |
| 34 | `bestaetigung-plan-tor-1121.md` | Retour en arrière : supprimer l'entrée. |
| 35 | `bestaetigung-planungsfaelle-alle-1130.md` | AUS : nichts wird gelesen, das Board ist wie bisher. |
| 36 | `bestaetigung-planungsfall-erinnerung-1130.md` | État livré ÉTEINT (clé absente) : le job tourne à vide (`{lauf:"aus"}`), rien n'est écrit. |
| 37 | `bestaetigung-schicht-ohne-ende-1201.md` | Zurück. `update public.app_config set value = value - 'bestaetigung:schicht_ohne_ende_1201' where key = 'read_from';` |
| 38 | `bestaetigung-stellvertretend-nur-app.md` | AUS — tout porteur de `plan.write` que la garde g6 laisse passer (les planificateurs `plan.anlegen` : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter) — aujourd'hui |
| 39 | `bestaetigung-woche-ablehnung.md` | fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten byte-gleich wie bisher. |
| 40 | `bestaetigung-zellname-fiche-1121.md` | Retour en arrière : supprimer l'entrée (les réponses écrites sous la fiche restent en base, plus lues). |
| 41 | `bestaetigung-zuruecknehmen-refus-bleibt-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Wocheneintrag wird ganz gelöscht. |
| 42 | `boot-auto-neu-laden.md` | AUS (défaut) : l'écran et son bouton, à l'identique. |
| 43 | `business-bg-unfallanzeige-frist-1213.md` | Retour : `read_from["business:bg_unfallanzeige_frist_1213"]` ≠ « an » ; inverse `supabase/rollback/20261213200200_n3_bg_frist_inverse.sql` (refuse tant que la clé est AN). |
| 44 | `business-fz-panne-werkstatt-1213.md` | Retour : la clé ≠ « an ». Sans migration ; les véhicules déjà en `werkstatt` y restent jusqu'à un changement à la main ou à la clôture de leur panne. |
| 45 | `business-fz-tuev-sortie-1213.md` | Retour : la clé ≠ « an ». Inverse `supabase/rollback/20261213200400_n3_fz_tuev_sortie_inverse.sql` : il retire le job et la fonction, ne rouvre et n'efface aucune cloche, et refuse tant que la clé est AN. |
| 46 | `business-lv-alarm-server-1213.md` | Retour : `read_from["business:lv_alarm_server_1213"]` ≠ « an ». |
| 47 | `business-rechnung-fehlt-alle-wochen-1213.md` | Retour : `read_from["business:rechnung_fehlt_alle_wochen_1213"]` ≠ « an ». |
| 48 | `business-rechnung-ueberfaellig-1213.md` | Retour : `read_from["business:rechnung_ueberfaellig_1213"]` ≠ « an ». |
| 49 | `c15-e19-01-chat-abteilung-schreiben.md` | AUS (défaut, `scharf = false`) : mot pour mot comme aujourd'hui (banc ① : chaque lecture et écriture = celles d'avant la migration, à l'octet, 15 profils + MA + un compte à deux profils). |
| 50 | `chantier-foto-eigen.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : jedes Dispo-Profil jedes Bild ; der Mitarbeiter nur seines. |
| 51 | `chantier-ln-anfrage-empfaenger.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : wer `ln.select` hat (master, chefin, teamleiter, statistiker, lnb, qm). |
| 52 | `chantier-ln-gf-pruefen.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `ln.bearbeiten` (Administrator, LN-Manager). |
| 53 | `chantier-spiegel-fest.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : jedes Profil mit dem Recht (10 bzw. 15 Dispo-Profile) — auch Löschen und Fälschen des Archivs. |
| 54 | `chat-abteilung-gesten-eigene.md` | AUS (défaut) : rien ne change. |
| 55 | `chat-bearbeitung-glocke-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: korrigiert jemand seine Nachricht (✎, 30-Minuten-Fenster), zeigt die Blase den neuen Text, die Glocke « Neue Nachricht: … » aber weiter die ALTE Vorschau. |
| 56 | `chat-glueckwunsch-selbst-1119.md` | Retour : `value - 'chat:glueckwunsch_selbst_1119'`. |
| 57 | `chat-nebendaten.md` | Schalter AUS (Standard, kein Eintrag): die Funktion prüft Recht und Paare, ändert nichts, antwortet `{aus: true}`. |
| 58 | `chat-ruecknahme-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Rücknahme ruft `raeumeNachrichtGlocken` nicht auf, keine Glocke wird gelesen oder angefasst. |
| 59 | `chat-tabellen-schutz.md` | Fehlt → AUS (Standard): wie bisher. |
| 60 | `chat-teamchat-id-drossel.md` | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : `neueGruppenNachrichtId()` rendet `"g_" + <Zeit in 36> + "_" + <acht Zeichen>` — die Form von heute, Zeichen für Zeichen. |
| 61 | `cockpit-metier.md` | fehlt (Standard) — **AUS**: nichts wird gemountet, keine Lesung mehr — die App von heute, identisch |
| 62 | `concept-ablaeufe-v2-1216.md` | Retour en arrière : clé absente ou différente de "an" → le Planspiel lit la v2 d'aujourd'hui (`profilVerteilungV2.json`) à l'octet. Le banc ⑤ compare la sortie complète de `quellenFuer` avec et sans la clé. La clé n'a d'effet que là où `concept:planspiel_1215` est « an », puisque sans Planspiel aucun lecteur ne tourne. |
| 63 | `concept-band-premium-reste-1214.md` | AUS (absente, toute autre valeur, carte illisible) : la bande premium d'aujourd'hui, à l'octet (md5 de la scène relevé sur 46145857ee, banc ①), et rien ne part de la bande premium. |
| 64 | `concept-dispo-nach-stunden-1214.md` | clé absente ou ≠ "an" → Dispoteam › Anfragen d'aujourd'hui, au caractère près (banc ①). |
| 65 | `concept-impakt-vor-speichern-1214.md` | clé absente ou ≠ "an" → rien rendu, rien calculé (banc ①). |
| 66 | `concept-jumeau-ablaeufe-1216.md` | Retour (Rückweg) : clé absente ou différente de "an" → chaque lecteur du jumeau reçoit de la porte l'ancien catalogue (`profilVerteilungV2.json`, le même objet) et aucun signal de plus : l'app est identique à l'octet (banc « fonctions » `src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js`, partie AUS). |
| 67 | `concept-kette-im-leitstand-1214.md` | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; HTML comparé, maillons 5, 7 et un maillon qui perd des heures ouverts). |
| 68 | `concept-konto-ohne-akte-1214.md` | Geliefert AUS — AUS = der Leitstand von gestern, aufs Byte (nichts wird gelesen, kein Aufruf). |
| 69 | `concept-leitstand-kette-reste-1214.md` | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ①). |
| 70 | `concept-plan-unterkunft-1214.md` | Retour : clé absente ou ≠ « an » → l'écran d'hier ; rien n'est écrit, rien à défaire. |
| 71 | `concept-planspiel-1215.md` | clé absente ou ≠ "an" → « Mein Zwilling » d'aujourd'hui, au caractère près (banc ①, HTML comparé ; navigateur : aucun onglet, aucun style posé, aucune variable de la ville). |
| 72 | `concept-signale-v2-1216.md` | Retour (Rückweg) : clé absente ou différente de "an" → l'app est identique à l'octet (banc ⑥ et ⑧ de `src/modules/signale1216/__tests__/signalPlan-1216.test.js`, qui compare la sortie complète de `quellenFuer` avec et sans la clé). Côté serveur, les migrations SIGNALE sont inertes tant que la clé n'est pas « an », et chacune a son inverse dans `supabase/rollback/`. |
| 73 | `concept-v2-autonomie-1216.md` | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/autonomie/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `autonomie/__tests__/zulaessigkeit.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 74 | `concept-v2-l0-1216.md` | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/l0/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `l0/__tests__/messung.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 75 | `concept-v2-personal-1216.md` | clé absente ou ≠ "an" → les quatre entrées de `src/modules/v2/personal/index.js` rendent `null` ; aucun écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 76 | `concept-v2-propagation-1216.md` | Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_propagation_1216"] = "aus"`) ; rien n'a été écrit, rien n'est à défaire. Retrait complet : supprimer `src/modules/v2/propagation/` et `src/modules/v2/recette/`. |
| 77 | `concept-v2-resilienz-1216.md` | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/resilienz/` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 78 | `concept-v2-ressourcen-1216.md` | Retour : laisser ou remettre la clé à « aus » (`read_from["concept:v2_ressourcen_1216"] = "aus"`) ; aucune donnée n'a été écrite, il n'y a rien à défaire. Retrait complet : supprimer `src/modules/v2/ressourcen/`. |
| 79 | `concept-v2-szenario-1216.md` | clé absente ou ≠ "an" → les 21 entrées de `src/modules/v2/szenario/index.js` rendent `null` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 80 | `concept-v2-zeit-1216.md` | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/zeit/` ; hors src/modules/v2 seuls les hôtes nommés importent v2 (banc `zeit/__tests__/zeit.test.js` « AUS = l'app identique »), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Banc de pureté du moteur : `zeit/__tests__/zeit.test.js`. Inventaire 16.6 : `v2/__tests__/rueckweg-16-6-1219.test.js`. |
| 81 | `concept-v2-ziel-1216.md` | clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/ziel/` ; aucun écran n'importe ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. |
| 82 | `concept-verhalten-rest-1214.md` | Clé AUS : codiert faux et la phrase d'hier, au caractère près. |
| 83 | `concept-vernetzung-1217.md` | Retour en arrière : clé absente → rien ne change. La migration s'enlève par son inverse (deux `drop function`). |
| 84 | `concept-zeitbefund-ln-1214.md` | Retour : clé absente ou ≠ « an » → la file et la boucle d'hier ; rien n'est écrit, rien à défaire. |
| 85 | `concept-ziel-hebel-klick-1214.md` | Schlüssel auf AUS — sofort die Karte von gestern (die Hebel wieder als stille Markierungen); nichts zurückzuspielen. |
| 86 | `d2-runbook.md` | Das ist richtig und kein Grund zum Rückweg. |
| 87 | `dateien-postfach-eingang-baustelle-name.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der durchgereichte Name wird nicht benutzt, die Glocke nennt Woche und Rang. |
| 88 | `datum-streng.md` | Retour : rebuild sans la variable et redéployer. Ce qui a été enregistré pendant EIN ne revient pas tout seul. |
| 89 | `db-pflichten.md` | Altzeile « RE ohne LN » (unter AUS entstanden) : andere Felder ändern, Woche unverändert neu schreiben — geht — geht (nicht angefasst, gezählt) |
| 90 | `demo-werksreset-uk-probleme-1122.md` | Retour en arrière : supprimer l'entrée. |
| 91 | `diag-fehler-zaehler.md` | Le serveur répond `{zaehler: "aus"}` et n'écrit rien. |
| 92 | `dispo-import-alias-aus-daten.md` | `an` auf `false` setzen oder die Zeile entfernen → AUS → die Konstanten, Wort für Wort. |
| 93 | `dispoteam-glocke-hintergrund-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: `senden` wartet auf die Glocke(n) an die Konten der Empfänger, `reagieren` auf `sende` / `zurueckziehenAlle`. |
| 94 | `doku-fix-gros2-1208.md` | AUS (absent, Standard, Prod) : les quatre écrans rendent l'app d'avant octet pour octet (banc `src/__tests__/m3-fix-gros2-1208/aus-md5.test.jsx`, mêmes md5 sur b27562e58a et sur la branche). |
| 95 | `dokumente-archiv-nachholen.md` | Elle ne rattrape pas l'arriéré : les 529 versions déjà dépassées partent par le passage de lot existant (`dokumente_vorversionen_auslagern`, comme `prod-4s-1` du 31.10, avec sa sauvegarde et son `rueckweg`) — geste de déploiement, pas de code. |
| 96 | `dokumente-ketten-filter-vorher.md` | Rollback : couper l'interrupteur (§4) suffit, puisqu'AUS = 431340. Sinon, rejouer la fonction de 431340. |
| 97 | `dokumente-ma-beteiligt-schluessel.md` | Retour : inchangé (l'interrupteur). La pose reste CONDITIONNELLE (§ en tête). |
| 98 | `dokumente-work-mem-1216.md` | `supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql` (`RESET work_mem`, mêmes fonctions). |
| 99 | `duplikat-nach-speichern.md` | Retour : rebuild sans la variable et redéployer. |
| 100 | `durchfuehrung-kontrolle-cadenas.md` | Retour : `update public.app_config set value = value - 'durchfuehrung.kontrolle_cadenas' where key='read_from'`. |
| 101 | `durchfuehrung-krank-zurueck-melden.md` | AUS par défaut : tout reste comme aujourd'hui. |
| 102 | `durchfuehrung-plan-tor-1121.md` | Retour en arrière : supprimer l'entrée. |
| 103 | `eigen-eintrag-chats-autor.md` | Zurück : `update public.app_config set value = value - 'eigen_eintrag.chats_autor' where key = 'read_from';` — sofort. Rollback der Migration : `drop trigger if exists trg_18_fuelreq_chats_garde on public.app_state; drop function if exists public.app_state_fuelreq_chats_garde(); drop function if exists public.fuelreq_chats_garde_an();` |
| 104 | `eigen-eintrag.md` | Schalter AUS (Standard, kein Eintrag): die neue Tür ruft die alte, unverändert. |
| 105 | `eigen-lesen-viele.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — wie heute: unter 16 kB der alte Weg. |
| 106 | `einladung-ms-1203.md` | Schalter aus (sofort Supabase/Brevo wie heute). |
| 107 | `einreichen-krank-datum-de-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 108 | `einsatzsteuerung-avis-eine-pro-woche-1204.md` | Retour en arrière : supprimer l'entrée. |
| 109 | `einsatzsteuerung-avis-nur-offen-1128.md` | absente / autre — l'app d'aujourd'hui : la cloche « Neue Schicht zugewiesen — N Schichten, bitte bestätigen » posée par « Plan senden » porte toutes les Schichten de l'homme, déjà confirmées comprises ; rien n'est lu en plus |
| 110 | `einsatzsteuerung-entfernt-wieder-senden-1121.md` | Retour en arrière : supprimer l'entrée. |
| 111 | `entscheidungen-nur_recht.md` | Schalter AUS (Standard, kein Eintrag): die Liste wie bisher. |
| 112 | `entscheidungen-quelle-label.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 113 | `fahrgemeinschaft-adresse-gilt-ab.md` | AUS — `ma.start`, le champ courant, quel que soit le jour — la ligne d'avant, mot pour mot. |
| 114 | `fahrgemeinschaft-handfahrten-ma.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 115 | `fahrgemeinschaft-plaetze-deckel.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 116 | `fahrgemeinschaft-register-recht.md` | Zurück: Wert entfernen — sofort wieder heute. Kein gespeicherter Wert ändert sich. |
| 117 | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 118 | `fix-abschluss-ln-dokumente-1213.md` | Retour : `read_from["fix:abschluss_ln_dokumente_1213"]` ≠ « an ». |
| 119 | `fix-eine-abwesenheit-1217.md` | clé AUS → `zwilling_konto_abwesend` et `tagesbericht_abwesend_am` rendent ce que rendaient leurs corps d'avant (banc ①) ; |
| 120 | `fix-kein-falscher-null-1213.md` | Retour : `read_from` sans la clé. Aucune migration. |
| 121 | `fix-leser-akteur-1218.md` | AUS (absente, ≠ « an ») : comme aujourd'hui — acteur inconnu, l'appel part au même tour. |
| 122 | `fix-netz-lesen-ohne-stamm-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 123 | `fix-nur-hauptprofil-1213.md` | Retour : `read_from` sans la clé ; inverse serveur (remet les corps d'hier, ferme les deux portes neuves, n'efface rien) : `supabase/rollback/20261213121300_zwilling_nur_hauptprofil_inverse.sql`. |
| 124 | `fix-profile-alle-1217.md` | clé AUS → `profileZeile()` rend "" et la phrase sous le titre de « Mein digitaler Zwilling » est celle d'hier, à l'octet (banc ①). Aucune migration. |
| 125 | `fix-profile-sicht-1216.md` | Inverse SQL : `supabase/rollback/20261217200000_fix_profile_sicht_inverse.sql` (corps d'avant à l'octet, la fonction de clé reste, inerte ; aucun DROP, aucune donnée). |
| 126 | `fix-stundenkette-wahrheit-1213.md` | Retour : `read_from` sans la clé. Aucune migration. |
| 127 | `fix-unterkunft-lesen-1217.md` | clé AUS → `fix_unterkunft_1217_gesperrt()` rend faux et les policies restrictives `fix_g7_lesen` laissent tout passer (la lecture d'hier, banc ①). Inverse SQL : `supabase/rollback/20261217200300_fix_unterkunft_lesen_inverse.sql` (policies et fonctions retirées). Aucun droit n'est retiré de `role_permissions`, aucune ligne touchée. |
| 128 | `fix-vertretung-recht-1217.md` | clé AUS → `rollen_von` rend, pour chaque compte, ce que rendait le corps de 20261031123730 (c14) (banc ①) ; une ligne du journal ne donne alors aucun droit ; |
| 129 | `fix-vertretung-vorschlag-1217.md` | clé AUS → `zwilling_vertretung_vorschlag_anwenden()` n'écrit rien (réponse `angewendet: false`). Une fois appliquée, l'inverse `supabase/rollback/20261217200100_fix_vertretung_vorschlag_inverse.sql` remet à vide chaque ligne écrite par la proposition et que personne n'a changée (aucun DELETE) ; la Leitung peut aussi changer chaque ligne dans l'écran Verteilung. |
| 130 | `fix-wochenplan-gleichzeitig-1218.md` | Retour en arrière (AUS) : `value - 'fix:wochenplan_gleichzeitig_1218'`. |
| 131 | `flotte-fuelwk-treffpunkt.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — genau wie heute: Basisadresse des Blocks, Verbrauch ungeprüft (leer → 0 l, 0 €). |
| 132 | `fuhrpark-abzug-glocke-zurueck-1121.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 133 | `fuhrpark-adac-frist-1204.md` | Inverse : `supabase/rollback/20261204200120_fuhrpark_adac_frist_inverse.sql` (rend le corps de 20261129901500 à l'octet). |
| 134 | `fuhrpark-d3-16-1123.md` | Retour : `value - 'fuhrpark:d3_16_1123'`. |
| 135 | `fuhrpark-fuehrerschein-60-server-1204.md` | Inverse : `supabase/rollback/20261204200110_fuhrpark_fuehrerschein_60_server_inverse.sql`. |
| 136 | `fuhrpark-fuehrerschein-d2-1204.md` | Clé AUS : `t15Gruppen` et `drahtKatalogT15` rendent le MÊME objet (banc t15-draht ①) : appels et catalogue d'hier. |
| 137 | `fuhrpark-fuehrerschein-nur-lesen.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 138 | `fuhrpark-fz04-tuev-grenzen.md` | AUS : comme avant), `ba05-tagestakt.test.js`. |
| 139 | `fuhrpark-gf11-reparatur-freigabe.md` | AUS : le cycle d'aujourd'hui). |
| 140 | `fuhrpark-glocke-lot2-1205.md` | Éteindre la clé (AUS = hier à l'octet). |
| 141 | `fuhrpark-glocke-lot3-1205.md` | Éteindre la clé (AUS = hier à l'octet). |
| 142 | `fuhrpark-rf2-archiv.md` | fehlt / `aus` / jeder andere Wert → AUS (Standard) : R-F2 Wort für Wort wie heute. |
| 143 | `fuhrpark-schaden-handfahrt-zaehlt-1121.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. „Schaden / Unfall melden“ kennt als genutztes Fahrzeug: zugewiesen, Zuordnung, Protokoll, bestätigte Fahrgemeinschaft. |
| 144 | `fuhrpark-schaden-monat-zu-warnung-1121.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 145 | `fuhrpark-schaden-nur-eigenes-fahrzeug.md` | AUS (défaut) : rien ne change, l'écriture directe passe comme aujourd'hui. |
| 146 | `fuhrpark-team-sicht.md` | Retour : `update public.app_config set value = value - 'fuhrpark:team_sicht' where key='read_from'`. |
| 147 | `fuhrpark-tuev-60-server-1204.md` | Inverse (jamais joué d'office) : `supabase/rollback/20261204200100_fuhrpark_tuev_60_server_inverse.sql` (job et 2 fonctions ; aucune ligne effacée). |
| 148 | `fuhrpark-tuev-sperre-server-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute (nur der Browser verweigert). |
| 149 | `funktion-sas-infrago-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 150 | `gate-sweep-refus-am-zustand-1122.md` | AUS (défaut ; variable absente ou autre que `an`) — la mesure d'aujourd'hui, cellule pour cellule ; l'empreinte `KRITERIEN` est inchangée (le registre en place reste valide) |
| 151 | `geld-sicht.md` | AUS heißt: Verhalten wie heute, byte-gleich (Bank: „AUS = vorher“, Konto für Konto). |
| 152 | `geraet-berechtigungen.md` | AUS (Standard) : nichts ändert sich. |
| 153 | `glocke-dm-zurueckziehen.md` | Fehlt → AUS (Standard): wie bisher. |
| 154 | `glocke-empfaenger-schutz.md` | Fehlt / anderer Wert → AUS (Standard): wie bisher. |
| 155 | `glocke-erinnerung-homonym-refus.md` | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : die Adresse des ersten Namensgleichen, Byte für Byte wie heute — mit dem Fehler. |
| 156 | `glocke-frisch-1123.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"AN"`, `true` — jeder andere Wert als `"an"`) : wie heute. |
| 157 | `glocke-keine-auferstehung-upsert-1124.md` | Any other value or a missing key gives AUS (today's behaviour, unchanged). |
| 158 | `glocke-meneurs-keine-auferstehung-1130.md` | AUS (Standard, Eintrag fehlt, jeder andere Wert als `"an"`) : Byte für Byte wie vorher. |
| 159 | `glocke-panel-v2.md` | AUS (défaut) : le panneau d'avant, à l'identique. |
| 160 | `glocke-push-noetig-1208.md` | Clé push AUS : la cloche de `glocke:noetig_1208` à l'octet (banc `glocke-konto-streng-lesen.test.js`). |
| 161 | `glocke-retrait-attend-envoi-1121-df64-uk212.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute. |
| 162 | `glocke-retrait-attend-envoi-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute. |
| 163 | `glocke-stichtag-accuse-knopf.md` | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute, Zeichen für Zeichen — mit seinem Fehler. |
| 164 | `glocke-team.md` | Fehlt → AUS (Standard): wie bisher, Wort für Wort. |
| 165 | `glocke-uebernehmen-keine-auferstehung-1201.md` | Zurück. `update public.app_config set value = value - 'glocke:uebernehmen_keine_auferstehung_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000300_glocke_uebernehmen_1064_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le corps de 20261106140200 à l'octet. |
| 166 | `heute-fg-abgefahren-weg.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**. |
| 167 | `hotfix-abdeckung-1214.md` | Schlüssel auf AUS — sofort die Karte von heute; nichts zurückzuspielen. |
| 168 | `hotfix-chiffres-c-1217.md` | clé AUS → chaque écran rend ce qu'il rend aujourd'hui, à l'octet (banc ①). |
| 169 | `hotfix-chiffres-c5-1217.md` | clé AUS → la formule rend ce qu'elle rend aujourd'hui, à l'octet (banc ①). |
| 170 | `hotfix-chiffres-einsatz-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` ② : rendus et sorties comparés à la base 68cdb3a561 (cea39e9d30 + hotfix:gewohnheit_ruhig_1215), valeurs éteintes : absente, « aus », « AN », « true », « », « ein »). Aucune donnée à reprendre, aucun stockage. |
| 171 | `hotfix-chiffres-lage-1215.md` | clé absente ou ≠ "an" → la Lage d'aujourd'hui, à l'octet (banc, bloc AUS : empreintes md5 de la Lage premium semaine / Vorwoche / KW suivante / sans plan, du Beobachter (2 scènes), du Vorausblick et des Ziele, relevées sur la base cea39e9d30). |
| 172 | `hotfix-dark-inline-1112.md` | Retour : annuler le commit (git revert) dans un train. |
| 173 | `hotfix-du-std-1216.md` | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 174 | `hotfix-einsatz-ruhig-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling et ZwillingBefund rendus contre leur version de la base 44cd4f079a, sous la carte de prod du 15.12, 5 mondes, 4 valeurs éteintes). Aucune donnée à reprendre, aucun stockage, aucune migration. |
| 175 | `hotfix-entlasten-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : chaque fichier touché rendu contre sa version de la base 2cfbe7e8a3, sous la carte de prod, clé absente / « aus » / « AN » / vide). Aucune donnée à reprendre : le seul état est le choix ouvert / replié de chaque bloc, gardé sur l'appareil (`v2:entlasten_1215:falten`, un oui / non par bloc). |
| 176 | `hotfix-gewohnheit-ruhig-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx de la base cea39e9d30, sous la carte de prod du 15.12 après la pose d — einsatz_ruhig AN —, 5 mondes, 4 valeurs éteintes). Aucune donnée à reprendre, aucun stockage, aucune migration. |
| 177 | `hotfix-glossar-1216.md` | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 178 | `hotfix-guten-tag-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : Lage, MaKopfTor et EntlastenFalte rendus contre leur version de la base fbbaf09671, sous la carte de prod du 15.12 où `hotfix:entlasten_1215` = « aus »). Aucune donnée à reprendre, aucun stockage. |
| 179 | `hotfix-kette-kopf-1215.md` | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; 16 rendus — fermé et chaque maillon ouvert, avec et sans les clés de détail — identiques octet pour octet à la base 32e078af07). |
| 180 | `hotfix-lager-zuordnen-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : rattachement nom → article, noms à vereinheitlichen, calcul du Lager et rendu de l'onglet Lager-Abgleich contre la prod 68cdb3a561, 4 valeurs éteintes, même avec des `zugeordneteNamen` déjà posés). Les noms gardés restent sur l'article, inertes clé AUS ; pour les retirer : « Zuordnung lösen » clé AN. Aucune migration. |
| 181 | `hotfix-leitstand-schnell-1214.md` | Schlüssel auf AUS — sofort der Leitstand von gestern; nichts zurückzuspielen. |
| 182 | `hotfix-lesbar-1215-erledigt.md` | clé absente ou ≠ "an" → les écrans d'hier, à l'octet (bancs : chaque cas AUS ; la Lage bureau comparée à l'octet). |
| 183 | `hotfix-lexoffice-vorschau-1214.md` | AUS (absente) : la prod d'hier, à l'octet. |
| 184 | `hotfix-machbarkeit-paar-1215.md` | Schlüssel auf AUS — sofort das Verhalten von heute; nichts zurückzuspielen. |
| 185 | `hotfix-ruhe-wochengrenze-1215.md` | Schlüssel auf AUS (entfernen oder „aus“) — sofort das Verhalten von heute; nichts zurückzuspielen. |
| 186 | `hotfix-rund-um-die-uhr-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet : `tagesDeckung` est celle de schichtSpuren.js (banc ② : 4 000 jours tirés au sort, 4 valeurs éteintes, résultats identiques) ; dans App.jsx, la branche AUS de chaque ligne complétée est la ligne d'aujourd'hui (banc ② : App.jsx sans ses 3 compléments = 8483d8f83e à l'octet). Aucune donnée, aucun stockage, aucune migration. |
| 187 | `hotfix-stunden-einmal-1215.md` | clé absente ou ≠ "an" → les tuiles du Leitstand d'aujourd'hui, à l'octet (banc ① ; sorties de `bedingungenMessen`, `ausnahmen` et `zustandKacheln` comparées à l'octet avec la base ce5534b662, clés voisines AUS et AN). |
| 188 | `hotfix-tank-ma-premium-1214.md` | AUS : aucun attribut, aucune classe neuve ; le balisage d'hier octet pour octet (vérifié sur les quatre cas : vide, abgelehnt, offen, solde > 0, avec et sans Fahrt dans la semaine). |
| 189 | `hotfix-texte-1214.md` | Livrée **AUS** : rien n'est appelé, l'app d'aujourd'hui bit pour bit (vérifié au banc). |
| 190 | `hotfix-uhrzeit-lesen-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : `splitUhrzeit` contre celui de la base 68cdb3a561 sur toutes les heures de l'audit et ~10 000 formes, 4 valeurs éteintes ; PlanZwilling rendu à l'octet). Aucune donnée réécrite, aucun stockage, aucune migration : le texte de l'heure dans le plan ne change pas, seule sa lecture change. Éteindre la clé rend la lecture d'aujourd'hui. |
| 191 | `hotfix-wahre-worte-1216.md` | Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer. |
| 192 | `hotfix-wirkung-datum-1215.md` | AUS : à l'octet (empreinte md5 de 5 cas relevée sur la base). |
| 193 | `hotfix-wochenplan-karten-1215.md` | clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx de 8483d8f83e, 6 mondes, 2 cartes de clés, 4 valeurs éteintes : 48 rendus identiques). Aucune donnée, aucun stockage, aucune migration. |
| 194 | `hotfix-zahlen-1215.md` | clé absente ou ≠ "an" → la feuille « Vor dem Senden prüfen » d'aujourd'hui, à l'octet (banc `src/__tests__/zahlen-1215/hotfix-zahlen-1215.test.jsx` : 11 scènes — Lexoffice, Kalender, Lage — dont l'empreinte md5 a été prise sur la base 2cfbe7e8a3, `fixtures/hotfix-zahlen-1215-aus.json` ; clé absente, « aus », « AN », « true », « », « ein »). |
| 195 | `josan-antrag-arten.md` | AUS (absente ou ≠ `ein`) : l'Assistant lit les phrases comme hier (aucun ajout de grammaire demandé) ; le brouillon Urlaub et la porte `antragVorbereiten` sont rendus au bit près comme avant. |
| 196 | `josan-assistent-premium-1213.md` | Relevé au banc local (clé AUS, 1007 clés de prod sur « an ») : le HTML de `.ja.ja-gross` du build prod et du build de cette branche est identique sur les cinq onglets, à 390 et 1440 px (seule l'heure d'une réponse diffère). |
| 197 | `josan-deutsch_zuerst.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 198 | `josan-dimensionen.md` | Avec AUS, l'assistant se comporte comme avant, octet pour octet : pas d'interception, aucun composant monté. |
| 199 | `josan-ma_heute.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 200 | `josan-vorwarnen.md` | AUS : la carte rend `null` sans rien calculer ; la Lage est au bit près celle d'avant. |
| 201 | `josan-zustaendig.md` | AUS : `mitZustaendig` rend le relais TEL QUEL (même référence) ; l'écran est au bit près celui d'avant. |
| 202 | `kasten-kraftstoff-betrag.md` | Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm. |
| 203 | `ketten-bestaetigung-nach-senden-1130.md` | retour : `value - 'ketten:bestaetigung_nach_senden_1130'`. Aucun texte neuf hors du mot de la précondition. |
| 204 | `ketten-ersatz-abgelehnt-1130.md` | retour : `value - 'ketten:ersatz_abgelehnt_1130'`. |
| 205 | `ketten-spaete-lesung-verworfen-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Zähler wird mitgezählt, aber nie gelesen. |
| 206 | `komm-abwesenheit-maske.md` | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute, Zeichen für Zeichen. |
| 207 | `komm-alle-sehen.md` | AUS (défaut, clé absente) : la règle d'avant, à l'identique. |
| 208 | `komm-anfragen-nur-mit-recht.md` | AUS (Standard, kein Eintrag) : wie heute — die Ansicht genügt. |
| 209 | `komm-antraege-ansicht.md` | Schalter AUS (Standard, kein Eintrag) : wie heute — jeder sieht die Rubrik. |
| 210 | `komm-konto-inaktiv-zu.md` | Fehlt → AUS (Standard): wie bisher. |
| 211 | `komm-nur-eigene-nachrichten.md` | AUS (Standard, kein Eintrag) : wie heute, bitgenau (E2 von MsgsView unverändert). |
| 212 | `komm-quittung-einmal-1130.md` | AUS (Standard, kein Eintrag) : wie heute, bitgenau — `setMsgs` wird direkt gerufen. |
| 213 | `komm-zuruecknehmen.md` | Zurück : `update public.app_config set value = value - 'komm:zuruecknehmen' where key = 'read_from';` — sofort ; keine Daten nachzuspielen. |
| 214 | `konto-gueltig.md` | Si la porte revient à AUS (`konto_gueltig_sperre_setzen(false)`), ces 265 lignes `akzeptiert` deviennent fausses : relire le manifeste de production (`node scripts/db-manifest.mjs produktion --schreiben`) et les retirer dans le même passage. |
| 215 | `konto-name-leer-hinweis.md` | AUS par défaut. Éteint, l'écran d'hier à l'octet. |
| 216 | `koordination-anhang-glocke-wie-bericht.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 217 | `koordination-aufgaben-garde.md` | Retour : `update public.app_state_c15_schalter set scharf = false where tuer = 'e18_01'`. Retour complet de la migration : ROLLBACK de son en-tête (corps 160200, puis drop de `koord_t1_urteil(text, text, text, text)` ; la ligne `e18_01` reste, sans effet). |
| 218 | `koordination-befund-wiederkehr.md` | Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement). Le journal déjà écrit reste en place et ne gêne pas : sous AUS il n'est plus lu. |
| 219 | `koordination-eskalation-ab-uebergabe-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, die Frist zählt ab `createdAt`. |
| 220 | `koordination-eskalation-episode-1130.md` | AUS (Standard) : Kennungen wie bisher. |
| 221 | `koordination-eskalation-server-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute. |
| 222 | `koordination-uebergabe-am-garde-1130.md` | Vollständig : ERST die Inverse von 198700 (`supabase/rollback/20261130198700_g4fix_uebergabe_am_neutralisieren_inverse.sql` → Körper 198300, die Garde, die ablehnt), DANN die von 198300 (Prod-Körper 4344a038). |
| 223 | `kraftstoff-alarm-server.md` | Retour AUS : la fonction rend `{"aus":true}`. Les cloches déjà posées restent, et l'écran reprend la main. |
| 224 | `kraftstoff-anfrage-glocke-weg-1121.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 225 | `kraftstoff-anfrage-korrektur.md` | migration et sous AUS = aujourd'hui ; |
| 226 | `kraftstoff-beleg-ablehnen.md` | absente / autre — l'app d'aujourd'hui : aucun bouton ; la porte `kraftstoff_beleg_ablehnen_protokollieren` refuse (55000) ; les gardes sont inertes |
| 227 | `kraftstoff-beleg-geldfelder-fest.md` | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute. |
| 228 | `kraftstoff-beleg-zuschneiden-1208.md` | AUS: unverändert gestern, Byte für Byte. |
| 229 | `kraftstoff-chat-zuruecknehmen-knopf-1121.md` | Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen_knopf_1121' where key = 'read_from';` — sofort ; bereits zurückgenommene Nachrichten zeigen dann wieder ihren Text (die Marke bleibt). |
| 230 | `kraftstoff-chat-zuruecknehmen.md` | Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen' where key = 'read_from';` — sofort. |
| 231 | `kraftstoff-geld-einsatzleitung-maske.md` | absente (posé par la migration : rien) / toute valeur ≠ `"an"` — **AUS** : `app_state_eigen_spec_von` rend exactement ce qu'elle rendait, pour toutes les clés et les 16 rôles (banc ②, essayé avec `AN`, `ein`, `true`) |
| 232 | `kraftstoff-konto-verwaist-1119.md` | AUS (absente, autre valeur) — comme aujourd'hui : le nom vient des Anfragen/Bewegungen/Konten, aucun marquage |
| 233 | `kraftstoff-lexoffice-ersetzt-pruefen-1206.md` | Zurück: Schlüssel entfernen oder `"aus"` (sofort wirksam, nächste Prüfung). |
| 234 | `kraftstoff-lexoffice-status-frisch-1206.md` | AUS: Verhalten von gestern belegt (eine Lesung pro Minute, nichts nach Prüfung/Freigabe), Rendering mit/ohne `beleg` identisch. |
| 235 | `kraftstoff-lexoffice-streng-1208.md` | (AUS: Zustand zurück, wie gestern); |
| 236 | `kraftstoff-lexoffice-testlauf-rueckzug-1206.md` | Zurück: Schlüssel entfernen oder `"aus"`. |
| 237 | `kraftstoff-lexoffice-tick-trocken-1206.md` | Zurück: Schlüssel entfernen oder `"aus"`. |
| 238 | `kraftstoff-ma-doppel-lesen.md` | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute. |
| 239 | `kraftstoff-mehrere-belege-1201.md` | Retour : remettre la clé AUS ; les Belege à Teile déjà posés restent lisibles et décidables. |
| 240 | `kraftstoff-motiv-pflicht.md` | absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) — **AUS** : rien ne change (bancs ⑤ serveur, ④ porte) |
| 241 | `kraftstoff-notfall-beleg-uebernehmen.md` | absente / autre — l'app d'aujourd'hui : Tankbeleg « fehlt », réclamé au Mitarbeiter |
| 242 | `kraftstoff-offline-vorbehalt-1121.md` | Zurück : `update public.app_config set value = value - 'kraftstoff:offline_vorbehalt_1121' where key = 'read_from';` |
| 243 | `kraftstoff-rueckzahlung-nur-genehmigt.md` | fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute (Client und Server). |
| 244 | `kraftstoff-server-eingang.md` | absente / toute valeur ≠ `"an"` — **AUS** : la valeur écrite est identique (banc ②, essayé avec `AN`, `ein`) |
| 245 | `kraftstoff-tag-absage-grund.md` | AUS — le formulaire d'aujourd'hui — comme aujourd'hui : aucun champ neuf écrit, même si l'appel en porte un ; le déclencheur rend la main tout de suite — cloche et écrans d'aujourd'hui |
| 246 | `kraftstoff-tage-vor-annehmen.md` | AUS — celle d'aujourd'hui, **octet pour octet** : le choix ne paraît qu'après le clic |
| 247 | `kv-spiegel-azkeinstellungen.md` | Retour en arrière : retirer l'entrée de `kv_spiegel`. |
| 248 | `kvs-dispomsgs.md` | AUS (der Schlüssel fehlt heute in `read_from`) = `kv` : der Schirm von heute, Zeichen für Zeichen. |
| 249 | `leerstand-eine-regel.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — beide Hälften wie heute : zwei Lesungen, und die Übersicht nennt den Unterschied. |
| 250 | `lesen-fehler-gnade.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : jeder Leseausfall (online, mit Profil) geht sofort ans Band. |
| 251 | `lesen-frische-15s.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : jede Lesung geht zum Server ; der Kopf teilt nur die Lesung im Flug (a/l-storage). |
| 252 | `lesen-spiegel-konto-marke.md` | `update public.app_config set value = value - 'lesen:spiegel_konto_marke' where key = 'read_from';` — der Client liest `read_from` alle 5 Minuten neu. Die Marke bleibt liegen und schadet nicht. Wert, den der Code liest : `"an"` (`git grep "lesen:spiegel_konto_marke"`). ETAT-CIBLE-Zeile : bei A.mig anzulegen. |
| 253 | `lexoffice-schluessel-app-1202.md` | Migration `20261202000700_lexoffice_schluessel_app.sql` (nur neue Funktionen, keine Tabelle, kein Recht auf Bestehendes), Inverse `supabase/rollback/20261202000700_lexoffice_schluessel_app_inverse.sql`. |
| 254 | `lexoffice-tankbeleg-1201.md` | Zurück: Schlüssel auf `aus` — sofort: keine neue Zeile, kein Abholen, kein Aufruf. |
| 255 | `ln-anforderung-schliessen.md` | AUS (Standard, kein Eintrag): nichts ändert sich — die Anforderung « Leistungsnachweis senden » bleibt offen. |
| 256 | `ln-anmahnen-bestaetigen-1122.md` | AUS, autre valeur, carte illisible, AN annulé, AN confirmé, rien à envoyer, fiche). |
| 257 | `ln-anschreiben-sperre.md` | Retour : retirer la clé — rien n'est écrit, rien n'est à défaire. |
| 258 | `ln-auf-kommando.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — wie heute: der Wochenplan (planFolger, `lib/dokument/planFolger.js`) legt LN-Vorbereitung und Checkliste je Baustelle von selbst an; das Anlegen einer Akte legt die Checkliste an (`PhaseCSchirme.jsx#checklisteMitAkte`). |
| 259 | `ln-buero-kopf-1212.md` | Schlüssel AUS (sofort) : neue Entwürfe wie gestern. |
| 260 | `ln-digital-ohne-dokument-zaehlt-nicht-1208.md` | Migration `supabase/migrations/20261208025500_ln_digital_ohne_dokument_korrektur.sql` (UPDATE seul, idempotente, trace `log_event` `ln.digital_korrektur_1208`), inverse `supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql`. |
| 261 | `ln-dossier-monatssperre.md` | AUS (Standard, kein Eintrag): nichts ändert sich. |
| 262 | `ln-entfernen-reihenfolge-1121.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — fichier, puis ligne. |
| 263 | `ln-gesten-ehrlich-1121.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — sur un refus, mois clos, la ligne `ln_entfernt` part comme avant, octet pour octet. |
| 264 | `ln-in-korrektur-glocke-1130.md` | AUS : arguments, écran et cloches d'hier. |
| 265 | `ln-klaerung-frist-1130.md` | `update public.app_config set value = value - 'ln:klaerung_frist_1130' where key = 'read_from';` — ou `supabase/rollback/20261130121000_l3_klaerung_fristen_glocken_inverse.sql`. |
| 266 | `ln-ma-digital.md` | Standard AUS: der Server bleibt wie heute, und der Client bietet den Knopf **nicht** an (`lnMaDigitalErlaubt()` = false, auch wenn die Migration fehlt). |
| 267 | `ln-mail-einrichtung-1204.md` | Inverse `supabase/rollback/20261204001200_ln_mail_dienst_inverse.sql` nur, wenn der Vault wieder den service_role-Schlüssel trägt (Geste der Eigentümerin). |
| 268 | `ln-mail-signatur-pflicht-1204.md` | Inverse `supabase/rollback/20261204202020_ln_mail_signatur_1204_inverse.sql`. |
| 269 | `ln-mail-verlauf-1204.md` | Inverse `supabase/rollback/20261204202010_ln_mail_verlauf_1204_inverse.sql`. |
| 270 | `ln-nummer-geburt-rolle-1204.md` | Inverse `supabase/rollback/20261204202030_…_inverse.sql` (Körper von 20261204000100). |
| 271 | `ln-ordre-unterschrift.md` | Sous AUS : `versenden` seul, appel identique. |
| 272 | `ln-rechnung-aufheben-nr-1206.md` | AUS = die Argumente von gestern (JSON identisch) → 0 Verlaufszeilen; |
| 273 | `ln-rechnung-rueckweg.md` | Code : `src/modules/ln/rechnungRepository.js` (`zuruecksetzen` @rueckweg, `lnRechnungRueckwegAn`), `src/modules/ln/rechnungInsPlan.js` (1 ligne). |
| 274 | `ln-signatur-konto.md` | Retour AUS : les signatures gardent leur champ `konto`, inerte. ROLLBACK complet (en tête de la migration) : `drop trigger trg_41b_ln_signatur_konto on public.app_state; select public.dokumente_probe_wachen_angleichen();` |
| 275 | `ln-vorbereitet-nur-auf-wunsch.md` | Sous AUS : MOT POUR MOT la prod (une photo passe comme aujourd'hui ; pas de blocage avant l'allumage). |
| 276 | `lot-l-antraege-eigen-strikt.md` | Schalter entfernen (AUS = Körper von vorher, Wort für Wort) ; ganz zurück: den Block `app_state_ma_antraege_sicht` aus `20261103172100` neu einspielen. |
| 277 | `lot-l-sicherheit.md` | Alle fünf: AUS (kein Eintrag) = Verhalten von heute, Wort für Wort. |
| 278 | `ma-anforderung-karte-bis-dokument-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute — die Karte zeigt nur Anforderungen, deren Glocke der Mitarbeiter noch nicht gelesen hat. |
| 279 | `ma-antraege_per_id.md` | AUS (absent, défaut) : rapprochement par le nom, identique à avant. |
| 280 | `ma-arbeitsunfall.md` | AUS (Standard, kein Eintrag): die App wie heute. |
| 281 | `ma-audit-fix-1208.md` | fehlt / alles außer `"an"` — wie bisher (Rückweg) |
| 282 | `ma-buerotage-anzeige.md` | AUS — comme aujourd'hui : pas « en part » (`kvEigen.eigenSchluessel`), la RLS rend 0 ligne, la liste reste `[]` — pas de bloc Bürotage — aucun jour Büro (diffère de celui du bureau) |
| 283 | `ma-homonym-kein-namensrueckfall.md` | AUS (défaut) — rien ne change, ni à l'écriture ni à la lecture. |
| 284 | `ma-homonym-rest-maid-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « Deine Lage » (Heute / 7 / 30 Tage) und die Mappe « Heute » suchen die Schichten **nach dem Namen** (`nextShifts`), « bin ich Sakra? » ebenso (`istSakra`). |
| 285 | `ma-meine-meldungen.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 286 | `ma-nachreichen-unklar-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute — kein Knopf auf einem geprüften Nachweis ; die Datei einer Zeile ohne Netz geht wie bisher (`qualisDateiNachgereicht`). |
| 287 | `ma-nur-ansicht-ohne-tuer.md` | AUS (Standard, kein Eintrag): der Bildschirm von heute. |
| 288 | `ma-plan-pastille-n1-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: die Pastille « Plan » der unteren Leiste zählt nur die Schichten der LAUFENDEN Woche, die auf die Antwort warten. |
| 289 | `ma-refus-glocke-msgs-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : die Glocke wie heute, keine Zeile. |
| 290 | `ma-sakra-aushang-maid-1122.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute, Byte für Byte: `istSakra(data,name)` — nach dem **Namen**. |
| 291 | `ma-sakra-maid-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « bin ich der Sakra dieses Kastens? » und « LN fehlt » werden **nach dem Namen** entschieden. |
| 292 | `ma-stunden-nach-fiche-1121.md` | Retour en arrière : supprimer l'entrée. |
| 293 | `ma-wochenplan-knopf-ehrlich-1121.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — le bouton suit le compteur. |
| 294 | `maheute-homonym-maid-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: « Heute » des Mitarbeiters (Schichten des Tages, Wochenband, Team) liest « meine » Schicht am Namen allein. |
| 295 | `material-ausgabe-ablage-foto.md` | AUS (défaut) : comme aujourd'hui — « Ausgeben » bucht tout de suite, en main propre (`uebergabeArt` « direkt »), sans champ neuf. |
| 296 | `material-bestand-niedrig-server-1204.md` | Inverses (jamais d'office) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql` (si la clé Miete est aussi éteinte) puis `supabase/rollback/20261204200140_material_bestand_niedrig_server_inverse.sql`. |
| 297 | `material-bestand-streng.md` | AUS (défaut, pas d'entrée) : comme aujourd'hui — 5,5 Stk, un Gesamtbestand sous ce qui est dehors, un champ vide (= 0) passent. |
| 298 | `material-charge-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke bei diesen vier Gesten. |
| 299 | `material-entwurf-veraltet-pruefen.md` | AUS (défaut) : l'enregistrement d'aujourd'hui. |
| 300 | `material-fehlschlag-wache-nur-schreiber.md` | AUS (défaut) : l'écran d'aujourd'hui. |
| 301 | `material-inventarfeld-recht.md` | Zurück: Wert entfernen — sofort wieder der heutige Zustand. |
| 302 | `material-miete-ende-server-1204.md` | Inverses (jamais d'office, dans cet ordre) : `supabase/rollback/20261204200150_netz_d2_material_inverse.sql` (si la clé Bestand est aussi éteinte) puis `supabase/rollback/20261204200130_material_miete_ende_server_inverse.sql`. |
| 303 | `material-miete-formular-zeigen.md` | AUS (défaut) : comme aujourd'hui — « ✎ Bearbeiten » ouvre le formulaire en haut de la page, parfois hors de la fenêtre. |
| 304 | `material-miete-menge-spalte.md` | AUS (défaut) : la table d'aujourd'hui. |
| 305 | `material-miete-zeilen.md` | Client vor Migration, Schalter schon `"an"` (Fehlbedienung) oder Schalter nach einem Rückweg noch im Browser-Cache: die Tür antwortet 22023 „Teil miete unbekannt“, der Client nimmt den heutigen Weg (ganzer Wert). |
| 306 | `material-rueckgabe-pruefung-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Glocke hat keine eigene Kennung und wird nie zurückgezogen. |
| 307 | `material-rueckgabe-server-1130.md` | État livré ÉTEINT (clé absente) et famille hors de `waechter_uhr.uebernommen` : rien ne change à la pose. |
| 308 | `material-stueck-familien.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute (Tabelle oben). |
| 309 | `material-tagesnachricht-schreibrecht.md` | Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm. |
| 310 | `material-transfer-grau-mit-grund.md` | AUS (défaut) : l'écran d'aujourd'hui. |
| 311 | `material-uebergabe-nur-empfaenger.md` | AUS (défaut, clé absente, ou toute valeur autre que `an`) : identique à avant. |
| 312 | `material-uebergabe-tuer.md` | Schalter AUS (Schlüssel entfernen): sofort der heutige Weg (höchstens 5 Minuten Cache im Browser). |
| 313 | `material-verlust-entscheid-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Meldung trägt kein Feld `maId`, nach der Entscheidung wird keine Glocke gesendet, die Glocke an das Büro behält die Priorität « hoch ». |
| 314 | `mitarbeiter-delete-zu.md` | AUS (défaut) — clé absente de `app_config.read_from` (ou toute valeur ≠ `ein`) — policy restrictive `mitarbeiter_delete_zu` = `true` : exactement aujourd'hui |
| 315 | `mitteilungen-ma-schutz.md` | Fehlt → AUS (Standard): wie bisher. |
| 316 | `nav-ordnung-premium-1214.md` | Zurück. `update public.app_config set value = value - 'nav:ordnung_premium_1214' where key = 'read_from';` |
| 317 | `netz-antrag-art-1204.md` | Inverse: `supabase/rollback/20261204200200_netz_antrag_art_inverse.sql`. |
| 318 | `netz-anwenden-zu-1205.md` | Migration `20261205100800_netz_steuerung_anwenden_zu.sql`, Inverse `supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql` (nie automatisch). |
| 319 | `netz-cockpit-alle-1204.md` | Inverse `supabase/rollback/20261204201100_netz_cockpit_teil_inverse.sql` (nie automatisch; verweigert 55000, solange der Schlüssel « an » ist): entfernt die zwei Funktionen des Loses. |
| 320 | `netz-echt-alles-1202.md` | AUS: alles Byte für Byte wie vorher. |
| 321 | `netz-echt-anwenden-1202.md` | Migration `20261202000500_netz_echt_anwenden.sql`, Inverse `supabase/rollback/20261202000500_netz_echt_anwenden_inverse.sql`. |
| 322 | `netz-echtbetrieb-freigabe-1201.md` | Retour : inverse `supabase/rollback/20261201004100_netz_testmodus_freigabe_inverse.sql` (55000 tant qu'une clé `netz:*` est « an »), à jouer AVANT celui de 003900. |
| 323 | `netz-ende-fakten-1208.md` | Lieferzustand = AN (Regel der Inhaberin 08.12 : nichts wird ausgeschaltet geliefert — der Schlüssel bleibt der Rückweg). |
| 324 | `netz-frist-mindest-1208.md` | Schlüssel AUS → Ketten-Aufgaben und neue Vorgänge wie vorher (sofort). 2. |
| 325 | `netz-kette-start-d2-1204.md` | Inversen: `supabase/rollback/20261204200210_…_inverse.sql`, `20261204200230_…_inverse.sql`. |
| 326 | `netz-kunde-stufe3-1204.md` | Migration `supabase/migrations/20261204200310_netz_kunde_stufe3.sql`, Inverse `supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql` (**nie automatisch**). |
| 327 | `netz-leitstand-1201.md` | Vollständig : danach `supabase/rollback/20261201002000_netz_leitstand_inverse.sql` — JAMAIS JOUÉ D'OFFICE ; verweigert (55000), solange `netz:leitstand_1201` = "an" ; entfernt nur die Funktion. |
| 328 | `netz-leitung-entscheid-1201.md` | `tagesbericht:netz`): AUS = „Vorschläge des Netzes“ wie gestern, Byte für Byte, kein Aufruf. |
| 329 | `netz-pause-fragt-1204.md` | Inverse `supabase/rollback/20261204201110_netz_pause_fragt_inverse.sql` (nie automatisch): verweigert 55000, solange der Schlüssel « an » ist ODER eine Pause läuft; entfernt die fünf Funktionen; die zwei Tabellen (Journal) bleiben, inert. |
| 330 | `netz-profil-empfang-1206.md` | Migration `20261206120500_netz_profil_empfang.sql`, Inverse `supabase/rollback/20261206120500_netz_profil_empfang_inverse.sql`. |
| 331 | `netz-qe-saisie-1202.md` | Inverse `supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql` (nie automatisch): **55000**, solange der Schlüssel „an“ ist; entfernt nur die zwei Funktionen. |
| 332 | `netz-qv-vorschlaege-1203.md` | Migration `20261203000050_netz_qv_vorschlaege.sql`, Inverse `supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql` (nie automatisch). |
| 333 | `netz-schritt-ende-1204.md` | Migration `supabase/migrations/20261204200400_netz_schritt_ende.sql`, inverse `supabase/rollback/20261204200400_netz_schritt_ende_inverse.sql` (jamais jouée d'office). |
| 334 | `netz-schritt-ende-greffe-1204.md` | AUS : le relais d'hier (qui finissait `hinfaellig`). |
| 335 | `netz-schutz-erweitert-1202.md` | Ohne diesen Schlüssel (AUS) gilt die Entscheidung nicht: Standard 1, nichts auf 3 (000510 R6). |
| 336 | `netz-signal-einmal-1204.md` | Schlüssel auf `"aus"` (sofort : Client und Trigger geben alles unverändert zurück). |
| 337 | `netz-signal-kanal-1204.md` | Migration `20261204200800_netz_signal_kanal.sql` (Bereich 20261204200800–200890), Inverse `supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql` (nie automatisch). |
| 338 | `netz-stufen-1201.md` | Inverse: siehe `netz-motor-1201.md`. |
| 339 | `netz-testmodus-1201.md` | Inverse: siehe `netz-motor-1201.md`. |
| 340 | `netz-verteilung-1204.md` | Schlüssel wieder AUS (Schlüssel löschen oder « aus »): alle Aufrufe 55000, App wie gestern. |
| 341 | `netz-vorgang-eindeutig-1208.md` | Zurück: `netz_vorgang_eindeutig_zurueck(p_lauf)` (gleiche Wache) öffnet **genau** die journalisierten Zeilen wieder (nur solche, die noch von diesem Geste geschlossen sind), `grund` von vorher. |
| 342 | `netz-vorschlag-eindeutig-1208.md` | Inverse: `supabase/rollback/20261208014700_netz_vorschlag_eindeutig_inverse.sql`. |
| 343 | `netz-zurueck-garde-1205.md` | Migration `20261205100700_netz_steuerung_zurueck_garde.sql`, Inverse `supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql` (nie automatisch). |
| 344 | `nk-keine-doppel-massnahme.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 345 | `nk-zweite-meldung.md` | Après retour AUS, sa part redevient celle d'aujourd'hui : il ne voit plus ses Meldungen rangées. |
| 346 | `notation-abzug-nach-grund.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 347 | `notation-bewertet-schliesst.md` | AUS = la prod d'aujourd'hui, au bit près (la lecture étroite ne porte pas `bewertet` ; la carte est inchangée). |
| 348 | `notation-bitte-zur-karte.md` | AUS = la prod d'aujourd'hui, au bit près : `ziel = {tab:"antr", modal:"gespraech"}` (n°205). |
| 349 | `notation-hilfe-objektiv.md` | AUS (Standard, kein Eintrag): wie bisher in Prod: „Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente.“ |
| 350 | `notation-objektiv-mit-punkten.md` | AUS = la prod d'aujourd'hui, au bit près : `objektivLive != null ? objektivLive : n.objektiv`. |
| 351 | `notation-relecture-attendue.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 352 | `notifications-postfach-ohne-ziel-kein-plan.md` | absente / tout sauf `"an"` (**Standard : AUS**) — **L'écran d'aujourd'hui, octet pour octet.** Dans la boîte d'un autre, un avis de Schicht SANS cible garde son bouton de repli « Im Plan öffnen ». |
| 353 | `notifications-purge-gelesen-1216.md` | Rollback : clé AUS. Serveur : `supabase/rollback/20261216100100_notifications_muster_index_purge_inverse.sql` (retire la tâche, les fonctions, l'index). Des lignes effacées par une purge allumée ne reviennent pas. |
| 354 | `notifications-schicht-ziel-teil-1122.md` | absente / tout sauf `"an"` (**Standard : AUS**) — **L'écran d'aujourd'hui, octet pour octet.** Un ziel partiel (`{view}`, `{tab:"plan"}`, `{view, weekTag, tag:null}`, `{weekTag}`) garde « Bestätigen / Neu bestätigen / Ablehnen ». |
| 355 | `notify-auto-taeglich-aushang-1130.md` | AUS : der Tageslauf wie gestern, Zeile für Zeile. |
| 356 | `notify-auto-taeglich-vertagung-1130.md` | AUS : der Tageslauf wie gestern, Zeile für Zeile. |
| 357 | `notify-auto-taeglich.md` | Retour AUS : le cron passe toujours, mais rend `{lauf:"aus"}`. Les cloches déjà posées restent, lues comme les autres. |
| 358 | `notify-id-stabil.md` | Retour AUS : les lignes déjà posées avec une clé `notify-rejeu:` restent, et sont lues comme toute autre. Un nouvel avis sans id reprend le comportement d'avant. |
| 359 | `notify-ohne-recht-nur-eigene.md` | Retour : `update public.app_config set value = value - 'notify.ohne_recht_nur_eigene' where key = 'read_from';` |
| 360 | `nummern-server.md` | fehlt / anderer Wert (**Standard, AUS**) — kein Aufruf, lokale Nummer wie heute, bytegleich — `{ok:false, grund:"aus"}`, schreibt nichts |
| 361 | `offline-ausstand_verfall.md` | AUS (défaut) : le rejeu est EXACTEMENT celui d'aujourd'hui. |
| 362 | `offline_leiste-halt_online.md` | AUS (absent) : l'ordre du 16.10/22.10 reste inchangé ; en ligne, rien ne s'affiche. |
| 363 | `perf-akte-nur-mit-recht.md` | AUS par défaut = le comportement d'aujourd'hui, au bit près : on lit toujours. |
| 364 | `perf-datei-ansicht-merken.md` | AUS par défaut = le comportement d'aujourd'hui, au bit près : `getFile(id)` à chaque montage. |
| 365 | `perf-dokumente-archiv-hinten-1216.md` | Retour : la remettre à « aus » (ou l'ôter). |
| 366 | `perf-huelle-leitstand-1123.md` | AUS (défaut ; variable absente ou autre que `an`) — `HUELLE_DAZU` d'aujourd'hui, à l'identique : même découpage, mêmes morceaux |
| 367 | `perf-koepfe-ganz-geraet.md` | AUS par défaut = le comportement d'aujourd'hui : chaque démarrage à froid rappelle la porte des têtes. |
| 368 | `perf-ma-katalog-marke-sofort.md` | AUS par défaut = le comportement d'aujourd'hui, au bit près : la première lecture passe par les portes d'avant. |
| 369 | `perf-profil-merken-5min.md` | AUS par défaut, et AUS veut dire : le comportement d'aujourd'hui, au bit près. |
| 370 | `perf-sichtbar-ruhe.md` | AUS par défaut = le comportement d'aujourd'hui : chaque retour au premier plan invalide toutes les racines des tables. |
| 371 | `perf-smart-ruhe-lesen-1119.md` | AUS par défaut (absente, autre valeur, carte illisible) = le comportement d'aujourd'hui : chaque passage de `laden()` (espacé de 60 s par onglet ouvert) réécrit les deux listes du compte SMART, même inchangées. |
| 372 | `perf-stamm-ma-zeilen.md` | AUS par défaut = le comportement d'aujourd'hui : toutes les lignes du tableau Mitarbeiter sont posées à l'ouverture. |
| 373 | `perf-vendor-export-1216.md` | Retour : retirer la variable / la ligne et rebâtir (dist redevient celui d'avant, octet pour octet). Rien à faire côté base. |
| 374 | `perf-wochenplan-impakt-1216.md` | Retour : la remettre à « aus » (ou l'ôter) ; effet au prochain chargement de la carte, rien à nettoyer (les gardes vivent en mémoire de l'onglet). |
| 375 | `perf-zwilling-schnell-1216.md` | Retour : la remettre à « aus » (ou l'ôter) ; effet au prochain chargement de la carte, rien à nettoyer (la garde vit en mémoire de l'onglet). |
| 376 | `personal-lese-reprise-1122.md` | AUS : inchangé, rien de ce code n'est appelé. |
| 377 | `personal-medizin-dokument-maske.md` | AUS = la vue d'hier, à la référence près. |
| 378 | `plan-krank-offen-hinweis-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts. |
| 379 | `plan-nicht-gesendet-hinweis.md` | AUS = l'écran d'aujourd'hui : le dépliant « Plan senden » reste fermé et aucun signal n'est posé en haut. |
| 380 | `plan-sakra-gsmr-auto-1203.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts, Plan und LN wie bisher. |
| 381 | `plan-schicht-entfernt-maid-1122.md` | AUS: exakt die `details` von heute (dasselbe Objekt, kein Feld `maId`). |
| 382 | `plan-senden-hinweis.md` | AUS — celui d'aujourd'hui, **octet pour octet** : ni phrase, ni `title` |
| 383 | `plan-treffpunkt-nur-uk-kraft.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 384 | `plan-woche-archivieren.md` | mais répond `{ok:false, grund:"aus", meldung:"Archivierung ist ausgeschaltet"}` et n'écrit rien ; |
| 385 | `plan-wochenplan-ohne-griff.md` | Retour arrière : remettre la clé à autre chose que « an » dans la carte. Aucun déploiement. |
| 386 | `plansperre-je-funktion.md` | AUS heißt: Verhalten wie heute, byte-gleich (Bank ①). |
| 387 | `planspiel-autopilot-netz-1217.md` | Retour : clé absente ou différente de "an" → aucune ligne ajoutée et aucune lecture de plus (`autopilot_stufen_lesen` n'est pas appelé) : la ville d'hier, à l'octet. N'agit que là où `concept:planspiel_1215` est « an ». |
| 388 | `planspiel-soll-gesten-1217.md` | Retour : clé absente ou différente de "an" → l'onglet « Einstellen » d'un Bahnhof est celui d'hier, à l'octet (aucune ligne ajoutée ; `sollZusatz` rend `[]`). N'agit que là où `concept:planspiel_1215` est « an » (sans Planspiel, l'hôte ne se charge pas). |
| 389 | `planung-arbzg-streng.md` | Retour AUS : le plan s'écrit comme avant. Les traces d'exception restent en lecture seule : elles ne sont jamais retirées. |
| 390 | `planung-arbzg_nacht.md` | AUS (défaut) : rien ne change, au bit près. |
| 391 | `planung-bestaetigte-schicht-schutz-1119.md` | Retour en arrière : supprimer l'entrée. |
| 392 | `planung-duplikat_neu_zuordnen.md` | Absente = AUS (l'app d'aujourd'hui). |
| 393 | `planung-edit-monat-zu.md` | AUS (Standard, kein Eintrag): nichts ändert sich; die beiden Gesten sind die von ee18deeb2c. |
| 394 | `planung-ersetzt-hinweis-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: nichts. |
| 395 | `planung-fahrer-kandidaten.md` | absente / tout sauf `"an"` (**défaut : AUS**) — `fahrerKandidaten` reste vide — l'infobulle est **exactement** celle d'aujourd'hui, au mot près. |
| 396 | `planung-fond-lesen-ohne-cas-1204.md` | Retour en arrière : supprimer l'entrée. |
| 397 | `planung-globale-demo-kv.md` | Retour arrière : retirer la valeur (le cache se relit toutes les 5 minutes). |
| 398 | `planung-index-vereinigen-1206.md` | Retour en arrière : supprimer l'entrée. |
| 399 | `planung-lokaler-flag-nur-ohne-team.md` | de plus et n'attend rien : sous AUS, ni requête ni délai en plus. |
| 400 | `planung-rt-lesefehler-behalten-1206.md` | Retour en arrière : supprimer l'entrée. |
| 401 | `planung-schreiben-eine-in-flug-1122.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — wie heute, Byte für Byte. |
| 402 | `planung-tag-mit-personen-sichtbar-1119.md` | `read_from["planung:tag_mit_personen_sichtbar_1119"] = "an"` ; retour : retirer la clé (relue toutes les 5 minutes, sans déploiement). |
| 403 | `planung-uebertragen-material-index-1206.md` | Retour en arrière : supprimer l'entrée. |
| 404 | `postfach-domaenen.md` | absente / tout sauf `"an"` (**Standard : AUS**) — Comme aujourd'hui. |
| 405 | `psa-ausgabe-signatur-1130.md` | Unter AUS tut der Befehl nichts (`{"lauf":"aus"}`) : den Job zu setzen schaltet nichts ein. |
| 406 | `psa-ausgabe-storno-bestand-1201.md` | fehlt / alles außer `"an"` (**Standard : AUS**) — Wie heute, Byte für Byte : kein Knopf « Stornieren », keine Abbuchung ; |
| 407 | `psa-storno-glocke-sofort-1201.md` | Zurück. `update public.app_config set value = value - 'psa:storno_glocke_sofort_1201' where key = 'read_from';` **Inverse.** `supabase/rollback/20261201000100_psa_storno_glocke_sofort_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an`, rend le storno de 20261130235200 à l'octet et retire la fonction neuve. À jouer avant l'inverse de 20261130235200. |
| 408 | `pwa-update-pruefung-bfcache-1206.md` | Retour en arrière : supprimer l'entrée. |
| 409 | `qm-erklaerung-glocke-faellt-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Aufforderung bleibt nach der Antwort stehen. |
| 410 | `qm-kontrolle-je-besuch.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 411 | `qm-massnahme-ma-glocke-1130.md` | AUS (Standard, jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 412 | `qm-nk-bewertung-offen.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 413 | `qm-nk-eigene-glocke.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 414 | `rechnung-bezahlt-1130.md` | AUS : la porte refuse ; le Tracker lit son champ comme hier. |
| 415 | `rechte-gesundheit-lesen-katalog-1122.md` | AUS (défaut) — catalogue du code d'hier, octet pour octet ; |
| 416 | `rechte-je-konto.md` | Zurück : `update public.app_config set value = value - 'rechte.je_konto' where key = 'read_from';` (die Zeilen bleiben, ohne Wirkung ; ganz zurück : der ROLLBACK oben in der Migration nimmt die Pfropfen weg, md5(prosrc) wieder wie vorher.) |
| 417 | `rechte-ma-eigene.md` | Retour : rebuild sans la variable (ou `aus`) et redéployer. Une table partielle gardée ne sert jamais une session qui lit tout (l.111). |
| 418 | `rechte-matrix-sicher-1122.md` | AUS (défaut) — l'écran d'hier, octet pour octet (aucun aria-label rendu, `laeuft` à un droit, recherche brute, pas de garde « weg », liste `modiFuer` seule) |
| 419 | `rechte-modul-kein-gemeinsam.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : wie heute, mot pour mot. |
| 420 | `rechte-rt-sitzung.md` | Retour : supprimer la variable (ou mettre `aus`) et redéployer. Dans un banc : `rechteRtSitzungSetzen(true — false)`. Ce réglage ne peut pas passer par `app_config.read_from` : `app_config` ne se lit qu'avec une session (`src/data/backendFlag.js`), or la question se pose justement avant la connexion. |
| 421 | `rechte-rt-wieder-lesen-1204.md` | AUS (défaut) — comme avant : aucune lecture de plus au retour du canal |
| 422 | `rechte-verdienst-eigen-leer.md` | Retour : retirer la valeur ; la carte se relit toutes les 5 minutes, sans redéploiement. |
| 423 | `sakra-empfaenger-nur.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `ln.kanal.select`, der Autor, und **jedes Konto mit Mitarbeiter-Fiche — auch Nachrichten, die an einen anderen gerichtet sind** (Leck). |
| 424 | `sakra-grund-neutral-1122.md` | absente / toute valeur sauf `"an"` (**défaut : AUS**) — la part d'aujourd'hui, octet pour octet (banc ③, n°81 AUS et AN) |
| 425 | `schreib-ohne-lesen.md` | fehlt / jeder andere Wert (**Standard, AUS**) — wie heute, bytegleich: die Version wird nachgelesen und der CAS darauf gesetzt (B1 — der Wert wurde nie auf dem Serverstand aufgebaut); ein Schlüssel „à part“ (`EIGEN_SCHLUESSEL`) geht als nackter `upsert` raus (B2). |
| 426 | `schulung-zuweisung-glocke-1121.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: Disposition › Team › Postfach › ⋮ Aktionen › « ＋ Schulung » › « Zuweisen » schreibt die Schulung auf dem Server (`team_schulung_zuweisen`), der Schirm sagt « Schulung zugewiesen » — beim Mitarbeiter kommt **nichts** an. |
| 427 | `smart-band-sieben.md` | AUS (défaut) : la bande « Josan denkt mit » est celle d'hier, LE MÊME objet (banc : 15 profils × 10 écrans). |
| 428 | `smart-bilanz-lesen-recht.md` | AUS (absente, ou toute autre valeur que `ein`, `EIN` compris) : chaque chemin de lecture rend, octet pour octet, ce qu'il rend aujourd'hui. |
| 429 | `smart-bilanz-luecke.md` | AUS (défaut) : rien ne paraît, l'écran est celui d'aujourd'hui. |
| 430 | `smart-erfahrung-verbunden.md` | AUS (défaut, aucune entrée) : rien ne change. · le volet Verbunden d'une Baustelle / d'un LN juge les leçons sous `{ kunde: null }` (comme hier) ; · la fin de chantier garde ses cinq étapes (contexte d'hier, octet pour octet) ; · l'Akte n'a pas de section « Erfahrung ». |
| 431 | `smart-kein-modell.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Wie heute: versteht die lokale Maschine einen Satz nicht, geht er pseudonymisiert an `assistent-ki` (nur Umformulierung). |
| 432 | `smart-ki-knopf.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Wie heute : kein Knopf (DOM byte-gleich), `smart_ki_setzen` → 42501 für alle, `read_from` bleibt unberührt. |
| 433 | `smart-ma-pastille.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Der Knopf des MA bekommt `zahl={null}` wie heute: keine Zahl, Titel „noch nicht gelesen“. |
| 434 | `smart-morgen-abend.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Die Lage ist die von heute, Zeichen für Zeichen (Bank ③: EIN ohne den neuen Abschnitt = AUS). |
| 435 | `smart-staffelstab-lage.md` | AUS (absente, ou toute autre valeur que `ein`) : le relais part et revient par la cloche comme aujourd'hui ; aucun appel de plus (assistant, Planungspanel, cloche), aucune carte dans la Lage ; les trois portes serveur refusent (42501). |
| 436 | `smart-verbunden-alle.md` | AUS (défaut, aucune entrée) : rien ne change. |
| 437 | `smart-vorschau-kette.md` | AUS (par défaut) : la Lage d'avant, au bit près (pas de clé `fristKetten`, pas de bloc). |
| 438 | `smart-ziele-44.md` | fehlt / alles ausser `"ein"` (**Standard: AUS**) — Nichts wird gesetzt: beide Schirme wie heute. |
| 439 | `stamm-rechte-zu.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie bisher : die drei Abschnitte sind offen und montiert ; |
| 440 | `stammdaten-adresse-nur-recht.md` | fehlt / jeder andere Wert → AUS (Standard) : `app_state_feld_halt` urteilt Wort für Wort wie vorher (Fassung 20261111400200). |
| 441 | `stammdaten-schreiben-ohne-plan.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 442 | `stammdaten-umbenennen-plan-melden-1123.md` | Retour en arrière : supprimer l'entrée. |
| 443 | `statistik-befund-nach-abschluss.md` | Chemin de retour : `befundZuruecknehmen` reste permis pour un Befund `nachAbschluss` ; |
| 444 | `statistik-eingang-gedeckelt.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute. |
| 445 | `statistik-regeln-lesen.md` | fehlt / `"aus"` / jeder andere Wert → AUS (Standard) : dieselben Zeilen wie heute. |
| 446 | `storage-mem-version-geparkt-1121.md` | Zurück : `update public.app_config set value = value - 'storage:mem_version_geparkt_1121' where key = 'read_from';` — sofort (die Karte wird beim nächsten Lesen übernommen). |
| 447 | `suche-antraege_nur_antr.md` | Schalter AUS (Standard, kein Eintrag): wie bisher. |
| 448 | `suche-rechnungen_nur_recht.md` | Schalter AUS (Standard, kein Eintrag): wie bisher. |
| 449 | `tagesbericht-ablauf.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` (die Funktionen fallen, die Tabelle `tagesbericht_ablaeufe` bleibt mit ihren Vorlagen). |
| 450 | `tagesbericht-anhang.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261127120000_tagesbericht_anhang_inverse.sql`. |
| 451 | `tagesbericht-datenschutz.md` | Stufen-Schlüssel auf `"aus"` (Auskunft ohne Stufen, Schwärzen der Stufen 42501). Geschwärztes kommt nicht zurück. |
| 452 | `tagesbericht-dialog.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` (Funktionen weg, `tagesbericht_themen_am` zurück auf den Körper von 20261124210000, Tabellen und Zeilen bleiben). |
| 453 | `tagesbericht-erinnerung.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261124230000_tagesbericht_erinnerung_inverse.sql`. |
| 454 | `tagesbericht-fristen.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261126120000_tagesbericht_fristen_inverse.sql`. |
| 455 | `tagesbericht-josan.md` | Wert `"aus"` (oder Schlüssel entfernen): die Karte verschwindet beim nächsten Lesen der Karte; was die Person übernommen hat, ist ihr Text und bleibt. |
| 456 | `tagesbericht-kompakt.md` | Entwurf, Senden, Demo-Schreiben/Lesen) · `kompakt-pglite.test.js` (Migration: AUS bit-gleich, Schreiben/Lesen, Rückweg mit `cmp`-Gleichheit der Körper). |
| 457 | `tagesbericht-lernen.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql`. |
| 458 | `tagesbericht-modul.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql`, `supabase/rollback/20261124220000_tagesbericht_import_inverse.sql`. |
| 459 | `tagesbericht-rueckgabe.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`. |
| 460 | `tagesbericht-stand-letzte-7-tage-1201.md` | Zurück. `update public.app_config set value = value - 'tagesbericht:stand_letzte_7_tage_1201' where key = 'read_from';` |
| 461 | `tagesbericht-stand-monat-erster-1201.md` | Zurück. `update public.app_config set value = value - 'tagesbericht:stand_monat_erster_1201' where key = 'read_from';` |
| 462 | `tagesbericht-uebergabe.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql`. |
| 463 | `tagesbericht-uebergabe_quittung.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`. |
| 464 | `tagesbericht-vertretung.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql`. |
| 465 | `tagesbericht-vorrat.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql`. |
| 466 | `tagesbericht-vorrat_ruhe.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261126110000_tagesbericht_vorrat_ruhe_inverse.sql` (3 Funktionen weg, sonst nichts). |
| 467 | `tagesbericht-vorschlag.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql`. |
| 468 | `tagesbericht-ziele.md` | Rückweg komplett (nie von selbst gespielt): `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` (Funktionen weg, Tabellen und Spalten bleiben). |
| 469 | `team-alle-testkonto-hinweis.md` | Retour : `value - 'team:alle_testkonto_hinweis'`. |
| 470 | `team-dispofaden-glocke-gelesen-1121.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**, la cloche n'est pas touchée. |
| 471 | `team-entwurf-je-person.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** (clé `konv:<id>`). |
| 472 | `team-machat-glocke-gelesen-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : der Effekt kehrt sofort zurück — keine Lesung der Glocke, kein Abonnement, die Darstellung wie heute. |
| 473 | `team-pastille-vollstaendig-1121.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — rien n'est lu en plus, mêmes chiffres. |
| 474 | `team-verwalter-wirksam.md` | fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten wie bisher, Byte für Byte. |
| 475 | `todo-fremde-abteilung-sperre.md` | AUS = la prod d'aujourd'hui, au bit près (`fremdeAbteilungGesperrt` rend `false` sans lire autre chose). |
| 476 | `todo-team-person-allein.md` | AUS = la prod d'aujourd'hui, au bit près (`nurDiePerson` rend `false`). |
| 477 | `ueberwachung-kosten-material-1123.md` | absente / toute valeur sauf `"an"` (**défaut : AUS**) — le bloc « KOSTEN JE ABTEILUNG » d'aujourd'hui, **à l'octet** (banc : empreinte sha256 du bloc mesurée sur la base b2c249406d) : les 4 lignes Kraftstoff, Unterkunft, Schulung, Fuhrpark, les mêmes totaux ; aucune requête de plus (`useQueries` reçoit une liste vide, rien n'entre dans le cache) |
| 478 | `ui-abgelehnt-grund-server-1119.md` | AUS — comme aujourd'hui — « … — keine Berechtigung. |
| 479 | `ui-barrierefrei.md` | fehlt / jeder andere Wert → AUS (Standard) : alle Helfer geben `{}` → das HTML ist Byte für Byte wie heute. |
| 480 | `ui-bereich-pastille-ziel-fahrgemeinschaft.md` | AUS (Standard, kein Eintrag): wie bisher in Prod. |
| 481 | `ui-bereich-pastille-ziel.md` | AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : `ersterReiterIn`, genau wie heute, und die Pastille zeigt dieselbe Zahl. |
| 482 | `ui-chat-avatar-proportion-1119.md` | AUS — 28 × 44 (souris), 44 × 44 sous la bulle (toucher) — comme aujourd'hui — glisse de côté à 835 (« Alle ») |
| 483 | `ui-entete-alle-1123.md` | Retour : la valeur `"aus"`. Rien à réparer : aucune donnée n'est écrite. |
| 484 | `ui-entete-modell-1123.md` | Retour : `value - 'ui:entete_modell_1123'`. Rien à réparer : aucune donnée écrite. |
| 485 | `ui-fzteam-leer-klartext-1119.md` | AUS — aucune — « Kein Mitarbeiter im Team. » (mot pour mot comme aujourd'hui) |
| 486 | `ui-iphone17-1208.md` | Zurück. `update public.app_config set value = coalesce(value, '{}'::jsonb) - 'ui:iphone17_1208' where key = 'read_from';` (effet au rechargement). |
| 487 | `ui-kaskade-leiste-kompakt.md` | Sous AUS, ou avec une seule entrée, rien n'est observé et rien ne change. |
| 488 | `ui-material-woche-verbrauch-1119.md` | Retour : `update public.app_config set value = value - 'ui:material_woche_verbrauch_1119' where key = 'read_from';` |
| 489 | `ui-mein-zwilling-premium-1205.md` | Zurück. `update public.app_config set value = value - 'ui:mein_zwilling_premium_1205' where key = 'read_from';` |
| 490 | `ui-qm-freigabe-sperre-1121.md` | Retour en arrière : supprimer l'entrée. |
| 491 | `ui-responsive-gesamt.md` | Position par défaut : AUS. Sous AUS, le rendu est EXACTEMENT celui d'aujourd'hui, mesuré, pas déduit (voir « Preuve »). |
| 492 | `ui-ressort-zwilling-1205.md` | Zurück. `update public.app_config set value = value - 'ui:ressort_zwilling_1205' where key = 'read_from';` |
| 493 | `ui-ze-team-desktop.md` | AUS, 390 / 1024 / 1280 / 1440 / 1920 : l'écran d'hier (carte en une pile, colonne étroite à ≥ 1280). |
| 494 | `ui-zentrale-kopf-fuhrpark.md` | `update public.app_config set value = value - 'ui:zentrale_kopf' where key='read_from'`. |
| 495 | `ui-zwilling-menue-oben-1206.md` | Zurück. `update public.app_config set value = value - 'ui:zwilling_menue_oben_1206' where key = 'read_from';` |
| 496 | `umzug-kern.md` | Unter AUS blockiert eine Altzeile nichts, weil der Nachzieh-Auslöser ohne einen Schalter `schreib_zeile.*` = „ein“ sofort zurückkehrt. |
| 497 | `umzug-u5.md` | Bei AUS bleibt das Verhalten unverändert; die Bank „Schalter AUS“ prüft das. |
| 498 | `umzug-u9.md` | Rollback : je Migration im Kopf. |
| 499 | `unterkunft-kaution-schluessel.md` | Éteint (AUS, par défaut) : l'app d'aujourd'hui. |
| 500 | `urlaub-jahreswechsel-18h.md` | AUS : la lecture d'aujourd'hui, mot pour mot. |
| 501 | `urlaub-kontojahr-anzeige.md` | Clé AUS : identique à la base. |
| 502 | `urlaub-nicht-negativ-1201.md` | Zurück. `update public.app_config set value = value - 'urlaub:nicht_negativ_1201' where key = 'read_from';` |
| 503 | `verlauf-akteur-ma-id.md` | AUS — celui d'avant, **octet pour octet** — aucun champ `maId` ; les clés sont exactement `drole, droles, email, name, rolle` |
| 504 | `verlauf-archiv-tabelle.md` | Retour AUS : éteindre ne suffit pas une fois le geste fait. L'app relirait des renvois dans `app_state`. Il faut d'abord remettre les valeurs (ROLLBACK sans perte, en tête de la migration) : `update public.app_state a set value = e.value from archiv.eventlog_kv_tage e where e.key = a.key and a.value like '{"t20_ausgelagert"%';` Avant le geste, éteindre suffit. |
| 505 | `vernetzung-admin-tuer-1217.md` | Retour : retirer la clé. Les gestes reviennent au prochain chargement. Aucune donnée n'est à reprendre. |
| 506 | `vernetzung-ausfuehrer-1217.md` | clé AUS : `stufeHandeln` ne lit rien, n'appelle rien et rend `{ lief: false, grund: "aus" }`. |
| 507 | `vernetzung-auto-max-1217.md` | Retour : `supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql` d'abord, puis `supabase/rollback/20261217202100_auto_max_katalog_inverse.sql`, puis `supabase/rollback/20261217202000_auto_max_inverse.sql`. Ensemble, elles remettent EXACTEMENT les lignes d'avant (niveau, source, auteur, date, motif), puis retire le trigger, la fonction et les tables du lot. |
| 508 | `vernetzung-entwurf-objekt-1217.md` | Retour : retirer la clé. Les ordres déjà posés gardent leur `json` ; sans la clé, leur geste n'a plus d'exécuteur et l'ordre se ferme « ohne_ausfuehrer ». Rien n'est à reprendre. |
| 509 | `vernetzung-ich-1217.md` | Retour : retirer la clé. Les gestes reviennent au prochain chargement ; rien n'est à reprendre. |
| 510 | `vernetzung-leser-1217.md` | Retour en arrière : clé absente → les chemins d'avant V2. Migration : l'inverse de V2 d'abord, puis celui de V1. |
| 511 | `vernetzung-schutz-regler-1217.md` | AUS = corps d'avant V3, même avec des plafonds montés ; |
| 512 | `vertrag-komma.md` | Retour : rebuild sans la variable (ou `aus`) et redéployer. |
| 513 | `verwaltung-anforderung-erledigt-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentSpeichern` ruft `anforderungErledigen` nicht auf, keine Glocke wird angefasst. |
| 514 | `verwaltung-av02-bestandsschutz-erneuerung.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Gesetzte Marken bleiben am Dokument, werden aber unter AUS nicht gelesen. |
| 515 | `verwaltung-av17-schulung-monat-zu.md` | Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert. |
| 516 | `verwaltung-einsatzfreigabe-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke wird zurückgezogen, die Glocken-Tür wird nicht gerufen. |
| 517 | `verwaltung-konten-hotfix-1213.md` | Die Funktionen : `supabase/rollback/20261213680000_konten_hotfix_akte_verknuepfen_inverse.sql` (löscht keine Daten ; verknüpfte/deaktivierte Konten bleiben, jeder Schritt steht im Verlauf). |
| 518 | `verwaltung-konto-fix-1208.md` | AUS : Text wie bisher, aufs Byte. |
| 519 | `verwaltung-kosten-archiviert.md` | fehlt / alles außer `"an"` (**Standard: AUS**) — Genau wie heute: keine Checkbox, nur aktive Baustellen. |
| 520 | `verwaltung-lesefehler-nicht-planbar.md` | fehlt / alles außer `"ein"` (**Standard: AUS**) — Genau wie heute : die gefallene Lesung geht als leeres Dossier durch. |
| 521 | `verwaltung-medizin-name-bewahren.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — wie heute : `entmaskiert` gibt das EMPFANGENE Objekt zurück, Byte für Byte, maskierter Name eingeschlossen. |
| 522 | `verwaltung-nachweis-eingang-glocke-1130.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte — keine Glocke. |
| 523 | `verwaltung-nicht-planbar-rueckzug-1204.md` | AUS (défaut) — comme hier : aucun appel, la cloche reste jusqu'au prochain changement de régime |
| 524 | `verwaltung-papierkorb-spur.md` | fehlt / alles ausser `"an"` (**Standard : AUS**) — das Dokument bekommt nur `deletedAt`, wie heute. |
| 525 | `verwaltung-plansperre-zelle-auf-stand-1119.md` | AUS (absente, autre valeur, carte illisible) — comme aujourd'hui : le type envoyé par l'écran est écrit tel quel. |
| 526 | `verwaltung-pruefung-glocke-erledigt-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentPruefen` ruft `pruefungGlockeErledigen` nicht auf, keine Glocke wird angefasst. |
| 527 | `verwaltung-pruefung-nach-aenderung.md` | Zurück: das Feld `pruefungOffenSeit` bleibt stehen, wird aber AUS nicht gelesen. |
| 528 | `verwaltung-uk11-betten-gesperrt-1119.md` | AUS (absente, autre valeur, carte illisible) — comme aujourd'hui : pas de champ `bettenGesperrt`. |
| 529 | `verwaltung-urlaub-saisie-fest.md` | AUS heißt: Verhalten wie heute, byte-gleich (Bank, Block [AUS]: die drei Fehler unten als « comportement prod (faute connue) »). |
| 530 | `verwaltung-urlaub-unter-minimum.md` | AUS par défaut. Éteint, rien n'est rendu, rien n'est calculé. |
| 531 | `verwaltung-wiederhergestellt-glocke-1121.md` | AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentWiederherstellen` ruft `entferntGlockeErledigen` nicht auf, keine Glocke wird angefasst. |
| 532 | `waechter-glocke-nur-mit-recht.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — wie heute: jedes Dispo-Konto schreibt jede Glocke. |
| 533 | `wirtschaft-marge-rechnung.md` | AUS (Standard) — wie heute, byte-gleich: `margeRechnungAnwenden` gibt dasselbe Objekt zurück. |
| 534 | `zeile-lesen.md` | Standard ist AUS: fehlt der Wert oder steht etwas anderes, liest der Browser den Blob, byte-gleich wie heute. |
| 535 | `zeit-checkin-korrektur-glocke-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 536 | `zeitbefund-ist-abweichung-glocke-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 537 | `zeitbefund-ist-glocke-rueckwirkend-sammeln.md` | fehlt / alles ausser `"an"` (**Standard: AUS**) — genau wie heute: eine Glocke je Zelle. |
| 538 | `zeitbefund-qualifiziert-glocke-1121.md` | AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. |
| 539 | `zeitbefund-zf06-restrisiken.md` | AUS — rien : `ist_zeiten` n'est pas même lu, aucune entrée au Verlauf |
| 540 | `zeiten-ist-offen-bis-antwort.md` | fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute** — la saisie se ferme au tap si les deux heures se lisent ; une heure illisible la laisse ouverte. |
| 541 | `zwilling-ablauf-kontrolle-1213.md` | Retour : clé ≠ "an". Inverse (ferme la porte, n'efface rien) : `supabase/rollback/20261213080000_zwilling_ablauf_kontrolle_inverse.sql`. |
| 542 | `zwilling-cockpit-fuenf-offen-1214.md` | Retour : `read_from["zwilling:cockpit_fuenf_offen_1214"]` ≠ « an ». |
| 543 | `zwilling-concept-reste-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 544 | `zwilling-digzw-premium-1213.md` | Retour arrière : retirer la valeur (aucune migration, rien d'écrit). |
| 545 | `zwilling-echo-still-1216.md` | Rollback : clé AUS. Serveur : `supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql` (remet les quatre corps d'hier, retire les déclencheurs et les deux fonctions neuves ; aucune donnée effacée). |
| 546 | `zwilling-eine-seite-rueckbau-1213.md` | Retour : `read_from["zwilling:eine_seite_rueckbau_1213"]` ≠ « an ». |
| 547 | `zwilling-eine-verteilung-1213.md` | Clé AUS : `zwilling_katalog_stand()` rend sa sortie d'hier à l'octet, `stand.js` ne lit ni ne garde `meine` : `empfangsProfile` rend exactement ce qu'il rendait. |
| 548 | `zwilling-einheitlich-ensemble-1217.md` | Retour : la remettre à « aus » (ou l'ôter) ; effet immédiat, rien à nettoyer. Inverse SQL : `supabase/rollback/20261217100000_zwilling_einheitlich_ensemble_inverse.sql` (corps de 20261216100200, fonction de clé retirée). |
| 549 | `zwilling-eskalation-1204.md` | Migration `20261204100050_netz_eskalation.sql` (Bereich 20261204100050–20261204100070), Inverse `supabase/rollback/20261204100050_netz_eskalation_inverse.sql` (nie automatisch). |
| 550 | `zwilling-eskalation-verantwortung-1204.md` | AUS / ohne Zeilen / nichts eingestellt: `'{}'` — die Antwort von gestern. |
| 551 | `zwilling-f2b-fristen-1213.md` | AUS — `fristenKatalog()` rend `FRISTEN_KATALOG` lui-même (les 11 d'hier, même objet) ; aucun lecteur ne change. |
| 552 | `zwilling-fokus-premium-1213.md` | Retour : `read_from` sans la clé. |
| 553 | `zwilling-fristen-wirken-1213.md` | Retour : `read_from` sans la clé. |
| 554 | `zwilling-funktion-regler-1204.md` | Migration `20261204200900_netz_funktion_last.sql`, Inverse `supabase/rollback/20261204200900_netz_funktion_last_inverse.sql` (nie automatisch). |
| 555 | `zwilling-gleichlauf-signal-weg-1204.md` | AUS → **dieselbe Promise wie gestern** (dasselbe Objekt). |
| 556 | `zwilling-grenzen-l7-1213.md` | Rollback : clé AUS. Serveur : `supabase/rollback/20261213760000_l7_frist_rejeu_inverse.sql` (remet les deux fonctions dans leur corps de 731200, n'efface aucune donnée). |
| 557 | `zwilling-impakt-mehr-1213.md` | fehlt / jeder andere Wert → AUS (Standard, Prod): die drei Formulare wie bisher, Zeichen für Zeichen. |
| 558 | `zwilling-katalog-ueberall-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an"). Inverse serveur (n'efface rien : rattachements et contrôle restent, corps d'hier remis, porte des cloches fermée) : `supabase/rollback/20261213110000_zwilling_katalog_ueberall_inverse.sql`. |
| 559 | `zwilling-kette-premium-1213.md` | Retour : `read_from` sans la clé. |
| 560 | `zwilling-leitstand-premium-1213.md` | Retour : retirer la clé de `read_from`. Rien côté serveur. |
| 561 | `zwilling-leitstand-reste-1214.md` | clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; rendu comparé à l'octet avant / après). |
| 562 | `zwilling-ma-erweitert-1208.md` | Zurück : `update public.app_config set value = value - 'zwilling:ma_erweitert_1208' where key = 'read_from';` |
| 563 | `zwilling-material-lehren-1213.md` | AUS : le formulaire d'hier, aucune lecture. |
| 564 | `zwilling-material-objekt-1213.md` | AUS : objekt_art null pour un article, comme hier. |
| 565 | `zwilling-mein-fokus-1208.md` | Migration `20261208034000_zwilling_mein_fokus.sql`, Inverse `supabase/rollback/20261208034000_zwilling_mein_fokus_inverse.sql`. |
| 566 | `zwilling-mein-profil-schritte-1208.md` | Migration `20261208021500_zwilling_mein_profil_schritte.sql`, Inverse `supabase/rollback/20261208021500_zwilling_mein_profil_schritte_inverse.sql`. |
| 567 | `zwilling-mein-zwilling-ma-1205.md` | Zurück. `update public.app_config set value = value - 'zwilling:mein_zwilling_ma_1205' where key = 'read_from';` |
| 568 | `zwilling-modul-band-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. Aucune migration. |
| 569 | `zwilling-modul-verhalten-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an"). Une migration additive (20261213710000, inverse `supabase/rollback/20261213710000_zwilling_vorhersage_schliessen_inverse.sql`, sans DELETE) : elle ne dépend pas de la clé et reste en place. |
| 570 | `zwilling-notation-im-rang-1213.md` | Retour : retirer la clé de `read_from`. |
| 571 | `zwilling-ort-im-rang-1213.md` | Retour : `read_from` sans la clé. |
| 572 | `zwilling-q1-konzept-1213.md` | Retour : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. |
| 573 | `zwilling-q2-konzept-1213.md` | Retour : retirer la clé de `read_from`. Rien côté serveur. |
| 574 | `zwilling-q3-konzept-1213.md` | Retour : retirer la clé de `read_from`. |
| 575 | `zwilling-q5-t7-1213.md` | Retour : clé ≠ "an". Une seule migration (ligne 348), additive, avec son inverse ; non appliquée. |
| 576 | `zwilling-q6-konzept-1213.md` | Retour : retirer la clé de `read_from`. Rien côté serveur. |
| 577 | `zwilling-regler-1213.md` | Retour : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213090000_zwilling_regler_inverse.sql`. |
| 578 | `zwilling-regler-premium-1213.md` | Retour : retirer la clé de `read_from`. Rien à défaire côté serveur. |
| 579 | `zwilling-regler-schnell-1216.md` | Rollback : clé AUS. Serveur : `supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql` (corps d'hier, retrait de la fonction de clé). |
| 580 | `zwilling-rejeu-reglage-1203.md` | Unter AUS: nichts geändert (keine Karte). |
| 581 | `zwilling-schritt-steuerung-1204.md` | Migration `20261204201000_netz_schritt_steuerung.sql`, Inverse `supabase/rollback/20261204201000_netz_schritt_steuerung_inverse.sql` (nie automatisch). |
| 582 | `zwilling-signal-regler-1204.md` | Migration `20261204200700_netz_signal_regler.sql`, Inverse `supabase/rollback/20261204200700_netz_signal_regler_inverse.sql` (nie automatisch). |
| 583 | `zwilling-signal-regler-t6abis-1204.md` | `supabase/rollback/20261204202210_netz_signal_regler_waechter_tage_inverse.sql` (55000 sous la clé ; retire la fonction). |
| 584 | `zwilling-signal-schwelle-1204.md` | zurück: der Motor versucht es beim nächsten Lauf (alle 15 min), `netz_vorschlaege_folgen` zählt « bleibt » (bestehende Rotation). |
| 585 | `zwilling-stufe5-1213.md` | Retour : `read_from` sans la clé ; inverse serveur (corps d'hier rendus, portes fermées, rien d'effacé) : `supabase/rollback/20261213775000_zwilling_stufe5_inverse.sql`. |
| 586 | `zwilling-stundenkette-1213.md` | Retour : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) : `supabase/rollback/20261213060000_zwilling_soll_inverse.sql`. |
| 587 | `zwilling-uploads-verbunden-1214.md` | Retour : clé ≠ "an". Inverse serveur : `supabase/rollback/20261214200000_zwilling_uploads_verbunden_inverse.sql`. Il retire le déclencheur et les fonctions ; les faits restent, et ceux encore ouverts sont fermés (`zu = inverse`). Rien n'est effacé. |
| 588 | `zwilling-verlauf-ehrlich-1213.md` | AUS (absente, ≠ « an », carte illisible) : rendu d'hier, à l'octet (prouvé par les bancs `*-verlauf-ehrlich-1213*`). |
| 589 | `zwilling-warum-erstes-1213.md` | AUS : la bande et le volet d'hier, au caractère près ; aucune lecture de plus. |
