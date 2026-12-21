# Interrupteurs `urlaub:uebertrag_verfall_waechter` et `antraege:gespraech_glocke` (P1 P39)

**Position par défaut : AUS.** M4 seul allume, au train 43, après le contrôle. Staging avant prod.
Origine : audit 18-K4/K5 et 02-M5, branche `fix/k3-abwesenheit-rest` (5845ffc011, cefd66017d, e1479be45e ; 63477bfb86 part 02-M5). Reprise au train 41, couloir LU. Le 02-M6 (cloches en un lot) est porté par M3.ma-a (P3 P67).
Lecture : `src/modules/abwesenheit/luSchalter.js` (`luAn`).

| clé | AUS (aujourd'hui) | AN |
|---|---|---|
| `urlaub:uebertrag_verfall_waechter` | la déchéance du report (01.04) n'est bookée (marque + Verlauf `urlaub_uebertrag_verfallen`) qu'à l'ouverture de l'écran Urlaub | la sentinelle de la coquille Dispo (`UebertragVerfallWaechter`) la booke dès que le cache Verwaltung est lu ; aucune lecture de plus ; un démenti humain n'est pas rebooké dans la session |
| `antraege:gespraech_glocke` | l'Antrag « Gespräch » sonne à la Verwaltung (repli) | il sonne chez Teamleiter et Chefin (qui décident, ENTSCHEID_RECHT.gespraech) |

18-K5 : commentaires seulement (le report vaut jusqu'au 31.03 inclus).
Le montage de la sentinelle et la cloche passent par les lignes App.jsx `travail/M4/lignes/T41/P1-P39.txt` (bus).

## Bascule et retour arrière (M4)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:uebertrag_verfall_waechter":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'urlaub:uebertrag_verfall_waechter' where key = 'read_from';
-- idem pour "antraege:gespraech_glocke"
```

## Écran à contrôler
Aucun écran neuf. Après le 01.04 (date simulée en local), une ligne Verlauf « Übertrag verfallen » doit apparaître sans ouvrir Urlaub. Un Antrag « Gespräch » doit faire sonner les cloches Teamleiter et Chefin.
