-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-18 (U1, audit docs/AUDIT-1113/sql.md) :
-- uk_fristen_glocken ne retire plus une cloche écrite par un MA.
--
-- Constat : à l'émission, une cloche dont l'expéditeur actuel est un MA est laissée telle
-- quelle (« E1 ② : bleibt stehen ») ; mais le nettoyage final (raeumeAuf) la retirait par
-- quelle_id sans regarder l'expéditeur : la règle « elle reste » ne tenait qu'à moitié.
-- Choix : la cohérence avec E1 ② — la cloche d'un MA reste, au retrait comme à l'émission.
-- (La remarque annexe de l'audit, la cloche d'un destinataire qui a perdu le profil, est
-- hors de ce fichier : elle ne part que si sa quelle_id n'est plus due, inchangé.)
--
-- SOURCE, NOMMÉE : 20261105010200_audit_e3_unterkunft_fristen_glocken.sql l.290 (seule
-- définition). Corps identique sauf une condition du retrait. Aucun droit touché.
-- Rejouable : create or replace.
-- ROLLBACK : rejouer uk_fristen_glocken de 20261105010200.
-- =============================================================================

create or replace function public.uk_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  s record; v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_n int;
  v_soll text[] := '{}'; v_vor int;
  c_ziel constant jsonb := '{"view": "unterkunft"}';
begin
  if coalesce((select c.value ->> 'unterkunft:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    perform 1 from public.uk_fristen_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  perform set_config('josan.intern', 'on', true);
  for s in select * from public.uk_fristen_soll(p_heute) loop
    v_soll := v_soll || nullif(left(btrim(s.quelle_id), 160), '');
    v_vor := v_geschr;
    v_n := 0;
    for v_emp in select public.glocke_empfaenger(s.an) loop
      v_n := v_n + 1;
      select x.absender_id into v_besitzer from public.notifications x
       where x.empfaenger_id = v_emp and x.quelle_id = nullif(left(btrim(s.quelle_id), 160), '');
      if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
        v_fremd := v_fremd + 1; continue;                                    -- E1 ② : bleibt stehen
      end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      -- dieselbe Normalform wie glocke_senden (Titel getrimmt, Text/Kennung gekürzt)
      values (v_emp, s.an, left(s.typ, 60), s.prioritaet::public.notification_prioritaet,
              left(coalesce(nullif(btrim(s.titel), ''), 'Benachrichtigung'), 200),
              nullif(left(coalesce(s.text, ''), 2000), ''), c_ziel,
              null, null, nullif(left(btrim(s.quelle_id), 160), ''), null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; else v_unver := v_unver + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- raeumeAuf je Familie : Präfix + Typen, was nicht im Soll steht
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and ((x.quelle_id like 'uk-zahlung:%' and x.typ in ('unterkunft_zahlung_faellig', 'unterkunft_zahlung_ueberfaellig'))
       or (x.quelle_id like 'uk-vertrag:%' and x.typ in ('unterkunft_vertrag_ablauf', 'unterkunft_kuendigungsfrist')))
     and not (x.quelle_id = any (v_soll))
     -- FAUTE-A2-sql-18 (U1, 13.11) : une cloche dont l'expéditeur actuel est un MA « bleibt
     -- stehen » à l'émission (E1 ② ci-dessus) ; elle échappe donc AUSSI au retrait.
     and not exists (select 1 from public.profiles p where p.id = x.absender_id and p.role = 'mitarbeiter');
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', coalesce(array_length(v_soll, 1), 0),
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.uk_fristen_glocken(date) from public, anon, authenticated;
