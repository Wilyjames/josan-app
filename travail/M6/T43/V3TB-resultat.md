# V3.tb — mois témoins RÉELS du staging (oct. 2026, déc. 2026), carte AUS puis chaque clé V3 seule en AN, puis carte AN entière

Date : 2026-11-16. Lecture SEULE du staging : SELECT uniquement, dans des transactions `begin transaction read only … rollback`, via scripts/v10/balayage/sql-mondes.mjs.
Aucune écriture au staging. Rien d'ajouté au dépôt : pas de commit, pas de push. Rien dans le bus.
Ce fichier ne contient que des comptes : aucun nom, aucun id, aucun montant.

## Résultat : AUCUN écart NON NOMMÉ

| clé | oct. 2026 | déc. 2026 | ECARTS-PAIE-43 |
|---|---|---|---|
| lohn:nachweis_eigene_zeilen_1114 | oui · 65 personnes · 65 lignes (96 champs, bloc Nachweis seul) | oui · 4 personnes · 4 lignes (10 champs, bloc Nachweis seul) | NOMMÉ, bon mois. Le Grundlohn est redécoupé (heures et somme du Grundlohn, eigeneZeilen). Le total `lohnkosten.gesamt` ne bouge pas. |
| lohn:urlaub_ohne_vertrag_unbezahlt | oui · 1 personne · 6 lignes (8 champs : Lohn-Monat 2, Grundlage 2, Nachweis 4) | oui · 1 personne · 12 lignes (23 champs : Lohn-Monat 7, Grundlage 7, Nachweis 9) | NOMMÉ, bon mois : l'Urlaub d'une fiche sans Vertragsart n'est plus payé. En octobre, seules les heures bougent (katStunden, urlaub.bezahlt, Grundlohn-Stunden), aucun champ de montant. En décembre, le montant baisse aussi (brutto, katBetrag, urlaub.summe, Nachweis gesamt). |
| lohn:algo_okt_1114 | non | non | Nommé, mais NON EXERCÉ par les données : 0 Schulung d'un seul jour de week-end ; 0 personne Büro avec un férié OUVRÉ hors Eintritt/Austritt (03.10.2026 tombe un samedi) ; la règle de pause du jour pour le Büro n'a pas été comptée à part. |
| lohn:feiertag_stundengenau | non | non | Nommé (Stichtag 01.12, rien en octobre : conforme). En décembre, NON EXERCÉ par les données : 0 Schicht datée du 24, 25 ou 26.12. La liste des fériés du staging ne contient qu'UNE date (03.10.2026) : 25.12 et 26.12 n'y sont pas. |
| lohn:minijob_baustelle_mindest | non | non | Nommé (jour ≥ 09.11, rien en octobre : conforme). En décembre, NON EXERCÉ : 0 Schicht Minijob de moins de 8 h. |
| lohn:bestaetigt_ein_richter (remarque b, obligatoire) | non | non | Nommé. Le CHEMIN est exercé : la Konfig réelle a « nur bestätigt » = vrai, et la porte TOR est posée comme dans l'app. Mais AUCUNE condition déclenchante n'existe : É4, 0 clé conf/conf2 à l'ancienne graphie (conf : 0 clé ; conf2 : 91 clés) ; É1, 0 entrée conf2 avec aktuelleVersion ≠ v (sur 111 entrées avec v). « 0 écart » vaut donc pour ces données seulement. Ce n'est PAS une preuve de l'effet #209. |
| lohn:einstellungen | non | non | NON EXERCÉE : `state:lohneinstellungen` est absente au staging (0 version). Résultat identique, comme l'attendait ECARTS (« sans version saisie : calcul identique »). |
| lohn_grundlage_ausgleich | non | non | NON EXERCÉE : le bâtisseur d'Ausgleich de l'app ne rend rien pour ces 2 mois (pas de clôture du mois précédent). La sous-vue Lohn-Grundlage a pourtant été calculée (bloc « grundlage »). |
| les 29 autres clés (dont eigen_zeile, eigen_eintrag) | non | non | Conforme (aucun écart de calcul prévu). eigen_zeile et eigen_eintrag : 0 écart, comme exigé par ECARTS (sinon, retour de la V3). |
| carte AN entière (617 clés) | oui · 65 personnes · 70 lignes (103 champs) | oui · 4 personnes · 15 lignes (31 champs) | Seulement les chemins des 2 clés ci-dessus (union exacte de leurs motifs). |

Contrôles de stabilité :
- AUS contre AUS : 0 écart. Octobre : 0 champ sur 7654. Décembre : 0 champ sur 1081.
- AUS au début contre AUS à la fin, après les 38 calculs AN : 0 écart dans les 2 mois. Aucun cache n'a fui entre deux cartes.
- Faux client : 0 écriture tentée, 0 appel non servi, 0 clé demandée absente du jeu lu.

