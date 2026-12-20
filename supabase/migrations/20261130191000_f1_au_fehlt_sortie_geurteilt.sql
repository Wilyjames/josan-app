-- =============================================================================
-- M3 vague 3 · F1 point 1 (30.11.2026) · C21 — LA SORTIE DU TICK « AU FEHLT » NE RETIRE QUE CE QUE LE SERVEUR A JUGÉ.
-- =============================================================================
-- DÉFAUT (réserve 5.3 de l'état des circuits, dormant : clé absente, aucun job) : public.au_fehlt_server_ticken
--  (20261130170000) saute, dans son soll, un Antrag dont « von » ou « bis » n'a pas la forme AAAA-MM-JJ (l.95 : « le
--  navigateur seul en juge ») ; mais sa SORTIE (l.212-218) retire TOUTE cloche « au-fehlt:% » absente du soll. Le
--  navigateur, lui, lit aussi la date allemande (JJ.MM.AAAA, berlinTag/revDate) et pose « au-fehlt:<id>:<étage> » :
--  le tick du serveur la retirait à chaque passage, et sous glocke:keine_auferstehung_1064 (AN en prod) une ligne
--  retirée au contenu identique n'est plus réécrite : la relance disparaissait pour de bon.
-- CORRECTIF PUR (aucun interrupteur nouveau ; la clé abwesenheit:au_fehlt_server_1130 garde la fonction inerte tant
--  qu'elle est absente) :
--  ① public._au_fehlt_ungeurteilt(p_antraege jsonb) — NEUVE, pure : les préfixes « au-fehlt:<id>: » des Anträge que
--    _au_fehlt_soll SAUTE faute de date lisible. Mêmes filtres que _au_fehlt_soll (20261130170000 l.76-95), dans le
--    même ordre : typ krank, status genehmigt, deletedAt faux, sans AU, id non vide, von non vide ; puis von ou bis
--    hors forme. Tout autre Antrag est JUGÉ (cloche due ou non due), et sa sortie reste celle de 170000 ;
--  ② public.au_fehlt_server_ticken — create or replace, CORPS DE DÉPART = CORPS PROD (md5 prosrc 0b1feae9, lu en
--    prod le 30.11 ; = 20261130170000). Seuls changements : la sortie exclut les cloches dont quelle_id commence par
--    un de ces préfixes, et le compte rendu ajoute « ungeurteilt ». Pose, textes, ids, destinataires : inchangés.
--  Un Antrag absent de state:antraege, AU reçue, retiré, clos, étage franchi : toujours retiré (jugé).
-- EFFET PROD À LA POSE : aucun. La clé read_from « abwesenheit:au_fehlt_server_1130 » est absente (AUS) et aucun job
--  ne tourne : la fonction rend { lauf: "aus" } sans rien lire. Ce correctif doit être posé AVANT l'allumage et le
--  job au-fehlt-server (m9/au-fehlt-cron, 20261130170100), qui ne touchent pas la fonction.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke public, anon, authenticated ; grant
--  service_role). Aucun DELETE, aucun DROP, aucune table. Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261130191000_f1_au_fehlt_sortie_geurteilt_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Banc : src/__tests__/v3-f1/au-fehlt-sortie-geurteilt-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① CE QUE LE SERVEUR N'A PAS JUGÉ (pur)
-- ------------------------------------------------------------
create or replace function public._au_fehlt_ungeurteilt(p_antraege jsonb)
returns table (o_praefix text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a        jsonb;
  v_von_t  text;
  v_bis_t  text;
  v_von    date;
  v_bis    date;
begin
  if jsonb_typeof(p_antraege) <> 'array' then return; end if;
  for a in select x from jsonb_array_elements(p_antraege) x where jsonb_typeof(x) = 'object' loop
    -- les filtres de _au_fehlt_soll (20261130170000 l.77-87), mot pour mot : ce qu'ils écartent est jugé « pas dû »
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    if not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then continue; end if;
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    v_von_t := case when jsonb_typeof(a -> 'von') = 'string' then left(a ->> 'von', 10) end;
    if coalesce(v_von_t, '') = '' then continue; end if;
    v_bis_t := case when jsonb_typeof(a -> 'bis') = 'string' and a ->> 'bis' <> '' then left(a ->> 'bis', 10) else v_von_t end;
    v_von := null; v_bis := null;
    begin
      if v_von_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_von_t::date, 'YYYY-MM-DD') = v_von_t then v_von := v_von_t::date; end if;
      if v_bis_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_bis_t::date, 'YYYY-MM-DD') = v_bis_t then v_bis := v_bis_t::date; end if;
    exception when others then v_von := null; v_bis := null;
    end;
    -- ce que _au_fehlt_soll saute (l.95) : le serveur n'en juge pas, sa sortie n'y touche pas
    if v_von is null or v_bis is null then
      o_praefix := 'au-fehlt:' || (a ->> 'id') || ':';
      return next;
    end if;
  end loop;
