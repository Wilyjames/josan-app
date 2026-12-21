# `read_from["sakra:grund_neutral_1122"]` — le Sakra lit « abwesend » au lieu du motif d'absence d'un collègue

M8, nuit du 22.11.2026 (OUI CODER M3, temps). Clé **SERVEUR** (aucun client ne la lit). S'empile sur n°81
(`sakra:conf2_team_projektion_1122`, migration 20261122080000), sans dépendre d'elle : les deux clés se composent.
Migration : `supabase/migrations/20261122100000_sakra_grund_neutral.sql` ; inverse :
`supabase/rollback/20261122100000_sakra_grund_neutral_inverse.sql`. Bancs : `src/__tests__/sakra-grund-neutral-1122/`.

## Le défaut

`app_state_ma_wkarte_sicht`, branche équipe (`p_team = true`, projecteur `wkarte_team`), rend au Sakra le `grundId`
réel du constat (`state:durchfuehrung`) de chaque collègue de sa Schicht (Block + Tag) — `krank`, `nicht_erschienen`…
— sous n°81 AUS comme AN (n°81 garde `grundId`). L'écran du Sakra l'affiche : `zeitbefund/adapter.js` l.270 →
`zeiterfassung.js` l.250 → `Zeiterfassung.jsx` l.1278 (« Nicht durchgeführt — Krank gemeldet ») et l.1286.

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | la part d'aujourd'hui, octet pour octet (banc ③, n°81 AUS et AN) |
| `"an"` | chaque Schicht (objet) d'un **collègue** dont `grundId` est une chaîne non vide reçoit `grundId = "abwesend"` ; `st`, `maId`… inchangés |

Inchangés (vrai motif) : les entrées du Sakra lui-même, le MA lui-même (branche non-équipe), la Dispo, la Verwaltung,
la ligne entière. `grundId` vide (constat « durchgeführt ») ou absent (`state:conf2`) : intact. La porte d'écriture
répond comme avant (le compte MA n'écrit pas `state:durchfuehrung` : 42501) et le vrai motif reste dans la ligne.

## L'écran

`abwesend` n'est **pas** un des six `AUSFALL_GRUENDE` : il ne se choisit pas et ne s'écrit pas
(`ausfallGrundFehler` → « Unbekannter Grund »). L'écran du Sakra sait seulement l'**afficher** :
`src/modules/zeitbefund/sakraRolleKnoepfe.js` `GRUND_NEUTRAL` (« Abwesend ») — lecture seule
« Nicht durchgeführt — Abwesend » ; dans le choix du Grund (clé `ze:sakra_rolle_knoepfe_aus` AUS), une option
désactivée « Abwesend » n'apparaît que si la ligne la porte. Tant que le serveur ne l'envoie pas, rien ne change à
l'écran. App.jsx non touché. Aucun montant.

## Allumer (staging d'abord ; après 20261122080000 et 20261122100000)

```sql
update public.app_config set value = value || '{"sakra:grund_neutral_1122":"an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat)

```sql
update public.app_config set value = value - 'sakra:grund_neutral_1122' where key = 'read_from';
```

Retour complet : jouer l'inverse (la greffe à l'envers ; la fonction revient à sa définition d'avant, md5 identique, banc ⑧).
Greffe à trois ancres comptées (`v_team jsonb;`, le calcul de `v_team`, `jsonb_each(x.v -> 'schichten')`), marqueur
« 20261122100000 sgn ». Aucune ancre de n°81 n'est touchée : l'inverse de n°81 reste jouable par-dessus (banc ⑧).
Règle du propriétaire : retrait d'accès = derrière un interrupteur AUS ; ne ferme jamais par défaut.
