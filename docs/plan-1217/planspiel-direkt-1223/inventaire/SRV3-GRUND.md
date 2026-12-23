# SRV3-GRUND : tableau des défauts du fond du serveur

Branche `c4/app-srv-grund-1223`. Essais sur PostgreSQL 17.6 local, 1 689 migrations, clés de la production, données inventées. **La production n'a pas été lue.**
FAIT = corrigé et prouvé au banc, à poser par COORD2. MANQUE = ouvert.

| # | Défaut | Preuve | Correction | État |
|---|---|---|---|---|
| 1 | **La sauvegarde de nuit ne contient pas l'ancien magasin** (`app_state` : LN, Projekte, Lohn, Stammdaten, Nachrichten), et rien ne le dit | Photo, dégâts, restauration : les tables reviennent, `state:ln`, `state:msgs`, `app:stammdaten` et 26 semaines restent perdus | Migration 650000 : tout revient, comparé clé par clé | FAIT |
| 2 | Comptes, droits et réglages (`profiles`, `role_permissions`, `app_config`, Zwilling) absents aussi | 68 tables remplies hors de la photo | 650000 : gardés et lisibles ; remis à la main seulement | FAIT |
| 3 | **Aucune copie prouvée hors de la base** : le Worker existe, mais son identifiant de connexion est encore `HYPERDRIVE_ID_A_REMPLACER` dans le dépôt | `workers/sicherung/wrangler.toml` ; l'état réel se lit avec G1 | Geste du Chef : `docs/sicherung/INSTALLATION-SIMPLE.md`, 15 min, plan Cloudflare payant | MANQUE |
| 4 | `ma-fristen-glocken` : 7,5 s | 571 documents : 2,8 à 3,2 s au banc | 651000 : 0,74 s, mêmes avis | FAIT |
| 5 | Fonction `konfig` : lit 1 000 droits sur environ 1 900, peut déclarer à tort un compte « ohne plan.select » | Banc rouge puis vert | Ne lit que le droit demandé ; une panne se dit | FAIT |
| 6 | `waisen-berechnen-stuendlich` : 4,8 s par heure | 51 Mo : 2,8 s au banc, tout en recherche de texte, déjà optimisé le 13.12. | Gain possible : environ 2 min de calcul par jour ; pas prioritaire | MANQUE |
| 7 | Une écriture dans `state:dokumente` coûte 1,1 s et 475 Ko de journal, pour un seul caractère | Mesuré au banc (autres clés : 5 à 9 Ko) | À voir avec la fenêtre des documents (A3) | MANQUE |
| 8 | Temps réel : 72 232 s depuis le 22.10. | Le total mélange avant et après les corrections de novembre : on ne sait pas ce qu'il coûte aujourd'hui | Lecture G2, deux fois à 10 minutes | MANQUE |
| 9 | Une restauration réécrit « modifié le / par » de `ln_mail_einstellungen` | Seule table de saisie remise qui diffère, avec sa ligne de journal | Contenu juste, sans effet | Noté |

## Temps réel : qui publie, qui écoute
| Canal | Table | Qui écoute |
|---|---|---|
| `app_state_rt` | `app_state_signal` (clé, version, heure ; jamais la valeur) | l'app, le Datencenter et le Planspiel, un seul canal partagé |
| `rechte_rt` | `role_permissions` | chaque compte connecté ; plus rien sans connexion (`VITE_RECHTE_RT_SITZUNG` = an) |
| présence et broadcast | aucune table | Dispo-Team, Zwilling |

Rien d'autre n'est publié, rien n'est publié sans auditeur. `tabellen_rt` est éteint des deux côtés. La lecture des droits sur chaque signal est accélérée par SRV2 (621000).

## Tâches de fond
57 tâches mesurées trois fois (`scripts/srv3-grund/takte.mjs`). À vide, 47 prennent moins de 10 ms au banc. Les plus lourdes, hors celles de C2 : `komm-autopilot-1214` 0,46 s toutes les 30 min, `netz-wort-memo-fuellen-1222` 0,23 s par nuit, `n3-ln-kw-fehlt-alle` 0,19 s par semaine. Leur durée réelle : lecture G4.

