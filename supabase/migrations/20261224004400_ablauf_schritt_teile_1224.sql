-- =============================================================================
-- 20261224004400 · JUMEAU-2 (24.12.2026) — UN PAS PARTAGÉ EN PARTIES A SON FAIT « EIN SCHRITT WARTET ».
-- Suite de 20261224004300 (à poser après elle).
--
-- CONSTAT : 29 des 252 pas des modèles d'Ablauf sont partagés en parties (`teile`, une tâche par partie :
-- `kette:<dossier>:folge_<n>:teil_<k>`). zwilling_netz_spiegeln cherche la tâche `…:folge_<n>` ; elle n'existe pas pour
-- ces pas, donc AUCUN fait n'est posé : le pas n'apparaît dans le « Mein digitaler Zwilling » de personne.
-- (banc : « Material- und PSA-Bestellung », pas 2, parties Materialwirtschaft et Verwaltung : huit Abläufe en cours, six faits.)
-- AUSSI : un pas sans profil (9 des 252) a sa tâche chez le titulaire de la fonction (`besitzerId`) ; son profil devient le
-- titulaire du fait (banc : « Austritt », pas 7, Verwaltung : elle ne le recevait pas).
-- ICI : pour un pas à parties sans tâche `folge_<n>`, la partie encore ouverte la plus pressée tient lieu de tâche (Frist) ;
-- UN fait par pas (jamais un par partie) ; ses titulaires sont les profils des parties encore ouvertes. Toutes les parties
-- faites : plus de fait, comme pour un pas simple. Un pas sans parties : rien ne change.
-- Méthode : trois remplacements contrôlés dans la définition EN VIGUEUR ; motif introuvable ou double : échec, rien n'est changé.
-- Rejouable. Aucune table de paie. Inverse : supabase/rollback/20261224004400_ablauf_schritt_teile_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  a1 constant text := 'v_t := v_tmap -> (''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr);';
  n1 constant text := a1 || '
      -- JUMEAU-2 1224 teile : la partie ouverte la plus pressée tient lieu de tâche
      if v_t is null and jsonb_typeof(v_s -> ''teile'') = ''array'' then
        select t.value into v_t from jsonb_array_elements(v_todos) t(value)
         where jsonb_typeof(t.value) = ''object''
           and left(t.value ->> ''id'', length(''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr || '':teil_'')) = ''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr || '':teil_''
           and coalesce(t.value ->> ''status'', '''') not in (''erledigt'', ''geprueft'', ''storniert'', ''verworfen'')
         order by coalesce(nullif(t.value ->> ''deadline'', ''''), ''9999''), t.value ->> ''id'' limit 1;
      end if;';
  a2 constant text := 'where z.id = v_id and z.inhaber is distinct from x.inh;';
  n2 constant text := 'where z.id = v_id and z.inhaber is distinct from x.inh and jsonb_typeof(v_s -> ''teile'') is distinct from ''array'';
      -- JUMEAU-2 1224 teile : les titulaires d''un pas à parties sont les profils des parties encore ouvertes
      if jsonb_typeof(v_s -> ''teile'') = ''array'' then
        update public.zwilling_fakten z set inhaber = w.inh
          from (select coalesce(array_agg(distinct t.value ->> ''besitzerRolle''), ''{}''::text[]) as inh
                  from jsonb_array_elements(v_todos) t(value)
                 where jsonb_typeof(t.value) = ''object''
                   and left(t.value ->> ''id'', length(''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr)) = ''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr
                   and (t.value ->> ''id'') ~ ('':folge_'' || v_nr || ''(:teil_[0-9]+)?$'')
                   and coalesce(t.value ->> ''status'', '''') not in (''erledigt'', ''geprueft'', ''storniert'', ''verworfen'')
                   and (t.value ->> ''besitzerRolle'') = any (public.zwilling_buero_profile())) w
         where z.id = v_id and z.inhaber is distinct from w.inh;
      end if;';
  a3 constant text := 'coalesce(nullif(v_s ->> ''profil'', ''''), public.zwilling_hp_schritt_profil(v_s ->> ''funktion_id'', v_t))';
  n3 constant text := 'coalesce(nullif(v_s ->> ''profil'', ''''), public.zwilling_hp_schritt_profil(v_s ->> ''funktion_id'', v_t),
                              -- JUMEAU-2 1224 teile : pas sans profil, la tâche est au titulaire de la fonction : son profil
                              (select k.p from unnest(public.zwilling_verteil_profile(case when (v_t ->> ''besitzerId'') ~ ''^[0-9a-fA-F-]{36}$'' then (v_t ->> ''besitzerId'')::uuid end)) k(p)
                                where k.p = any (public.zwilling_buero_profile()) order by 1 limit 1))';
  z1 int; z2 int; z3 int;
begin
  if position('JUMEAU-2 1224 teile' in d) > 0 then return; end if;   -- déjà jouée
  if position('JUMEAU-2 1224 :' in d) = 0 then raise exception 'JUMEAU-2 1224 teile : poser d''abord 20261224004300' using errcode = 'P0001'; end if;
  z1 := (length(d) - length(replace(d, a1, ''))) / length(a1);
  z2 := (length(d) - length(replace(d, a2, ''))) / length(a2);
  z3 := (length(d) - length(replace(d, a3, ''))) / length(a3);
  if z1 <> 1 or z2 <> 1 or z3 <> 1 then raise exception 'JUMEAU-2 1224 teile : zwilling_netz_spiegeln — motifs trouvés %, % et % fois (attendu : 1, 1, 1)', z1, z2, z3 using errcode = 'P0001'; end if;
  execute replace(replace(replace(d, a3, n3), a1, n1), a2, n2);
end
$mig$;
