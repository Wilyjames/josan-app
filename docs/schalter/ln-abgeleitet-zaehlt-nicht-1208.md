# Interrupteur `ln:abgeleitet_zaehlt_nicht_1208` (M3, 08.12.2026)

Séparé de `ln:digital_ohne_dokument_zaehlt_nicht_1208` après revue indépendante (décision M3) : que le LNW dérivé du plan
encore NON signé (`abgeleitet`, « Zur Unterschrift ») ne compte plus comme LN dépasse l'ordre de la propriétaire (qui visait le
bouton « digital »). Il a donc sa propre clé, AUS, à allumer seulement sur décision.

- Où : `app_config.read_from["ln:abgeleitet_zaehlt_nicht_1208"]`. `"an"` seul allume ; absent, autre valeur, carte illisible : AUS.
- Code : `src/modules/ln/digitalOhneDokument.js` (`lnAbgeleitetZaehltNichtAn`, `abgeleitetZaehlt`), lu par `ln/logic.js`
  (`lnVorhanden`).

## AUS (défaut)
Comme hier : un LNW du plan non signé (`abgeleitet`) vaut « LN vorhanden » (KPI « Ohne LN », file du LN-Management).

## AN
Un LNW du plan non signé n'est plus « LN vorhanden » : la journée reste dans la file. Signé (`unterschrieben`) ou accepté :
inchangé. Aucune donnée n'est modifiée (aucune migration).

**Allumer** : `update public.app_config set value = value || '{"ln:abgeleitet_zaehlt_nicht_1208":"an"}'::jsonb where key = 'read_from';`
**Zurück** : `update public.app_config set value = value - 'ln:abgeleitet_zaehlt_nicht_1208' where key = 'read_from';`

## Bancs
`src/__tests__/m3-ln-digital-weg-1208/ln-digital-ohne-dokument.test.jsx` (les deux clés indépendantes ; `lnVorhanden` ;
LN-Management sur un LNW à signer).
