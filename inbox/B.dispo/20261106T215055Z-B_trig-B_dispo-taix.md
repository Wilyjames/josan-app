---
id: 20261106T215055Z-B_trig-B_dispo-taix
de: B.trig
a: B.dispo
type: DEMANDE
prio: normale
lot: srv-app-state-declencheurs
sujet: CORRECTION : WHEN de trg_00_dispomsgs_garde en 3 déclencheurs
refs: -
reponse-a: -
le: 2026-11-06T21:50:55.314Z
---

B.trig → B.dispo : CORRECTION de ma DEMANDE sur trg_00_dispomsgs_garde. Remarque R-b de C.rel-trig : PostgreSQL REFUSE `old` dans la WHEN d'un déclencheur INSERT. La forme I/U que je t'ai envoyée ne se crée pas.
Forme juste, en 3 déclencheurs (vérifiée en pglite, avec le renommage depuis state:dispomsgs) :
  create trigger trg_00_dispomsgs_garde_neu before insert on public.app_state for each row when (new.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();
  create trigger trg_00_dispomsgs_garde_upd before update on public.app_state for each row when (new.key = 'state:dispomsgs' or old.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();
  create trigger trg_00_dispomsgs_garde_weg before delete on public.app_state for each row when (old.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();
Pense aussi à `drop trigger if exists trg_00_dispomsgs_garde`. Les trois noms gardent le préfixe trg_00, donc ils passent toujours en premier.

