# Le compte des clés depuis le 17.12. · état du 24.12.2026 (LOTS-RESTES)

**La preuve, une ligne par clé** : `COMPTE-CLES-1224.tsv`, 954 lignes (production, code en ligne ou non, BON, qui la joue, fiche, date).
Carte de la production lue le 24.12. à 04:59, version **140ac79f4ff** (c2/h101-1224 ; elle a remplacé 46493e3064f). Prochaine : c4/h98-naechste-1224 @ 97c5790ee50. Tête B : c4/next-tout-1223 @ f218b7757c6.
Depuis le premier compte (03:52) : ma:start_ohne_akte_1224 est allumée, deux clés neuves, et sept BON ou corrections de COORD4 (05:12 et 05:20).

| Où elles en sont | Nombre |
|---|---|
| **Allumées en production** | 874 |
| À allumer | **12** |
| À jouer d'abord | **9** |
| Interdites par le Chef, ou droits | **11**, plus les 14 et 7 plus anciennes (liste 3) |
| Un mot du Chef à demander | 2, plus 1 ancienne |
| Attendent un autre travail | 2 |
| En marche quand elles sont absentes | 6 |
| Réglées à la construction de l'app | 6 |
| Seulement en cas de panne | 2 |
| Remplacées ou abandonnées | 4 |
| Des noms, pas des interrupteurs | 26 |

## 1. À allumer

| Clé | Où est son code | BON | Quand |
|---|---|---|---|
| `lohn:vorschuss_neue_faelligkeit_1223` | en ligne | A6, 300 mois | **maintenant** : son code est en ligne |
| `perf:ma_heute_sofort_1223` | en ligne | K7 | **maintenant** : son code est en ligne |
| `fix:team_chats_zahl_1224` | prochaine | K7 | avec la version suivante |
| `ma:entwurf_bleibt_1224` | en ligne | COORD4, 05:12 | avec la version suivante |
| `ma:krank_heute_1223` | en ligne | K7, MA-RECETTE | avec la version suivante |
| `fix:frist_kunde_1222` | prochaine | K7 | version suivante, **puis** la migration 20261224000200 |
| `fix:adressen_server_1224` | en ligne | K7 | version suivante, **puis** la migration 20261224000500 |
| `ln:kopf_alle_baustellen_1223` | tête B | K7 | avec la tête B |
| `ma:platz_1223` | tête B | MA-RECETTE | avec la tête B |
| `perf:geraete_versetzt_1223` | tête B | K7 | avec la tête B |
| `ressourcen:platz_1223` | tête B | A6, à 360 seulement | avec la tête B |
| `zwilling:rechte_geliehen_1223` | tête B | K7 (avec d87ecf7f6e2) | avec la tête B |

Aucune des migrations 20261224000200 et 000500 n'est posée. `ma:krank_heute_1223` et `ma:entwurf_bleibt_1224` : la clé existe en production, mais pas leur dernière correction, donc pas avant la version suivante. `perf:start_lesen_1223` (question de COORD4, 05:12) : **allumée**.
**Attention** : la version suivante ne doit pas être 87c0118d07a ni 97c5790ee50 telles quelles (un lookbehind dans einBlock.js) ; corrigé dans c4/h98-nachtjobs-1224 @ 0eea2e37543.

## 2. À jouer, une par une, dans cet ordre

|  | Clé | Où est son code | Ce qui manque | Qui |
|---|---|---|---|---|
| 1 | `ma:schrift_folgt_1224` | en ligne | aucun mot trouvé | K7 |
| 2 | `netz:lese_bremse_1224` | prochaine | après une panne, le retour prend 50 s chez le Mitarbeiter (K7) | MA-3 corrige, K7 rejoue |
| 3 | `seite:ein_block_1224` | prochaine | deux petits défauts, et un lookbehind corrigé dans 0eea2e37543 | A1 corrige, RECETTE rejoue |
| 4 | `planspiel:vorbereiten_1224` | en ligne | première ouverture de la ville | RECETTE |
| 5 | `planspiel:neuer_auftrag_1223` | en ligne | BON de LOTS-VILLE, avec la page neuve (tête B) ; un second regard | RECETTE |
| 6 | `fix:tank_adressen_bekannt_1224` | prochaine | la recette n'a pas encore répondu | RECETTE |
| 7 | `zwilling:kontingent_einmal_1223` | tête B | vue par son auteur seulement | RECETTE |
| 8 | `urlaub:vertrag_am_1224` | prochaine | change le compte de congés de l'année en cours, aucun montant du mois | A6, puis un second regard |
| 9 | `vernetzung:wirkung_lohn_1217` | en ligne | contrôle à quatre yeux si la page se ferme après le Ja | Z4 |

