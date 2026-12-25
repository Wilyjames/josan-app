-- =============================================================================
-- 20261224022300 · Z3 (25.12.2026, compte 4) — LE RÉGLEUR : « QUI L'A CHANGÉ » PARTOUT, ET LE NIVEAU AFFICHÉ EST CELUI QUI VAUT.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224022200. Numéro donné par COORD, 25.12.2026.
--   ① zwilling_einstellung_spuren_1225() (022200) lisait trois journaux ; elle lit aussi zwilling_katalog_verlauf (« zeile », « vertretung ») et
--   zwilling_profil_traeger_verlauf : là, seulement COMBIEN de comptes avant et après, jamais lesquels. Même garde, même règle pour le nom. Lecture seule.
--   ② zwilling_autonomie_darf(tâche, niveau) : mesuré au banc avec les clés de production (1 539 tâches), le niveau qu'elle jugeait n'était pas celui que le Regler affiche :
--      messages et décisions sans valeur propre : 1 affiché, 4 jugé ; tâches sans Bereich (« zentral ») : 4 affiché, 2 jugé. Maintenant : le niveau affiché, sous les mêmes plafonds
--      (Stopp, limite de la ligne, 3 pour la planification et la paie tant que personne n'a réglé plus). AUCUN AUTOMATE NE MONTE : la seule fonction qui la lit
--      (zwilling_eine_hand_netz) ne regarde que les tâches rattachées à un modèle d'Ablauf ; pour celles-là la réponse est la même avant et après (banc).
--   ③ zwilling_autonomie_stufen() et sa copie rapide _1222 (la lecture du Regler) : elles gardaient l'ancien plafond de la paie (1, 2) et de l'argent (3), alors que
--      zwilling_autonomie_grenze l'a levé (fix:autonomie_ohne_deckel_1221, 020700, ordre du Chef : « les paramétrer dans tous les modes, même automatique »). Le Regler ne
--      proposait donc pour la paie que le niveau 1. Maintenant la même limite qu'au moment d'écrire. Clé éteinte : comme avant. Aucun niveau n'est changé ici.
-- Aucune valeur, aucun droit, aucune table changés. Rejouable. Le commentaire de la fonction (les greffes posées par 022200) reste.
-- INVERSE : supabase/rollback/20261224022300_regler_spur_und_stufe_1225_inverse.sql (le corps de 022200).
-- CONTRÔLE (true) : select pg_get_functiondef('public.zwilling_einstellung_spuren_1225()'::regprocedure) like '%zwilling_katalog_verlauf%';
-- BANC : src/__tests__/regler-beweis-1225/sofort-spur-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_einstellung_spuren_1225()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_leitung boolean;
  v_aus jsonb;
begin
  ich := public.zwilling_regler_garde();
  v_leitung := public.zwilling_regler_leitung(ich) is not null;
  with alle as (
    (select distinct on (h.art, h.ziel) h.art, h.ziel, h.vorher, h.nachher, h.am, h.von_profil, h.von
       from public.zwilling_regler_verlauf h
      where h.art in ('frist', 'soll') or (h.art = 'autonomie' and h.von is not null)
      order by h.art, h.ziel, h.am desc, h.id desc)
    union all
    (select distinct on (b.schluessel) 'betriebswert', b.schluessel, to_jsonb(b.vorher), to_jsonb(b.nachher), b.am, null::text, b.von
       from public.betriebswerte_verlauf b order by b.schluessel, b.am desc, b.id desc)
    union all
    (select distinct on (s.schluessel) 'wert', s.schluessel, to_jsonb(s.vorher), to_jsonb(s.nachher), s.am, null::text, s.von
       from public.standardwerte_verlauf s order by s.schluessel, s.am desc, s.id desc)
    union all
    (select distinct on (k.art, k.ziel) k.art, k.ziel, k.vorher, k.nachher, k.am, k.von_profil, k.von
       from public.zwilling_katalog_verlauf k
      where k.von is not null
      order by k.art, k.ziel, k.am desc, k.id desc)
    union all
    (select distinct on (t.profil) 'traeger', t.profil, jsonb_build_object('n', jsonb_array_length(coalesce(nullif(t.vorher -> 'konten', 'null'::jsonb), '[]'::jsonb))),
            jsonb_build_object('n', jsonb_array_length(coalesce(nullif(t.nachher -> 'konten', 'null'::jsonb), '[]'::jsonb))), t.am, t.von_profil, t.von
       from public.zwilling_profil_traeger_verlauf t
      order by t.profil, t.am desc, t.id desc)
  )
  select jsonb_agg(jsonb_build_object('art', a.art, 'ziel', a.ziel, 'vorher', a.vorher, 'nachher', a.nachher, 'am', a.am,
           'von_profil', coalesce(a.von_profil, p.drole), 'wer', case when v_leitung and p.id is not null then nullif(btrim(p.name), '') end) order by a.am desc)
    into v_aus
    from alle a left join public.profiles p on p.id = a.von;
  return jsonb_build_object('spuren', coalesce(v_aus, '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_einstellung_spuren_1225() from public, anon;
grant execute on function public.zwilling_einstellung_spuren_1225() to authenticated, service_role;

create or replace function public.zwilling_autonomie_darf(p_id text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $f$
  select case when public.vernetzung_leser_an()
    then public.zwilling_regler_an() and p_noetig between 1 and 4
         and coalesce((select case when v.r ->> 'deckel_quelle' in ('stopp', 'selbst_stopp') or v.r ->> 'quelle' not in ('standard', 'domaene') then (v.r ->> 'wirksam')::int
                                   else least(public.zwilling_autonomie_stufe(p_id), (v.r ->> 'deckel')::int,   -- pas de valeur propre : le niveau que le Regler affiche
                                              case when public.zwilling_planung_an() and public.zwilling_nur_vorschlag(null, p_id, null) and not public.zwilling_auto_gewollt(v.r ->> 'quelle', v.d) then 3 else 5 end) end
                         from (select x.d, public.vernetzung_stufe(null, null, p_id, x.d, null, 0) r
                                 from (select (select d from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']) d
                                                where public.autopilot_bereich(d) = public.zwilling_selbst_bereich(p_id) limit 1) d) x) v), 0) >= p_noetig
    else public.zwilling_regler_an() and p_noetig between 1 and 4 and coalesce(public.zwilling_autonomie_stufe(p_id), 0) >= p_noetig end;
$f$;

do $do$
declare
  f text; v_def text; r record; v_n int;
begin
  foreach f in array array['public.zwilling_autonomie_stufen()', 'public.zwilling_autonomie_stufen_1222()'] loop
    if to_regprocedure(f) is null then continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(f));
    continue when strpos(v_def, 'v_frei') > 0;   -- schon so
    for r in select * from (values
      (1, $q$declare
  v_tx boolean$q$, $q$declare
  v_frei boolean := public.autonomie_ohne_deckel_tx();   -- 20261224022300
  v_tx boolean$q$),
      (2, $q$when z.modul = 'lohn' then 1$q$, $q$when z.modul = 'lohn' and not v_frei then 1$q$),
      (3, $q$when z.lohnregel then 2$q$, $q$when z.lohnregel and not v_frei then 2$q$),
      (4, $q$when not v_tx and z.domaene = 'geld' then 3$q$, $q$when not v_tx and not v_frei and z.domaene = 'geld' then 3$q$)) x(nr, alt, neu) order by nr loop
      v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
      if v_n <> 1 then raise exception '20261224022300 : Stelle % steht % mal in %, erwartet 1 : nichts geändert', r.nr, v_n, f; end if;
      v_def := replace(v_def, r.alt, r.neu);
    end loop;
    execute v_def;
  end loop;
end $do$;
