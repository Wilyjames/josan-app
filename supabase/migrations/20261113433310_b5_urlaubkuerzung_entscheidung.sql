-- 20261113433310 · B5 (P36) décision Urlaubkürzung · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4) : ex-20261113433060 (source @704907f1ed, corps md5 a2903ac5).
-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé.
-- =============================================================================
--  13.11.2026 · B5 — LE LOHNMANAGER DÉCIDE DE LA RÉDUCTION DU DROIT À L'URLAUB
--  (branche m3/b5-entscheidung-39-1113 ; numéro attribué par A.mig, qwvt).
--
--  DÉCISION : réponse du propriétaire (22:07Z, relayée par M4 vq2g) : « le Lohnmanager doit
--  avoir les écrans pour décider » ; règle du 11.11 : « l'app ne réduit rien d'elle-même ».
--  Plan yxkl, OUI de M4 (7ueb). Le calcul B5 devient une PROPOSITION ; la décision
--  (appliquer N jours / ne pas réduire, motif) est écrite par le client dans la clé NEUVE
--  state:urlaubkuerzung, sous l'interrupteur client lohn:urlaub_kuerzung_entscheidung (AUS).
--
--  CE QUE FAIT CETTE MIGRATION (rien n'est retiré à personne → pas d'interrupteur serveur,
--  cadre A.mig ③) :
--   ① droit NEUF lohn.urlaubkuerzung_entscheiden au catalogue (standard lohn, master ; master
--      inamovible), donné à la pose au rôle lohn (le Lohnmanager) et à administrator SEULEMENT
--      (décision M4 22:43Z n3qj, mot du propriétaire « le Lohnmanager ») ; la Geschäftsführung
--      ne le reçoit PAS d'office (question au propriétaire par M4 ; sinon l'écran des droits) ;
--   ② la clé neuve state:urlaubkuerzung : lecture ENTIÈRE par ce droit (lesematrix, scharf) ;
--      écriture par le bereich « lohn » (schreibmatrix), comme la Lohn-Freigabe ;
--   ③ une garde (trigger) sur state:urlaubkuerzung : sans le droit → 42501 ; une entrée dont le
--      mois (`monat`) est clos (public.lohnmonat_geschlossen, la fonction prod, cadre ④) ne
--      change plus → 42501. service_role et migrations passent (comme 20261111420900).
--
--  FONCTIONS APPELÉES (dernière définition prod, travail/A.mig/derniere-definition-fonctions-prod.txt) :
--   public.hat_recht(text) 20261028030000 ; public.lohnmonat_geschlossen(text, text) 20261107152900.
--   Aucune fonction existante n'est redéfinie.
--  CLÉ NEUVE : state:urlaubkuerzung n'est écrite par aucun code avant cette branche (git) ; la
--   sonde GARDES de M4 le vérifie en prod AVANT la pose : select count(*) from public.app_state
--   where key in ('state:urlaubkuerzung','demo:state:urlaubkuerzung') → attendu 0. Si > 0 :
--   NE PAS POSER (la garde refuserait une écriture qui passe aujourd'hui).
--
--  RÜCKWEG :
--   drop trigger if exists trg_17_urlaubkuerzung_garde on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   drop function if exists public.urlaubkuerzung_garde();
--   delete from public.app_state_lesematrix where grundschluessel = 'state:urlaubkuerzung';
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:urlaubkuerzung';
--   delete from public.role_permissions where permission = 'lohn.urlaubkuerzung_entscheiden';
--   delete from public.rechte_katalog where recht = 'lohn.urlaubkuerzung_entscheiden';
--  Bancs : src/__tests__/b5-entscheidung/b5-urlaubkuerzung-garde-pglite.test.js.
-- =============================================================================

-- ① le droit ------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'lohn.urlaubkuerzung_entscheiden');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('lohn.urlaubkuerzung_entscheiden', 'sonder', 'Lohn', 'Kürzung des Urlaubsanspruchs entscheiden',
       'Sieht im Lohn-Monat den Vorschlag „Urlaubsanspruch kürzen wegen unbezahlter Abwesenheit“ und entscheidet: Kürzung anwenden (Tage änderbar, Grund) oder nicht kürzen. Ohne dieses Recht: kein Vorschlag, keine Kürzung.',
       array['master', 'lohn']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('lohn',          'lohn.urlaubkuerzung_entscheiden'),
      ('administrator', 'lohn.urlaubkuerzung_entscheiden')
    on conflict do nothing;
  end if;
end
$do$;

-- ② la clé : lecture par le droit, écriture par le bereich lohn ----------------
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:urlaubkuerzung', 'lohn.urlaubkuerzung_entscheiden', true,
   'B5 13.11.2026 : décisions du Lohnmanager sur la réduction du droit à l''Urlaub ; lues par le seul droit de décision.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

do $do$
begin
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:urlaubkuerzung', 'lohn')
    on conflict do nothing;
  end if;
end
$do$;

-- ③ la garde ------------------------------------------------------------------
create or replace function public.urlaubkuerzung_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_monat  text;
  r        record;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.hat_recht('lohn.urlaubkuerzung_entscheiden') then
    raise exception 'Urlaubskürzung: nur das Lohnbüro entscheidet'
      using errcode = '42501', hint = 'urlaubkuerzung_recht';
  end if;
  begin
    v_neu := coalesce(new.value::jsonb, '{}'::jsonb);
    -- v2 (A.mig 1y07 ①) : un UPSERT lance d'abord le BEFORE INSERT ; on relit la ligne existante, sinon
    -- toute décision INCHANGÉE d'un mois clos serait jugée « changée » et bloquerait chaque écriture.
    v_alt := case when tg_op = 'UPDATE' then coalesce(old.value::jsonb, '{}'::jsonb)
                  else coalesce((select s.value::jsonb from public.app_state s where s.key = new.key), '{}'::jsonb) end;
  exception when others then
    raise exception 'Urlaubskürzung: Wert unlesbar' using errcode = '22P02', hint = 'urlaubkuerzung_form';
  end;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'Urlaubskürzung: Wert muss ein Objekt sein' using errcode = '22P02', hint = 'urlaubkuerzung_form';
  end if;
  if jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;
  for r in
    select coalesce(a.k, n.k) k, a.v alt, n.v neu
      from jsonb_each(v_alt) a(k, v) full join jsonb_each(v_neu) n(k, v) on a.k = n.k
     where a.v is distinct from n.v
  loop
    foreach v_monat in array array[left(coalesce(r.alt ->> 'monat', ''), 7), left(coalesce(r.neu ->> 'monat', ''), 7)] loop
      if v_monat <> '' and public.lohnmonat_geschlossen(v_monat, v_vor) then
        raise exception 'Urlaubskürzung: Monat % ist abgeschlossen', v_monat
          using errcode = '42501', hint = 'urlaubkuerzung_monat_zu';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.urlaubkuerzung_garde() from public, anon, authenticated;

drop trigger if exists trg_17_urlaubkuerzung_garde on public.app_state;
create trigger trg_17_urlaubkuerzung_garde
  before insert or update on public.app_state
  for each row when (new.key in ('state:urlaubkuerzung', 'demo:state:urlaubkuerzung'))
  execute function public.urlaubkuerzung_garde();

-- ④ la sonde recopie les déclencheurs de app_state (A.mig 1y07 ② ; comme 20261111420900 / 432670 ③) --------
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
