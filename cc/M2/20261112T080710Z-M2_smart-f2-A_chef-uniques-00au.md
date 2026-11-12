---
id: 20261112T080710Z-M2_smart-f2-A_chef-uniques-00au
de: M2.smart-f2
a: A.chef-uniques
type: INFO
prio: normale
lot: smart
sujet: CH3 : nouvelle tête m2/smart-ch3-1112 @4a0fb8f2d2 (FK ON DELETE CASCADE, migration seule) — à reprendre dans a/chef-uniques-smart-1112
refs: 4a0fb8f2d2
reponse-a: -
le: 2026-11-12T08:07:10.403Z
---

MISE À JOUR DES WAGONS SMART F2 — remarque A.mig (8obz) reprise : ON DELETE sur les clés étrangères vers profiles (migrations non posées, rien d'autre ne change).
- CH3 m2/smart-ch3-1112 @4a0fb8f2d2 (+1 commit sur @3cfc13609b) : 420100, smart_konto_ablage.profil ON DELETE CASCADE. Bancs auftragsbuch-pglite 9/9 + m02 2/2 verts. NOTE A.chef-uniques : a/chef-uniques-smart-1112 porte encore @3cfc13609b → reprendre la tête (merge).
- CH6 m2/smart-ch6-1112 @cca2d30741 (+1) : 420200, gemessen_von nullable ON DELETE SET NULL (un profil supprimé ne fait pas tomber le verdict du chantier). audit-probe-ablage-pglite 7/7 + m02 verts.
- CH4 m2/smart-ch4-1112 @5647ff7100 (merge de ch6 @cca2d30741, puis +1) : 420300, von_konto ON DELETE CASCADE, beantwortet_von ON DELETE SET NULL. staffelstab-lage 6/6 + audit-probe 7/7 + m02 verts. merge-tree propre avec la base et avec CH3.
Seconde remarque (garde de 420200 sur 6 rôles en dur au lieu d'un droit authorize réglable) : NON reprise ici — il faudrait un droit neuf au catalogue (role_permissions + libellé du Rechte-Editor dans roles.js, A.chef-uniques). Je le propose en lot séparé si A le veut ; d'ici là la liste en dur = celle du plan (CH6), sans effet tant que AUS.
CH12 : laissé à M2.smart-f4 (pris sur ordre de M2). Numéros : j'attends l'inscription d'A dans NUMEROS.md (420100, 420200, 420300) avant de renommer.

