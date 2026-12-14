# AUTO-RES · contrôle des doublons (14.12.2026, lecture seule sur prod dfa3a8d662, aucun code)

Demande DOK 08:05Z : « une seule main » (concept §7), pas de deuxième moteur. Chemins = prod dfa3a8d662.

| automatisme (z1/auto-res-1214) | mécanisme qui existe DÉJÀ en prod | proposition |
|---|---|---|
| ① planer.js `aufgabenAusFakten` (fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf, material_rueckgabe_ueberfaellig, bestand_niedrig → tâche au rôle) | Netz : signaux S50 `regel:fahrzeug_tuev_laeuft_ab`→fahrzeug, S54 `regel:fuehrerschein_laeuft_ab`→fuehrerschein_kontrolle, S57 `regel:fahrzeug_bedarf`→fahrzeug_nehmen, S84 `regel:bestand_niedrig`→materialbestellung (src/lib/zwilling/drahtVorschlaege.js:75,80,83,103) ; rückgabe dans src/lib/zwilling/netzKern.gen.json:201 ; cloches serveur fuhrpark_tuev60_ticken (20261205100900:24), fuhrpark_fs60_ticken (20261205100920:20), _fz_tuev_soll / fuhrpark_glocken_ticken (20261130020000:60,200) ; Ketten erneuerung_tuev/fuehrerschein/material (src/modules/ketten/aufgabenKetteText.js:12-14) | **RETIRER** : le Netz porte déjà ces faits en Abläufe/tâches ; leur automatisme = niveau du Netz (AUTO 120100 / console). Garder ① serait une 2e main. |
| ② planer.js `psaBestellentwuerfe` (PSA < Mindest → brouillon « offen ») | constat seulement : psaBefund (src/modules/zwillingRegler/verhalten/personalZwilling.js:153, « nicht bestellt », aucune action) ; S102 `ereignis:material:bestand_niedrig` (drahtVorschlaege.js:286) = Lager MATERIAL, pas les articles PSA de la Verwaltung | **GARDER** le geste (rien n'écrit ce brouillon aujourd'hui), mais le faire porter par le Netz : nouveau signal « psa_unter_mindest » → Ablauf materialbestellung, niveau lu chez AUTO. À défaut : garder tel quel. |
| ③ planer.js `fgAnalysenFaellig` (analyse du lendemain) | le bouton FgVorschlaege.analysieren (src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:126) ; Q6 FgSzenarioUebernehmen (src/modules/zwillingRegler/q6/FgSzenarioUebernehmen.jsx, clé zwilling:q6_konzept_1213, décision humaine) ; aucun lancement automatique | **GARDER** (la main passe déjà par la fonction du bouton, aucune autre écriture) ; propositions seulement, la confirmation reste humaine. |
| ausfuehren.js (exécuteur navigateur) + 20261214170000 (journal ressourcen_autopilot_1214_aktionen, Einspruch) | netz_motor_aktionen (vorgeschlagen/ausgefuehrt, einspruch_stunden du réglage netz_motor_einstellungen, Verlauf « automatisch » via netz_automatik_heute) | **PASSER PAR L'EXISTANT** : si ① part et ② passe au Netz, le journal 170000 devient un 2e moteur → retirer (inverse prêt, table gardée). Reste ③ (JS pur, navigateur) : tracer par le Verlauf existant seulement, ou par une RPC d'AUTO « action exécutée côté client » dans netz_motor_aktionen si AUTO l'expose. Décision DOK. |
| carte RessourcenAutopilot (ressourcen_autopilot_1214_heute) | cockpitSicht « heute erledigt » (src/modules/tagesbericht/netzCockpit.js) ; carte AUTO à venir | **PASSER PAR L'EXISTANT** quand AUTO publie sa carte/lecteur : la carte lit netz_automatik_heute filtré domaine ressourcen. |

## Plan « tickers serveur sous la clé » (direction DOK : passer par les tickers existants ; NON codé, à valider)
Principe : une migration neuve 2026121417xxxx redéfinit CHAQUE fonction depuis son corps prod le plus récent, À L'OCTET,
avec un seul changement : la garde de SA clé devient `(<garde d'aujourd'hui>) OR public.ressourcen_autopilot_1214_an()`.
Rien d'autre : mêmes cloches, mêmes ids, mêmes plafonds, même horaire (p_morgens), même condition `waechter_uhr.aktiv`
(la cadence reste celle des jobs pg_cron EXISTANTS : fuhrpark_tuev60 20261204200100:181, fs60 20261204200110:173,
material_miete_ende 20261204200130:188, psa_ausgabe 20261130170210:21 ; uk_bedarf_fuehren appelé par les tours existants
20261130131000:194 et 20261130194100:612). AUCUN nouveau ticker, aucun nouveau job, waechter_uhr_ticken PAS redéfini. Inverse = recopie du corps prod à l'octet.
Banc : diff octet du corps hors la ligne de garde (comme pose-generalprobe), pglite AUS = résultat identique.
| fonction (définition prod la plus récente) | garde d'aujourd'hui | après |
|---|---|---|
| material_miete_ende_ticken — 20261205100100_fuhrpark_adac_miete_sortie.sql:221 | `material:miete_ende_server_1204` | OR ressourcen_autopilot_1214_an() |
| fuhrpark_tuev60_ticken — 20261205100900_fuhrpark_glocke_lot2_d7.sql:24 | `fuhrpark:tuev_60_server_1204` | OR … |
| fuhrpark_fs60_ticken — 20261205100920_fuhrpark_glocke_lot2_d10.sql:20 | `fuhrpark:fuehrerschein_60_server_1204` ET `fuhrpark:fz02_fristen_glocken` | chacune OR … |
| fuhrpark_glocken_ticken / _fz_tuev_soll (fz bedarf, TÜV) — 20261130020000_fuhrpark_tuev_server_tick.sql:200 | sa clé de famille | OR … |
| uk_bedarf_fuehren — 20261208010200_uk_plan_kreis.sql:384 | sa clé (à relever à l'octet au codage) | OR … |
| uk_fristen_glocken — 20261130198000_g4_meneurs_garde_1064.sql:176 | gardes glocke:*_1064/_1130 (anti-résurrection : NE PAS les contourner, seulement la clé d'activation) | OR … sur la seule clé d'activation |
| psa_ausgabe_erinnern_ticken — 20261130235200_psa_ausgabe_storno.sql:201 | sa clé psa:ausgabe_signatur_1130 | OR … |
JAMAIS : waechter_uhr_ticken (partagé GELD). Les gardes anti-spam / anti-résurrection / paie ne prennent jamais le OR.
Risque : ces tickers ne produisent que des CLOCHES (pas d'action) ; allumer la clé allume des familles de cloches
aujourd'hui AUS → plafonds par personne/jour gardés, mais compter les cloches à +5 min à l'allumage (outil allumer.sh).

## Branchement console (point 3 DOK)
Quand AUTO publie son lecteur unique (autopilot_an / niveau du domaine), `ressourcen_autopilot_1214_an()` et
schalter.js `autopilotRessourcenAn` se ramènent à ce lecteur (domaine « ressourcen ») ; AUS = à l'octet. Pas de code avant.
