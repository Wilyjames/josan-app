-- =============================================================================
-- 20261224003200 · Z5 (24.12.2026, gefunden von ABNAHME-3) — EINE GLOCKE ÜBER EINEN MEDIZINISCHEN NACHWEIS NENNT NUR DEM, DER IHN LESEN DARF, PERSON UND NAMEN.
-- VORHER : ist die Verwaltung abwesend, bekam ihre Vertretung (QM) « Dokument läuft ab · {Person} · {Untersuchung} » auf zwei Wegen :
--   ① die Kopie des Servers (zwilling_vertretung_ticken, zwilling:vertretung_lauf_1223) ;
--   ② die Glocke der App selbst, umgeleitet (zwilling:katalog_ueberall_1213, src/modules/zwillingRegler/ueberall.js).
-- NACHHER : beide Wege enden in public.notifications ; dort fragt EIN Auslöser je Empfänger. Ohne das Recht steht da nur « Ein Nachweis läuft ab »,
--   ohne Person, ohne Namen des Nachweises, auch nicht in den Daten. Auch eine App von gestern und der Push auf das Telefon sind damit gedeckt.
-- WER DARF : dokumente.medizinisch.select UND personal.gesundheit_lesen (heute Administrator, Geschäftsführung, Verwaltung). KEIN Recht wird geändert.
-- MEDIZINISCH : die Kategorie des Typs entscheidet (dieselbe Regel wie der Schirm Nachweise : app_state_verwaltung_frei_typen) ; ein unbekanntes Dokument
--   oder ein medizinisches Wort im Text gilt als medizinisch. Führerschein, SiPo-Schein … bleiben beim Namen.
-- UNBERÜHRT : die Person selbst (« ma:… ») liest ihren eigenen Nachweis wie gestern ; wer das Recht hat, liest wortgleich wie gestern ; Empfänger, Zeit, Zahl gleich.
-- BESTAND : schon zugestellte Glocken dieser Art bei Konten ohne das Recht werden einmal ebenso gekürzt (sonst bliebe der Name dort stehen).
--   Keine Zeile gelöscht, nichts neu gesendet ; die ganze Fassung steht weiter bei der Verwaltung.
-- Ohne Schalter. Zweimal spielbar. ZURÜCK : supabase/rollback/20261224003200_nachweis_glocke_ohne_gesundheit_1224_inverse.sql
-- KONTROLLE (erwartet : 1) : select count(*) from pg_trigger where tgname = 'trg_03_nachweis_ohne_gesundheit';
-- BANK : src/__tests__/c2-plafonds-1223/nachweis-glocke-gesundheit-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================

/* Ist das Dokument dieser Glocke medizinisch ? p_quelle : « dok-ablauf:<Dokument>:… » ; bei einer Vertretungskopie die Kennung des Originals. */
create or replace function public.nachweis_glocke_medizinisch_1224(p_typ text, p_quelle text, p_text text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_teile text[] := string_to_array(coalesce(p_quelle, ''), ':');
  v_vw jsonb;
  v_frei text[];
begin
  if public.zwilling_medizin_wort(p_text) then return true; end if;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  exception when others then v_vw := null;
  end;
  v_frei := coalesce(public.app_state_verwaltung_frei_typen(v_vw), '{}'::text[]);
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]'::jsonb end) d
              where jsonb_typeof(d) = 'object' and replace(d ->> 'id', ':', '_') = any (v_teile) and not coalesce((d ->> 'typId') = any (v_frei), false)) then
    return true;
  end if;
  -- ein Ablauf, dessen Dokument niemand kennt : im Zweifel medizinisch
  return p_typ ~ 'ablauf|laeuft_ab'
     and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]'::jsonb end) d
                      where jsonb_typeof(d) = 'object' and replace(d ->> 'id', ':', '_') = any (v_teile));
end;
$$;

