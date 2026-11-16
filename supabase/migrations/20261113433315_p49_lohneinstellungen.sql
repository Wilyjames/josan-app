-- 20261113433315 · P49 (train 42) · numéro attribué par A.mig (14.11.2026, ordre M4 11:33Z) ; source : bus travail/M3.paiea39/p49-sql/p49_lohneinstellungen.sql (md5 ae4ed6fb).
-- v2 A.mig (14.11, remarques de paiea39-r, décision M4 13:17Z) : R1 = exception master (précédent 20261106150400 l.106,
--   même fonction public._dispo_dispomsgs_master_weg) dans la garde, avec un banc de restauration ; R2 (simplification
--   permise) non prise : le résultat reste identique ; RÜCKWEG SANS DELETE (règle dure).
-- v3 A.mig (14.11, R3 de paiea39-r, décision M4 14:52Z) : RESSERRÉ. Le master réel n'est dispensé QUE de la règle
--   « ajout seul » (il peut retirer ou changer des versions : restauration). La forme (liste ; chaque version touchée :
--   schluessel, gueltigAb, grund) et le mois clos (aucune version touchée — neuve, changée OU retirée — dont un mois
--   entre gueltigAb et le mois courant est clos) le gardent comme tout le monde.
-- v4 A.mig (14.11, relecture a2-droits 15:14Z, M4) : le RENOMMAGE de la ligne contournait la garde (trg_17 ne
--   regardait que new.key). Modèle 20261106150400 : déclencheur UPDATE « new.key … or old.key … », déclencheur
--   INSERT séparé (trg_17_lohneinstellungen_garde_neu : OLD n'existe pas pour un INSERT) ; dans la fonction,
--   old.key distinct de new.key → 42501 (hint lohneinstellungen_schluessel), pour TOUS sauf service_role/migrations,
--   master compris. 0 DELETE.
-- =============================================================================
--  14.11.2026 · P1 P49 (train 42, couloir LE-b, M3.paiea39) — LOHN-EINSTELLUNGEN : LE DROIT, LA CLÉ, LA GARDE
--  Numéro : à choisir par A.mig / M4 (bloc 4333xx paie). Ce fichier n'est PAS posé par la fenêtre.
--
--  DÉCISIONS : PLAN-DE-TRAVAIL P49 « Modifiable par le Lohnmanager seul » ; QCM du propriétaire 14.11
--  (3.2 Stichtage : Lohnmanager seul, confirmation + Verlauf ; 3.7 chaque réglage expliqué).
--  Le client (src/modules/lohn/einstellungen, branche m3/t42-le-b-1114) écrit les versions datées
--  dans la clé NEUVE state:lohneinstellungen, sous l'interrupteur client lohn:einstellungen (AUS).
--
--  CE QUE FAIT CETTE MIGRATION (rien n'est retiré à personne → pas d'interrupteur serveur) :
--   ① droit NEUF lohn.einstellungen_pflegen au catalogue (standard master, lohn ; master inamovible),
--      donné à la pose au rôle lohn (le Lohnmanager) et à administrator SEULEMENT ;
--   ② la clé neuve state:lohneinstellungen : lecture ENTIÈRE par lohn.select (le calcul de paie la
--      lira, comme la Lohn-Freigabe ; pas de donnée de personne dedans), écriture par le bereich lohn ;
--   ③ une garde (trigger) sur state:lohneinstellungen :
--      - sans lohn.einstellungen_pflegen → 42501 (hint lohneinstellungen_recht) ;
--      - la valeur est une LISTE de versions ; AJOUT SEUL : les versions déjà là restent identiques,
--        dans le même ordre (hint lohneinstellungen_nur_anfuegen) ;
--      - chaque version neuve : schluessel, gueltigAb (JJJJ-MM) et grund non vides
--        (hint lohneinstellungen_form) ; aucun mois clos entre gueltigAb et le mois courant
--        (public.lohnmonat_geschlossen, la fonction prod ; hint lohneinstellungen_monat_zu).
--      service_role et migrations passent.
--
--  FONCTIONS APPELÉES (dernière définition prod) : public.hat_recht(text) 20261028030000 ;
--   public.lohnmonat_geschlossen(text, text) 20261107152900. Aucune fonction existante n'est redéfinie.
--  CLÉ NEUVE : state:lohneinstellungen n'est écrite par aucun code avant la branche (git). Sonde avant
--   la pose : select count(*) from public.app_state where key in ('state:lohneinstellungen',
--   'demo:state:lohneinstellungen') → attendu 0. Si > 0 : NE PAS POSER.
--
--  RÜCKWEG :
--   drop trigger if exists trg_17_lohneinstellungen_garde on public.app_state;
--   drop trigger if exists trg_17_lohneinstellungen_garde_neu on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   drop function if exists public.lohneinstellungen_garde();
--   (v2 : AUCUN DELETE) les lignes de app_state_lesematrix / app_state_schreibmatrix de state:lohneinstellungen et la
--   ligne du catalogue RESTENT (inertes sans écrivain) ; le droit lohn.einstellungen_pflegen se retire par l'écran
--   des droits (rechte_setzen, trace au journal). Pas de retour automatique des données.
--  Banc : p49-lohneinstellungen-garde-pglite.test.js (à côté de ce fichier sur le bus).
-- =============================================================================

-- ① le droit ------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'lohn.einstellungen_pflegen');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('lohn.einstellungen_pflegen', 'sonder', 'Lohn', 'Lohn-Einstellungen pflegen',
       'Darf unter Lohn › Einstellungen eine neue Version einer Lohn-Einstellung anlegen (gültig ab einem Monat, mit Grund und Bestätigung). Alte Versionen bleiben, ein geschlossener Monat wird nie geändert. Ohne dieses Recht: nur lesen.',
       array['master', 'lohn']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('lohn',          'lohn.einstellungen_pflegen'),
      ('administrator', 'lohn.einstellungen_pflegen')
    on conflict do nothing;
  end if;
end
$do$;

-- ② la clé : lecture par lohn.select, écriture par le bereich lohn ----------
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohneinstellungen', 'lohn.select', true,
   'P49 14.11.2026 : versions datées des Lohn-Einstellungen (aucune donnée de personne) ; lues par qui lit la paie.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

do $do$
begin
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:lohneinstellungen', 'lohn')
    on conflict do nothing;
  end if;
end
$do$;

-- ③ la garde ------------------------------------------------------------------
create or replace function public.lohneinstellungen_garde()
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
  v_n_alt  int;
  v_k      int;
  v_meister boolean := false;
  v_v      jsonb;
  v_ab     text;
  v_m      date;
  v_heute  date := date_trunc('month', (now() at time zone 'Europe/Berlin'))::date;
  i        int;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  -- v4 : la ligne ne change jamais de clé (ni vers, ni depuis state:lohneinstellungen) — master compris
  if tg_op = 'UPDATE' and old.key is distinct from new.key then
    raise exception 'Lohn-Einstellungen: der Schlüssel der Zeile wird nie geändert'
      using errcode = '42501', hint = 'lohneinstellungen_schluessel';
  end if;
  -- R1 (v2) : l'exception master de 20261106150400 (l.106) — le master ACTIF et RÉEL (pas de compte de test) écrit la
  -- ligne entière : restauration (backup.js), reset. Personne d'autre ; anon jamais.
  -- v3 (R3) : cette exception ne lève QUE la règle « ajout seul » ; forme et mois clos restent gardés.
  v_meister := coalesce(v_claims::jsonb ->> 'role', '') = 'authenticated' and public._dispo_dispomsgs_master_weg();
  if not v_meister and not public.hat_recht('lohn.einstellungen_pflegen') then
    raise exception 'Lohn-Einstellungen: nur der Lohnmanager pflegt sie'
      using errcode = '42501', hint = 'lohneinstellungen_recht';
  end if;
  begin
    v_neu := coalesce(new.value::jsonb, '[]'::jsonb);
    -- un UPSERT lance d'abord le BEFORE INSERT : on relit la ligne existante (leçon B5, A.mig 1y07 ①)
    v_alt := case when tg_op = 'UPDATE' then coalesce(old.value::jsonb, '[]'::jsonb)
                  else coalesce((select s.value::jsonb from public.app_state s where s.key = new.key), '[]'::jsonb) end;
  exception when others then
    raise exception 'Lohn-Einstellungen: Wert unlesbar' using errcode = '22P02', hint = 'lohneinstellungen_form';
  end;
  if jsonb_typeof(v_neu) <> 'array' then
    raise exception 'Lohn-Einstellungen: Wert muss eine Liste sein' using errcode = '22P02', hint = 'lohneinstellungen_form';
  end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  v_n_alt := jsonb_array_length(v_alt);
  if v_meister then
    -- v3 : premier rang où la liste change ; tout ce qui suit (neuf, changé ou retiré) est « touché »
    v_k := 0;
    while v_k < least(v_n_alt, jsonb_array_length(v_neu)) and (v_neu -> v_k) is not distinct from (v_alt -> v_k) loop
      v_k := v_k + 1;
    end loop;
  elsif jsonb_array_length(v_neu) < v_n_alt then
    raise exception 'Lohn-Einstellungen: Versionen werden nie entfernt' using errcode = '42501', hint = 'lohneinstellungen_nur_anfuegen';
  end if;
  if not v_meister then
    for i in 0 .. v_n_alt - 1 loop
      if (v_neu -> i) is distinct from (v_alt -> i) then
        raise exception 'Lohn-Einstellungen: eine bestehende Version wird nie geändert' using errcode = '42501', hint = 'lohneinstellungen_nur_anfuegen';
      end if;
    end loop;
    v_k := v_n_alt;
  end if;
  -- v3 : une version de l'ancienne liste touchée (changée ou retirée, master seul) ne doit toucher aucun mois clos
  for i in v_k .. v_n_alt - 1 loop
    v_ab := coalesce(v_alt -> i ->> 'gueltigAb', '');
    continue when v_ab !~ '^\d{4}-(0[1-9]|1[0-2])$';
    v_m := (v_ab || '-01')::date;
    while v_m <= v_heute + interval '24 months' loop
      if public.lohnmonat_geschlossen(to_char(v_m, 'YYYY-MM'), v_vor) then
        raise exception 'Lohn-Einstellungen: Monat % ist abgeschlossen', to_char(v_m, 'YYYY-MM')
          using errcode = '42501', hint = 'lohneinstellungen_monat_zu';
      end if;
      exit when v_m >= v_heute;
      v_m := (v_m + interval '1 month')::date;
    end loop;
  end loop;
  for i in v_k .. jsonb_array_length(v_neu) - 1 loop
    v_v := v_neu -> i;
    v_ab := coalesce(v_v ->> 'gueltigAb', '');
    if jsonb_typeof(v_v) <> 'object' or coalesce(btrim(v_v ->> 'schluessel'), '') = '' or coalesce(btrim(v_v ->> 'grund'), '') = ''
       or v_ab !~ '^\d{4}-(0[1-9]|1[0-2])$' then
      raise exception 'Lohn-Einstellungen: Version unvollständig (Schlüssel, gültig ab, Grund)' using errcode = '22P02', hint = 'lohneinstellungen_form';
    end if;
    v_m := (v_ab || '-01')::date;
    while v_m <= greatest(v_m, v_heute) and v_m <= v_heute + interval '24 months' loop
      if public.lohnmonat_geschlossen(to_char(v_m, 'YYYY-MM'), v_vor) then
        raise exception 'Lohn-Einstellungen: Monat % ist abgeschlossen', to_char(v_m, 'YYYY-MM')
          using errcode = '42501', hint = 'lohneinstellungen_monat_zu';
      end if;
      exit when v_m >= v_heute;
      v_m := (v_m + interval '1 month')::date;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohneinstellungen_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohneinstellungen_garde on public.app_state;
drop trigger if exists trg_17_lohneinstellungen_garde_neu on public.app_state;
-- v4 : UPDATE vu aussi par l'ancienne clé (renommage) ; INSERT séparé (modèle 20261106150400)
create trigger trg_17_lohneinstellungen_garde
  before update on public.app_state
  for each row when (new.key in ('state:lohneinstellungen', 'demo:state:lohneinstellungen')
                  or old.key in ('state:lohneinstellungen', 'demo:state:lohneinstellungen'))
  execute function public.lohneinstellungen_garde();
create trigger trg_17_lohneinstellungen_garde_neu
  before insert on public.app_state
  for each row when (new.key in ('state:lohneinstellungen', 'demo:state:lohneinstellungen'))
  execute function public.lohneinstellungen_garde();

-- ④ la sonde recopie les déclencheurs de app_state (comme B5 ④) --------------
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
