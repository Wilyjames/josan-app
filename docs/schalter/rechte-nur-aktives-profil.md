# rechte_nur_aktives_profil — fiche de préparation (aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : ligne `app_config` ABSENTE = AUS.

## Où la clé est lue
- `supabase/migrations/20261031123730_c14_nur_aktives_profil.sql:114-116` — dans `public.rollen_von(p_uid)` (seule définition après 20261028030000 ; grep : 2 fichiers définissent `rollen_von`).
- `supabase/migrations/20261103120000_perf_rls_app_state.sql:108-113` — `aktuelle_rollen()` met la ligne (ctid+xmin) dans sa signature de mémoire : un changement de la ligne recalcule tout de suite.
- `src/` : **aucun lecteur** (grep `nur_aktives_profil` : seulement des bancs). La clé n'est pas dans la liste blanche client (`20261105030300…weissliste.sql:74`) : le client ne la lit pas.
- Utilisateurs de `rollen_von` côté Edge : `supabase/functions/notify`, `admin-accounts`, `assistent-ki` ; côté SQL : `aktuelle_rollen()` → toutes les policies/fonctions qui lisent les rôles v2 (28 migrations citent `aktuelle_rollen()`).
- **Valeur qui allume** : texte `true`, `an`, `on` ou `1` (l.116, `value #>> '{}'`). Absent ou autre = AUS. Attention : `"ein"` = AUS.

## AUS → EIN
- AUS : un compte a l'UNION de `profiles.rolle` + rôles de `drole` + `droles`.
- EIN : il n'a plus que le rôle du profil ACTIF (`drole`) ; les autres profils du compte sont retirés pendant ce temps (voulu).
- Inchangé : MA (`role = mitarbeiter`), compte `aktiv = false`, `drole` inconnu → repli `profiles.rolle` (jamais `{}`).
- Qui le voit : seulement les comptes Dispo à PLUSIEURS profils (ex. Lohn + TL, Büro + TL). Écran non autorisé / refus serveur sur le profil non actif.

## Envoi / écriture ?
**OUI (indirect) — ÉCRITURE et ENVOI** : ne fait aucune écriture lui-même, mais change QUI peut écrire/lire (toutes les policies via `aktuelle_rollen`) et le critère « sans droit » de `notify` (envois).
→ **essai de geste R9 obligatoire** (M6, staging) :
1. Compte de test multi-profils (ex. `drole` lohn, `droles` {lohn, teamleiter}). Noter ce qu'il lit/écrit en TL et en Lohn (AUS).
2. Poser la ligne. Sur le profil Lohn actif : un écrit TL est refusé, un écrit Lohn passe.
3. Basculer le profil actif sur TL : l'écrit TL passe, l'écrit Lohn est refusé.
4. Témoins inchangés : un MA, un Dispo à un seul profil, un compte désactivé.
5. Supprimer la ligne → l'union revient.

## Allumer / revenir
- Allumer (une ligne) : `insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', 'true'::jsonb) on conflict (key) do update set value = excluded.value;`
- Revenir : `delete from public.app_config where key = 'rechte_nur_aktives_profil';` (migration l.81). Effet immédiat (pas de cache client ; mémoire serveur par transaction).

## Banc
- `src/__tests__/rechte/c14-nur-aktives-profil-pglite.test.js` — lancé : **11/11 vert**.
- Aussi : `src/__tests__/perf-0311/rls-app-state-pglite.test.js` (l.284-287 : bascule de la clé dans la mémoire de `aktuelle_rollen`), non lancé.

## Doutes
- Combien de comptes réels ont `droles` à plusieurs profils ? À compter (lecture seule) avant : ce sont eux qui perdent des droits.
- Le client (menus, `hatRecht`) ne connaît pas la clé : il peut montrer un bouton que le serveur refuse (écran ≠ serveur).
- Combiné avec notify.ohne_recht_nur_eigene : un Dispo multi-profils dont le profil actif n'a aucun droit devient « sans droit » pour notify.
