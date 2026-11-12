# Interrupteur `lohn_nachweis_festsatz_zeile` — la ligne Grundlohn du Stundenzettel se recalcule (P052-4)

12.11.2026, M2.fautes-app. Client seul, aucune migration, AUCUN montant versé ne change. Code :
`src/modules/lohn/nachweisFestsatz.js`, appelé par `nachweisMonat` (`src/modules/lohn/nachweis.js`) ; affichage :
`NachweisTab.jsx` (colonne Menge d'une fonction) et `nachweisVorlage.js` (gabarit PDF, même colonne).
Bancs : `src/__tests__/preuves-1111/p052-4-nachweis-festsatz-schalter.test.js` (EIN = assertions du .rouge mot pour mot ;
AUS = document d'avant, aucun champ neuf). `p052-4-nachweis-grundlohn-zeile.rouge.test.js` reste rouge tant que c'est AUS.

## Ce que fait l'interrupteur
Cas : Mitarbeiter au Stundenlohn 17,00 €, taux EXPLICITE 20,00 € pour une fonction (Lohn › Stundenlöhne), 7,5 h dedans.
- AUS (défaut) : « Grundlohn 7,5 h × 17,00 € = 150,00 € » et « 325 – BÜP 7,5 h — — » (la ligne ne se recompte pas).
- EIN (`"an"`) : « Grundlohn 0 h × 17,00 € = 0,00 € » et « 325 – BÜP 7,5 h × 20,00 € = 150,00 € ».
  Données : `lohnkosten.funktionen[code].fest = {stunden, satz, summe}` et sa `summe` ; `lohnkosten.grundlohn.stunden`
  = heures restées au taux de base (= `stundenZumSatz`), `stundenGesamt` = toutes les heures payées (n°64).
  Total des lignes, Lohnkosten-Gesamt, Lohn-Monat, DATEV : inchangés au centime. Aucun Zusatz sur un taux fixe (LNS-002).
Limite connue : une fonction qui, dans le même mois, a des heures au taux explicite ET des heures au taux composé
(changement de barème daté) imprime la somme des deux sur sa ligne avec le taux explicite comme Menge.

Document remis au Mitarbeiter : changement visible → livré AUS, décision du propriétaire.

## Compter avant (LECTURE SEULE)
```sql
-- Mitarbeiter qui ont au moins un taux explicite par fonction (clé autre que std / zusaetze) dans les Stundenlöhne
select count(*) from public.app_state a, jsonb_each(coalesce(a.value::jsonb->'loehne','{}'::jsonb)) l
 where a.key in ('state:lohnsaetze', 'app:stammdaten')   -- les Lohnsätze vivent dans state:lohnsaetze (fusionnés par normSd)
   and exists (select 1 from jsonb_object_keys(l.value) k where k not in ('std','zusaetze'));
```

## Allumer
```sql
update public.app_config set value = value || '{"lohn_nachweis_festsatz_zeile": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'lohn_nachweis_festsatz_zeile' where key = 'read_from';
```
