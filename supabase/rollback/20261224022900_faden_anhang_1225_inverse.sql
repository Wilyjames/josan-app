-- INVERSE de 20261224022900 : les trois fonctions s'en vont. La table garde les pièces déjà envoyées (rien ne s'efface) ; son contrôle d'avant
-- ne revient que si aucune pièce des deux fils neufs n'existe, sinon il refuserait des lignes vraies.
drop function if exists public.team_faden_anhang_lesen(text, text);
drop function if exists public.team_faden_anhang_ablegen(text, text, jsonb);
drop function if exists public.team_faden_anhang_magasin(text);
do $$
begin
  if not exists (select 1 from public.team_gruppen_anhaenge where ort = 'sakra' or ort like 'ma:%') then
    alter table public.team_gruppen_anhaenge drop constraint if exists team_gruppen_anhaenge_ort_check;
    alter table public.team_gruppen_anhaenge add constraint team_gruppen_anhaenge_ort_check
      check (ort ~ '^(dispo|alle|gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$');
  end if;
end $$;
comment on table public.team_gruppen_anhaenge is
  'M1.t-serveur, 11.11.2026 : la pièce jointe d''un message de groupe Team (dispo | alle | gruppe:<uuid>), une par message. '
  'RLS sans policy : seules team_anhang_senden / team_anhaenge_lesen / team_anhang_lesen (security definer) y touchent ; '
  'lecture réservée aux membres du fil, message non retiré. Rien ne s''efface.';
