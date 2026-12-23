# Interrupteur `projekte:nachtrag_gruppe_1223` — un groupe de candidats devient un seul Nachtrag

23.12.2026, K11 (compte 4), G 16 / B4.5, décidé oui dans DECISIONS-1223. Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
Les Schichten hors Zeitraum ou ausgefallen se rassemblent par Baustelle, mais chacune se saisit seule : autant de Nachträge que de Schichten.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur, lecture en erreur) : pas de bouton, l'écran d'aujourd'hui.
- AN : « n Schichten als einen Nachtrag erfassen » sur la carte du groupe, pour qui peut déjà saisir un Nachtrag. Une question dit les heures, le montant et les Schichten sans prix ; la raison est facultative.
- Le Nachtrag porte Baustelle, nombre et dates, jamais un nom de personne. Il garde la liste de ses Schichten (`refs`) : elles ne se proposent plus, et reviennent s'il est abgelehnt.
- Une Schicht déjà dans un Nachtrag de groupe ne se saisit pas une seconde fois, même depuis un autre écran resté ouvert.

## Allumer
```sql
update public.app_config set value = value || '{"projekte:nachtrag_gruppe_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée : le bouton disparaît. Les Nachträge déjà saisis restent, et leurs Schichten restent tenues : pas de double demande.

Code : `src/modules/projekte/nachtragGruppe1223.js`. Banc : `src/modules/projekte/__tests__/nachtrag-gruppe-1223.test.jsx`.
