-- INVERSE de 20261217201600 (C8 K4) : la liste vide de K2 et le profil mitarbeiter, seulement depuis les valeurs posées.
do $tbbuero$
begin
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set profile = '{}'::text[]
     where p.typ = 'tagesbericht_erinnerung' and p.profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm', 'lohn']::text[];
  end if;
  if to_regclass('public.jumeau_katalog_1216') is not null then
    update public.jumeau_katalog_1216 as k set profil = 'mitarbeiter', auch = '{}'::text[]
     where k.ablauf_id = 'd2_tagesbericht_tagesbericht_schreiben' and k.nr between 1 and 6
       and k.profil = 'teamleiter' and k.auch = array['master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm']::text[];
  end if;
end
$tbbuero$;