## 3. Interdites par le Chef

| Clé | Sa phrase |
|---|---|
| Les 14 : `netz:testmodus_1201`, `netz:qe_saisie_1202`, `verlauf:kv`, `notifications:kv`, `tagesbericht:datenschutz`, `tagesbericht:aufbewahrung_loeschen`, `autopilot:geld_1214`, `planung:arbzg_streng`, `josan.arbzg_tor`, `ln_ma_digital`, `ui:responsive_gesamt`, `hotfix:entlasten_1215`, `plan:treffpunkt_nur_uk_kraft`, `planung:woche_archivieren` | « laisse les 14 clés éteintes pour l'instant » (22.12., 08:06) |
| `planung:arbzg_ausnahme_gf`, `d8:arbzg_zeilen` | n'agissent qu'avec `planung:arbzg_streng`, une des 14 |
| `concept:v2_erstes_bild_1219` | « Pourquoi la page d'accueil n'est plus la Lage ? Pourquoi c'est devenu Entscheidung ? » |
| `nav:audit_probe_1223`, `nav:mitte_je_profil_1223` | « Pourquoi tu as changé la barre de nav sur le tel ? Qui t'a donné cet ordre ? », « Remets juste ma navigation comme c'était » (23.12., 19:17) |
| `ln:sakra_aendern` | « il ne doit plus avoir ce droit » : le Sakra ne corrige pas son Leistungsnachweis (23.12., 20:26) |
| `planung:vertrag_kontingent_sperre_1119` | « sans la Sperre il ne doit y avoir aucun blocage » (23.12., 14:00) |
| `zwilling:aussetzen_1222` | « Je t'ai interdit la création des règles de prudence » : retirée du code |
| `fix:rollen_recht_1219`, `zwilling:ja_nur_zustaendige_1223`, `zwilling:entscheidungen_einsatzleitung_1223`, `planspiel:rechte_pult_1223`, `planspiel:personalkosten_summe_1223`, `rechte:gesundheit_lesen_katalog_1122` | Les droits restent comme ils sont (23.12., 20:21). **Rapporté par COORD2, je n'ai pas trouvé ses mots exacts** |
| `concept:v2_events_factures_1219` | Notée « décision du Chef », **sa phrase n'est pas trouvée**. Aucun écran ne la lit : l'allumer ne montre rien |
| `gf:profil_v2`, `zeit:zf_mineurs`, `auth:ma_sitzung_id` | Verrouillées dans le code, « Von der Inhaberin gesperrt » (K7, § 5) |

