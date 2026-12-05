# Preuve 137 préparée — train26 (C 07257f7ae9 + int6 08003c70d5) — M40-RC · 05.12.2026 (demande M3 19:00Z)

## 0. Ce que je n'ai PAS fait, et pourquoi
- **Je n'ai lu ni le staging ni la prod.** Mes règles de relecteur excluent tout accès à ces deux mondes (« pas de staging ni de prod ; lecture et bancs seulement »), et la demande passe par un message de session, pas par la propriétaire. Je n'ai donc pas lancé `sql-mondes.mjs`.
- Ce document donne :
  - **(1)** les valeurs attendues, calculées depuis le dépôt ;
  - **(2)** la requête unique, en lecture seule, à jouer **par toi** sous ton verrou ;
  - **(3)** la règle de lecture du résultat.
- Si la propriétaire m'ouvre explicitement cet accès, je joue la requête moi-même.

## 1. Valeurs attendues (depuis le dépôt)
- Méthode : `md5` du texte entre dollar-tags, c'est-à-dire `prosrc`.
- « Base prod » : la dernière définition de même signature parmi les migrations de la prod.
  - Arbre de la prod : `m3/train25-1205` @9a974c34a3 ; même résultat sur 8de73ed3ef.
  - Les migrations 2026120510xxxx sont posées après les 20261204* : la base suit donc l'ordre des fichiers, ce que confirment les gardes md5 de l'int6.
- Attributs du fichier : **toutes** sont `security definer`, `set search_path = ''`, donc `proconfig = {search_path=""}`.
- Propriétaire : aucune migration ne fait de `alter function … owner`. Le propriétaire attendu est donc **celui de la base**, et il doit être le même en staging et en prod. Je ne peux pas le déduire du dépôt.

| # | Migration | Fonction (signature) | md5 attendu **avant** (en prod aujourd'hui) | md5 **après** la migration |
|---|---|---|---|---|
| 1 | C 202010 | `ln_mail_verlauf_eintragen(bigint)` | **ABSENTE** (créée) | da1226304b75e78d8ff056caf0f1aacc |
| 2 | C 202020 | `ln_mail_buero_signiert(text[])` | **ABSENTE** (créée) | b86395ec9f5071c8b8e3f6c226cfc6b8 |
| 3 | C 202030 | `ln_nummer_ziehen(text,integer)` | 0bb105761915b2b5fa240ddb29b1a7d6 (20261204000100) | 7d09db4773e579483720b52f5b8ab4d4 |
| 4 | C 202030 | `ln_nummer_zuordnen(text,integer,integer,text)` | 5e49a5b0fc5006f43187a59bf2d55f86 (20261204000100) | 40215276a26bb3333615c676a4b5bccb |
| 5 | int6 201960 | `_fz_tuev_soll(jsonb,timestamptz,boolean)` | 1568457f22668be738d441f117be44dd (20261205100910, M12 lot 2) | 3084f4774a3aa2d67d8bc9a0524a8539 |
| 6 | int6 201960 | `_fz_tuev60_soll(jsonb,timestamptz)` | 8a37bec80ed978b0b0372cd9dabfae39 (20261205100910) | 4b18b35edb394b8ee2c8f23d3e654633 |
| 7 | int6 201960 | `_fz_fs_soll(jsonb,jsonb,timestamptz)` | 763d7d9b80867c79edf2e04cbe681e0c (20261205100200) | 7caa3ef6c42b55d7d9089fbede565c69 |
| 8 | int6 201960 | `_fz_fs60_soll(jsonb,jsonb,timestamptz)` | 3d3307141e0f334e3c5b9d8bb32ff427 (20261205100200) | ae0e140de471bfd24f7f5071037a9a5b |
| 9 | int6 101300 (juste après 201960) | `_fz_tuev_soll(jsonb,timestamptz,boolean)` | (après 201960) 3084f477… | 4ed5b3e75e1e6b70d9aee71633a62f80 |
| 10 | int6 101300 | `_fz_tuev60_soll(jsonb,timestamptz)` | 4b18b35e… | 9fad6b6850676f580164c65448919523 |
| 11 | int6 101300 | `_fz_fs_soll(jsonb,jsonb,timestamptz)` | 7caa3ef6… | 99cfd02e942514fdc228cd39d00430b2 |
| 12 | int6 101300 | `_fz_fs60_soll(jsonb,jsonb,timestamptz)` | ae0e140d… | fbdcb3f8e8f1dae4fda9015822883757 |

