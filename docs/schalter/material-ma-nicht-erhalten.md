# Interrupteur · `material.ma_nicht_erhalten` — le salarié signale « Material nicht erhalten » (AUDIT-MAT A7)

M2.chef-serveur-2, 11.11.2026. Migration `supabase/migrations/20261111429310_m2_material_ma_nicht_erhalten.sql`
(s'appuie sur la forme `schalter` posée par `20261111429300`). **Standard AUS.**

## Clé
`app_config.read_from["material.ma_nicht_erhalten"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS.

## AUS (défaut) = aujourd'hui
La partie `nichtErhalten` de la règle MA de `state:material` juge `{form: gleich}` — exactement ce que `rest: gleich` jugeait :
le geste « Material nicht erhalten » de la SakraMappe (`src/legacy/App.jsx:19976` → `nichtErhaltenMelden`) est refusé
(42501 « nichtErhalten: dieser Teil wird hier nicht verändert »). BLOQUANT TERRAIN tant que AUS.

## EIN — un droit AJOUTÉ
`{form: liste, nur_neu, kein_weg, eigen: "name:gemeldetVon||name:person"}` : le MA ajoute un signalement NEUF dont il est
le déclarant ou la personne concernée ; il ne change ni ne retire aucun signalement existant (le retrait reste au Lager).
La ligne de journal (`audit`, wer = gemeldetVon) passait déjà (règle audit de 20261108100100).

**Pourquoi un interrupteur pour un droit ajouté** : la règle élargit ce que le MA écrit dans la clé partagée `state:material` ;
l'entrée ne porte que des NOMS (pas d'id), donc un homonyme peut signaler au nom d'un autre — risque à accepter au moment
choisi, staging d'abord ; et AUS = mot pour mot aujourd'hui, retour sans migration.

## Bancs
`src/__tests__/audit-1111/material-ma-nicht-erhalten-pglite.test.js` : ① AUS refusé (documenté) ; ② EIN accepté (porte large et
vrai client `nichtErhaltenMelden`, journal compris), d'autrui refusé, existant ni changé ni retiré ; ③ rejouable/ROLLBACK.

## Qui perd / gagne quoi (`supabase/baseline/rollenrechte-produktion.json`)
- **Gagne (EIN)** : tout compte Mitarbeiter (Sakra compris) — poser son signalement.
- **Personne ne perd.** Les profils Dispo ne sont pas jugés par la règle MA.

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"material.ma_nicht_erhalten":"ein"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'material.ma_nicht_erhalten' where key = 'read_from';
```

## 24.12.2026 — reprendre sa propre annonce (`20261224010200_material_nicht_erhalten_zurueck_1224.sql`)
Même clé. Sous « ein », la personne passe SA propre annonce (`gemeldetVon` = son nom) à « zurückgezogen », avec le motif, l'heure et son nom. Le serveur refuse tout le reste : autre champ, annonce rouverte, effacée, ou celle d'un autre. Si le Lager a déjà remis l'article, l'app le dit (« Das Lager hat das Material inzwischen ausgegeben. … ») et n'écrit rien ; ce dernier contrôle est dans l'app, pas au serveur.
Inverse :
```sql
update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,nichtErhalten,ein}', '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}') where muster = 'state:material';
```
Essai : `src/__tests__/ma3-1224/material-zurueck-1224-pglite.test.js` (Mitarbeiter, collègue, Lager, inverse).