create or replace function public.nachweis_glocke_ohne_gesundheit_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  c_satz constant text := 'Ein Nachweis läuft ab';
  v_doku boolean := new.typ ~ '^(eskalation_)?(dokument|nachweis|unterlage)_';
  v_kopie boolean := coalesce(new.quelle_id, '') like 'vertretung:%';
  v_quelle text := new.quelle_id;
  v_text text := concat_ws(' ', new.titel, new.text, new.daten::text);
  v_geheim boolean;
begin
  if new.an like 'ma:%' or new.empfaenger_id is null then return new; end if;   -- die Person selbst : ihr eigener Nachweis
  if public.hat_recht_fuer(new.empfaenger_id, 'dokumente.medizinisch.select') and public.hat_recht_fuer(new.empfaenger_id, 'personal.gesundheit_lesen') then return new; end if;
  begin
    if v_kopie then
      select o.quelle_id into v_quelle from public.notifications o where o.id::text = split_part(new.quelle_id, ':', 3);
    end if;
    v_geheim := case when v_doku then public.nachweis_glocke_medizinisch_1224(new.typ, v_quelle, v_text) else public.zwilling_medizin_wort(v_text) end;
  exception when others then v_geheim := true;   -- im Zweifel ohne Namen ; die Glocke selbst fällt nie aus
  end;
  if not coalesce(v_geheim, true) then return new; end if;
  -- « Eskalation: Dokument läuft ab » nennt schon heute niemanden (20261223540200) : bleibt, wenn kein medizinisches Wort darin steht
  if new.typ like 'eskalation\_%' and not public.zwilling_medizin_wort(v_text) and coalesce(v_quelle, '') not like 'dok-ablauf:%' then return new; end if;
  new.titel := case when v_doku then c_satz else 'Ein geschützter Hinweis' end;
  new.text := case when v_kopie then nullif(split_part(coalesce(new.text, ''), ' · ', 1), '') end;
  if new.text is not null and new.text not like 'In Vertretung für %' then new.text := null; end if;
  new.daten := nullif(coalesce((select jsonb_object_agg(e.key, e.value) from jsonb_each(case when jsonb_typeof(new.daten) = 'object' then new.daten else '{}'::jsonb end) e
                                 where e.key in ('zurueck_grund', 'sichtbar_ab', 'signal_umgeleitet_von')), '{}'::jsonb), '{}'::jsonb);
  if jsonb_typeof(new.ziel) = 'object' then new.ziel := jsonb_strip_nulls(jsonb_build_object('view', new.ziel ->> 'view')); end if;   -- der Schirm ja, der eine Nachweis nein
  return new;
end;
$$;
revoke all on function public.nachweis_glocke_medizinisch_1224(text, text, text) from public, anon, authenticated;
revoke all on function public.nachweis_glocke_ohne_gesundheit_1224() from public, anon, authenticated;
grant execute on function public.nachweis_glocke_medizinisch_1224(text, text, text) to service_role;

-- nach trg_01 (Umleitung) und trg_02 (Eskalation nennt), vor allen anderen
drop trigger if exists trg_03_nachweis_ohne_gesundheit on public.notifications;
create trigger trg_03_nachweis_ohne_gesundheit before insert or update of titel, text, daten, ziel, typ on public.notifications
  for each row when (new.typ ~ '^(eskalation_)?(dokument|nachweis|unterlage)_' or new.quelle_id like 'vertretung:%')
  execute function public.nachweis_glocke_ohne_gesundheit_1224();

-- der Bestand : derselbe Auslöser, einmal, nur bei Konten ohne das Recht
do $bestand$
declare
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_n int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set titel = n.titel
   where (n.typ ~ '^(eskalation_)?(dokument|nachweis|unterlage)_' or n.quelle_id like 'vertretung:%')
     and coalesce(n.an, '') not like 'ma:%' and n.titel <> 'Ein Nachweis läuft ab'
     and not (public.hat_recht_fuer(n.empfaenger_id, 'dokumente.medizinisch.select') and public.hat_recht_fuer(n.empfaenger_id, 'personal.gesundheit_lesen'));
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', v_intern, true);
  raise notice '20261224003200 : % Glocken bei Konten ohne das Recht geprüft', v_n;
end
$bestand$;