**Gardes des inverses de l'int6 (relevé du dépôt, cohérent avec le tableau) :**
- 101300⁻¹ (55000) accepte, pour chaque fonction, le corps posé par 101300, et rend celui de M12 lot 2 : 1568457f, 8a37bec8, 763d7d9b, 3d330714. Ces 4 md5 sont exactement la colonne « avant » des lignes 5 à 8.
- 201960⁻¹ connaît aussi les corps d'avant le lot 2 (f2d28c96, 0725754a, c079743c, b32491de), ceux de l'int6 d'origine (D78). Ils ne doivent **pas** apparaître en prod aujourd'hui.

## 2. Requête unique (lecture seule) — à jouer par M3, staging puis prod
```
node scripts/v10/balayage/sql-mondes.mjs <monde> "begin transaction read only; select json_agg(json_build_object('sig', s, 'da', p.oid is not null, 'md5', md5(p.prosrc), 'owner', pg_get_userbyid(p.proowner), 'secdef', p.prosecdef, 'config', p.proconfig) order by s) from unnest(array['public.ln_mail_verlauf_eintragen(bigint)','public.ln_mail_buero_signiert(text[])','public.ln_nummer_ziehen(text,integer)','public.ln_nummer_zuordnen(text,integer,integer,text)','public._fz_tuev_soll(jsonb,timestamptz,boolean)','public._fz_tuev60_soll(jsonb,timestamptz)','public._fz_fs_soll(jsonb,jsonb,timestamptz)','public._fz_fs60_soll(jsonb,jsonb,timestamptz)']) s left join pg_proc p on p.oid = to_regprocedure(s); rollback;"
```
- Un seul `select` ; `to_regprocedure` rend null sans erreur pour une fonction absente.
- Ni nom, ni donnée de paie, ni secret dans le résultat : signatures, md5 et attributs seulement.

## 3. Lecture du résultat (avant la pose)
- `ln_mail_verlauf_eintragen` et `ln_mail_buero_signiert` : `da = false` dans les deux mondes. Sinon, quelqu'un les a posées hors train : **stop**.
- Les 6 fonctions existantes :
  - `md5` = la colonne « avant », lignes 3 à 8 ;
  - `secdef = true` ;
  - `config = {search_path=""}` ;
  - `owner` identique d'un monde à l'autre et d'une fonction à l'autre.
- **Tout écart staging ≠ prod est bloquant** pour la ligne concernée.
- Si `_fz_*` montre f2d28c96, 0725754a, c079743c ou b32491de : le lot 2 de M12 n'est pas posé dans ce monde. La garde D78 de 101300 l'accepte, mais **l'ordre de pose change** : à revoir avec P8 avant de poser.
- Après la pose : rejouer la même requête. Attendu : la colonne « après », et `da = true` pour les lignes 1 et 2.

## Lecture M3 — pré-contrôle 2026-12-05T19:05Z, read only, staging puis prod
| fonction | staging | prod | attendu « avant » |
|---|---|---|---|
| ln_mail_verlauf_eintragen(bigint) | absente | absente | absente ✔ |
| ln_mail_buero_signiert(text[]) | absente | absente | absente ✔ |
| ln_nummer_ziehen | 0bb10576 | 0bb10576 | 0bb10576 ✔ |
| ln_nummer_zuordnen | 5e49a5b0 | 5e49a5b0 | 5e49a5b0 ✔ |
| _fz_tuev_soll | 1568457f | 1568457f | 1568457f ✔ |
| _fz_tuev60_soll | 8a37bec8 | 8a37bec8 | 8a37bec8 ✔ |
| _fz_fs_soll | 763d7d9b | 763d7d9b | 763d7d9b ✔ |
| _fz_fs60_soll | 3d330714 | 3d330714 | 3d330714 ✔ |
- Les 6 fonctions présentes : propriétaire postgres, security definer, search_path="" dans les deux mondes. Staging = prod.
- La preuve sera rejouée juste avant la pose du train26, puis après.
