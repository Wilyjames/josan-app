# Interrupteur `read_from["ln.box_manuell_nur_ln"] = "an"` (M1.ba-13, audit LN, FAUTE-ln-08)

12.11.2026. Interrupteur CLIENT (`schalterAn`, src/data/backendFlag.js) : aucune migration, aucune garde serveur.
Faute : FAUTE-ln-08 (bus, lot audit). Un profil refusé sur « Akzeptieren » (domaine `ln`) rendait la box d'un
chantier « akzeptiert » (LN ok, facturable) par le dépôt du Baustellen-Postfach. La raison : la confirmation de
période `boxManuellZuordnen` était jugée sur `dateien`.
Banc : `src/__tests__/audit-ba13/ln-08-postfach-teamleiter-akzeptiert.rouge.test.js`. Il prouve le geste sous AN et sous AUS.
État : **AUS partout** (clé absente). Le code posé seul ne change rien.

## Ce que l'interrupteur change (AN)
- `lnManagementRepository.boxManuellZuordnen` exige en plus le domaine `ln` (`torWache("ln")`). Sinon, refus
  « Keine Berechtigung … Leistungsnachweise », tracé par `zugriffVerweigert`.
- Baustellen-Postfach (`addLn`) : pour un profil hors `ln`, le dépôt du LN se fait comme avant, mais la confirmation
  de période et la marque LN du plan ne sont plus demandées. Le chantier reste « zu prüfen » jusqu'à la Prüfung du
  LN-Management.

Inchangé : master, chefin et lnb (décision du jour : le dépôt du LN-Manager vaut acceptation), le dépôt lui-même
(`lnHochladen`, domaine `dateien`), toutes les autres portes.

## Qui perd quoi
- **Teamleiter** : son dépôt au Postfach ne rend plus le chantier facturable. Il dépose, et le LN-Management juge.
- **Kraftstoff, Lohn, Fuhrpark, Verwaltung, Einsatzleiter** : perdent la confirmation de période par appel de la porte.
  Aucun écran ne la leur offrait (DARF_LN = master, chefin, teamleiter, lnb).

## Allumer
```sql
update public.app_config set value = value || '{"ln.box_manuell_nur_ln": "an"}'::jsonb where key = 'read_from';
```
Ordre : staging → observation → prod. Le cache client se relit toutes les 5 minutes, sans deploy.
ETAT-CIBLE.json : la ligne est à poser par A (acte de registre), valeur AUS (null).

## Observer
- Journal client : un refus `zugriffVerweigert` sur `boxManuellZuordnen` ne devrait venir d'aucun écran.
- LN-Management : les dépôts Postfach des Teamleiter apparaissent « zu prüfen ».

## Retour
```sql
update public.app_config set value = value - 'ln.box_manuell_nur_ln' where key = 'read_from';
```
Immédiat, sans deploy.
