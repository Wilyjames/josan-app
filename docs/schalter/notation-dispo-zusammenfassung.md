# Interrupteur · read_from["notation:dispo_zusammenfassung"] — sans menu Notation, la Notation n'arrive plus qu'en résumé (sans détail par personne)

M1.a3-sql, train 39, E7 (audit trains 1–37). Migration `20261113432970_e7_k26_notation_dispo_zusammenfassung.sql` (reprise, en une, de 20261031110700_qcm_k26_7d et 20261031110500_k4_k26, jamais posées ; numéro A.mig). **RETRAIT DE VUE. Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- Décision du propriétaire, QCM K26.7d (30.10.2026) : « Non : leur donner seulement un résumé sans détail par personne (⚠ retrait de vue) ».
- K26.7c (cockpit K4) : sans le rapport de la Stellungnahme (`text`) ni la justification de la Schuldfrage.
- Prod d'aujourd'hui (20261029180500_r35_dispo_projektion) : la projection Dispo de `state:notation` ne retire que la `notiz` des événements ; les profils sans menu Notation reçoivent qui, quelle source et combien de points.

## Porte AN
- Dix chemins de plus dans la règle « ohne » de `app_state_eigen_spec(state:notation).dispo` : `bewertungEreignisse.*.{mitarbeiterId, maId, maName, quelle, delta, refTabelle, refId, erstelltVon}`, `stellungnahmen.*.text`, `stellungnahmen.*.schuldfrage.*.begruendung`.
- Il reste : le nombre d'événements, leur `id` et leur date (`createdAt`) ; pour la Stellungnahme, betreff, status, verursacher, le statut de la Schuldfrage.
- AUS : retire EXACTEMENT les chemins que AN a ajoutés (table fermée `e7_432970_zusatz`) ; un chemin déjà présent avant reste.
- Le déclencheur `trg_95_e7_notation_dispo_schalter` (AFTER sur app_config, key = 'read_from') n'agit que si cet interrupteur change d'état. À la pose : AUS, rien ne bouge.

## Qui perd quoi à AN (monde de la matrice RLS, droits de PRODUCTION)
- **Perdent le détail par personne** (lecture par la projection `app_state_eigen_lesen`, pas de lecture directe) : unterkunft, fahrgemeinschaft, statistiker, projektmanager, kraftstoff, fuhrpark, verwaltung, material, lnb.
- **Ne perdent rien** (lecture directe de la ligne entière, inchangée) : master, chefin, teamleiter, einsatzleiter, lohn, qm.
- Mitarbeiter : sa projection propre ne change pas. anon : rien avant, rien après.
- Coût nommé par le propriétaire : pour ces 9 profils, le Kandidatenvergleich du Wochenplan ne trouve plus d'événements par personne (« mit Ereignissen 0/N », c.-à-d. « non mesuré »).
- Non repris : le texte d'explication de `notation.daten_lesen` dans rechte_katalog (texte d'écran, par l'app).

Banc : `src/__tests__/e7-1113/k26-notation-dispo-pglite.test.js` (pose sans effet ; AUS = prod ; AN pour les 9 ; lecteurs entiers inchangés ; MA inchangé ; AN deux fois ; retour = spec de départ au caractère près ; chemin préexistant gardé ; anon 42501). Mutants tués : AUS qui retire tous les chemins ; porte toujours AN. Mutant équivalent : sans la garde « changement d'état » (réappliquer l'état courant ne change rien).

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select spec #> '{dispo,ohne}' from public.app_state_eigen_spec where grundschluessel = 'state:notation';
select count(*) from public.e7_432970_zusatz;   -- 0 à AUS
```
Contrôle à l'écran (local seulement) : un profil Material ouvre le Wochenplan → plus de points par personne dans le Kandidatenvergleich ; un profil Chefin voit tout.

## Basculer / retour
```sql
update public.app_config set value = value || '{"notation:dispo_zusammenfassung":"an"}'::jsonb where key = 'read_from' returning value->>'notation:dispo_zusammenfassung' as v;   -- AN
update public.app_config set value = value - 'notation:dispo_zusammenfassung' where key = 'read_from';                                                                      -- retour
```
Sonde après chaque geste : la spec ci-dessus (AN : les 10 chemins ; retour : la spec d'avant) et `count(*)` de e7_432970_zusatz (AN : nombre de chemins ajoutés ; retour : 0).
