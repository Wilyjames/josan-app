# `bestaetigung:planungsfall_erinnerung_1130` — le Planungsfall offen sonne chez l'Einsatzleiter jusqu'à sa clôture

**Lot** vague 4 G3 (30.11.2026) · branche `m3/v4-g3` · migration `20261130197000_planungsfall_offen_erinnerung.sql`
(fonction `planungsfall_offen_erinnern(p_jetzt timestamptz default null)`, job pg_cron `planungsfall-offen-erinnern`,
`'13 * * * *'`) · inverse `supabase/rollback/20261130197000_planungsfall_offen_erinnerung_inverse.sql`.
**État livré** ÉTEINT (clé absente) : le job tourne à vide (`{lauf:"aus"}`), rien n'est écrit.

Ordre de la propriétaire (30.11) : « pour le 2 envoie la cloche au einsatzleiter jusqu'à ce qu'il corrige ».
Les « 2 » : les Planungsfälle de `state:planungsfaelle` restés `offen` (créés le 24.10 et le 13.11). F3
(`bestaetigung:planungsfaelle_alle_1130`, AN) les montre dans le board ; aucune cloche ne les rappelait.

| | AUS (clé absente / ≠ "an") | AN |
|---|---|---|
| Job horaire | `{lauf:"aus"}`, rien | 7 h–21 h Berlin : une cloche par jour de Berlin et par Fall `offen` ; la nuit `{lauf:"nacht"}` |
| Adresse | — | `dispo:einsatzleiter`, destinataires `glocke_empfaenger` (Einsatzleiter + master), comme `glocke_senden` |
| Id | — | `planungsfall-offen:<fallId>:<AAAA-MM-JJ>` |
| Typ / ziel | — | `abwesenheit_konflikt` (le typ que le client envoie à la même adresse quand le Fall naît) / `{view:"unbest"}` : le board des Bestätigungen, section « Offen aus anderen Wochen » (F3) |
| Texte | — | « Planungsfall offen seit TT.MM.JJJJ (Schicht Wt TT.MM.JJJJ) — bitte klären oder schließen. » — ni `name` ni `beschreibung` |
| Lendemain | — | la nouvelle cloche, celles des jours précédents du même Fall retirées (`zurueckgezogen_am`) |
| Fall clos (`entschieden`) ou disparu | — | toutes ses cloches retirées au passage suivant (≤ 1 h, de jour) |
| Rejeu le même jour | — | 0 écriture |
| Source absente / illisible | — | rien n'est écrit ni balayé |

Garde n°1064 (`glocke:keine_auferstehung_1064`, AN en prod) : une cloche retirée ne revit pas à l'identique le même jour.
Jamais de DELETE.

**Effet attendu en prod à l'allumage** (mesuré le 30.11 en agrégats) : `glocke_empfaenger('dispo:einsatzleiter')` = 6 comptes,
2 Fälle offen → **12 cloches** au premier passage de jour (puis 12 par jour tant que les deux restent ouverts, celles
de la veille retirées). Rien d'autre.

**Allumer** : `update public.app_config set value = value || '{"bestaetigung:planungsfall_erinnerung_1130":"an"}'::jsonb where key = 'read_from';`
(la cloche part au prochain `:13` entre 7 h et 21 h Berlin ; pour l'envoyer tout de suite : `select public.planungsfall_offen_erinnern();` en service_role).
**Éteindre** : la clé retirée suffit (les cloches déjà posées restent jusqu'au retrait par l'inverse ou la clôture des Fälle).
**Banc** : `src/__tests__/v4-g3/planungsfall-offen-erinnerung-pglite.test.js`.
