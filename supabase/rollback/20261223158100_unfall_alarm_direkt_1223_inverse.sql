-- Inverse de 20261223158100 (après l'inverse de 158200, qui se sert de zwilling_vertreter_konten). Les cloches déjà parties restent.
do $zu$
begin
  if to_regclass('public.arbeitsunfaelle') is not null then drop trigger if exists trg_unfall_alarm_1223 on public.arbeitsunfaelle; end if;
end
$zu$;
drop function if exists public.zwilling_unfall_alarm();
drop function if exists public.zwilling_vertreter_konten(text, date);
