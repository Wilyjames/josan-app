-- Inverse de 20261223143000 : les corps de 140000 et 142000. À jouer AVANT l'inverse de 142000. Les tables, leur contenu et la colonne frist_ab restent.
-- Les dossiers déjà fermés ne se rouvrent pas ici : select public.zwilling_alte_dossiers_zurueck(); AVANT ce fichier.
-- Les cloches retirées gardent leur raison (daten.zurueck_grund = 'info_abgelegt').
do $zu$
begin
  if to_regprocedure('public.zwilling_stau_aufraeumen_basis(timestamptz)') is not null then
    drop function public.zwilling_stau_aufraeumen(timestamptz);
    alter function public.zwilling_stau_aufraeumen_basis(timestamptz) rename to zwilling_stau_aufraeumen;
  end if;
end
$zu$;
drop function if exists public.zwilling_auftrag_frist(timestamptz);
drop function if exists public.zwilling_meldungen_ablegen(timestamptz);
drop function if exists public.zwilling_alte_dossiers_schliessen(boolean);
drop function if exists public.zwilling_alte_dossiers_zurueck();
create or replace function public.zwilling_auftraege_gesehen(p_schluessel text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_g int;
  n_z int;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce(cardinality(p_schluessel), 0) > 1000 then raise exception 'Zu viele Schlüssel' using errcode = '22023'; end if;
  insert into public.zwilling_auftrag_sicht as s (auftrag_id)
    select a.id from public.zwilling_auftraege a
     where a.schluessel = any (p_schluessel)
       and (a.status in ('vorschlag', 'wartet_ja') or (a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu'))
     order by a.id
  on conflict (auftrag_id) do update set zuletzt_am = now() where s.zuletzt_am < now() - interval '1 hour';
  get diagnostics n_g = row_count;
  -- le fait est revenu : l'ordre retiré par le serveur (jamais par une personne) attend de nouveau
  update public.zwilling_auftraege a set status = case a.stufe when 2 then 'vorschlag' else 'wartet_ja' end, entschieden_am = null, grund = null, ergebnis = null
   where a.schluessel = any (p_schluessel) and a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu' and a.stufe in (2, 3);
  get diagnostics n_z = row_count;
  return jsonb_build_object('gesehen', n_g, 'zurueck', n_z);
end;
$$;