## Journaux qui grossissent
Presque aucune table d'historique n'a de nettoyage (dix seulement sont vidées par une fonction). Je n'en purge aucune : garder ou vider est une décision du Chef (preuves, paie, protection des données). `event_log` est le plus gros. Les tailles réelles : lecture G5.

## Tables sans aucun usage trouvé (56) : nommées, rien d'effacé
Ni l'app, ni une fonction Edge, ni une fonction de la base, ni une vue ne les nomme. La recherche porte sur les noms ; G6 dira si elles sont vides.
- **Copies d'avant une migration :** `alt_ablaeufe_weg_sicherung`, `audit_b_konv_woche_tag_alt`, `audit_b_ueberhang`, `audit_g3b_versionen_zukunft_backup`, `audit_g6_nz_sicherung_20261104`, `fahrzeug_versicherungen`, `whatsapp_rueckmeldungen_17_07`, `zwilling_auto_max_d1_vorher`, `zwilling_auto_max_katalog_vorher`, `zwilling_auto_max_nachzug_vorher`, `zwilling_auto_max_p6_vorher`, `zwilling_auto_max_vorher`, `zwilling_projekte_deckel_vorher`.
- **Prévues, jamais branchées :** `barem_gewichte`, `baustellen_hinweise`, `bericht_anlagen`, `datencenter_ansicht`, `datencenter_dokument_overlay`, `distanz_matrix`, `dokumentation_gliederung`, `dokumentation_schwellen`, `finanz_ausgaben`, `kostenmodell_saetze`, `kraftstoff_belegverluste`, `kraftstoff_lohnabzuege`, `kraftstoff_nachrichten`, `kraftstoff_rueckzahlungen`, `kraftstoff_tageskosten`, `kunden_katalog_preise`, `kv_zeilen_spur`, `ln_postfach_abschluesse`, `monatsabschluss_kennzahlen`, `monatsabschluss_verlauf`, `nachtrag_dateien`, `projekt_anummern`, `projekt_baustellen`, `projekt_preise`, `projekt_soll_material`, `projekt_soll_stunden`, `rechnung_handzuordnungen`, `statistik_eigene_kosten`, `statistik_kosten_aufteilung`, `statistik_kostenmodell`, `statistik_wirtschaftsregeln`, `steuerfall_antworten`, `todo_dateien`, `todo_mitwirkende`, `todo_nachrichten`, `todo_status_verlauf`, `todo_unteraufgaben`, `unterkunft_belegungen`, `unterkunft_zahlungseingaenge`, `vernetzung_kettenende`, `wiederherstellung_abbrueche`, `wochen_abschluesse`, `wochen_abschluss_verlauf`.

## Index en double (13) : nommés, rien d'effacé
Le début d'un autre index de la même table les remplace : `zuweisungen_schicht_idx`, `konversationen_baustelle_idx`, `plan_bloecke_woche_idx`, `schichten_woche_idx`, `schicht_zeilen_schicht_idx`, `schicht_bestaetigungen_woche_idx`, `bestaetigung_erinnerungen_woche_idx`, `sakra_kanal_lesungen_nachricht_idx`, `lohn_stundensaetze_ma_idx`, `wochenplan_versand_woche_idx`, `nachtraege_projekt_idx`, `bareme_ab_tag_idx`, `baustellen_hinweise_woche_idx`. Gain faible.

## Fonctions Edge
Les 12 passées au crible sur deux points : délai d'attente vers l'extérieur, lectures coupées à 1 000 lignes. Pas relues ligne à ligne. Défaut trouvé : le n° 5. Aucune n'a été lancée.

**Total du 23.12. : 8 défauts trouvés, 4 corrigés, 4 restants (dont 1 attend le Chef et 1 une lecture en production).**
