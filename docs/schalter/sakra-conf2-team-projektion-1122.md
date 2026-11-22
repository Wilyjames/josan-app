# `read_from["sakra:conf2_team_projektion_1122"]` — la part du Sakra ne porte plus la Schicht entière de ses collègues

M8, nuit du 22.11.2026 (n°81 ; OUI CODER M3, priorité 1). Clé **SERVEUR** (aucun client ne la lit).
Migration : `supabase/migrations/20261122080000_n81_sakra_conf2_filtre.sql` ; inverse :
`supabase/rollback/20261122080000_n81_sakra_conf2_filtre_inverse.sql`. Bancs : `src/__tests__/n81-sakra-conf2-1122/`.

## Le défaut

`app_state_ma_wkarte_sicht`, branche équipe (`p_team = true`, projecteur `wkarte_team` : **state:conf2** et
**state:durchfuehrung**), rend au Sakra la valeur ENTIÈRE de chaque Schicht d'un collègue de sa Schicht (Block + Tag) :
en conf2 `grund`, `notiz`, `stellvertretend`, `erfasst_von`, `quelle`, `ablehnung_korrigiert` ; en durchfuehrung `notiz`,
`akteur`, `zugeordnetVon`, `zugeordnetAm`. La projection voulue (W1-b) n'était que `{st, ts, v, snap}`.

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | la part d'aujourd'hui, octet pour octet (banc ③) |
| `"an"` | chaque Schicht d'un collègue ne garde que `st`, `ts`, `v`, `snap`, `aktuelleVersion`, `grundId`, `maId` ; une valeur qui n'est pas un objet devient `{}` |

Ses propres entrées, la branche non-équipe (`state:conf`, `state:wa`), les Mitarbeiter qui ne sont pas Sakra et la
Dispo : inchangés. La fonction ne connaît pas la clé lue (`p_praefix` = `''` ou `'demo:'`) : une seule liste, l'union
des champs que le Sakra lit dans les deux cartes (conf2 n'a ni `grundId` ni `maId` par Schicht, durchfuehrung n'a ni
`v` ni `snap`).

## Champs gardés — la ligne qui les lit (client de la prod 3208db2310)

| champ | carte | lecteur |
|---|---|---|
| `st`, `ts`, `v`, `snap` | conf2 | `src/lib/woche.js` `torBestaetigt` l.158-184 (porte de confirmation : `weekEinsaetze`, `bestaetigungsStand` → liste « Team melden (Sakra) » de `MaPlan.jsx` l.540, Zeiterfassung « mein Team ») |
| `aktuelleVersion` | conf2 | `src/lib/woche.js` l.184 (sous AUS `lohn:bestaetigt_ein_richter` ; aucun producteur aujourd'hui) |
| `st` | durchfuehrung | `src/lib/woche.js` `durchfuehrungStatus` l.53 ; `src/modules/zeitbefund/adapter.js` l.270 |
| `grundId` | durchfuehrung | `adapter.js` l.270 → `zeiterfassung.js` l.250 → `Zeiterfassung.jsx` l.1278 (`durchfuehrungLesen`) et l.1286 (choix du Grund) |
| `maId` | durchfuehrung | `adapter.js` l.272 et l.275 (`person.maId` de la ligne) |
| `ts` | durchfuehrung | copié par `adapter.js` l.272, jamais affiché ; gardé parce que la liste est commune |

Retirés sans perte d'écran : conf2 `quelle`, `grund` (copiés par `adapter.js` l.225-227 dans `zb.versprechen`, qu'aucun
écran ne lit) ; durchfuehrung `notiz`, `akteur` (copiés par `adapter.js` l.271-272, jamais repris par `zeilenAus`).

## Allumer (staging d'abord)

```sql
update public.app_config set value = value || '{"sakra:conf2_team_projektion_1122":"an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat)

```sql
update public.app_config set value = value - 'sakra:conf2_team_projektion_1122' where key = 'read_from';
```

Retour complet : jouer l'inverse (la greffe à l'envers ; en prod, la fonction revient à sa définition prod, à l'octet : md5 `f8a6b9133aa196dd42afce146b69d6b7`).
La migration est une GREFFE sur la définition en place (ancres comptées, marqueur « 20261122080000 n81 »), comme 433730 / 433735 : une copie du corps effacerait le geste d'un autre lot sur la même fonction.
Règle du propriétaire : retrait d'accès = derrière un interrupteur AUS ; ne ferme jamais par défaut.
