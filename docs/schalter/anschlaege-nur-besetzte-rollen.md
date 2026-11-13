# Interrupteur `read_from["anschlaege:nur_besetzte_rollen"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-10)

13.11.2026. Aucune migration : la règle vit dans le client (`src/modules/anschlaege/logic.js`, `besetzteRollen`) ; l’interrupteur est lu par `SchwarzesBrett.jsx`, qui pose `nurBesetzteRollen: true` dans les quellen (les autres lecteurs de `anschlagEmpfaenger` restent AUS).
Faute : `docs/AUDIT2-1113/a2-gestes.md` A2-gestes-10 (moyenne, plausible).
Banc : `src/__tests__/audit2-1113/a2-gestes/a2-gestes-10-brett-besetzte-rollen.test.js` (AUS = aujourd'hui ; EIN = rôles vides écartés ; sans annuaire = aujourd'hui).
État : **AUS partout**. AUS = la prod d'aujourd'hui, au bit près (`besetzteRollen` rend `null`, la boucle des rôles est inchangée).

## Ce que l'interrupteur change (EIN)
`anschlagEmpfaenger` (donc le compteur « x/y Disposition », la liste « ohne Lesebestätigung », « 🔔 Erinnern » et les cloches
de publication / de changement) ne vise plus un rôle de bureau que **personne** ne porte dans l'annuaire `dispoProfiles`.
Seulement si l'annuaire est chargé et non vide ; « master » reste toujours visé.

## Qui perd quoi
Personne ne perd une cloche qu'il lit : les adresses écartées sont `dispo:<rôle>` sans titulaire.
Risque connu : une personne de bureau ABSENTE de `state:dispoprofiles` (annuaire incomplet) ne recevrait plus la cloche de son rôle.
C'est pourquoi la règle reste derrière l'interrupteur : vérifier l'annuaire (staging, puis prod) avant d'allumer.

## Allumer
```sql
update public.app_config set value = value || '{"anschlaege:nur_besetzte_rollen": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'anschlaege:nur_besetzte_rollen' where key = 'read_from';
```
Immédiat, sans deploy.
