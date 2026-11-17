# Clés read_from lues par le code (4ed30914fe) et ABSENTES de la carte prod — 17.11.2026, M6.DIAG

Carte prod : travail/M4/pose/logs/prod-apres-HF1124d-M6.json (851 clés). Code : inventaire de 4ed30914fe (569 clés statiques lues par client, SQL, edge ; tests exclus). Valeurs vérifiées une à une dans le code (la comparaison réelle, pas les fiches) ; 4 erreurs de l’inventaire automatique corrigées. Monde local seulement : DIAG ne lit ni prod ni staging.

## Résumé

- **79 clés absentes** de la carte prod (la ligne « brauche » de l’inventaire était un faux positif, retirée).
- Par effet : écriture 29, serveur 13, paie 12, écran/CSS 11, envoi 10, domaine read_from 4.
- **Valeur ≠ "an"** pour beaucoup : la colonne « valeur » est celle que le code compare. "an" ailleurs = éteinte.
- Présentes en prod avec une valeur qui ne les allume pas (voulu, à décider) : josan.arbzg_tor = aus, josan.vorwarnen = aus, planung:arbzg_streng = aus, planung:woche_archivieren = aus (toutes ArbZG/Josan/archivage) ; domaines chat/kraftstoff/ln = kv (la valeur "tables" est VERALTET : écrans vides, piège du 24.07 — NE PAS passer à tables). Aucune autre clé présente n’a une mauvaise valeur (vérifié : fahrgemeinschaft:plaetze_deckel "an", lohn.ma_uuid_eindeutig "ein", werksreset.nur_sonderrecht "ein", bestaetigung:erinnerung_server "an" sont justes).

## CONFLITS / INTERDITES — à lire avant tout allumage

1. **INTERDITES** : gf:profil_v2, gf:kachel_nicht_gemessen, gf:cockpit_periode (ordre du propriétaire 16.11, rappelé 17.11 « TOUJOURS INTERDITES »).
2. **auth:ma_sitzung_id** : n’existe PAS dans 4ed3 (branche P44b seulement) ; « sensible identité », ordre écrit du propriétaire exigé.
3. **e19 (porte C15) contre komm:alle_sehen** : e19 coupe la lecture/écriture des fils de chat d’une autre Abteilung ; avec alle_sehen les fils des autres disparaissent alors du Postfach. Ne pas allumer e19 avec alle_sehen sans décision.
4. **ArbZG** : planung:arbzg_streng (maîtresse, bloque l’écriture du plan ; exception sonder.arbzg_ausnahme), planung:arbzg_nacht, josan.arbzg_tor (n’agit qu’avec arbzg_streng) — aujourd’hui "aus" en prod, VOULU ; décision du propriétaire.
5. **Retraits** : smart.kein_modell (allumer = Josan SANS modèle de langue).
6. **Clés « à l’envers »** : leur valeur d’action est "aus" (elles COUPENT). Absentes = le service tourne. « Tout allumer » = NE PAS les poser : bestaetigung:erinnerung_ep_server, dokumente:fristen_server, ln:unterschrift_server, push:abo_erinnerung, unterkunft:fristen_server, unterweisung:fristen_server, dokumente:koepfe, verlauf_marke, verlauf_nutzung.
7. **NE PAS ALLUMER** : kraftstoff:rueckzahlung_ausnahme (fiche) ; smart.auftragsbuch_server tant que sa migration manque.
8. **Domaines** (*:cas = "eintrag", schreib_zeile.*, lies_zeile.*) : bascules de stockage, pas des interrupteurs d’écran ; lies_zeile.<d> exige schreib_zeile.<d>. À faire une par une avec relecture.
9. **Deux clés ne peuvent jamais s’allumer (bug de lecture, VÉRIFIÉ : App.jsx:21750 `kastenKarte(STARTPUNKT_SCHALTER)==="an"` — `readFromKarte()` ne prend pas d’argument et rend la carte entière, jamais "an")** : ma:heute_karte et ma:startpunkt_meldung (App.jsx lit kastenKarte(CLÉ) === "an" sur une carte qui ne les porte pas) — les allumer ne fait rien.
10. **Dépendances** : ui:responsive_gesamt_fein ← ui:responsive_gesamt ; ln:pflicht_liste_typ ← ln:pflicht_liste ; ln:bestellung_gebiert ← ln:vorbereitet_nur_auf_wunsch (+ ln:auf_kommando pour l’effet visible) ; dokumente:archiv_nachholen ← dokumente:archiv.

