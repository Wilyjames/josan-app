# Les clés pas allumées, une par une · 24.12.2026

Lu dans les deux bases à 10:44, comparé à tout le code de la production h176 (2cb1d990d49) et du serveur. Production : 2 506 entrées, dont 1 982 « an », 385 « ein », 54 « tables », 14 « kv », 14 « aus » et quelques valeurs. « ein » veut dire allumé, comme « an ».

**90 noms ne sont pas allumés. Un seul a été oublié : la compression des fichiers.** Tous les autres ont une raison, écrite ici.

## 1. Oubliée : à allumer

**`perf:brotli_1221`** : les fichiers de l'app partent plus petits. Programmée, essayée et contrôlée le 22.12. à 06:26, déjà dans le code, sa fiche dit « Empfehlung: an ». Elle ne s'allume pas dans la base mais à la construction, c'est pour ça que tout le monde l'a ratée.
- Mesuré à la première ouverture : Lage au téléphone 4,74 → 4,26 s, au bureau 4,34 → 3,45 s. La construction dure 59 s de plus.
- Gestes : `VITE_PERF_BROTLI_1221=an` dans `build-schalter.json`, et `"ASSETS_BROTLI_1221": "an"` dans `wrangler.staging.jsonc`, puis dans `wrangler.jsonc` (aujourd'hui « aus » dans les deux). Contrôle avec `curl` : `docs/schalter/perf-brotli-1221.md`.
- Un lot seul, test puis production.

## 2. Allumées en test, pas encore en production

| Clé | Ce qu'elle fait | Quand l'allumer |
|---|---|---|
| `zeitbefund:abrechnung_trotz_abwesenheit_1224` et `zeitbefund:abrechnung_folgt_schicht_1224` | les heures décomptées restent payées et suivent leur Schicht | **les deux ensemble**, avec `lohn:krank_tag_antwort_1224` ou après elle, jamais avant : seules, une journée Krank avec Schicht serait payée deux fois. Les trois « bon » demandés par COORD4 ne sont pas une règle du Chef : essais verts et un mois d'essai juste au centime suffisent |
| `sicherung:ohne_dateien_1223` | la sauvegarde de nuit ne recopie plus les fichiers | SRV2, après une sauvegarde de nuit vérifiée |
| `verlauf:personendaten_ohne_wert_1223` | le Verlauf garde la trace d'une donnée personnelle, plus sa valeur | attend un mot du Chef : six profils voient moins, et ce qui est effacé ne revient pas |

**À l'envers** : `unterkunft:nachfassen_nach_recht_1223` est allumée en production et absente en test. La mettre « an » en test.

## 2 bis. Allumée à tort : à retirer

**`kraftstoff:alarm_server`** : allumée dans les deux bases, elle fait taire l'écran parce que le serveur doit poser la cloche « Kraftstoff über der Wochenschätzung ». La fonction du serveur, `ks-schaetz-waechter`, n'a jamais été mise en ligne : 0 cloche. Retirer la clé, ou poser la fonction et son horloge (`docs/schalter/kraftstoff-alarm-server.md`, partie 4).

## 3. Les 21 clés neuves : elles arrivent avec leur lot, à allumer avec lui

| Clé | Lot | Condition |
|---|---|---|
| `fix:urlaub_nachholen_1224` | h167, b58d90bde5d | tout de suite après le lot |
| `stammdaten:wie_vorher_1224` | h135, be91c3880f6 | après la revérification de S2 |
| `zwilling:schwellen_admin_1224` | h187, d14d4b60956 | migration 20261224003800 d'abord |
| `lohn:krank_tag_antwort_1224` | h197, 7b48407b725 | cinq cas à l'écran (ABNAHME-2) ; avant la clôture de janvier |
| `abwesenheit:nach_maid_1224`, `zeitbefund:abrechnung_homonym_1224` | h199, paie lot 1 | migration 20261224003500 |
| `lohn:nachtrag_ausgleich_1224`, `lohn:schon_ausgezahlt_frage_1224` | h199, paie lot 1 | compter d'abord les personnes touchées |
| `urlaub:einheit_jahreswechsel_1224`, `urlaub:prorata_fiche_1224`, `urlaub:rueckgabe_einheit_1224`, `urlaub:uebertrag_halbtag_1224`, `lohn:abzug_erstattung_1224`, `kraftstoff:teil_rueckforderung_1224` | h200, paie lot 2 | migration 20261224003700 ; **avant le 31.12.**, et avant « Jahreswechsel buchen » |
| `lohn:ablage_monat_1224` | 1589e9bfa6f (A5) | à réunir |
| `planspiel:bisher_orte_1224` | 08abcb18b83 (LOTS-VILLE) | migrations 003300 et 003400 |
| `tank:beleg_ausgang_1224` | 92ea98bc854 (MA-3) | à finir : « une autre personne » pas prouvé |
| `antraege:krank_zuerst_1224`, `ketten:naechster_schritt_1224` | 458643840dc (A1) | à réunir |
| `lohn:wieder_offen_zeigen_1224` | 99c936af9c2 (A6) | relecture |
| `kraftstoff:nicht_durchgefuehrt_lesen_1224` | 5d2131c95bf (A6) | jamais essayée, sa fiche manque |

`josan:zahl_ganz_1224` (h118) n'est pas une clé : c'est une mémoire sur l'appareil.

## 4. Éteintes ce matin sur ordre du Chef : ne pas rallumer

| Clé | Heure | Pourquoi |
|---|---|---|
| `planung:kasten_fluss_1121` | 08:00 | le défilement dans les Kasten du Wochenplan |
| `seite:ein_block_1224` | 08:10 | un seul bloc fermé en bas : il cachait des avertissements et « Aggregat ablegen » |
| `css:info_unten_1223` | 08:13 | des cartes utiles descendaient en bas |
| `ma:platz_1223`, `ressourcen:platz_1223` | 09:21 | lignes repliées chez le Mitarbeiter, dans Fuhrpark, Unterkunft et Fahrgemeinschaft |

Leur code reste. Les rallumer remettrait les écrans qu'il a refusés.

## 5. Les 14 du Chef

« laisse les 14 clés éteintes pour l'instant » (22.12., 08:06) : `netz:testmodus_1201`, `netz:qe_saisie_1202`, `verlauf:kv`, `notifications:kv`, `tagesbericht:datenschutz`, `tagesbericht:aufbewahrung_loeschen`, **`autopilot:geld_1214`**, `planung:arbzg_streng`, `josan.arbzg_tor`, `ln_ma_digital`, `ui:responsive_gesamt`, `hotfix:entlasten_1215`, `plan:treffpunkt_nur_uk_kraft`, `planung:woche_archivieren`.

**`autopilot:geld_1214` ne s'allume jamais** : les 15 Tankbelege en attente partiraient seuls à Lexoffice.

## 6. Refusées par le Chef, ou verrouillées

| Clé | Sa phrase, ou la raison |
|---|---|
| `concept:v2_erstes_bild_1219` | « Pourquoi la page d'accueil n'est plus la Lage ? » |
| `nav:audit_probe_1223`, `nav:mitte_je_profil_1223`, `zwilling:entscheidungen_einsatzleitung_1223` | la navigation ne change pas : « remets juste ma navigation comme c'était » |
| `ln:sakra_aendern` | « il ne doit plus avoir ce droit » |
| `planung:vertrag_kontingent_sperre_1119` | « sans le Sperre il ne doit avoir aucun blocage » |
| `planung:arbzg_ausnahme_gf`, `d8:arbzg_zeilen`, `planung:arbzg_nacht` | n'agissent qu'avec `planung:arbzg_streng`, une des 14 |
| `fix:rollen_recht_1219`, `zwilling:ja_nur_zustaendige_1223`, `planspiel:rechte_pult_1223`, `rechte:gesundheit_lesen_katalog_1122` | elles changent des droits : « laisse les droits tels que c'est » |
| `gf:profil_v2`, `zeit:zf_mineurs`, `auth:ma_sitzung_id`, `kvs:lohnsaetze` | fermées dans le code, `src/lib/gesperrteSchalter.js` |
| `concept:v2_events_factures_1219` | aucun écran ne la lit : l'allumer ne montrerait rien |

## 7. Attendent un mot du Chef, ou un travail

| Clé | Quoi |
|---|---|
| `lohn:vertrag_anteilig_1223` | un mois partagé entre deux contrats : change des montants. Avant la clôture de janvier, jamais sur un mois fermé |
| `notifications:purge_gelesen_1216` | efface les cloches lues après 90 jours |
| `vernetzung:wirkung_lohn_1217` | **À allumer : oui (Z4, 25.12. 17:45).** La raison d'avant est réparée (23e5743e235, e2dc4de95fc, dans le 52) et rejouée sur le 53 : l'ordre porte le nom de la personne du Ja, le contrôle à deux attend sa session. Après l'allumage, l'Administrator appuie une fois sur « Vorbereiten lassen » dans le Lohn-Monat |
| `perf:css_kritisch_1221` | retirée le 22.12. (« Profil wählen » sans styles). Revient quand sa liste couvre tous les écrans du démarrage |
| `perf:huelle_leitstand_1123` | sa fiche conseille « aus » |

## 8. Rien à faire

- **En marche quand elles sont absentes** : `bestaetigung:erinnerung_ep_server`, `dokumente:fristen_server`, `ln:unterschrift_server`, `push:abo_erinnerung`, `unterkunft:fristen_server`, `unterweisung:fristen_server`, `lohn:zb_team_nur_sakra_1119`.
- **Déjà allumées à la construction** : `perf:css_datei_1223`, `perf:css_entfalten_1223`, `perf:ma_leicht_1223`, `perf:vendor_export_1216`.
- **Seulement en cas de panne** : `fix:ma_suche_ersatz_1218`, `planspiel:direkt_vorrat_aus_1223`, `smart.kein_modell`.
- **Le bouton du Chef** : `plansperre.haupt_1223` (Verwaltung › Dokumente › Plansperre). « aus » = plus aucun Nachweis ne bloque.
- **Pas des interrupteurs** (valeurs, familles de noms, mémoire sur l'appareil) : `autopilot:kommunikation_1214`, `autopilot:planung_1214`, `concept:geplant_im_band_1214`, `josan:lese_stufen_1223`, `josan:zwilling_katalog_1223`, `planspiel:innen_1218`, `pose:c2_draehte_ja_1221`, `v2:outbox_idb`, `v2:schalter_gemerkt`, `zwilling:material_klassement_1213`, `zwilling:zustand_1213`, `projekte:nachtrag_teilbetrag_1204`, `planung:vertrag_kontingent_basis_1122`, `planung:vertrag_kontingent_toleranz_1120`, `feld_merge`, `kvs:`, `kvs:lohn`, `lies_zeile`, `schreib_zeile`, `schreib_ohne_lesen` (= « refus »), `lohn:entscheide_1111`, `lot_l.antraege_eigen_strikt`, `projekte:loeschen`, `kv_spiegel.azkeinstellungen` (allumée dans `kv_spiegel`).
- **Une fiche, plus de code** : `bestaetigung.homonyme_getrennt`, `koordination:aufgaben_garde`, `plan.woche_archivieren`, `statistik.quartal_sprung`.

## 9. Contrôlé : ces quinze sont allumées partout

La liste « à allumer » de LOTS-RESTES est faite, relu en production et en test : `fix:adressen_server_1224`, `fix:tank_adressen_bekannt_1224`, `fix:team_chats_zahl_1224`, `lohn:vorschuss_neue_faelligkeit_1223`, `ma:krank_heute_1223`, `ma:schrift_folgt_1224`, `planspiel:vorbereiten_1224`, `urlaub:vertrag_am_1224`, `ln:kopf_alle_baustellen_1223`, `perf:geraete_versetzt_1223`, `zwilling:rechte_geliehen_1223`, `netz:lese_bremse_1224`, `fix:karte_ruhig_1224`, `planspiel:neuer_auftrag_1223`, `zwilling:kontingent_einmal_1223`.

## 10. Allumer une clé

Regarder l'écran d'abord, avec la clé allumée en test ; puis production ; puis relire l'écran. Une clé qui bouge un écran déjà montré au Chef : comparer avec le 22.12. La commande : P/`05-METHODE.md`, partie « clés ». Essai sans rien écrire : le mot « trocken ».

## Relecture du 25.12., 23:55 (ordre du Chef)
- `kraftstoff:alarm_server` : ALLUMÉE en production à 23:58. `ks-schaetz-waechter` est posée (test et production, dernière version) ; premier passage « gelaufen », aucune cloche en trop. Pas encore vue avec un vrai dépassement.
- Migrations : 0 oubliée. 016800 et 017100 attendent l'oui du Chef ; 023000 va avec le lot de Wily ; 20261224023100 (Wörterbuch) ne se pose pas : le Chef a écrit « L'Administrator seul » le 07.10.
- 57b en production le 26.12. à 00:05 (8a35a5a829c).

- 26.12., ~03:25, le Chef : **non** à `notifications:purge_gelesen_1216` et à `verlauf:personendaten_ohne_wert_1223`. Refusées, ne plus redemander.
