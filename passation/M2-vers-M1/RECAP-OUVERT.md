# RÉCAPITULATIF : commencé mais pas abouti, oublié par les trains, éteint en prod
(M2, 13.11 ≈04:25Z. Prod = train 36 @ee18deeb2c. Sources : git des trains 35 et 36, bus, prod en lecture seule : app_config.read_from et docs/schalter.)

## A. Oublié par les trains : sorti, puis jamais revenu
| sujet | sorti au | où il en est |
|---|---|---|
| **LN papier par défaut** (téléversement soi-même partout) | 35 (wortlaut-459), absent du 36 | EXPRESS en cours : s-wagons37a refait la tête m2/ln-papier-37-1113 (2 conflits), puis chef-37, puis GO, pose et allumage de ln:vorbereitet_nur_auf_wunsch |
| **T24** : avis groupés, id stable d'un avis rejoué (migration 402170, interrupteur notify:id_stabil AUS) | 35 (rouge s2-edge) | **OUBLIÉ** : ni au 36, ni dans la liste du 37 → à remettre au 37 |
| **T51** Nachtrag-Tracker (AUS projekte:nachtrag_tracker) | oublié aux 35 et 36 | inscrit au 37 (M1 ba-21) |
| T38 + R16 (431100, 431110, 431120) | 35 | décision du PROPRIÉTAIRE (fiche @28b7c74965) |
| t06 (418450) | 35 | bloqué : porte neuve sans chaîne Gate Sweep (REGLES l.27) → propriétaire |
| T02 (fuhrpark schadenMelden) | jamais entré | bloqué : même cause que t06 → propriétaire |
| t04 / T04 (418410) | 35 | au 37 (M1 ba-12, numéro neuf) |
| t01 / arbeitsunfall (418460, 418640) | 35, puis 36 | au 37 (M1 ba-19 v2) |
| t48 / T48 (418470) | 35, puis 36 | au 37 (M1 ba-20 v2) |
| t03 Unterkunft-Problem (418420) | 36 | au 37 : numéro 20261113431450, droits restreints dès la création (b) |
| SICHT-02 (418650), lohn-05 (431400) | 36 | au 37 (s-droits37) |
| smart-ki ×3 (420600, 420800), bouton KI | 36 | au 37 (s-ki37) |
| MaPlan | 36 | au 37 (s-maplan37) |
| km-kopfzahl (contraste) | 36 | au 37 (s-wagons37b) |
| W9 + ① css-403-405, W11 chat-cls (M3) | 36 (① depuis le 35) | au 37 : reçus, PAS encore acceptés (4 bis attendu) |
| W1 vitesse (M3) | — | au 37 : reçu, PAS encore accepté (4 bis attendu) |
| W2 Lohn (M3) | — | remis à M1.ba-17, qui en porte la preuve |
| uk-06 / uk-07 | retirés avant | au 37, option (b) @b7925f6002 |
| permis TL/EL 431500 | sorti du wagon 37a (rollen-inventar) | v4 (20261113432210) écrite, bancs à jouer |

