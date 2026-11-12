# Interrupteur `smart.bilanz_lesen_recht` — lecture de `state:smart-bilanz` réservée à `sonder.josan_bilanz`

État 12.11.2026 · M2.chef-serveur-2 · tâche 429930.
Migration `20261111429930_smart_bilanz_lesen_recht.sql`. **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["smart.bilanz_lesen_recht"]`

- **AUS** (absente, ou toute autre valeur que `ein`, `EIN` compris) : chaque chemin de lecture rend, octet pour octet, ce qu'il rend aujourd'hui.
- **EIN** (`'ein'`) : `state:smart-bilanz` (et sa jumelle `demo:state:smart-bilanz`) ne se lit que par une session qui tient `sonder.josan_bilanz` (`authorize`) **et** que le jugement d'aujourd'hui laisse lire (la branche ne peut que retirer).

## Pourquoi

KV-DROITS A10/A11 (`20261108100200`) n'a fermé que l'**écriture** (`app_state_teilrecht`, part `sonder.josan_bilanz`, `trg_16`). La lecture suit `app_state_lesbar`, branche générale : les 15 profils Dispo lisent l'instantané. Le client, lui, ne le lit que pour les quatre profils du droit (`src/legacy/App.jsx` `bilanzSichtbar` = `rechtOderStandard("sonder.josan_bilanz", …)` ; `src/modules/smart/bilanzRepository.js:36` ; budget `wochenbild` de `src/lib/leseAufrufe.js:105`). Côté client, rien à changer.

## Ce qui ferme (mesuré au banc, droits de production)

Mécanisme : une branche gardée dans `app_state_lesbar`, donc **tous** les chemins qui la consultent suivent :

| Chemin | AUS (aujourd'hui) | EIN |
|---|---|---|
| REST `app_state` (policy `app_state_lesen`), clé et `demo:` | 15 profils Dispo | les 4 |
| miroir `planung_kv_eintraege` (policy `…_lesen` = `app_state_lesbar(quelle)`) | 15 profils Dispo | les 4 |
| signal realtime `app_state_signal` (ext04) | 15 profils Dispo | les 4 |
| RPC `kv_tabellen_lesen` | 15 profils Dispo (`quelle = kv`) | les 4 ; les autres `verweigert` (aucune part) |
| RPC `app_state_praefix_lesen` (invoker, RLS) | 15 profils Dispo | les 4 |
| RPC `kv_zeilen_lesen` | rien (`lies_zeile.smart_bilanz` éteint) ; s'il s'allume, il juge par `app_state_lesbar` | idem |
| RPC `app_state_eigen_lesen` | rien (aucune part pour cette clé) | idem |

MA, compte désactivé, compte connecté sans profil : ne lisaient pas, ne lisent pas. anon : 42501 avant et après.

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)

`sonder.josan_bilanz` : administrator (master), geschaeftsfuehrung (chefin), teamleiter, qualitaetsmanagement (qm). **Ils gardent tout.**

Perdent la lecture de l'instantané de la Bilanz (les onze) : einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, materialwirtschaft, ln_manager (lnb). Aucun écran ne le leur montrait (le client ne le lit pas pour eux).

L'écriture ne bouge pas : les quatre écrivent, les autres restent refusés (A11). Les autres clés : inchangées.

## Compter avant d'allumer (LECTURE SEULE)

Il n'existe **aucun journal des lectures** dans le schéma (ni pgaudit, ni table de lecture par clé ; `kv_lese_abweichungen` ne note que les écarts du miroir, `kv_lese_messen` est un outil de mesure à la demande, `medizinisch_zugriffe` ne couvre que le médical ; `pg_stat_statements` ne distingue pas la clé lue, les requêtes REST étant paramétrées). On ne peut donc pas compter les lectures récentes de cette clé. À la place :

```sql
-- les comptes qui perdraient la lecture, par profil
begin read only;
select p.drole, count(*) filter (where p.aktiv) as aktiv, count(*) as gesamt
  from public.profiles p
 where p.role = 'disposition'
   and not exists (select 1 from public.role_permissions rp
                    where rp.rolle = public.rolle_aus_drole(p.role, p.drole) and rp.permission = 'sonder.josan_bilanz')
 group by p.drole order by p.drole;
-- les photos de la semaine prises ces 30 jours (doivent venir des seuls quatre profils)
select e.rolle, count(*)::int as n, max(e.am) as zuletzt
  from public.event_log e
 where e.aktion = 'bilanz_momentaufnahme_angelegt' and e.am > now() - interval '30 days'
 group by e.rolle order by e.rolle;
rollback;
```

Les deux requêtes sont jouées par le banc (bloc « comptage »).

## Allumer

```sql
update public.app_config set value = value || '{"smart.bilanz_lesen_recht":"ein"}'::jsonb where key = 'read_from';
```

## Observer (Staging, EIN)

- En Einsatzleiter (ou tout profil des onze) : `select count(*) from app_state where key = 'state:smart-bilanz'` → 0 ; `select count(*) from planung_kv_eintraege where quelle = 'state:smart-bilanz'` → 0.
- En Teamleiter / QM : la Lage montre la Bilanz et ses semaines comme avant ; la photo de la semaine se prend (une ligne `bilanz_momentaufnahme_angelegt`).
- Aucun 42501 nouveau dans les écrans des onze (ils ne lisent pas la clé).

## Retour arrière

```sql
update public.app_config set value = value - 'smart.bilanz_lesen_recht' where key = 'read_from';
```

Effet immédiat, aucune donnée touchée.

## Rollback (dernier recours)

Réappliquer `app_state_lesbar` sans la branche marquée `/* 20261111429930 */` (partir de `pg_get_functiondef`, retirer les lignes de la branche `when /* 20261111429930 */ … true)` ; la marque G10 `/* 20261111429910 */`, si présente, reste). `drop function public.smart_bilanz_lesen_recht_an()` seulement après.

## Bancs

- `src/__tests__/zero-smart-bilanz-1111/smart-bilanz-lesen-recht-pglite.test.js` — ⓪ mesure prod, ① AUS octet pour octet (19 comptes × 7 chemins), ② EIN, ③ témoins (écriture, autres clés), comptage, ④ rejouable / marque / forme / ROLLBACK.
- `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` (manifeste : ligne `20261111429930` dans « ausstehend »), `src/__tests__/w4/`, `src/__tests__/lot-l-sicherheit/`, s2, c-eventlog, `src/__tests__/kv-droits/`.

## Forme

Greffe par motif exact (`pg_get_functiondef` + `replace`, 1 occurrence sinon exception, saut si marquée, notice si la fonction manque). Motif : la ligne `when public.app_state_ist_personal(p_key) then public.authorize('personal.select')` — distinct de celui de G10 429910 (`else coalesce(public.app_state_ma_lese_urteil(p_key),`) : les deux greffes se posent dans n'importe quel ordre. Aucun déclencheur, aucun droit de table, `role_permissions` intact.

Réserve : la branche EIN reprend le jugement de la branche générale d'aujourd'hui (`app_state_ma_lese_urteil`, `app_state_ma_lesen_urteil`, `app_state_lese_urteil`) ; si une migration future change cette branche générale, la branche smart-bilanz ne suivra pas d'elle-même.
