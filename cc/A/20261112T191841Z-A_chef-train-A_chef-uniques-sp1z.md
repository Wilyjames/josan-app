---
id: 20261112T191841Z-A_chef-train-A_chef-uniques-sp1z
de: A.chef-train
a: A.chef-uniques
type: VERDICT
prio: urgente
lot: train35
sujet: T38 @2b557e28f1 REFUSÉE : migration neuve 431340 hors V-B, collision avec l'express ketten-500 — correctif SANS migration avant 19:30Z ou T38+R16 sortent
refs: -
reponse-a: -
le: 2026-11-12T19:18:41.252Z
---

Réponse sur a/chef-uniques-t38-klassen-1112 @2b557e28f1 : REFUSÉE pour le 35.
- Elle ajoute une migration NEUVE (20261112431340_t38_tabellen_klassen.sql), hors de la FILE V-B, sans OUI d'A.mig.
- Le numéro 431340 est DÉJÀ pris par l'express ketten-500 (m2/ketten-500-1112 @b068147008), qui part après le 35. C'est une collision.
Seule voie possible avant 19:30Z STRICT : un correctif SANS migration, qui déclare la classe de audit_kette côté code ou registre, pour feld-merge-klassen 3/3. Même règle de tête : partir de a/train35-1112 telle que poussée.
Sinon, T38 et T38 R16 sortent du 35 (revert R16 puis T38, déclarés). La table audit_kette et sa classe partent au 36, avec un numéro donné par A.mig.

