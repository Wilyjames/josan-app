# K8 · anciens Abläufe périmés — effacer (C8, REPRISE, 17.12.2026)

Ordre de la Chefin, relayé par la coordination : « les anciens Abläufe périmés, qui n'étaient pas fonctionnels, doivent être
complètement effacés ». Branche `reprise/c8-k8-alt-weg-1217`, depuis `origin/reprise/pose-1217-i` (f0f94a710b).
Clé : `read_from["hotfix:alt_weg_1217"]`, AUS par défaut. Fiche : `docs/schalter/hotfix-alt-weg-1217.md`.

## Ce qui est « ancien »
Trois générations d'Abläufe vivent dans le code :
1. les **« Modelle » v1** : 48 Modelle du 28.11 et 5 du 04.12, soit 53 ids (`src/lib/zwilling/katalogModelle.gen.json`, `-1204.gen.json`).
   Le moteur Netz v1 tourne dessus ;
2. le **catalogue v2-1207** (`src/modules/tagesbericht/profilVerteilungV2.json`), dont les pas sont rattachés pas à pas au
   catalogue actuel par `src/lib/zwilling/entsprechung1216.gen.json` (statuts : repris, retiré, fondu, lohn, offen) ;
3. le **catalogue actuel** V2-1216 : `ablaeufeV2_1216.gen.json` côté code (534 Abläufe), et `jumeau_katalog_1216` posé (525 ids,
   d'après la porte `katalog-sql.mjs zeilen()`).

**Constat :** aucun des 53 ids v1 n'est au catalogue actuel, ni sous son id, ni sous son id moteur (vérifié par
`scripts/alt-weg-1217/alt-weg.mjs`). Les 19 ids que la coordination a mesurés en prod dans `tagesbericht_netz_vorschlaege`
sont tous des ids v1.

## Décisions (tableau)
| où | id(s) | décision | raison |
|---|---|---|---|
| `tagesbericht_netz_vorschlaege` (prod : 275 lignes, 19 ids) | 52 ids v1 (tous sauf monatsabschluss_lohn) | **EFFACER** : migration 201900, sauvegarde jsonb, inverse | propositions du moteur v1 sur des Abläufe hors catalogue : non fonctionnelles |
| `netz_motor_vorgaenge` (prod : 72 « offen » hors catalogue) | idem | **EFFACER** (ouverts et fermés), idem | cas du moteur v1 ; aucune exécution actuelle n'y est liée |
| `netz_motor_aktionen` (prod : 108) | idem | **EFFACER**, idem | actions de ces cas |
| les 3 tables, ce qui s'écrit ensuite | idem | **porte** `trg_alt_ablauf_weg` (BEFORE INSERT, clé AN) : la ligne n'est pas écrite | le moteur v1 ne les recrée pas |
| les 3 tables | `monatsabschluss_lohn` | **GARDÉ** (rien d'effacé) ; masqué côté client | paie : rien d'effacé ni de modifié |
| les 3 tables | ids hors catalogue qui ne sont PAS des Modelle v1 | **non touchés** | l'ordre vise les anciens Abläufe ; une Kette du code ou un id inconnu demande un agrégat prod avant d'être jugé |
| Vorschläge du Netz (`netzVorschlaege.js lesen`, écran `NetzVorschlaege.jsx`, carte du Netz-Cockpit) | 53 ids v1, monatsabschluss_lohn compris | **masqué** sous la clé | AUS : la même liste (même objet) |
| Leitstand, Netz-Cockpit, Mein Zwilling, Netz-Motor (fonctions serveur qui lisent les 3 tables) | 52 ids v1 | **effacé par les données** (201900) | lisent les tables ; plus rien à montrer |
| idem | `monatsabschluss_lohn` | **reste visible** | ces lectures sont des fonctions serveur ; pour le masquer, il faudrait réécrire leurs corps (paie : non fait) |
| `src/lib/zwilling/katalog.js` + `katalogModelle*.gen.json` (catalogue v1, lu aussi par `src/modules/lohn/**`) | 53 | **gardé** | la paie l'importe : le changer modifierait la paie ; ce module sert de base au jumeau v1 (simulations), il n'affiche pas de liste à lui seul |
| `src/lib/zwilling/drahtVorschlaege.js`, `drahtT15*.js`, `netzKern.gen.json` | v1 | **gardé** | liens du moteur v1, lus par le noyau (fonction edge) ; la porte serveur bloque ce qu'il écrit |
| `src/modules/planspiel1215/host/planspiel.gen.js`, `lesen/geschichten.js`, `lesen/signale.js` | v1 | **gardé, signalé** | fichier GÉNÉRÉ du Planspiel (simulation, monde inventé) : le purger se fait par son générateur (lot Planspiel) |
| `src/modules/zwillingMa/kette.js` (MA-App, vue bureau : ruptures « étape sans destinataire ») | 12 sortes → ids v1 | **K8b : RÉ-ÉTIQUETÉ** sous la clé vers l'Ablauf actuel qui reprend la demande (table ci-dessous) ; AUS : à l'identique | décision de la coordination (17.12) ; vorschuss et tankbeleg (paie) : nom et pas seulement, aucun calcul |
| `src/lib/assistent/wissen/gruppe-zwilling.js` (KETTE_WORT) | audit_probe | **gardé** | c'est la Kette du code `audit_probe` (src/lib/ketten/auditProbe.js), fonctionnelle, pas le Modell |
| `src/modules/tagesbericht/zwillingLernenKomplett.js` EXTRA_ABLAEUFE | jahresabschluss, steuer_finanzamt, ust_bwa, rechnung_verfolgung, ausschreibung_angebot | **gardé** | liste de PROTECTION du serveur (netz_reglage_schutz) : la retirer ouvrirait l'automatique ; ces ids ne s'affichent pas comme Abläufe |
| `src/modules/v2/autonomie/katalog.js` | aucun id | **gardé** | des nombres seulement (765 / 661 / 104) |
| `src/modules/zwillingRegler/anker.js`, `ankerEntscheid.js` | 53 v1 (ancres du registre) | **gardé** | ancres techniques du registre (identifiants de lignes), pas une liste affichée |
| Vernetzung (17.12 : zwilling_ablauf_domaene, _kette, _stufe, vernetzung_*) | aucun id v1 | **hors champ** | catalogue unique de la Vernetzung (ids « D1.… ») |

## K8b · correspondance MA-App (générée : `scripts/alt-weg-1217/alt-weg.mjs` MA_ZU → `altWeg1217.gen.json` ma_zu)
| sorte | ancien Modell v1 | Ablauf actuel | nom |
|---|---|---|---|
| urlaub | urlaub_antrag | d1_app_antrag_entscheidung | Urlaubs- und sonstige Anträge entscheiden |
| krank | abwesenheit_ersatz | d1_app_krankmeldung | Krankmeldung bestätigen |
| vorschuss (paie) | vorschuss | d4_antraege_vorschuss | Vorschuss beantragen, entscheiden, vom Lohn abziehen (titre seul, aucun pas joué) |
| tausch | schicht_tausch | d4_antraege_tausch_entscheiden | Schichttausch entscheiden und im Plan eintragen |
| gespraech | mitarbeitergespraech | d1_abwesenheit_gespraech_termin | Entscheider legt den Gesprächstermin fest |
| tankbeleg (paie) | tank_beleg_fehlt | kraftstoff_ablauf_leitstand_belegverfolgung | Fehlenden Tankbeleg verfolgen (Leitstand) |
| panne | fahrzeug_schaden | fuhrpark_ablauf_schaden | Panne / Schaden bearbeiten |
| bussgeld | strafzettel | — (aucun au catalogue) | la rupture « kein Ablauf hinterlegt » le dit, sans l'ancien id |
| verlust | material_verlust | material_ablauf_verlust | Verlust und Schaden buchen (Lager) |
| unterkunft | unterkunft_einzug | unterkunft_ablauf_belegung | Einquartieren → Periode → Auszug |
| ln | ln_anforderung | d2_ln_pruefung | Eingereichten LN prüfen |
| schicht | wochenplan_bestaetigung | d1_bestaetigung_erinnern | Unbestätigte erinnern |
Règle : l'Ablauf du BUREAU qui reprend la demande (la rupture vérifie qu'une étape a un destinataire). La source « ablaeufe » de
quellen.js n'est pas touchée (elle importe src/lib/woche.js) ; sous la clé, les pas viennent du catalogue généré.

