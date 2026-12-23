-- UMKEHR von 20261223149100 : dieselben Stellen zurück, dann die Leseregel und die Funktion weg. Wiederholbar.
do $do$ begin if to_regclass('public.ln_mail_einstellungen') is not null then drop policy if exists ln_mail_einstellungen_planspiel on public.ln_mail_einstellungen; end if; end $do$;
do $do$
declare
  z record; o oid; n int; d text;
begin
  for z in select * from (values
    ('tagesbericht_ablaeufe_lesen', $a$if public.tagesbericht_ablauf_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.tagesbericht_ablauf_konto() <> 'leitung' then$a$),
    ('tagesbericht_konten_namen', $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.tagesbericht_konto() <> 'leitung' then$a$),
    ('tagesbericht_stamm_lesen', $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.tagesbericht_konto() <> 'leitung' then$a$),
    ('tagesbericht_team', $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.tagesbericht_konto() <> 'leitung' then$a$),
    ('tagesbericht_vertretungsplan', $a$if public.tagesbericht_vertretung_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.tagesbericht_vertretung_konto() <> 'leitung' then$a$),
    ('tagesbericht_stand', $a$if not (public.tagesbericht_an() and public.tagesbericht_erinnerung_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.tagesbericht_erinnerung_konto(); end if;$a$, $a$perform public.tagesbericht_erinnerung_konto();$a$),
    ('netz_profil_verteilung_lesen', $a$v_wer uuid := case when public.netz_profil_verteilung_an() and public.tagesbericht_ablauf_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_profil_verteilung_leitung() end;$a$, $a$v_wer uuid := public.netz_profil_verteilung_leitung();$a$),
    ('netz_schritt_ende_lesen', $a$if not (public.netz_motor_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.netz_motor_leitung(); end if;$a$, $a$perform public.netz_motor_leitung();$a$),
    ('netz_leitung_lesen', $a$v_wer uuid := case when public.netz_leitung_entscheid_an() and public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_leitung_wer() end;$a$, $a$v_wer uuid := public.netz_leitung_wer();$a$),
    ('netz_messung', $a$or (public.tagesbericht_ablauf_konto() is distinct from 'leitung' and not public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then$a$),
    ('zwilling_dossier_lesen', $a$if not (public.zwilling_concept_reste_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.zwilling_concept_reste_garde(); end if;$a$, $a$perform public.zwilling_concept_reste_garde();$a$),
    ('planspiel_regler_zahlen', $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$),
    ('planspiel_signale_zahlen', $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$),
    ('planspiel_gedaechtnis_zahlen', $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$),
    ('zwilling_frist_wirkung', $a$if not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$if not public.zwilling_darf_regeln(ich) then$a$),
    ('planspiel_fassung_fakten', $a$not in ('chefin', 'master') and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$not in ('chefin', 'master') then$a$),
    ('planspiel_motoren_lesen_1223', $a$if public.zwilling_regler_leitung(ich) is null and not public.planspiel_alles_lesen() /* 149100 */ then$a$, $a$if public.zwilling_regler_leitung(ich) is null then$a$),
    ('v2_erinnerungen_zurueckgezogen', $a$or (public.zwilling_regler_leitung(auth.uid()) is null and not public.planspiel_alles_lesen()) /* 149100 */ then$a$, $a$or public.zwilling_regler_leitung(auth.uid()) is null then$a$),
    ('planspiel_kom_lesen', $a$v_leitung := public.zwilling_regler_leitung(ich) is not null or public.planspiel_alles_lesen() /* 149100 */;$a$, $a$v_leitung := public.zwilling_regler_leitung(ich) is not null;$a$),
    ('n3_ereignis_starts_lesen', $a$and (p.drole in ('chefin', 'master', 'einsatzleiter') or public.planspiel_alles_lesen()) /* 149100 */)$a$, $a$and p.drole in ('chefin', 'master', 'einsatzleiter'))$a$)
  ) t(fn, alt, neu) loop
    select count(*), min(p.oid::bigint)::oid into n, o from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = z.fn;
    if n = 0 then continue; end if;
    if n > 1 then raise exception 'Planspiel alles lesen : % gibt es %-mal ; nichts geändert', z.fn, n; end if;
    d := pg_catalog.pg_get_functiondef(o);
    if position('/* 149100 */' in d) = 0 then continue; end if;   -- schon zurück
    if (length(d) - length(replace(d, z.alt, ''))) / length(z.alt) <> 1 then
      raise exception 'Planspiel alles lesen : in % steht die Wache nicht wie erwartet ; nichts geändert', z.fn;
    end if;
    execute replace(d, z.alt, z.neu);
  end loop;
end
$do$;
drop function if exists public.planspiel_alles_lesen();
