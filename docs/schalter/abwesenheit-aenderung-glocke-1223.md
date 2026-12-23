# Interrupteur `abwesenheit:aenderung_glocke_1223` — une demande de changement d'un congé accordé sonne

23.12.2026, A3-PERSONAL. Client seulement, aucune migration. Clé neuve, AUS par défaut. N'agit que si `abwesenheit:aenderung_nach_genehmigung` est allumée.

## Constat
Le Mitarbeiter demande à raccourcir ou à annuler un congé accordé : aucun bureau ne le savait sans ouvrir l'écran des absences. Le bureau refuse : la personne ne l'apprenait qu'en rouvrant sa liste. Un changement accepté sonne déjà.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur, lecture en erreur) : rien, comme aujourd'hui.
- EIN (`"an"`) :
  1. à la demande, une cloche « Urlaub: Änderung beantragt » chez chaque profil qui décide les congés (`sonder.antrag_urlaub`), avec le nom et les dates, **jamais le motif** ;
  2. au refus, une cloche « Urlaub: Änderung abgelehnt » chez la personne, avec le motif du refus. Si deux personnes portent ce nom et que la demande n'a pas de fiche, aucune cloche.
- Aucun droit nouveau.

Code : `src/modules/abwesenheit/aenderungGlocke.js`. Banc : `src/modules/abwesenheit/__tests__/a3-abwesenheit-1223.test.js`.

## Allumer
```sql
update public.app_config set value = value || '{"abwesenheit:aenderung_glocke_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée. Les cloches déjà parties restent.
