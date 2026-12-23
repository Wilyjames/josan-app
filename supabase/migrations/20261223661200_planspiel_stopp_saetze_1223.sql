-- =============================================================================
-- 20261223661200 · RECHTE-1223 — wer einen Bereich oder das Netz anhalten darf : der Satz beim Nein nennt beide Profile.
-- Das Anhalten bleibt der Geschäftsführung UND dem Administrator offen (ein Halt ist eine Sicherung) ; wieder starten : nur der Administrator (160000).
-- Kein Recht ändert sich. Schalter planspiel:rechte_1223 AUS : die Sätze von gestern. Voraussetzung : 20261223661000.
-- ZURÜCK : supabase/rollback/20261223661200_planspiel_stopp_saetze_1223_inverse.sql (vor der Umkehr von 160000)
-- =============================================================================
create or replace function public.planspiel_stopp_garde()
returns void language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is not null and public.planspiel_rechte_an() and not public.planspiel_tief_hat(auth.uid())
     and public.zwilling_regler_leitung(auth.uid()) is distinct from 'chefin' then
    raise exception 'Anhalten dürfen nur die Geschäftsführung und der Administrator.' using errcode = '42501';
  end if;
end
$f$;
revoke all on function public.planspiel_stopp_garde() from public, anon, authenticated;

do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('netz_pause_fragt_setzen()', $r$  v_wer := public.netz_steuerung_leitung();$r$, $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz
  v_wer := public.netz_steuerung_leitung();$r$),
    ('zwilling_bereich_stopp_setzen(text,text)', $r$  ich := public.zwilling_regler_garde();$r$, $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz
  ich := public.zwilling_regler_garde();$r$)
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position(r.neu in v_def) > 0 then continue; end if;   -- schon gesetzt
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception 'RECHTE-1223: % hat einen anderen Text als erwartet (% Stellen)', r.name, v_n; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
