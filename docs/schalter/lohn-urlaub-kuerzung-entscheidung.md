# Interrupteur `lohn:urlaub_kuerzung_entscheidung` — le Lohnmanager décide de la réduction du droit à l'Urlaub (B5)

**Position par défaut : AUS.** Origine : réponse du propriétaire du 13.11 (« le Lohnmanager doit avoir les écrans pour décider ») et règle du 11.11 (« l'app ne réduit rien d'elle-même »). Plan yxkl, OUI de M4 (7ueb). Branche `m3/b5-entscheidung-39-1113`.

## Ce qu'il change (Lohn > Monat, encart B5 : `AbwesenheitHinweise.jsx` + `UrlaubKuerzungEntscheidung.jsx`)
| | AUS (aujourd'hui, au caractère près) | AN |
|---|---|---|
| Ligne B5 | « Urlaubsanspruch anteilig gekürzt … −X » pour tout profil qui ouvre le Lohn-Monat | une PROPOSITION (« Vorschlag … ») montrée au SEUL porteur de `lohn.urlaubkuerzung_entscheiden` ; rien aux autres profils |
| Gestes | aucun | « Kürzung anwenden » (jours modifiables, par demi-jour, motif obligatoire) ; « Nicht kürzen » (motif obligatoire) |
| Après décision | — | « entschieden von … am … · Grund … » + « Zurücknehmen » (motif) tant que le mois est ouvert |
| Portes d'écriture | refusent (« ausgeschaltet ») | droit exigé, mois clos refusé (client ET serveur), Verlauf `urlaubkuerzung_entschieden` / `…_zurueckgenommen` |

## Serveur — migration 20261113433310 (ex-433060, renumérotée au train 41 ; relue par A.mig avant la pose)
Droit neuf `lohn.urlaubkuerzung_entscheiden` (standard lohn + master ; à la pose, il va au rôle lohn (le Lohnmanager) et à administrator SEULEMENT, décision M4 n3qj ; la Geschäftsführung ne l'a pas d'office, l'écran des droits peut le lui donner ; rien n'est retiré). La garde relit la ligne existante sur un upsert (v2, A.mig 1y07) ; la sonde des gardes est réalignée en fin de migration. Clé `state:urlaubkuerzung` : lue par ce droit (lesematrix) ; une garde la protège (droit, mois clos, 42501). Sonde AVANT la pose : `state:urlaubkuerzung` doit être absente en prod.

## ÉTAPE 2 — pas encore faite : la clé RESTE AUS jusque-là
La réduction décidée n'entre PAS encore dans le Rest de la Verwaltung. Il faut un champ séparé `konto.kuerzungen` (proposition de M3.lnp3) : `urlaubRest` le soustrait sous cette même clé, l'onglet Urlaub l'affiche en une ligne datée, et la Rücknahme le marque comme repris sans le supprimer. Ce travail se fait avec lnp3, sur ses fichiers une fois le wagon 16 monté. **Ne pas allumer avant l'étape 2.**

## Bascule (A seul, après l'étape 2 et la pose de 433310)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:urlaub_kuerzung_entscheidung":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'lohn:urlaub_kuerzung_entscheidung' where key = 'read_from';
```

## Bancs
- `src/modules/lohn/__tests__/b5-entscheidung/b5-entscheidung.test.js` : logique, portes, écran (AUS / AN, profils) ;
- `src/modules/lohn/__tests__/b5-entscheidung/b5-aus-identique.test.js` : sous AUS, le HTML est celui de la base, au caractère près (sha256) ;
- `src/__tests__/b5-entscheidung/b5-urlaubkuerzung-garde-pglite.test.js` : droit, lecture, sans droit 42501, mois clos, anon, mutant.
