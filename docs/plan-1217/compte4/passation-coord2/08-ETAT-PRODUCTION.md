# 08 · État de la production — 24.12.2026, 07:42

## 1. Versions
Production = staging = **b57acb64781** (h108, `c2/h108-1224`), production depuis 07:30:59. Avant elle : 68fa6205e09 (h107b, 07:27), f9718733a17 (h106, 07:17), 73884fbbf7f (h105, 07:05), e693a0bb127 (h104, 06:57).
Bases : production `uvtruhrykxkvjutbzkup`, staging `sbiwnyrmfroabvnbjslj`. Site : https://josan-cockpit.de, test : https://josan-app-staging.josan-cockpit.workers.dev.

## 2. Migrations
Production : 1 860 versions. Staging : 1 869. Liste complète : `listes/migrations.tsv`. Les dernières posées aujourd'hui dans les deux : 20261224000200, 000400, 000500, 000600 (07:14), 003000 (07:24, fichier encore sur `c2/regeln-weg-1224`).

**À poser avec leur lot** : 20261224000700 ; 001200, 001400, 001500, 001600.

**À ne pas poser**
| Version | Pourquoi | Qui l'a voulu |
|---|---|---|
| 20261223150700 | donnerait à une personne le droit de corriger son propre Leistungsnachweis | le Chef, 23.12., 20:26, pour toujours |
| 20261223674000, 520400, 540100, 550000 | changent ce que des personnes voient ou peuvent (droits, argent) | le Chef laisse les droits comme ils sont (23.12., 20:22) |
| 20261223637000, 664000 | règles d'accès aux fichiers ; attendent la copie des fichiers | moi |
| 20261224000100 | adresses par notre serveur : deux services de cartes refusent notre serveur | remplacée par 000500 |
| 20261224001300, 20261223684000 | rien à changer en production (0 cas) | – |
| 20261219506321, 20261223030000 | dans le dépôt, jamais posées : remplacées | – |
| 20261223630000, 666000, 160000 à 160200, 420000, 121000, 126000, 20261222181000 | remplacées ou contraires à une version plus récente | – |
Rien depuis la branche `c4/app-gesamt-next-1223`.

## 3. Clés
Production : **1 987 « an »**, 385 « ein », 54 « tables », 14 « kv », 14 « aus ». Staging : 1 989 « an », 18 « aus ». Tout est dans `listes/cles.tsv`, une ligne par clé, les deux bases. L'avis et les heures : `prets/COMPTE-CLES-1224.md` et `.tsv`.

## 4. Clés éteintes exprès : ne pas les allumer
| Clé | Raison | Qui |
|---|---|---|
| `notifications:kv`, `verlauf:kv`, `tagesbericht:datenschutz`, `tagesbericht:aufbewahrung_loeschen`, `netz:testmodus_1201`, `planung:arbzg_streng`, `planung:woche_archivieren`, `plan:treffpunkt_nur_uk_kraft`, `josan.arbzg_tor`, `ui:responsive_gesamt`, `netz:qe_saisie_1202`, `gf:profil_v2`, `auth:ma_sitzung_id`, `zeit:zf_mineurs`, `rechte:gesundheit_lesen_katalog_1122`, `kvs:lohnsaetze` | refusées | la propriétaire, 13.12. |
| `ln:sakra_aendern` | ce droit n'existera jamais | le Chef, 23.12. |
| `nav:mitte_je_profil_1223`, `nav:audit_probe_1223`, `zwilling:entscheidungen_einsatzleitung_1223` | changent la navigation | le Chef, 23.12. |
| `concept:v2_erstes_bild_1219`, `hotfix:entlasten_1215` | remettraient une page refusée | le Chef |
| `autopilot:geld_1214` | **DANGER, voir § 4 bis : 15 Belege partiraient à Lexoffice sans personne** | le Chef, 14.12. |
| `concept:v2_events_factures_1219` | touche des factures | le Chef |
| `zwilling:aussetzen_1222`, `planung:vertrag_kontingent_sperre_1119`, `d8:arbzg_zeilen`, `plansperre.haupt_1223`, `fix:ma_suche_ersatz_1218`, `planspiel:direkt_vorrat_aus_1223`, `smart.kein_modell`, `ln_ma_digital` | arrêtent ou bloquent quelque chose | son ordre : pas de blocage |
| `notifications:purge_gelesen_1216` | efface | – |
| `planspiel:rechte_pult_1223`, `planspiel:personalkosten_summe_1223`, `verlauf:personendaten_ohne_wert_1223`, `zwilling:ja_nur_zustaendige_1223`, `fix:rollen_recht_1219`, `dokumente:kontrolle_vorbereiten` | changent un droit ou un accès | les droits restent comme aujourd'hui |
| `sicherung:ohne_dateien_1223`, `dateien:zeiger_1223` | attendent la copie des fichiers | moi |
Ne jamais éteindre `tagesbericht:design`. `dateien_file` et `dateien_foto` restent « dual », `dokumente:blob` « nachzug ». Paie : jamais `lohn:austritt_abwesenheit_1223` sans `lohn:nach_austritt_unbezahlt_1223` ; les trois clés `urlaub:` ensemble ; `lohn:vertrag_ab_datum_1223` reste allumée.
**`seite:ein_block_1224` : « an » depuis 07:10.** Le compte 4 demande de l'éteindre avec le lot du Planungsassistent. Retour : `value - 'seite:ein_block_1224'`.

