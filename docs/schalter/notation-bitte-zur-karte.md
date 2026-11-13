# Interrupteur `read_from["notation:bitte_zur_karte"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-07)

13.11.2026. Décision du propriétaire (04:40Z, « selon la proposition de M1 », choix a). Aucune migration.
Code : `src/modules/notation/repository.js` (`bitteZurKarte`, lu par `bitteUmStellungnahme`).
Banc : `src/__tests__/audit2-1113/a2-gestes/a2-gestes-07-08-notation-entscheide.test.js`.
État : **AUS partout**. AUS = la prod d'aujourd'hui, au bit près : `ziel = {tab:"antr", modal:"gespraech"}` (n°205).

## Fait vérifié, avant et après
- AVANT (n°205, banc `n205-die-bitte-hatte-kein-ziel.test.js`, toujours vrai sous AUS) : la cloche « Stellungnahme erbeten » ouvre le formulaire « Gespräch » (`modal`), qui existe dans l'app du Mitarbeiter.
- APRÈS (EIN) : la cloche ouvre l'onglet `antr` SANS modal. Cet onglet porte la carte `MaStellungnahme` (App.jsx, tab antr), dont la réponse s'écrit dans `stellungnahme.antworten` du dossier. C'est ce que la cloche promet : « dein Text geht direkt an die Disposition ».
- Raison : la carte de réponse (S65) est arrivée après n°205 ; le modal la recouvrait, et la réponse partait en demande d'entretien, détachée du dossier.
- Le banc n205 n'est pas touché : il reste vrai sous AUS. Sous EIN, ses cas « modal » ne valent plus : à réécrire le jour où l'interrupteur devient la règle (OUI écrit de M1, 13.11).

## Qui perd quoi
Personne ne perd le formulaire Gespräch : son bouton reste dans l'onglet (App.jsx « 💬 Gespräch »). Seul le chemin de la cloche change.
Les cloches déjà envoyées gardent leur ancien `ziel`.

## Allumer / retour
```sql
update public.app_config set value = value || '{"notation:bitte_zur_karte": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'notation:bitte_zur_karte' where key = 'read_from';   -- retour
```
