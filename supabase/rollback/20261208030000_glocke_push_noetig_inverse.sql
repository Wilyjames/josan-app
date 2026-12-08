-- =============================================================================
-- INVERSE de 20261208030000_glocke_push_noetig.sql (M3 glocke-push 1208) — JAMAIS JOUÉ D'OFFICE (à la main).
-- GARDE, avant toute écriture :
--  · 55000 tant que read_from["glocke:push_noetig_1208"] = "an" (l'éteindre d'abord : c'est le retour immédiat) ;
--  · 55000 si le corps en place de push_faellige_beanspruchen n'est ni celui que pose 20261208030000
--    (md5 e062571db7241c95323708903df96079) ni celui que cet inverse rend (md5 4573c724f592aa36fa0517a2c2a09ea0, rejouable).
-- Sinon : rend à push_faellige_beanspruchen le corps de 20261107120200 À L'OCTET (prosrc identique), droits réémis à
--  l'identique, puis retire les cinq fonctions du lot. Les lignes déjà closes « nicht_noetig » restent closes (leur
--  heure est passée : la prise ne prend que ce qui a moins de 6 heures) et restent à la cloche. Rejouable.
-- =============================================================================
do $inv$
declare
  v_md5 text;
  v_an boolean;
begin
  begin
    select coalesce((select (c.value::text)::jsonb ->> 'glocke:push_noetig_1208' = 'an'
                       from public.app_config c where c.key = 'read_from'), false) into v_an;
  exception when others then
    v_an := false;
  end;
  if v_an then
    raise exception 'inverse 20261208030000 : la clé glocke:push_noetig_1208 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  if to_regprocedure('public.push_faellige_beanspruchen(integer)') is null then
    raise exception 'inverse 20261208030000 : push_faellige_beanspruchen(int) absente — rien n''est écrit' using errcode = '55000';
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.push_faellige_beanspruchen(integer)');
  if v_md5 not in ('e062571db7241c95323708903df96079', '4573c724f592aa36fa0517a2c2a09ea0') then
    raise exception 'inverse 20261208030000 : push_faellige_beanspruchen ne porte pas la marque du lot (md5 %) — rien n''est écrit', v_md5 using errcode = '55000';
  end if;
  -- le corps de 20261107120200, à l'octet
  execute $ddl$
create or replace function public.push_faellige_beanspruchen(p_limit int default 100)
returns table (
  id uuid, empfaenger_id uuid, typ text, prioritaet text, titel text, inhalt text,
  quelle_id text, stand timestamptz, rest uuid[], nur_abo uuid
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  -- ABW-PUSH-ZUSTELLUNG-01 / X05 MISSING REASON — AVANT DE RECLAMER, DIRE CE
  -- QU ON NE RECLAMERA JAMAIS. Les conditions du `where` ci-dessous ecartent
  -- trois familles d avis en silence : sans empfaenger_id (les deux
  -- deversements du magasin en ecrivent), passe six heures, et sans appareil.
  -- Ils restaient push_gesendet_am NUL et push_ergebnis NUL — c est-a-dire
  -- « a pousser », pour toujours, sans motif.
  --
  -- CE BLOC N AJOUTE QUE DE LA PAROLE : `push_ergebnis` n apparait dans AUCUNE
  -- condition de reclamation, donc rien ne change de ce qui part ou ne part
  -- pas. `push_gesendet_am` reste intouche : la ligne ne se fait pas passer
  -- pour envoyee. Et le garde `push_ergebnis is null` fait que chaque ligne
  -- n est motivee qu une fois.
  --
  -- « verfallen_ohne_geraet » se distingue de « verfallen » a dessein : le
  -- premier est un probleme d INSCRIPTION de l appareil, le second un echec de
  -- LIVRAISON. Les confondre renverrait au mauvais maillon.
  -- notif-bout-en-bout P3 (06.11.2026) : CE QUI EST DÉJÀ RÉGLÉ DANS L'APP
  -- (lu, accusé ou refusé) ne part plus au téléphone. Le motif est dit, la
  -- ligne ne se fait pas passer pour envoyée (push_gesendet_am reste nul).
  -- Une réémission CHANGÉE remet gelesen_am et push_ergebnis à nul
  -- (glocke_senden, on conflict) : elle repart normalement.
  update public.notifications n
     set push_ergebnis = 'erledigt_vor_push'
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and ((n.gelesen_am is not null and n.prioritaet::text <> 'kritisch')
          or n.bestaetigt_am is not null or n.abgelehnt_am is not null);

  update public.notifications n
     set push_ergebnis = case
           when n.empfaenger_id is null then 'kein_empfaenger'
           when not exists (select 1 from public.push_subscriptions s
                             where s.profile_id = n.empfaenger_id) then 'verfallen_ohne_geraet'
           else 'verfallen' end
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and (n.empfaenger_id is null or coalesce(n.sichtbar_ab, n.created_at) <= now() - interval '6 hours');

  return query
  with k as (
    select n.id
      from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and (n.gelesen_am is null or n.prioritaet::text = 'kritisch')
       and n.bestaetigt_am is null
       and n.abgelehnt_am is null
       and n.zurueckgezogen_am is null
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
       and coalesce(n.sichtbar_ab, n.created_at) > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
     order by coalesce(n.sichtbar_ab, n.created_at)
     limit greatest(1, least(coalesce(p_limit, 100), 200))
     for update of n skip locked
  )
  update public.notifications n
     set push_beansprucht_bis = now() + interval '3 minutes'
    from k
   where n.id = k.id
  -- droits-fuites (06.11, règle C/B) : le masque médical (glocke_med_verdeckt,
  -- 20261106120500) se juge à la LECTURE, par session ; la prise tourne en
  -- service_role et ne peut pas le juger pour le destinataire. Une cloche de
  -- PIÈCE ne sort donc jamais en clair au téléphone : titre et texte
  -- génériques, le détail se lit dans l'app, derrière le masque. Le critère
  -- est le MIROIR EXACT de public.glocke_ist_stueck (120500), recopié ici
  -- parce que cette migration doit aussi tourner sans elle.
  returning n.id, n.empfaenger_id, n.typ, n.prioritaet::text,
            case when coalesce(n.typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')
                   or coalesce(n.quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'
                   or coalesce(n.quelle_id, '') like 'dokument-zurueck-%'
                 then 'Dokument-Hinweis' else n.titel end,
            case when coalesce(n.typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')
                   or coalesce(n.quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'
                   or coalesce(n.quelle_id, '') like 'dokument-zurueck-%'
                 then 'Details in der App.' else n.text end,
            n.quelle_id,
            n.created_at, n.push_rest,
            case when n.typ = 'push_probe' then (n.ziel ->> 'nur_abo')::uuid end;
end $$
$ddl$;
  execute 'revoke execute on function public.push_faellige_beanspruchen(int) from public, anon, authenticated';
  execute 'grant execute on function public.push_faellige_beanspruchen(int) to service_role';
  drop function if exists public.glocke_push_noetig(uuid, text, text, text, timestamptz);
  drop function if exists public.glocke_konto_noetig(text, text, timestamptz);
  drop function if exists public.glocke_ist_noetig(text, text, text, timestamptz, text);
  drop function if exists public.glocke_noetig_kategorie(text);
  drop function if exists public.glocke_push_noetig_an();
end
$inv$;