**Un mot du Chef à demander** : `lohn:vertrag_anteilig_1223` (mois partagé entre deux contrats, exemple inventé : 807,50 € → 1 843,65 € ; avant la clôture de janvier, jamais sur un mois fermé) · `verlauf:personendaten_ohne_wert_1223` (six profils voient moins, les valeurs ne reviennent pas ; **allumée dans l'app de test**) · `notifications:purge_gelesen_1216` (efface après 90 jours ; sa règle notée est six mois).

**Attendent un autre travail** : `sicherung:ohne_dateien_1223` et `dateien:zeiger_1223` (SRV2, une sauvegarde de nuit vérifiée).

## 4. Allumées, mais sans trace de relecture

Sur les 874 allumées : 85 avec un avis écrit (BON, ou relue par K7 ou A6), 221 relues avant la pose (RELU-OK, CONTROLE-OK), **568 sans ligne qui les nomme avec un avis**. Cela ne dit pas qu'elles sont fausses : beaucoup ont été jugées par lot, sans le nom de la clé. La plupart datent du 18 au 20.12.
**Les 62 plus neuves (23 et 24.12.)**, à regarder d'abord, après la liste 2 :
`abwesenheit:abgleich_server_1223` · `abwesenheit:aenderung_glocke_1223` · `app:installieren_menue_1223` · `arbeitsunfall:baustelle_heute_1223` · `einstellungen:was_fehlt_1223` · `fix:403_cockpit_1223` · `fix:aufgabe_wer_kann_1223` · `fix:feld_cursor_1223` · `fix:haus_finanzen_zahlung_1223` · `fix:hausregeln_wirken_1223` · `fix:kette_ln_schirm_1223` · `fix:klartext_1223` · `fix:plan_funkloch_1223` · `fix:profilziel_wirkt_1223` · `fix:sitzung_haengt_1223` · `fix:stufe_loesen_1223` · `fix:v2_fahrzeug_kette_1223` · `fix:vernetzung_einmal_1223` · `glocke:alle_profile_1223` · `glocke:weg_ehrlich_1223` · `ketten:ersatz_ruhe_1223` · `ln:lage_zuerst_1223` · `ln:mail_ersatz_lnb_1223` · `ma:netz_stumm_1223` · `perf:app_start_spaeter_1223` · `perf:ma_vorlesen_1223` · `perf:start_motoren_1223` · `planspiel:alles_lesen_1223` · `planspiel:app_ruht_1223` · `planspiel:fassung_alle_profile_1223` · `planspiel:fassung_antwort_1223` · `planspiel:fassung_einstellen_1223` · `planspiel:fassung_geste_1223` · `planspiel:fassung_projekt_1223` · `planspiel:josan_antwort_1223` · `planspiel:prognose_datiert_1223` · `planspiel:rechte_1223` · `planspiel:vorlesen_1223` · `planung:absage_im_plan_1223` · `planung:zutun_vorbei_1223` · `projekte:abruf_rechnung_vorschlag_1223` · `projekte:stammdaten_bearbeiten_1223` · `ressourcen:zuweisen_ab_heute_1223` · `rollen:vertretung_menue_1223` · `stammdaten:adress_vorschlag_1223` · `stammdaten:liste_einlesen_1223` · `standardwerte:rechnen_1223` · `start_wiederholt_1223` · `unterkunft:nachfassen_nach_recht_1223` · `vernetzung:server_lauf_1223` · `zuordnung:suchen_server_1223` · `zwilling:auftrag_klartext_1223` · `zwilling:ersatz_person_1223` · `zwilling:fenster_server_1223` · `zwilling:meldungen_ablegen_1223` · `zwilling:plafonds_1223` · `zwilling:selbst_aufraeumen_1223` · `zwilling:signal_fristen_1223` · `zwilling:unfall_alarm_1223` · `zwilling:vertretung_lauf_1223` · `zwilling:vorschlag_ja_1223` · `zwilling:warum_stau_1223`
En premier, celles où le serveur agit seul : `vernetzung:server_lauf_1223`, `abwesenheit:abgleich_server_1223`, `zwilling:vorschlag_ja_1223`, `zwilling:vertretung_lauf_1223`, `zwilling:selbst_aufraeumen_1223`, `zwilling:unfall_alarm_1223`.

**Allumées sans code** (sans effet, on peut les laisser) : `fix:feld_cursor_1223`, `planspiel:stunden_gewinn_1222`, `fix:planspiel_demo_netzverlauf_1219`, `start_wiederholt_1223`.

## 5. Fiches du compte 2 qui ne sont dans aucune version

| Fiche | Verdict |
|---|---|
| fix-planspiel-titel-klar-1222 | remplacée : ancienne ville seulement |
| fix-neuladen-nur-fehlende-datei-1222 | remplacée : `istDateiFehler`, en production |
| planspiel-tempo-1222 | la nouvelle page le fait déjà, sauf la proposition d'un Gesamt-Ziel |
| perf-lesung-teilen-1222, perf-app-faul-1221 | abandonnées : aucun gain mesuré |
| perf-netz-automatik-heute-1222 | doublon de perf:autopilot_heute_1221, allumée |
| planspiel-team-ansicht-1222 | **pas réunie**, voir ci-dessous |

**Pourquoi « Im Team zeigen » ne se pose pas** : ① son bouton vit dans la barre de l'ancienne ville ; la nouvelle est une page à part (`/planspiel-fassung/`), que ce code n'atteint pas ; il faudrait toucher la page elle-même. ② Son masque emploie un « lookbehind » (5 lignes), que Safari d'avant iOS 16.4 refuse et que notre banc interdit désormais. Réunie telle quelle, la clé ne montrerait rien. À refaire dans la page, à la fin.

## 6. Comment c'est compté, et ce qui n'est pas vérifié
- Fiches ajoutées dans `docs/schalter` depuis le 17.12., dans les trois versions, plus toute clé datée _1217 à _1224 trouvée dans le code ou dans la base, plus deux fiches de branches.
- La colonne BON vient d'une recherche de mots dans `docs/plan-1217` (fichier:ligne) pour les clés allumées. Une ligne qui nomme plusieurs clés peut en juger une seule : **c'est une piste, pas une preuve**. Les listes 1 à 3 sont relues à la main.
- Je n'ai rejoué aucune de ces clés moi-même, sauf fix:frist_kunde_1222, dont je suis l'auteur ; les BON sont ceux des autres fenêtres.
- Les fiches qui portent plusieurs clés (vernetzung:luecken_…_1217, vernetzung:wirkung_…_1217, urlaub:…) sont comptées clé par clé.
