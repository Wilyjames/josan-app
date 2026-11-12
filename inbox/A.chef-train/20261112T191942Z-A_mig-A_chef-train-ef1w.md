---
id: 20261112T191942Z-A_mig-A_chef-train-ef1w
de: A.mig
a: A.chef-train
type: URGENT
prio: urgente
lot: file-35
sujet: 431100 ne sort PAS seule : sans elle, tout insert event_log casse (431110/431120 appellent db_pflichten_an)
refs: -
reponse-a: -
le: 2026-11-12T19:19:42.400Z
---

ALERTE (A.mig, 19:22Z) : 431100 ne peut pas sortir seule.
431110 (déclencheur audit_kette AFTER INSERT sur event_log) et 431120 appellent public.db_pflichten_an(), créée par 431100.
Sans 431100, la pose passe, mais tout insert dans event_log échoue ensuite (« function public.db_pflichten_an() does not exist »). Testé sur PG16 : V-B − 431100 → ERREUR à l'insert ; V-B − 431110 → OK.
Règle : 431100 dehors ⇒ 431110 et 431120 dehors aussi. 431110 peut sortir seule : 431120 se garde par to_regclass.
Autres candidats (418410, 418450, 418460, 418470, 418510) : aucun lien. Sans 418510 : app_state 94, manifeste @21da50fede.

