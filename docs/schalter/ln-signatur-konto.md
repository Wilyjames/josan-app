# Interrupteur · Un LN signé : le signataire est reconnu par son compte · `read_from["ln:signatur_konto"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t41-1112` @c44cbf8dfd (T41).
> Migration `20261112402150_t41_ln_signatur_konto.sql` (déclencheur `trg_41b_ln_signatur_konto`).
> Code :
> - `src/lib/dokument/signaturKonto.js` (neuf) ;
> - `unterschrift.js` l.41, l.305 et l.605, `ablage.js` l.92 et l.2197, toutes remplacées sur place ;
> - `objekt.js` ;
> - `src/lib/echtzeitKarte.js` (+1 ligne).
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Une signature de `state:dokumente` porte un **nom**, et `maId` pour un compte de la maison. Le client comparait par nom (`gleicherName`), et le serveur ne contrôlait pas **qui** écrit. Deux comptes du même nom passaient donc l'un pour l'autre : un homonyme signait sous la fiche d'un autre.

## 2. Valeur
| `app_config.read_from ->> 'ln:signatur_konto'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : le client et le serveur font comme aujourd'hui. La fonction du déclencheur rend `NEW` tel quel (banc ③, client et serveur). |
| `"an"` | **AN** : voir le détail ci-dessous. |

Sous AN :
- **Côté client** :
  - l'hôte du mode client est reconnu par `konto`, sinon par `maId`, et par le nom seulement si aucun id n'existe des deux côtés (`gastgeberGleich`) ;
  - chaque signature porte `konto` (`kontoStempel`).
- **Côté serveur**, pour toute signature **ajoutée** par un compte connecté (service_role et migrations ne sont pas jugés) :
  - ① `konto` doit valoir `auth.uid()` ;
  - ② `maId` doit être vide ou égal au `profiles.mitarbeiter_id` de ce compte.
  - Sinon : 42501, et rien n'est écrit. Une signature existante n'est pas rejugée.
- La signature du client (mode client) est écrite par le compte de la Sakra qui tient l'appareil, avec `maId` vide : elle passe.
- Le nom reste affiché.

## 3. Où
- **Portée** : la clé `state:dokumente` (et `demo:`).
- **Comparaison** : quand la fiche annoncée par `dokument_setzen` (`josan.dokument_teil`) est connue, elle est seule comparée.
- **Aucun droit ne change** : policies, grants et `role_permissions` sont intouchés. **Aucun DELETE.**

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Déployer le client T41 **partout** : un client d'avant n'écrit pas `konto`, et serait refusé sous AN.
3. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ln:signatur_konto":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'ln:signatur_konto' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : les signatures gardent leur champ `konto`, inerte. ROLLBACK complet (en tête de la migration) :
`drop trigger trg_41b_ln_signatur_konto on public.app_state; select public.dokumente_probe_wachen_angleichen();`

Limite nommée : les zones LIGNE, FONCTION et KUNDE (`darfZoneUnterschreiben`) jugent encore par nom côté client.

## 5. Bancs
- `npx vitest run src/lib/dokument/__tests__/t41-signatur-konto.test.js src/__tests__/t41/ln-signatur-konto-pglite.test.js` : **11/11** (7 + 4, rejoués le 12.11 sous le piège, N=0).
- Sans le correctif : 3 rouges côté client, 1 rouge côté serveur (l'homonyme accepté).
- Preuve par profil : oui. L'homonyme est refusé, le vrai compte passe.