end $$;
revoke execute on function public._au_fehlt_ungeurteilt(jsonb) from public, anon, authenticated;
grant execute on function public._au_fehlt_ungeurteilt(jsonb) to service_role;

-- ------------------------------------------------------------
-- ② LE TICK (corps prod 0b1feae9 + la sortie restreinte)
-- ------------------------------------------------------------
create or replace function public.au_fehlt_server_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_an      boolean;
  v_antr    jsonb;
  v_sd      jsonb;
  v_ma      jsonb;
  m         record;
  e         uuid;
  v_n       int;
  v_soll    text[] := '{}';
  v_zahl    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_weg     int := 0;
  v_vor     int;
  v_offen   text[] := '{}';   -- F1 (191000) : les préfixes « au-fehlt:<id>: » des Anträge que le serveur n'a pas pu juger
  v_alt     text := coalesce(current_setting('josan.intern', true), '');
begin
  -- l'interrupteur (AUS = rien, ni lu ni écrit)
  v_an := coalesce((select c.value ->> 'abwesenheit:au_fehlt_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  if not v_an then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  -- les sources, comme le navigateur : vide ou illisible = rien n'est jugé (ni posé, ni retiré)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_antr
      from public.app_state a where a.key = 'state:antraege';
  exception when others then v_antr := null;
  end;
  begin
    select regexp_replace(s.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_sd
      from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_ma := case when jsonb_typeof(v_sd) = 'object' and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' end;
  if jsonb_typeof(v_antr) is distinct from 'array' or jsonb_array_length(v_antr) = 0
     or v_ma is null or jsonb_array_length(v_ma) = 0 then
    return jsonb_build_object('lauf', 'ohne_quelle');
  end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._au_fehlt_soll(v_antr, v_ma, p_jetzt) loop
    v_zahl := v_zahl + 1;
    v_soll := v_soll || m.o_quelle;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      select count(*) into v_vor from public.notifications x where x.empfaenger_id = e and x.quelle_id = m.o_quelle;
      perform public.notification_upsert(e, 'au_fehlt', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text,
                                         m.o_ziel, m.o_quelle, null, false);
      if v_vor = 0 then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- LA SORTIE (raeumeAuf, n°266) : ce qui n'est plus dans le soll se retire, jamais un DELETE.
  -- F1 (191000) : SAUF les cloches d'un Antrag que le serveur n'a pas jugé (date hors forme AAAA-MM-JJ) : le
  -- navigateur seul en juge, il les pose et les retire ; le serveur n'y touche pas.
  select coalesce(array_agg(u.o_praefix), '{}') into v_offen from public._au_fehlt_ungeurteilt(v_antr) u;
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'au_fehlt'
     and n.quelle_id like 'au-fehlt:%'
     and n.zurueckgezogen_am is null
     and not (n.quelle_id = any (v_soll))
     and not exists (select 1 from unnest(v_offen) p(x) where starts_with(n.quelle_id, left(p.x, 160)));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_zahl, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg, 'ungeurteilt', cardinality(v_offen));
end $$;
comment on function public.au_fehlt_server_ticken(timestamptz, boolean) is
  'M9 L5-v2 (30.11.2026) : les relances « AU fehlt » (3/7/14 jours, escalade Verwaltung + Lohn) posées par le serveur, mêmes ids et textes que le navigateur (abwesenheit/logic.js auMahnungen), par notification_upsert ; retire celles qui ne sont plus dues, sauf celles d''un Antrag que le serveur n''a pas jugé (date hors forme : F1, 20261130191000). Sous read_from["abwesenheit:au_fehlt_server_1130"] = "an".';
revoke execute on function public.au_fehlt_server_ticken(timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.au_fehlt_server_ticken(timestamptz, boolean) to service_role;
