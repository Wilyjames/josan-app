-- ---------------------------------------------------------------------------
--  LA TRADUCTION drole → rolle POUR LES TROIS NOUVEAUX — 09.08.2026.
--
--  Suite immédiate de 20260809000000. Les valeurs d'enum existent maintenant ;
--  ce fichier apprend au serveur à les reconnaître, et rattrape les comptes
--  déjà enregistrés avec l'un de ces trois profils — ceux-là portent
--  aujourd'hui `rolle = null`, donc aucun droit serveur.
--
--  Trois noms identiques des deux côtés : contrairement à `master →
--  administrator` ou `lnb → ln_manager`, l'app et la base emploient ici le
--  même mot. La correspondance reste écrite explicitement : une égalité qu'on
--  laisse implicite est une égalité qu'on oublie de maintenir.
-- ---------------------------------------------------------------------------

update public.profiles p
set rolle = v.ziel
from (
  select id,
    case
      when role = 'mitarbeiter' then null::public.rolle
      when drole = 'unterkunft'       then 'unterkunft'::public.rolle
      when drole = 'fahrgemeinschaft' then 'fahrgemeinschaft'::public.rolle
      when drole = 'projektmanager'   then 'projektmanager'::public.rolle
      else null
    end as ziel
  from public.profiles
) v
where v.id = p.id
  and v.ziel is not null
  and p.rolle is distinct from v.ziel;

comment on type public.rolle is
  'Rôles serveur. Doit rester aligné sur DROLE_ORDER / DISPO_ALLOW (src/lib/roles.js) : '
  'un profil ajouté côté app sans valeur ici ne peut PAS être enregistré (HTTP 400) '
  'et n''obtient aucun droit RLS. Ajouté le 09.08.2026 : unterkunft, fahrgemeinschaft, projektmanager.';
