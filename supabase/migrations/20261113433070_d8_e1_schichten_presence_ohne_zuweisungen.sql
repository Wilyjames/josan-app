-- =============================================================================
-- 20261113433070 · D8 étape 3 ① (A.mig, 14.11.2026) — zuweisungen → schicht_zeilen :
-- trois déclencheurs cessent de lire zuweisungen, SOUS AUS.
-- Plan : travail/A.mig/D8-PLAN.md ; équivalence : travail/A.mig/D8-ETAPE1.md (OUI M4 …bt5l).
-- =============================================================================
-- DÉCISION (propriétaire, 05.11) : « basculer déclencheurs/droits vers schicht_zeilen, puis mettre
--   zuweisungen à l'arrêt ; staging d'abord ; aucune suppression. » M4 (…esm4) : ordre 0 → 1 → 3 → 6 ;
--   étape 4 voie (a) : AUCUN déclencheur d'effet n'est recréé sur schicht_zeilen.
-- ÉTAT : zuweisungen = 0 ligne en prod (étape 0, M4 00:36Z, lecture agrégée). Ces trois branches ne font
--   donc RIEN aujourd'hui (update de 0 ligne, boucle de 0 tour).
-- CE QUE CE FICHIER POSE (rejouable ; aucune ligne touchée ; aucun déclencheur ajouté ni retiré) :
--   ① public.d8_ohne_zuweisungen() : vrai si read_from["d8:ohne_zuweisungen"] = "an". REVOKE public, anon, authenticated.
--   ② schicht_version_sync (schichten trg_50) : l'update de zuweisungen.aktuelle_schicht_version
--      n'est fait que sous AUS ; l'événement schicht.version_erhoeht part TOUJOURS.
--   ③ schicht_storno_benachrichtigen (schichten trg_70) : l'extinction des relances « bestaetigung »
--      liées à zuweisungen n'est faite que sous AUS.
--   ④ presence_genehmigt_pruefen (presence trg_60) : la boucle zuweisungen → pendeln + planungs_fall
--      n'est faite que sous AUS.
--   Corps de départ = DERNIÈRE définition prod (lus sur la copie de la prod) :
--     schicht_version_sync          20260717000004  md5(prosrc) efd4754efcc9c465b464e1dce7c02bc4
--     schicht_storno_benachrichtigen 20261105040400 md5(prosrc) ab04891e9acb354803d747e1c5046dc3
--     presence_genehmigt_pruefen    20260717000004  md5(prosrc) 2d553ed70b54d2eb849f50bec1ec18ec
--   AUS (clé absente = standard) : comportement d'aujourd'hui, ligne pour ligne.
--   AN : ces trois corps ne lisent ni n'écrivent plus zuweisungen. Table vide → aucun effet visible.
-- NON TOUCHÉ : buero_tag_nicht_doppelt (432800 du 38 la redéfinit : lot suivant, après le 38),
--   arbzg_* (décision du propriétaire : relecture sur schicht_zeilen, pas un retrait), aides RLS (étape 2).
-- AUCUN DROIT RETIRÉ, AUCUNE DONNÉE, AUCUN DELETE.
-- Banc : src/__tests__/d8-1114/d8-e1-schichten-presence-pglite.test.js.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'd8:ohne_zuweisungen' where key = 'read_from';
--   complet : rejouer les trois corps prod ci-dessus (create or replace), puis
--   drop function if exists public.d8_ohne_zuweisungen();
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.d8_ohne_zuweisungen()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'd8:ohne_zuweisungen' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.d8_ohne_zuweisungen() from public, anon, authenticated;
comment on function public.d8_ohne_zuweisungen() is
  'D8 (14.11.2026) : vrai si read_from["d8:ohne_zuweisungen"] = "an" — les corps qui lisaient zuweisungen (vide en prod) ne la lisent plus. AUS = aujourd''hui.';

-- ② schicht_version_sync ------------------------------------------------------------
create or replace function public.schicht_version_sync()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
begin
  if new.version is distinct from old.version
     or public.schicht_zaehlt(new.status) is distinct from public.schicht_zaehlt(old.status) then

    -- D8 433070 : sous AN, zuweisungen n'est plus suivie (vide en prod).
    if not public.d8_ohne_zuweisungen() then
      perform set_config('josan.intern', 'on', true);
      update public.zuweisungen
        set aktuelle_schicht_version = new.version
        where schicht_id = new.id;
      perform set_config('josan.intern', '', true);
    end if;

    if new.version is distinct from old.version then
      -- Événement dédié : base des notifications « Schicht modifié » (P2).
      perform public.log_event(
        'schicht.version_erhoeht', 'schichten', new.id,
        jsonb_build_object('version', new.version, 'datum', new.datum,
                           'von', new.von, 'bis', new.bis, 'baustelle_id', new.baustelle_id)
      );
    end if;
  end if;
  return new;
end $function$;

-- ③ schicht_storno_benachrichtigen ----------------------------------------------------
create or replace function public.schicht_storno_benachrichtigen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
begin
  -- AUD E6 ⑤ (05.11.2026) : die Glocke « Baustelle storniert » schickt die APP
  -- (stornoNotifikationen, mit Ziel und fester Kennung). Hier bleibt nur das
  -- Abschalten der Relance.
  -- D8 433070 : sous AN, plus de relance liée à zuweisungen à éteindre (vide en prod).
  if new.status in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
     and old.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
     and not public.d8_ohne_zuweisungen() then
    update public.erinnerungen e set aktiv = false
      from public.zuweisungen zw
     where zw.schicht_id = new.id and zw.status <> 'abgelehnt'
       and e.typ = 'bestaetigung' and e.ref_tabelle = 'zuweisungen' and e.ref_id = zw.id and e.aktiv;
  end if;
  return new;
end $function$;

-- ④ presence_genehmigt_pruefen --------------------------------------------------------
create or replace function public.presence_genehmigt_pruefen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  z record;
  v_fall uuid;
begin
  -- Ne réagit qu'au PASSAGE à genehmigt (OLD n'est pas référencé sur INSERT :
  -- record non assigné dans un trigger INSERT).
  if new.status <> 'genehmigt' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'genehmigt' then
    return new;
  end if;
  -- D8 433070 : sous AN, zuweisungen n'est plus lue (vide en prod).
  if public.d8_ohne_zuweisungen() then
    return new;
  end if;

  for z in
    select zw.id as zuweisung_id, s.datum, s.id as schicht_id
    from public.zuweisungen zw
    join public.schichten s on s.id = zw.schicht_id
    where zw.mitarbeiter_id = new.mitarbeiter_id
      and s.datum between new.von and new.bis
      and zw.ist_gruen
  loop
    perform set_config('josan.intern', 'on', true);
    update public.zuweisungen
      set status = 'pendeln'
      where id = z.zuweisung_id;
    perform set_config('josan.intern', '', true);

    insert into public.planungs_faelle (zuweisung_id, presence_id, beschreibung, status)
    values (
      z.zuweisung_id,
      new.id,
      format('Genehmigte Abwesenheit (%s) überschneidet bestätigte Schicht am %s.',
             new.typ, to_char(z.datum, 'DD.MM.YYYY')),
      'offen'
    )
    returning id into v_fall;

    perform public.log_event(
      'planungs_fall.angelegt', 'planungs_faelle', v_fall,
      jsonb_build_object('zuweisung_id', z.zuweisung_id, 'presence_id', new.id,
                         'schicht_id', z.schicht_id, 'datum', z.datum, 'typ', new.typ)
    );
  end loop;
  return new;
end $function$;