## Migration 20261217201900_alt_ablaeufe_weg (ÉCRITE, générée)
- Générée par `node scripts/alt-weg-1217/alt-weg.mjs` (`--check`). Ses sources : les deux `katalogModelle*.gen.json` et la porte du
  catalogue.
- Ordre de pose : **allumer la clé, puis jouer la migration.** Clé AUS : elle pose la table de sauvegarde et la porte (qui ne
  filtre rien), et n'efface rien.
- Sauvegarde : `public.alt_ablaeufe_weg_sicherung(tabelle, id, zeile jsonb)`, classe `system` (tabellen_klassen).
- Inverse : `supabase/rollback/20261217201900_alt_ablaeufe_weg_inverse.sql`. Elle remet chaque ligne à l'identique
  (`jsonb_populate_record`) et retire la porte. La sauvegarde reste.
- Monde partiel (pas de catalogue posé) : rien n'est effacé, la porte laisse passer.

## Bancs
- `src/lib/__tests__/alt-weg-1217-pglite.test.js` (arbre entier) :
  - clé AUS : rien n'est effacé ;
  - clé AN : les ids v1 sont sauvés puis effacés, le catalogue et la paie sont gardés ;
  - la porte bloque un id v1 ;
  - rejouée sans effet, inverse égal à l'état d'avant, re-aller égal à l'état d'après.
- `src/lib/__tests__/alt-weg-1217.test.js` : client AUS = le même objet ; AN : les ids v1 tombent ; `--check`.
- `src/__tests__/lot-d-feld-merge/feld-merge-klassen-104000-pglite.test.js` : la nouvelle table est classée.

## Reste ouvert (décisions demandées)
1. **MA-App** (`zwillingMa/kette.js`) : faut-il ré-étiqueter les 7 demandes vers les Abläufe actuels (correspondance à valider) ?
2. **Prod** : les agrégats des ids hors catalogue qui ne sont pas des Modelle v1, s'il y en a (aucun dans la liste des 19).
3. **Planspiel** : purger `planspiel.gen.js` par son générateur (lot Planspiel).
4. **`monatsabschluss_lohn`** : il reste visible dans les lectures serveur (Leitstand, Cockpit). Le masquer là demande de
   réécrire ces fonctions.
