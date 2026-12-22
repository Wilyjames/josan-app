# Planspiel 1215 · Matrice des droits (O10)

> Fichier GÉNÉRÉ par `src/modules/planspiel1215/__tests__/rechte-matrix/generieren.mjs` depuis `serverRechte.json`.
> Ne pas éditer à la main : le banc `rechte-matrix-1215.test.js` échoue si ce fichier n'est pas à jour.

Règle (Chefin, 15.12.2026) : chaque profil **voit** tout le Planspiel. Seuls **Administrator** (`master`) et
**Geschäftsführung** (`chefin`) **règlent**, et seulement avec le droit serveur du geste. La Selbstständigkeit :
la Geschäftsführung seule. Lohn (et Machbarkeit, Lexoffice) : toujours gris, jamais réglé, jamais joué.

## Droits serveur (lus dans `supabase/migrations`, contrôlés par le banc)

| Geste | Recht (client) | Fonction serveur | Garde | Profils serveur |
|---|---|---|---|---|
| Ziel der Stunden (`soll`) | `sollRegeln` | `zwilling_leitstand_soll_setzen` — 20261213140000_zwilling_leitstand_voll.sql:138 | `zwilling_darf_regeln` — 20261213140000_zwilling_leitstand_voll.sql:146 | Geschäftsführung, Administrator |
| Ziel der Stunden (`soll`) | `sollRegeln` | `zwilling_soll_setzen` (intern) — 20261222171000_plan_regler_bedingung_soll_1222.sql:10 | `zwilling_darf_regeln` — 20261222171000_plan_regler_bedingung_soll_1222.sql:19 | Geschäftsführung, Administrator |
| Wie selbstständig (`selbst`) | `selbstDarf` | `zwilling_selbststaendigkeit_setzen` — 20261221950000_autonomie_ohne_deckel_1221.sql:60 | `zwilling_selbst_darf` — 20261221950000_autonomie_ohne_deckel_1221.sql:69 | Geschäftsführung |
| Fristen (`fristen`) | `reglerRegeln` | `zwilling_frist_setzen` — 20261222181000_frist_kunde_1222.sql:13 | `zwilling_regler_leitung` — 20261222181000_frist_kunde_1222.sql:22 | Geschäftsführung, Administrator |
| Vertretung (`vertretung`) | `reglerRegeln` | `zwilling_vertretung_setzen` — 20261213600100_n1_netz_eingaben_klar.sql:139 | `zwilling_darf_regeln` — 20261213600100_n1_netz_eingaben_klar.sql:147 | Geschäftsführung, Administrator |
| Netz steuern (`netz`) | `netzLeitung` | `netz_steuerung_simulation_melden` — 20261201003700_netz_steuerung_5.sql:41 | `netz_steuerung_leitung` — 20261201003700_netz_steuerung_5.sql:49 | Administrator, Geschäftsführung |
| Netz steuern (`netz`) | `netzLeitung` | `netz_steuerung_anwenden` — 20261205100800_netz_steuerung_anwenden_zu.sql:28 | `netz_steuerung_leitung` — 20261205100800_netz_steuerung_anwenden_zu.sql:36 | Administrator, Geschäftsführung |
| Wie selbstständig bei diesem Signal (`autonomie`) | `autonomieDarf` | `zwilling_autonomie_setzen` — 20261214120200_autopilot_autonomie.sql:139 | `zwilling_regler_leitung` — 20261214120200_autopilot_autonomie.sql:148 | Geschäftsführung |

Helfer :

- `zwilling_darf_regeln` — 20261213030000_zwilling_katalog_verteilung.sql:195, Garde 20261213030000_zwilling_katalog_verteilung.sql:197 → Geschäftsführung, Administrator
- `zwilling_regler_leitung` — 20261213090000_zwilling_regler.sql:127, Garde 20261213090000_zwilling_regler.sql:129 → Geschäftsführung, Administrator
- `netz_steuerung_leitung` — 20261201003100_netz_steuerung.sql:103, Garde 20261201003100_netz_steuerung.sql:111 → `netz_motor_leitung`
- `netz_motor_leitung` — 20261201001100_netz_motor_lauf.sql:52, Garde 20261201001100_netz_motor_lauf.sql:61 → `tagesbericht_konto`
- `tagesbericht_konto` — 20261124210000_tagesbericht_basis.sql:264, Garde 20261124210000_tagesbericht_basis.sql:283 → `sonder.vollzugriff`
- `sonder.vollzugriff` — 20261028030000_w4_rechte_einheit.sql:202, Garde 20261028030000_w4_rechte_einheit.sql:202 → Administrator, Geschäftsführung
- Profile : `zwilling_buero_profile()` — 20261213030000_zwilling_katalog_verteilung.sql:113 (15 Profile)

## Matrice (15 profils × chaque réglage)

« darf einstellen » : dans l'app, par le geste existant (même fonction, même RPC). « in der Stadt » : enregistrable
depuis la ville du Planspiel (pont `host/gestenBruecke.js`), constaté sur la tête de `reprise/planspiel-prod-1215`.