## B. Commencé, pas abouti (en cours ou en attente)
- Train 37 : 1 wagon monté (s-methode). Les autres wagons rendent leurs bancs (4 bis).
- Audit, 2e tour : 24 fautes MAJEUR à corriger (droits 1, plan 6, modules 1, sql 5, partiels 11). Les correctifs sont en cours (a2-*), sous AUS quand un geste est retiré. Mineures non corrigées : environ 70, listées dans les rapports docs/AUDIT-1113/*.md.
- M1 lance 3 audits de plus (gestes MA, gestes, outils).
- Fichiers orphelins file:* (13 en prod) : plan A2' (marque calculée hors lecture) en relecture chez chef-serveur-2, aucune migration.
- 3 aperçus archivés (s-lib37) ; MaKopf et 2 styles gardés (documents mesurés).
- Passe des noms de personnes v3b (s-noms37) : lots de bancs en cours. Table v4 : propriétaire.
- Bandeau « Quelle fehlt » au réveil du téléphone (s-chat37) : correctif en cours.
- Bancs navigateur : méthode headless-shell, 0 sonde (nav37).
- Lanceur-piège v2 (@497c453ffc) : permis au 37.
- verlauf:lohn_verdeckt : les migrations sont posées au 36 (431350 + 431410), mais l'interrupteur n'est PAS allumé. Allumage possible : preuve à relire, puis staging, sonde, prod.
- Vue uk (écriture de lnb dans unterkunft) : propriétaire.
- FAUTE-A2-partiels-04 (le plan MA cache « Ausfall offen » et « Nicht durchgeführt ») : deux règles se contredisent → propriétaire.
- sceaux-morts ② : demande de rejouer un BEWEIS protégé → reste un rouge déclaré.

## C. Éteint en prod (interrupteurs AUS)
La prod a 310 clés read_from. Le dépôt décrit environ 185 interrupteurs (docs/schalter, ETAT-CIBLE.json). **125 sont ÉTEINTS** (clé absente ou différente de la valeur EIN). Chacun est un correctif ou une garde POSÉ en base ou dans le code, qui attend son allumage. Par domaine :

- **admin** (1) : `admin.passwort_nur_rechte`
- **antraege** (5) : `antraege.form_check`, `antraege.sonstige_tabelle_garde`, `antraege.tausch_nur_entscheider`, `antraege.vorschuss_nicht_selbst`, `antraege_daten_nur_ansicht`
- **app** (3) : `app_state.key_unveraenderlich`, `app_state.lesbar_ohne_else`, `app_state:version_halten`
- **bestaetigung** (3) : `bestaetigung.homonyme_getrennt`, `bestaetigung.stellvertretend_nur_app`, `bestaetigung:erinnerung_ep_server`
- **chantier** (5) : `chantier:doku_linie_einmal`, `chantier:foto_eigen`, `chantier:ln_anfrage_empfaenger`, `chantier:ln_gf_pruefen`, `chantier:spiegel_lesen_wie_kv`
- **chat** (3) : `chat:nach_abschluss`, `chat:tabellen_schutz`, `chat_nebendaten`
- **datei** (1) : `datei_name_eindeutig`
- **dispoprofile** (1) : `dispoprofile_fremd_fest`
- **dokumente** (3) : `dokumente:fristen_server`, `dokumente:ma_direkt`, `dokumente:umlauf_natur`
- **eigen** (3) : `eigen_eintrag`, `eigen_lesen_viele`, `eigen_zeile`
- **einreichen** (1) : `einreichen_garde_ohne_claim`
- **fuhrpark** (2) : `fuhrpark.rf2_archiv`, `fuhrpark:protokoll_datum`
- **glocke** (2) : `glocke:kraftstoff_geld_buero`, `glocke_fremde_fest`
- **inaktiv** (1) : `inaktiv_ohne_identitaet`
- **josan** (8) : `josan.arbzg_tor`, `josan.deutsch_zuerst`, `josan.handeln`, `josan.lernen`, `josan.ma_heute`, `josan.vorwarnen`, `josan.woher`, `josan.zustaendig`
- **komm** (2) : `komm:antraege_ansicht`, `komm:zuruecknehmen`
- **kraftstoff** (5) : `kraftstoff.beleg_geldfelder_fest`, `kraftstoff.ma_doppel_lesen`, `kraftstoff:alarm_server`, `kraftstoff:motiv_pflicht`, `kraftstoff:wochen_archiv`
- **kv** (1) : `kv.still_ergaenzt_sagen`
- **kvs** (2) : `kvs:dokumente`, `kvs:lohnsaetze`
- **ln** (13) : `ln.als_erhalten_p062`, `ln.box_manuell_nur_ln`, `ln:ordre_css`, `ln:ordre_entscheid_ln`, `ln:ordre_kopf`, `ln:ordre_profil`, `ln:ordre_reiter`, `ln:ordre_unterschrift`, `ln:ordre_zutun`, `ln:signatur_konto`, `ln:unterschrift_server`, `ln_einreichen_streng`, `ln_ma_digital`
- **lo** (1) : `lo_setzen_nur_schreiber`
- **lohn** (12) : `lohn.abzug_folgemonat`, `lohn.abzug_vorschuss_monat`, `lohn.ma_uuid_eindeutig`, `lohn.monat_geschlossen_serveur`, `lohn.monat_schluessel_zuerst`, `lohn.monatsabschluss_garde`, `lohn:bestaetigt_ein_richter`, `lohn:feiertag_stundengenau`, `lohn:freigabe_monat_garde`, `lohn:minijob_baustelle_mindest`, `lohn:urlaub_ohne_vertrag_unbezahlt`, `lohn_grundlage_ausgleich`
- **ma** (1) : `ma:antraege_per_id`
- **material** (5) : `material.ma_bewegungen_eng`, `material.rueckgabe_ganze_stueck`, `material:miete_zeilen`, `material:verlust_nachtraeglich`, `material_stueck_ganz`
- **med** (1) : `med_maske_nicht_direkt`
- **mitarbeiter** (1) : `mitarbeiter.delete_zu`
- **nachrichten** (1) : `nachrichten_nur_eigene`
- **notation** (1) : `notation:vorschlag_null_weglassen`
- **notify** (1) : `notify:auto_taeglich`
- **nummern** (1) : `nummern_server`
- **offline** (1) : `offline_sensibel`
- **personalakte** (1) : `personalakte_datei_folgt`
- **plan** (1) : `plan:treffpunkt_nur_uk_kraft`
- **planung** (3) : `planung:arbzg_streng`, `planung:monat_zu_server`, `planung:woche_archivieren`
- **projekte** (1) : `projekte:loeschen-nur-mit-nachtrag`
- **push** (1) : `push:abo_erinnerung`
- **rls** (1) : `rls_namensfang_fest`
- **schicht** (1) : `schicht:nach_versand_streng`
- **schreib** (1) : `schreib_ohne_lesen`
- **smart** (12) : `smart.auftragsbuch_server`, `smart.bilanz_lesen_recht`, `smart.dauerauftrag_server`, `smart.kein_modell`, `smart.kette_kompass`, `smart.ma_pastille`, `smart.morgen_abend`, `smart.radar_lage`, `smart.staffelstab_lage`, `smart.vorschau_kette`, `smart.ziele_44`, `smart.zwilling_woche`
- **stamm** (2) : `stamm:faul`, `stamm:rechte_zu`
- **stammdaten** (1) : `stammdaten.loehne_entfernen_lohn`
- **statistik** (1) : `statistik:regeln_lesen`
- **stunden** (1) : `stunden_ohne_plan_write`
- **unterkunft** (1) : `unterkunft:fristen_server`
- **unterweisung** (1) : `unterweisung:fristen_server`
- **verlauf** (3) : `verlauf:lohn_verdeckt`, `verlauf:lohnsatz_maske`, `verlauf_richtigstellung_recht`
- **verwaltung** (1) : `verwaltung:pruefung_nach_aenderung`
- **werksreset** (1) : `werksreset.nur_sonderrecht`

Règle : un interrupteur prouvé s'allume sans question (staging, sonde, prod, err24 après 15 min). Un retrait de droit ou de vue s'allume quand le propriétaire le décide.

