# Interrupteur `read_from["notation:bewertet_schliesst"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-13)

13.11.2026. Décision du propriétaire (05:00Z, choix a). Aucune migration.
Code : `src/modules/notation/repository.js` (`meineStellungnahmen` porte `bewertet` sous l'interrupteur),
`src/modules/notation/components/MaStellungnahme.jsx` (carte), `src/modules/notation/hooks.js` (compteur « erbeten »).
Banc : `src/__tests__/audit2-1113/a2-gestes/a2-gestes-13-bewertet-schliesst.test.jsx`.
État : **AUS partout**. AUS = la prod d'aujourd'hui, au bit près (la lecture étroite ne porte pas `bewertet` ; la carte est inchangée).

## Fait vérifié, avant et après
- AVANT : la Schuldfrage tranchée, la cloche dit au MA « Stellungnahme abgeschlossen », mais sa carte affiche « 💬 Antwort steht aus » avec le champ de réponse, et le compteur « Stellungnahme erbeten (n) » le compte encore.
- APRÈS (EIN) : la carte affiche « ✓ bewertet », grise, sans champ ; le compteur ne la compte plus. Si la décision est reprise (n°204, retour à « offen »), la carte réclame de nouveau.
- Le MA n'apprend qu'un booléen « jugé » — jamais le chiffre ni le malus (Wortlaut n°32) : il connaît déjà l'issue par sa cloche.

## Qui perd quoi
Le Mitarbeiter perd le champ de réponse d'une affaire DÉJÀ jugée pour lui. La porte `stellungnahmeAntworten` n'est pas changée.

## Allumer / retour
```sql
update public.app_config set value = value || '{"notation:bewertet_schliesst": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'notation:bewertet_schliesst' where key = 'read_from';   -- retour
```