## 4 bis. `autopilot:geld_1214` : pourquoi elle ne s'allume jamais (lu en production à 08:05, lecture seule)
- Aujourd'hui : aus. La fonction `geld_lexoffice_auto_freigeben`, appelée toutes les quinze minutes, s'arrête à sa première ligne. Aucune libération sans personne n'a jamais eu lieu (0), dernière libération par une personne : 08.12.
- Depuis le 21.12. (`fix:autonomie_ohne_deckel_1221` = an, retrait des plafonds approuvé par le Chef), le serveur prend la version « ohne_deckel ». Elle libère toute seule au niveau 4, 72 heures après l'annonce.
- Le domaine Geld est au niveau 4. Les 15 Belege en attente portent encore l'annonce du 14.12., inchangée, et le délai est passé : 15 sur 15 remplissent toutes les conditions.
- **Allumer cette clé = 15 Tankbelege à Lexoffice en moins de quinze minutes, sans une personne.** « Toutes les clés allumées » ne vaut pas pour elle : le Chef l'a éteinte lui-même.

## 5. Réglage du moteur
`public.netz_motor_einstellungen`, ligne 1 : 500 actions et 200 cloches par passage, 50 cloches par personne et par jour, depuis 07:19:35 (ordre du Chef : plus de plafond). Avant : 25, 10, 3. C'est le plus haut que le serveur accepte (`netz_motor_ticken`). `geld_autopilot_glocke` garde 10 par personne, mais l'autopilote d'argent est éteint. Retour : `outils/srv/grenzen-zurueck.sql`.

## 6. Tâches et fonctions du serveur
- 68 tâches programmées en production, 69 en staging, toutes actives : `listes/cron-prod.tsv`, `cron-staging.tsv` (heures en UTC). En plus en staging : `g6-photo-aufbewahrung`.
- 11 fonctions Edge en production, 12 en staging, versions dans `listes/edge-prod.txt` et `edge-staging.txt`. `adressen` et le `kartenlink` du 24.12. ne sont qu'en staging (ils vont avec 20261224000100).

## 7. Mesures
- Base de production : 1 331 Mo.
- Ville : s'ouvre en 1,5 s quand on y va après 45 s dans l'app ; 11 à 13 s si on y va tout de suite après l'ouverture.
- Moteur : 5 cas arrêtés et 74 en attente à la dernière mesure (l'ancien « 263 / 1934 »).
- Sperre : 5 personnes « nicht planbar » aujourd'hui, 48 au 01.01.2027.
- Lexoffice : 15 Belege attendent une libération, 12 étaient déjà là, 5 envoyés (dernier le 08.12.), 1 écarté, 0 erreur ; 22 demandes avec 19 pièces pas contrôlées ; aucun geste « Freigeben » en 72 heures.
- Audit revue 05 : 130 lignes, 83 oui, 26 en partie. Les 22 pages : 109 points, 87 en ligne. Audits du compte 4 : 342 corrigés sur 400 hier soir, à recompter.

## 8. Défauts connus et pas corrigés
1. Tankbelege vers Lexoffice : la chaîne s'arrête au contrôle et au rognage ; l'écran dit « Kein Schlüssel » alors que la clé est sur le serveur (corrigé dans 3fe82951632, pas posé).
2. Planungsassistent fermé dans le Wochenplan (corrigé dans e23292700f3, pas posé).
3. Première ouverture de la ville lente juste après le démarrage.
4. Une personne malade compte encore « bestätigt » ; pas de réponse possible à une Rückfrage chez le Mitarbeiter ; « · von das Büro » dans le Verlauf.
5. Prévision : les minimums sont encore dans l'app (03, § 3 A).
6. La pastille Josan du Quality Manager montre « 99+ ».
7. Pas de copie de sécurité hors de la base ; la photo de nuit marche, sans les fichiers.
8. Aucune Baustelle n'a d'adresse, aucun lit, aucun prix : la ville dit « nicht gelesen » à ces endroits, c'est juste.