## Les clés absentes, une par une

| clé | effet | valeur qui allume | lu où (inventaire) | effet en une ligne | drapeau |
|---|---|---|---|---|---|
| `gf:cockpit_periode` | écran/CSS | **an** | modules/koordination/gfPeriode.js:25 | Aucune migration, aucune écriture neuve, aucun droit touché. Lecteur — (src/modules/koordination/gfPeriode.js, | INTERDITE — idem |
| `gf:kachel_nicht_gemessen` | écran/CSS | **an** | modules/koordination/components/GfCockpit.jsx:1269<br>modules/koordination/kachelKennzahle | Aucune migration, aucune écriture neuve, aucun droit touché. Lecteur — (src/modules/koordination/components/Gf | INTERDITE — idem |
| `gf:profil_v2` | écran/CSS | **an** | lib/roles.js:670<br>modules/koordination/gfKontrolle.js:28 | Aucune migration, aucune écriture neuve. Lecteur — (src/data/backendFlag.js), valeur **"an"** ; absent ou tout | INTERDITE — ordre du propriétaire 16.11 « N’allumez plus ça », rappelé 17.11 |
| `lesen:team_buendel` | écran/CSS | **an** | modules/dispoteam/teamBuendel.js:151 | (sans fiche) import { DROLE_LABEL } from "../../lib/roles.js"; import { teamBuendelEinbauen } from "./teamBuen | pas de fiche |
| `ln:postfach_tafel` | écran/CSS | **an** | lib/dokument/lnL2Schalter.js:38 | Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.12b — « l'acceptation du tableau suffit et la boîte la reprend  |  |
| `offline_leiste:halt_online` | écran/CSS | **an** | components/OfflineLeiste.jsx:46 | eine geparkte Eingabe behält online ihre Zeile und ihre Gesten |  |
| `smart:dossier_link_sicht` | écran/CSS | **ein** | modules/smart/components/DossierSchirm.jsx:559 | un dossier ouvert par lien suit la même règle que la liste |  |
| `smart:radar_oeffnen_recht` | écran/CSS | **ein** | modules/smart/components/Lage.jsx:572 | « Öffnen » du Radar selon la vue du profil |  |
| `ui:ma_ln_suivi_v2` | écran/CSS | **an** | modules/ln/sakraLnSuivi.js:15 | **** — — allumée — (). Absente ou autre valeur — AUS. |  |
| `ui:plan_leer_neu_laden` | écran/CSS | **an** | components/planLeerTuer.js:29 | (sans fiche) dem Knopf tut es, in einfachem Deutsch. Die Regel n°117 (« ein einziges Band sagt den Netzstand » | pas de fiche |
| `ui:responsive_gesamt_fein` | écran/CSS | **an** | styles/responsiveGesamtSchalter.js:45 | le grand écran retrouve ses tailles (R3.1.1, section (a)) | n’agit qu’avec ui:responsive_gesamt=an; **ajoutée après 4ed3** (HEAD ffce588081) |
| `bestaetigung:erinnerung_ep_server` | envoi | **aus** | SQL 20261107180100 bestaetigung_einsatzplanung_erinnern | (sans fiche) garde serveur dans bestaetigung_einsatzplanung_erinnern | à l’envers : NE PAS poser |
| `dokumente:fristen_server` | envoi | **aus** | SQL 20261105040000 dok_ablauf_ma_glocken | (sans fiche) garde serveur dans dok_ablauf_ma_glocken | à l’envers : NE PAS poser |
| `fuhrpark:bedarf_glocke` | envoi | **an** | modules/fuhrpark/planBedarf.js:196 | (sans fiche)  Interrupteur des cloches « braucht ein Fahrzeug » : elles ajoutent du travail au Fuhrpark-Manage | pas de fiche |
| `glocke:panel_v2` | envoi | **an** | modules/notifications/components/NotificationBell.jsx:60<br>modules/notifications/componen | le panneau de la cloche, refait |  |
| `kv.spiegel_fehler_alarm` | envoi | **ein** | SQL 20261113433230 kv_spiegel_fehler_alarm | (sans fiche) garde serveur dans kv_spiegel_fehler_alarm | pas de fiche |
| `ln:unterschrift_server` | envoi | **aus** | SQL 20261105040200 ln_unterschrift_erinnern<br>SQL 20261105050100 ln_unterschrift_fehlt_er | (sans fiche) garde serveur dans ln_unterschrift_erinnern, ln_unterschrift_fehlt_erinnern | à l’envers : NE PAS poser |
| `notify.ohne_recht_nur_eigene` | envoi | **ein** | E fn/notify/index.ts:402 | (sans fiche) src/__tests__/zero-aus-edge-1111/ la joue. Vrai = l'envoi est de ceux qu'un profil Dispo SANS DRO | pas de fiche |
| `push:abo_erinnerung` | envoi | **aus** | SQL 20261106150351 push_abo_erinnern | (sans fiche) garde serveur dans push_abo_erinnern | à l’envers : NE PAS poser |
| `unterkunft:fristen_server` | envoi | **aus** | SQL 20261113432840 uk_fristen_glocken | (sans fiche) garde serveur dans uk_fristen_glocken | à l’envers : NE PAS poser |
| `unterweisung:fristen_server` | envoi | **aus** | SQL 20261105040100 uw_faellig_glocken | (sans fiche) garde serveur dans uw_faellig_glocken | à l’envers : NE PAS poser |
| `baustelle_adresse_nur_param` | écriture | **ein** | legacy/App.jsx:15324 | (sans fiche) | pas de fiche |
| `datei:groesse_4mb` | écriture | **an** | lib/files.js:17 | **** — — allumée — (). Absente ou autre valeur — AUS. |  |
| `dokument:akte_mit_checkliste` | écriture | **an** | lib/dokument/planFolger.js:581 | dokument — akte_mit_checkliste |  |
| `dokumente:archiv_nachholen` | écriture | **an** | lib/dokument/ablage.js:540 | dokumente — archiv_nachholen |  |
| `dokumente:koepfe` | écriture | **aus** | lib/dokument/listenLeser.js:43 | (sans fiche) équipe, elles lisent les têtes quel que soit read_from["kvs:dokumente"] ; le contenu d'une fiche  | à l’envers : NE PAS poser |
| `ecrire:direkt_part` | écriture | **ein** | supabase.js:1204 | la première écriture d'une « à part » neuve sans 403 attendu (ba04-7) |  |
| `geld_sicht.doku` | écriture | **ein** | lib/geldSicht.js:36 | (sans fiche) | pas de fiche |
| `geld_sicht.potenzial` | écriture | **ein** | lib/geldSicht.js:36 | (sans fiche) | pas de fiche |
| `ist_ohne_schicht_zu` | écriture | **ein** | legacy/App.jsx:6436 | (sans fiche) | pas de fiche |
| `komm:alle_sehen` | écriture | **an** | modules/chat/abteilungLesen.js:20<br>modules/dispoteam/komm/KommTeam.jsx:437<br>modules/di | Anträge et Postfach visibles par tous | CONFLIT e19 (porte C15) ; interagit avec komm:antraege_ansicht=eigene |
| `kraftstoff:anforderung_schliessen` | écriture | **an** | modules/kraftstoff/anforderungSchliessen.js:39 | (sans fiche) « Tankbeleg senden » ouverte du Mitarbeiter, Frist la plus ancienne, est répondue avec { beleg: < | pas de fiche |
| `kraftstoff:notfall_beleg_uebernehmen` | écriture | **ein** | modules/kraftstoff/repository.js:3825 | Le ticket d'une Notfall-Tankung acceptée est son Tankbeleg |  |
| `ln:bestellung_gebiert` | écriture | **an** | lib/lnPapier.js:11 | **** — — allumée — . Absente ou autre valeur — AUS. |  |
| `ln:pflicht_liste` | écriture | **an** | modules/ln/pflichtListe.js:26 | **** — — allumée — (). Absente ou autre valeur — AUS. |  |
| `ln:pflicht_liste_typ` | écriture | **an** | modules/ln/pflichtListe.js:32 | **** — — allumée — (). Absente ou autre valeur — AUS. |  |
| `ma:status_ehrlich` | écriture | **ein** | modules/maDesign2/plan/planGesten.js:91 | **** — (carte ) — valeur allumée — . Absente ou autre valeur — éteinte. |  |
| `offline:ausstand_verfall` | écriture | **an** | data/ausstandVerfall.js:34<br>data/backendFlag.js:386 | une saisie hors ligne de plus de 7 jours est retenue |  |
| `plan:material_veraltet` | écriture | **an** | lib/planKopie.js:44 | **** — (carte ) — valeur allumée — (lecteur , ). Absente ou autre valeur — éteinte. |  |
| `plan:woche_jahr_garde` | écriture | **ein** | legacy/App.jsx:2601 | (sans fiche) const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);if(!isNaN(m))m.setDat | pas de fiche |
| `planung:arbzg_ausnahme_gf` | écriture | **an** | lib/arbzgSchreiben.js:141<br>lib/arbzgSchreiben.js:141<br>modules/assistent/arbzgZelle.js: | (sans fiche) HOTFIX GF (13.11, ordre M4 …ld01) : les exceptions ENREGISTRÉES par la GF (public.arbzg_ausnahmen | ArbZG; sous planung:arbzg_streng; pas de fiche |
| `planung:arbzg_nacht` | écriture | **an** | lib/arbzgSchreiben.js:139<br>modules/assistent/arbzgZelle.js:62<br>modules/assistent/arbzg | Décision du propriétaire — option A, la règle de nuit légale, sous AUS. | ArbZG; sous la porte ArbZG ; choix arbzg.nachtAusgleichszeitraum requis |
| `planung:kaskade_foto_h3` | écriture | **an** | lib/kaskadeFotoH3.js:36 | der abgebrochene Kaskaden-Stand sagt, was er nicht lesen konnte |  |
| `start_wache_netz_tot` | écriture | **an** | components/StartWache.jsx:17<br>data/backendFlag.js:386<br>data/netzTot.js:49 | réseau mort, vrai — la garde de démarrage garde la session (off-l-03) |  |
| `unterkunft:miete_anteilig` | écriture | **an** | modules/unterkunft/logic.js:661 | (sans fiche) `pauschal` et `pro_person` restent le montant ENTIER du mois couvert : le QCM ne les tranche pas, | pas de fiche |
| `unterkunft:problem_keine_dublette` | écriture | **an** | modules/unterkunft/repository.js:2562 | (sans fiche)  Une lecture qui échoue ne fait taire personne : on sonne. ====================================== | pas de fiche |
| `unterkunft:zahlung_monat_fallback` | écriture | **an** | modules/unterkunft/repository.js:120 | (sans fiche) Une échéance qui PORTE son mois n'est jamais concernée : le repli ne joue que sur le vide. ====== | pas de fiche |
| `verlauf_marke` | écriture | **aus** | lib/verlaufMarke.js:49 | (sans fiche) SELBSTPRÜFUNG : liefert `eintragAusZeile` eines Tages ein OBJEKT als `ref` (jemand parst ref_text | à l’envers : NE PAS poser |
| `verlauf_nutzung` | écriture | **aus** | lib/verlaufNutzung.js:61 | (sans fiche) · sonst ('kv', 'dual' ohne insert seul), die Tür fehlt (Client neuer als die Base) oder fällt : d | à l’envers : NE PAS poser |
| `zeit:zf_mineurs` | écriture | **an** | lib/lohnSchalter1114.js:29<br>modules/zeitbefund/zfMineurs.js:15 | Lu par (). **AUS par défaut** — tout reste comme aujourd'hui. |  |
| `abschluss.laufender_monat_zu` | paie | **an** | modules/abschluss/repository.js:462 | Aucune migration. Côté client seulement. |  |
| `geld_sicht.vorschuss` | paie | **ein** | lib/geldSicht.js:36<br>SQL 20261111109100 geld_sicht_abgleichen | (sans fiche) garde serveur dans geld_sicht_abgleichen | pas de fiche |
| `lohn:azk_kette_befund_1117` | paie | **an** | lib/lohnSchalter1117.js:16 | Lieu — , ligne , entrée . Seule la valeur allume ; une valeur absente ou différente = AUS. |  |
| `lohn:buero_arbeit_vor_urlaub_1117` | paie | **an** | lib/lohnSchalter1117b1e.js:17 | Lieu — , ligne , entrée . Seule la valeur allume ; une valeur absente ou différente = AUS. |  |
| `lohn:doppelzeile_einmal_1117` | paie | **an** | modules/lohn/doppelzeile.js:14 | Lieu — , ligne , entrée . Seule la valeur allume ; une valeur absente ou différente = AUS. |  |
| `lohn:fz_beginn_plantag_1117` | paie | **an** | lib/lnOptimierung.js:183 | Lieu — , ligne , entrée . Seule la valeur allume ; une valeur absente ou différente = AUS. |  |
| `lohn:fz_ganze_schicht_okt_1117` | paie | **an** | lib/lnOptimierung.js:184 | FZ sur toute la Schicht du férié, dès octobre |  |
| `lohn:nz_ohne_pause_1117` | paie | **an** | lib/lnOptimierung.js:180 | NZ sans retrait de la pause |  |
| `lohn:teamleiter_lesen` | paie | **an** | lib/roles.js:570<br>SQL 20261113433690 hors fonction | Teamleiter sieht die Lohn-Ansichten, nur lesend |  |
| `lohn:urlaub_arbeit_mit_ist_1117` | paie | **an** | lib/lohnSchalter1117b1.js:17 | Lieu — , ligne , entrée . Seule la valeur allume ; une valeur absente ou différente = AUS. |  |
| `lohn:urlaub_kuerzung_entscheidung` | paie | **an** | lib/rechteKatalog.js:298<br>modules/lohn/urlaubKuerzung.js:32<br>SQL 20261113433790 hors f | le Lohnmanager décide de la réduction du droit à l'Urlaub | fiche : « Ne pas allumer avant l'étape 2. » |
| `lohn_nachweis_festsatz_zeile` | paie | **an** | modules/lohn/nachweisFestsatz.js:30 | la ligne Grundlohn du Stundenzettel se recalcule |  |
| `chat:nach_abschluss_tage` | serveur | **an** | SQL 20261112418440 chat_nach_abschluss_garde | (sans fiche) "app:stammdaten": [["abschluss"],["chat"],["chat-abt-buero"],["chat-abt-ma"],["chat-unread"],["da | pas de fiche |
| `chat:teamchat_drossel_max` | serveur | **an** | SQL 20261113433740 team_gruppe_a21_garde | (sans fiche) garde serveur dans team_gruppe_a21_garde | pas de fiche |
| `chat:teamchat_id_drossel` | serveur | **an** | modules/chat/gruppen.js:59<br>SQL 20261113433740 team_gruppe_a21_garde | Runbook — — die Id einer Team-Chat-Nachricht beginnt mit der Konto-Id |  |
| `d8:arbzg_zeilen` | serveur | **an** | SQL 20261113433110 d8_arbzg_zeilen | Migration — (décision du propriétaire 14.11 04 — 00Z — colonne « affecté » = , | ArbZG; sans effet tant que planung:arbzg_streng est éteinte |
| `fuhrpark:schaden_nur_eigenes_fahrzeug` | serveur | **an** | SQL 20261113432330 app_state_fuhrpark_schaden_garde | **T02 ②**, décision M1 du 12.11.2026 08 — 07Z, porteur M1.ba-05. Ce retrait de droit est fermé derrière un AUS |  |
| `geld_sicht.material` | serveur | **ein** | SQL 20261111109100 geld_sicht_abgleichen | (sans fiche) garde serveur dans geld_sicht_abgleichen | pas de fiche |
| `ln:sakra_aendern` | serveur | **an** | SQL 20261113433490 app_state_ma_dokumente | part SERVEUR (train 42, P3 P94, migration 20261113433490) |  |
| `ln_ma_digital` | serveur | **ein** | SQL 20261111306100 ln_ma_digital_an | Runbook — — « digital erfasst ✓ » des Mitarbeiters |  |
| `ma:homonym_kein_namensrueckfall` | serveur | **an** | modules/bestaetigung/homonymSchluessel.js:25<br>SQL 20261113433730 app_state_a22_name_ok<b | deux homonymes, deux clés de semaine |  |
| `monatsabschluss_ma_nur_status` | serveur | **ein** | SQL 20261111111300 spec app_state « schalter » | (sans fiche) garde serveur dans spec app_state « schalter » | pas de fiche |
| `notation:note_korrigieren_server` | serveur | **an** | SQL 20261113432980 app_state_notation_korrektur_recht | un Notenpunkt stocké ne se retire qu'avec le droit « Note korrigieren », aussi au serveur |  |
| `planung:archivierte_woche_gesperrt` | serveur | **an** | SQL 20261113432890 hors fonction | (sans fiche) garde serveur dans hors fonction | pas de fiche |
| `smart.kein_modell` | serveur | **ein (RETRAIT)** | modules/assistent/ki.js:21<br>modules/projektierung/kiHilfe.js:40<br>modules/smart/kiSchal | kein Sprachmodell für Josan | NE PAS ALLUMER sans décision : c’est un RETRAIT — « an/ein » COUPE le modèle de langue de Josan |
| `dossiers:cas` | domaine read_from | **eintrag** | supabase.js:1033 | (sans fiche) | pas de fiche |
| `lohnsaetze:cas` | domaine read_from | **eintrag** | supabase.js:1033 | (sans fiche) | pas de fiche |
| `praesenz:cas` | domaine read_from | **eintrag** | supabase.js:1033 | (sans fiche) | pas de fiche |
| `schreib_zeile.eventlog` | domaine read_from | **ein** | lib/verlauf.js:483<br>SQL 20261031161400 eventlog_schreib_zeile_an | (sans fiche) const k = letzteKarte(); const m = !k ? null : (k.verlauf === "tables" // k.verlauf === "dual") ? | DOMAINE (écriture du Verlauf en lignes) — pas un interrupteur ordinaire, bascule à part |

## Pour relire après allumage (staging puis prod, SELECT seul)

```sql
select k, (select value ->> k from public.app_config where key = 'read_from') as wert from unnest(array['gf:cockpit_periode', 'gf:kachel_nicht_gemessen', 'gf:profil_v2', 'lesen:team_buendel', 'ln:postfach_tafel', 'offline_leiste:halt_online', 'smart:dossier_link_sicht', 'smart:radar_oeffnen_recht', 'ui:ma_ln_suivi_v2', 'ui:plan_leer_neu_laden', 'ui:responsive_gesamt_fein', 'bestaetigung:erinnerung_ep_server', 'dokumente:fristen_server', 'fuhrpark:bedarf_glocke', 'glocke:panel_v2', 'kv.spiegel_fehler_alarm', 'ln:unterschrift_server', 'notify.ohne_recht_nur_eigene', 'push:abo_erinnerung', 'unterkunft:fristen_server', 'unterweisung:fristen_server', 'baustelle_adresse_nur_param', 'datei:groesse_4mb', 'dokument:akte_mit_checkliste', 'dokumente:archiv_nachholen', 'dokumente:koepfe', 'ecrire:direkt_part', 'geld_sicht.doku', 'geld_sicht.potenzial', 'ist_ohne_schicht_zu', 'komm:alle_sehen', 'kraftstoff:anforderung_schliessen', 'kraftstoff:notfall_beleg_uebernehmen', 'ln:bestellung_gebiert', 'ln:pflicht_liste', 'ln:pflicht_liste_typ', 'ma:status_ehrlich', 'offline:ausstand_verfall', 'plan:material_veraltet', 'plan:woche_jahr_garde', 'planung:arbzg_ausnahme_gf', 'planung:arbzg_nacht', 'planung:kaskade_foto_h3', 'start_wache_netz_tot', 'unterkunft:miete_anteilig', 'unterkunft:problem_keine_dublette', 'unterkunft:zahlung_monat_fallback', 'verlauf_marke', 'verlauf_nutzung', 'zeit:zf_mineurs', 'abschluss.laufender_monat_zu', 'geld_sicht.vorschuss', 'lohn:azk_kette_befund_1117', 'lohn:buero_arbeit_vor_urlaub_1117', 'lohn:doppelzeile_einmal_1117', 'lohn:fz_beginn_plantag_1117', 'lohn:fz_ganze_schicht_okt_1117', 'lohn:nz_ohne_pause_1117', 'lohn:teamleiter_lesen', 'lohn:urlaub_arbeit_mit_ist_1117', 'lohn:urlaub_kuerzung_entscheidung', 'lohn_nachweis_festsatz_zeile', 'chat:nach_abschluss_tage', 'chat:teamchat_drossel_max', 'chat:teamchat_id_drossel', 'd8:arbzg_zeilen', 'fuhrpark:schaden_nur_eigenes_fahrzeug', 'geld_sicht.material', 'ln:sakra_aendern', 'ln_ma_digital', 'ma:homonym_kein_namensrueckfall', 'monatsabschluss_ma_nur_status', 'notation:note_korrigieren_server', 'planung:archivierte_woche_gesperrt', 'smart.kein_modell', 'dossiers:cas', 'lohnsaetze:cas', 'praesenz:cas', 'schreib_zeile.eventlog']) k order by 1;
```
