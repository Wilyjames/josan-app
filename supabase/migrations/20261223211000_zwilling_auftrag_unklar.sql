-- =============================================================================
-- 20261223211000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — UN ORDRE « UNKLAR » : UNE PERSONNE TRANCHE.
-- Quand un appareil s'arrête après avoir réservé (20261223205000), personne ne sait s'il a écrit : l'app marque l'ordre « fehler », ergebnis.fehler = « unklar ».
--   · zwilling_auftrag_unklar_lesen() : ces ordres (50 au plus, le compte vrai), avec leur entwurf (sur quoi) ; sans la paie ;
--   · zwilling_auftrag_unklar_klaeren(p_id, p_wie) : « erledigt » → ausgefuehrt, rien n'est écrit ailleurs ; « noch_einmal » → faellig, libre à réserver
--     comme un ordre neuf (le Stopp est relu à ce moment-là). Un seul des deux gestes gagne ; tout autre état est refusé (22023).
--   · La réponse d'une personne est gardée dans ergebnis.geklaert ('erledigt' ou 'noch_einmal'), et qui et quand dans entschieden_von et entschieden_am.
-- Droits : ceux de zwilling_auftrag_ja (vernetzung_ausfuehrer_an + zwilling_regler_garde). Aucune fonction d'hier redéfinie.
-- Inverse : supabase/rollback/20261223211000_zwilling_auftrag_unklar_inverse.sql
-- =============================================================================
create or replace function public.zwilling_auftrag_unklar_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  return (select jsonb_build_object('anzahl', count(*), 'zeilen', coalesce(jsonb_agg(public.vernetzung_auftrag_zeile(x.a) order by x.nr) filter (where x.nr <= 50), '[]'::jsonb))
    from (select a, row_number() over (order by a.ausgefuehrt_am desc nulls last, a.id) nr from public.zwilling_auftraege a
           where a.status = 'fehler' and a.ergebnis ->> 'fehler' = 'unklar' and not public.zwilling_schirm_lohn(a.ablauf)) x);
end;
$$;

create or replace function public.zwilling_auftrag_unklar_klaeren(p_id uuid, p_wie text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if p_wie is null or p_wie not in ('erledigt', 'noch_einmal') then raise exception 'Unbekannte Antwort' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if a.status <> 'fehler' or a.ergebnis ->> 'fehler' is distinct from 'unklar' then raise exception 'Auftrag ist nicht mehr unklar' using errcode = '22023'; end if;
  update public.zwilling_auftraege set
    status = case p_wie when 'erledigt' then 'ausgefuehrt' else 'faellig' end,
    ergebnis = jsonb_build_object('geklaert', p_wie), entschieden_von = ich, entschieden_am = now(),
    ausgefuehrt_am = case p_wie when 'erledigt' then coalesce(ausgefuehrt_am, now()) end,
    reserviert_marke = null, reserviert_von = null, reserviert_bis = null, reserviert_mal = 0
   where id = p_id returning * into a;
  return public.vernetzung_auftrag_zeile(a);
end;
$$;

revoke all on function public.zwilling_auftrag_unklar_lesen() from public, anon;
revoke all on function public.zwilling_auftrag_unklar_klaeren(uuid, text) from public, anon;
grant execute on function public.zwilling_auftrag_unklar_lesen() to authenticated, service_role;
grant execute on function public.zwilling_auftrag_unklar_klaeren(uuid, text) to authenticated, service_role;