| Profil | Einstellung | sieht | darf einstellen | in der Stadt | Grund |
|---|---|---|---|---|---|
| Administrator (`master`) | Ziel der Stunden | ja | ja | ja | Leitung und Server-Recht: zwilling_leitstand_soll_setzen → zwilling_darf_regeln (20261213140000_zwilling_leitstand_voll.sql:146). |
| Administrator (`master`) | Wie selbstständig | ja | nein | nein | Nur lesen: die Selbstständigkeit stellt nur die Geschäftsführung ein (Server zwilling_selbststaendigkeit_setzen → zwilling_selbst_darf = 'chefin', 20261221950000_autonomie_ohne_deckel_1221.sql:69). |
| Administrator (`master`) | Fristen | ja | ja | ja | Leitung und Server-Recht: zwilling_frist_setzen → zwilling_regler_leitung (20261222181000_frist_kunde_1222.sql:22). |
| Administrator (`master`) | Vertretung | ja | ja | ja | Leitung und Server-Recht: zwilling_vertretung_setzen → zwilling_darf_regeln (20261213600100_n1_netz_eingaben_klar.sql:147). |
| Administrator (`master`) | Netz steuern | ja | ja | nein | Leitung und Server-Recht: netz_steuerung_simulation_melden → netz_steuerung_leitung (20261201003700_netz_steuerung_5.sql:49). In der Stadt führt kein Schlüssel zu diesem Geste: Einstellen nur in der App (Netz-Steuerung). |
| Administrator (`master`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: die Selbstständigkeit stellt nur die Geschäftsführung ein (Server zwilling_autonomie_setzen → zwilling_regler_leitung = 'chefin', 20261214120200_autopilot_autonomie.sql:148). |
| Administrator (`master`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Administrator (`master`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Administrator (`master`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Geschäftsführung (`chefin`) | Ziel der Stunden | ja | ja | ja | Leitung und Server-Recht: zwilling_leitstand_soll_setzen → zwilling_darf_regeln (20261213140000_zwilling_leitstand_voll.sql:146). |
| Geschäftsführung (`chefin`) | Wie selbstständig | ja | ja | ja | Leitung und Server-Recht: zwilling_selbststaendigkeit_setzen → zwilling_selbst_darf (20261221950000_autonomie_ohne_deckel_1221.sql:69). |
| Geschäftsführung (`chefin`) | Fristen | ja | ja | ja | Leitung und Server-Recht: zwilling_frist_setzen → zwilling_regler_leitung (20261222181000_frist_kunde_1222.sql:22). |
| Geschäftsführung (`chefin`) | Vertretung | ja | ja | ja | Leitung und Server-Recht: zwilling_vertretung_setzen → zwilling_darf_regeln (20261213600100_n1_netz_eingaben_klar.sql:147). |
| Geschäftsführung (`chefin`) | Netz steuern | ja | ja | nein | Leitung und Server-Recht: netz_steuerung_simulation_melden → netz_steuerung_leitung (20261201003700_netz_steuerung_5.sql:49). In der Stadt führt kein Schlüssel zu diesem Geste: Einstellen nur in der App (Netz-Steuerung). |
| Geschäftsführung (`chefin`) | Wie selbstständig bei diesem Signal | ja | ja | ja | Leitung und Server-Recht: zwilling_autonomie_setzen → zwilling_regler_leitung (20261214120200_autopilot_autonomie.sql:148). |
| Geschäftsführung (`chefin`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Geschäftsführung (`chefin`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Geschäftsführung (`chefin`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Teamleiter (`teamleiter`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Teamleiter (`teamleiter`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Teamleiter (`teamleiter`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Teamleiter (`teamleiter`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Einsatzleitung (`einsatzleiter`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Einsatzleitung (`einsatzleiter`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Einsatzleitung (`einsatzleiter`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Einsatzleitung (`einsatzleiter`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Statistiker (`statistiker`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Statistiker (`statistiker`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Statistiker (`statistiker`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Statistiker (`statistiker`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Kraftstoff (`kraftstoff`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Kraftstoff (`kraftstoff`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Kraftstoff (`kraftstoff`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Kraftstoff (`kraftstoff`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Fuhrpark (`fuhrpark`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fuhrpark (`fuhrpark`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Fuhrpark (`fuhrpark`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Fuhrpark (`fuhrpark`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Verwaltung (`verwaltung`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Verwaltung (`verwaltung`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Verwaltung (`verwaltung`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Verwaltung (`verwaltung`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Lohnbuchhaltung (`lohn`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Lohnbuchhaltung (`lohn`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Lohnbuchhaltung (`lohn`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Lohnbuchhaltung (`lohn`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Materialwirtschaft (`material`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Materialwirtschaft (`material`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Materialwirtschaft (`material`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Materialwirtschaft (`material`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| LN-Management (`lnb`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| LN-Management (`lnb`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| LN-Management (`lnb`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| LN-Management (`lnb`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Projektmanager (`projektmanager`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Projektmanager (`projektmanager`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Projektmanager (`projektmanager`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Projektmanager (`projektmanager`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Unterkunft (`unterkunft`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Unterkunft (`unterkunft`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Unterkunft (`unterkunft`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Unterkunft (`unterkunft`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Fahrgemeinschaft (`fahrgemeinschaft`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |
| Qualitätsmanagement (`qm`) | Ziel der Stunden | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Wie selbstständig | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Fristen | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Vertretung | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Netz steuern | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Wie selbstständig bei diesem Signal | ja | nein | nein | Nur lesen: das stellen nur Geschäftsführung und Administrator ein. |
| Qualitätsmanagement (`qm`) | Lohn | ja | nein | nein | Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt. |
| Qualitätsmanagement (`qm`) | Machbarkeit | ja | nein | nein | Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt. |
| Qualitätsmanagement (`qm`) | Lexoffice | ja | nein | nein | Grau: Lexoffice löst ein Mensch in der App aus. |

Résumé : 135 cases ; 135 « sieht = ja » ; 10 « darf einstellen = ja » (master/soll, master/fristen, master/vertretung, master/netz, chefin/soll, chefin/selbst, chefin/fristen, chefin/vertretung, chefin/netz, chefin/autonomie) ; 8 « in der Stadt = ja » (master/soll, master/fristen, master/vertretung, chefin/soll, chefin/selbst, chefin/fristen, chefin/vertretung, chefin/autonomie).
