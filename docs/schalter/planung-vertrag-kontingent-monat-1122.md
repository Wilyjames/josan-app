# Interrupteur `planung:vertrag_kontingent_monat_1122` — le contrat au mois se juge au mois (HOTFIX 22.11.2026)

Ordre du propriétaire (22.11) : « À chaque fois il faut "Für diese Woche freigeben". La Freigabe ne doit entrer en compte que quand les heures de la semaine ou du mois sont déjà dépassées. »

Cause : une Vertragsart est un volume PAR MOIS (40, 80, 100, 168 h). La règle du 19.11 le ramène à la semaine (× 12 / 52 : 40 h → 9,2 h) et ne juge que la semaine. Deux Schichten de 8 h la même semaine = +74 % = « über » = Freigabe, alors que le mois est à 32 h sur 40.

- Où : `app_config.read_from["planung:vertrag_kontingent_monat_1122"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS. Ne vaut qu'avec `planung:vertrag_kontingent_1119` allumée.
- Lecture : `kontingentMonatAn()` (`=== true`, try/catch), à chaque jugement.
- Client seul. Aucune migration. Aucun calcul de paie touché : la Vertragsart est LUE (`vertragsWochenstunden(...).monat`), rien n'est écrit.
- Code : `src/lib/planung/vertragsKontingent.js` (fin de fichier : `monatsUrteil`), `kontingentDurchgehend.js` (les semaines chargées sont posées par `kontingentDurchgehendMerken`), `kontingentWoche.js`, `KontingentPanel.jsx` (ligne « Monat »). `App.jsx` n'est pas touché.

## La règle (AN)
- Contrat au MOIS (Vertragsart) : le juge est le MOIS civil. Heures planifiées du mois (semaines chargées par l'app, avec la Schicht qu'on pose) contre les heures du contrat : ≤ contrat = `frei` (rien à faire) · ≤ + tolérance = `toleranz` (information) · au-delà = `ueber` (blocage si la Sperre est allumée, Freigabe de la semaine comme avant).
- Contrat à la SEMAINE (saisie de la Lohnbuchhaltung, Wochenkontingent du plan) : inchangé, la semaine juge.
- Semaine à cheval sur deux mois : chaque mois avec ses jours. Une cellule = le mois du jour posé ; un lot = les mois dont les heures montent.
- Message : « Woche 16,0 h · Monat 11.2026: 32,0 h / 40,0 h Vertrag ».

## Limite connue
Seules les semaines que l'app a chargées comptent. Une semaine du mois non chargée ne compte pas : le mois peut être sous-compté, jamais sur-compté. Donc jamais un blocage à tort ; au pire une Freigabe en moins.

## AUS (défaut, livré ainsi)
Le jugement d'hier, au caractère près (banc : JSON identique, messages identiques).

## Allumer (staging d'abord)
```sql
update public.app_config set value = value || '{"planung:vertrag_kontingent_monat_1122": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'planung:vertrag_kontingent_monat_1122' where key = 'read_from';
```

Banc : `src/lib/planung/__tests__/vertrags-kontingent-monat-1122.test.js`.