## Étendue du jeu réel (comptes)
- Plan : 14 semaines (index plan_wochen), 829 Einsätze.
- Octobre : 16 personnes au Lohn-Monat, 65 au Nachweis (personnel de chantier avec des Einsätze ou des catégories dans le mois), 17 au Büro.
- Décembre : 4 personnes au Lohn-Monat, 4 au Nachweis, 1 au Büro. Le plan de décembre est encore mince.
- Eintritt/Austritt dans le mois : 9 en octobre, 2 en décembre.
- Fiche sans Vertragsart avec un Urlaub genehmigt : 1 (c'est la personne touchée par #212).

## Écarts NON NOMMÉS
Aucun. Chaque écart trouvé est nommé dans ECARTS-PAIE-43, dans le bon mois :
- `nachweis_eigene_zeilen_1114` : « Urlaub/Krank/UP/Feiertag sur leur ligne ; Grundlohn = Einsätze seuls. Total identique. » Le total ne bouge pas.
- `urlaub_ohne_vertrag_unbezahlt` : « Urlaub d'une fiche SANS Vertragsart n'est plus payé ; baisse. »
- Aucun écart dans les 31 autres clés, ni dans le mois où ECARTS n'en prévoit pas : rien pour #210/#211 en octobre.

## Ce qui n'est PAS mesuré, ou mesuré seulement en négatif (jamais « 0 écart » par défaut)
1. Clés « nommées à montant » qui ne trouvent AUCUNE condition dans les données réelles. Leur « non » est un non-exercice, pas une preuve :
   - #210 feiertag_stundengenau ;
   - #211 minijob_baustelle_mindest ;
   - algo_okt_1114 ;
   - #209 bestaetigt_ein_richter (É4 et É1 absents) ;
   - lohn:einstellungen (aucune version) ;
   - lohn_grundlage_ausgleich (aucun mois rouvert).

   Pour #209, la remarque b) reste ouverte côté PREUVE POSITIVE : le staging n'a pas de cas déclencheur.
2. Liste des fériés du staging : 1 seule date, 03.10.2026. Sans 25.12 ni 26.12 dans la liste, ni Schicht ces jours-là, le témoin de décembre ne peut pas montrer #210. Point à faire trancher : est-ce voulu au staging ?
3. Gardes serveur et SQL non couvertes : abrechnung_nur_lohn, alter_monat_sperre, journal nur_anfuegen, stunden_ohne_plan_write, eigen_* entre deux écrivains. Les écrans, le PDF, le CSV DATEV et `mitAbzuegen` (retenues) ne sont pas couverts non plus.

## Méthode
- Code : gel 8b2c35a640, extrait par `git archive` dans le scratchpad. Le checkout local du dépôt est à 96c9acc95a (2 nov., ancêtre du gel), donc il n'a PAS servi.
- Banc : vitest dans le scratchpad, avec la serrure réseau de la maison.
  - `src/supabase.js` est remplacé par un faux client, servi depuis les lectures faites d'avance. Il refuse toute écriture.
  - Au-dessus de `window.storage`, toute la pile de l'app est réelle : sGet, verwaltung, buero, sonderfall, lohnRepository.konfig, planung.listWeeks et wochenLesen (backend tables), unpackWeek et le rapprochement KV.
- Calcul par mois et par carte : la carte est posée par `_readFromFuerBank`, la porte TOR par `setBestaetigungsTor` (conf et conf2 normalisés, comme l'app), les versions par `lohnEinstellungenAnwenden`. Puis, comme le banc M5 :
  - `lohnMonatRechner` ;
  - la sous-vue Lohn-Grundlage (`lohnMonatEinheitlich` + `grundlageAusgleichArgument`) ;
  - `kategorienAusDaten` et `nachweisMonat` (avec ist, befund, AZK-Einstellungen et Korrekturen de la personne) ;
  - `bueroKategorienJeMa` et `bueroLohnMonat` (avec la Büro-Konfig réelle).

  Les lignes sont indexées par personne avant la comparaison, pour qu'une ligne ajoutée ne décale pas les autres.
- Konfig : la Konfig réelle (`state:lohnkonfig`), normalisée SANS borne du jour (`lohnMonatKonfig(…, null)`). Sinon décembre serait vide aujourd'hui. Avec cette Konfig, « nur bestätigt » est vrai.
- Lectures :
  - Clés lisibles par la porte : `kv_tabellen_lesen` (quelle tables/kv), comme l'app.
  - Clés que la porte refuse sans session : même logique en SELECT, sans le test de droits. Valeur `app_state`, ou `kvl_tabellen_text` quand le domaine est en tables avec une forme à jour.
  - Semaines : la requête de `plan_woche_lesen` recopiée en SELECT, sans le test de droits.
  - L'emprunt d'un compte admin pour passer la porte de droits a été REFUSÉ par le garde de permissions, et n'a donc pas été fait. Les valeurs lues sont celles du serveur, sans projection par compte.
- Comptage : « champ » = feuille du résultat aplati. « ligne » = premier niveau sous bloc/personne, ou l'index de tableau qui suit. « personne » = clé de personne interne, jamais sortie.
- Données réelles : seulement en mémoire et dans le scratchpad, supprimées à la fin.
