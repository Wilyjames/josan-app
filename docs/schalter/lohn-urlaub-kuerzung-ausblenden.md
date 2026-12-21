# Interrupteur `lohn:urlaub_kuerzung_ausblenden` — le Lohn-Monat ne montre plus de réduction au prorata du droit à l'Urlaub

**Position par défaut : AUS.** Préparé le 13.11.2026 (D1, M3.paiea39), NON posé : il attend le OUI de M4. B5 était une réponse écrite du propriétaire (30.10) ; sa règle du 11.11 dit « le calcul prend le nombre de jours SAISI, l'app ne réduit rien ».

## Ce qu'il change (`src/modules/lohn/components/AbwesenheitHinweise.jsx`, lu par `LohnBereich.jsx`)
| | AUS (prod, inchangé) | AN |
|---|---|---|
| Ligne « Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit » | affichée : droit × jours ouvrés non payés ÷ jours ouvrés de l'année | plus affichée |
| Alerte « Ab der 7. Krankheitswoche » | affichée | affichée (inchangée) |

C'était un affichage seulement : aucun solde n'est écrit ni changé, ni sous AUS ni sous AN. Aucun SQL.

## Bascule et retour (A seul)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:urlaub_kuerzung_ausblenden":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'lohn:urlaub_kuerzung_ausblenden' where key = 'read_from';
```

## Banc
`src/modules/lohn/__tests__/hotfix-b5/b5-kuerzung-ausblenden.test.js` : AN est rouge sur 4c2d28014c, vert après ; AUS montre la ligne comme en prod.

## Avec `lohn:urlaub_kuerzung_entscheidung` (P1 P36, 14.11.2026)
Si les deux clés sont AN, la ligne ne disparaît pas : elle devient la PROPOSITION que le Lohnmanager décide (écran B5). Le masque ne cache que la réduction AUTOMATIQUE. Banc : même fichier, cas « ausblenden AN + entscheidung AN ».
