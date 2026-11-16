# V3.t-a — prévision par le code des mois témoins de la V3 (oct. 2026, déc. 2026)

M5 · 2026-11-16 14:49Z. Gel 4672bbf22b. Carte V3 : 37 clés (read-from-cible-43-apres-V3.json, md5 aaab743c486c).
Ce n'est PAS le mois témoin réel du staging (V3.t-b, par M6). C'est le moteur de paie de l'app sur un monde FICTIF.
Aucun nom réel, aucun montant ici : des comptes seulement.

## Résultat : AUCUN écart NON NOMMÉ

| clé | oct. 2026 | déc. 2026 | ECARTS-PAIE-43 |
|---|---|---|---|
| lohn:algo_okt_1114 | oui · 51 champs · 8 lignes | oui · 55 champs · 12 lignes | nommé (Schulung samedi seul monte ; Büro férié hors Eintritt) |
| lohn:urlaub_ohne_vertrag_unbezahlt | oui · 16 · 3 | oui · 16 · 3 | nommé (Urlaub sans Vertragsart baisse) |
| lohn:nachweis_eigene_zeilen_1114 | oui · 8 · 4 | oui · 8 · 4 | nommé (Grundlohn redécoupé, total inchangé) |
| lohn:feiertag_stundengenau | non | oui · 39 · 6 | nommé (Stichtag 01.12 : rien en octobre) |
| lohn:minijob_baustelle_mindest | non | oui · 10 · 2 | nommé (jour ≥ 09.11 : rien en octobre) |
| lohn:bestaetigt_ein_richter | non | non | NON EXERCÉ (pas de semaine conf2 nurBestaetigt dans le monde) |
| lohn:einstellungen | non | non | NON EXERCÉ (aucune version saisie : identique, comme prévu) |
| lohn_grundlage_ausgleich | non | non | NON EXERCÉ (pas de mois rouvert ; sous-vue écran hors chaîne calculée) |
| 29 autres clés (dont eigen_zeile, eigen_eintrag) | non | non | conforme (aucun montant prévu) |
| les 37 ensemble | oui · 71 · 13 | oui · 126 · 23 | seulement les chemins ci-dessus |

Contrôle de stabilité : AUS contre AUS = 0 écart.

## Méthode
- La carte est posée par le crochet de banc de l'app, `_readFromFuerBank` (src/data/backendFlag.js). Les lecteurs sont les vrais, rien n'est mocké.
- Calcul par mois :
  - `lohnMonatRechner` (lohnMonatRezept.js, la recette de l'écran Lohn-Monat) ;
  - `kategorienAusDaten` et `nachweisMonat` (nachweis.js) ;
  - `bueroKategorienJeMa` et `bueroLohnMonat` (buero.js).
- Tout le résultat est aplati, puis on compte les champs qui changent.
- Ordre des calculs : AUS, chaque clé seule en AN, puis les 37 ensemble.
- Monde fictif : Mitarbeiter 1 à 6, taux inventés.
  - Vollzeit de chantier : nuit du 24 au 25.10, nuits des 24/25/26.12, un Krank, un Urlaub.
  - Minijob de chantier sous 8 h.
  - Fiche sans contrat, avec un Urlaub.
  - Teilzeit : une Schulung un samedi seul, un Krank.
  - 2 Büro : l'un entré le 16.10, l'autre le 28.12.
- Rejoué par M5 : même sortie à l'octet près. Contrôle sans nom : 0.
- Banc : travail/M5/T43/v3t-a-banc.test.js.txt (md5 a11ccffed0fd). Sortie : travail/M5/T43/v3t-a-sortie.txt (md5 a8454abb1b35).

## Limites (à couvrir par V3.t-b au staging)
- Ce ne sont pas des données réelles : un écart que ce monde n'exerce pas peut apparaître au staging.
- Les 3 clés NON EXERCÉES ci-dessus.
- Les gardes serveur/SQL ne sont pas couvertes : abrechnung_nur_lohn, alter_monat_sperre, journal, stunden_ohne_plan_write, eigen_* entre deux écrivains.
- Les écrans, le PDF et le CSV DATEV ne sont pas couverts.

## Relecture paiea39-r : JUSTE (ux08, 14:53Z)
Sortie rejouée par paiea39-r, md5 a8454abb1b35, identique.
- **Remarque a), ajoutée :** algo_okt_1114 en octobre fait aussi bouger l'AZK de la personne à la Schulung (azk.ist, abbau.defizit, vorschlagRoh, kontrollen). C'est la suite de l'écart nommé (la Schulung entre dans l'Ist). Au staging, la lecture de l'AZK d'octobre n'est PAS un écart non nommé.
- **Remarque b), OBLIGATOIRE pour V3.tb :** lohn:bestaetigt_ein_richter (#209) change un montant, et le banc ne l'exerce pas. V3.tb doit la couvrir NOMMÉMENT (É4, ancienne graphie conf/conf2 ; É1, aktuelleVersion ≠ v avec « nur bestätigt »). Sinon elle reste sans preuve, et V3 n'a pas de prod.
