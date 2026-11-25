-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125320000_tagesbericht_uebergabe.sql (Tagesbericht D4).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:uebergabe"] = "aus" (UPDATE ||, jamais un retrait)
-- éteint tout (42501 ; le job des cloches refuse le réel). Cet inverse, en plus :
--  · retire les fonctions neuves de D4 (ordre inverse) ;
--  · remet tagesbericht_auskunft(int) au corps de 20261125100000 et tagesbericht_aufbewahrung_purgen(date, boolean)
--    au corps de 20261125110000, À L'OCTET (blocs copiés de ces deux migrations, de « create or replace » à la ligne
--    « grant » comprise ; banc ⑯) ;
--  · GARDE la table tagesbericht_uebergaben avec ses lignes, ses droits et sa classe (on archive, on ne supprime pas) ;
--    la purge d'avant ne la connaît plus : ses notes restent jusqu'au re-aller (la migration se rejoue sans rien
--    toucher et les relit) ;
--  · les cloches déjà parties restent dans la cloche (elles se lisent ou se retirent comme toute cloche).
-- Rien de D1 (20261125200000) n'est touché.
-- =============================================================================
drop function if exists public.tagesbericht_uebergabe_glocken(boolean);
drop function if exists public.tagesbericht_uebergabe_schreiben(jsonb, int);
drop function if exists public.tagesbericht_uebergabe_lesen();
drop function if exists public.tagesbericht_uebergabe_tage(uuid, uuid);
drop function if exists public.tagesbericht_uebergabe_json(uuid);
drop function if exists public.tagesbericht_uebergabe_konto();
drop function if exists public.tagesbericht_uebergabe_an();

-- tagesbericht_auskunft : le corps de 20261125100000, à l'octet
create or replace function public.tagesbericht_auskunft(p_jahr int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_jahr is not null and (p_jahr < 2000 or p_jahr > extract(year from public.tagesbericht_heute())::int) then
    raise exception 'Jahr ungültig' using errcode = '22023';
  end if;
  if p_jahr is null then
    return jsonb_build_object(
      -- geaendert_von = l'uuid du compte de la leitung qui a posé l'heure standard : jamais rendu
      'person', (select to_jsonb(x) - 'geaendert_von' from public.tagesbericht_personen x where x.profil_id = ich),
      'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'funktion', f.name,
                         'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                         'archiviert', z.archiviert_am is not null) order by z.gueltig_ab, z.funktion_id)
                        from public.tagesbericht_zuordnungen z
                        join public.tagesbericht_funktionen f on f.id = z.funktion_id
                       where z.profil_id = ich), '[]'::jsonb),
      'jahre', coalesce((select jsonb_agg(jsonb_build_object('jahr', s.j, 'tage', s.n) order by s.j)
                           from (select extract(year from g.datum)::int j, count(*)::int n
                                   from public.tagesbericht_tage g where g.profil_id = ich group by 1) s), '[]'::jsonb),
      -- jamais von_profil (qui a rappelé) : seulement quand, pour quels jours, par quel canal
      'erinnerungen', coalesce((select jsonb_agg(jsonb_build_object('tag', e.tag, 'tage', e.tage,
                           'gesendet_am', e.gesendet_am, 'kanal', e.kanal, 'archiviert', e.archiviert_am is not null)
                           order by e.gesendet_am)
                          from public.tagesbericht_erinnerungen e where e.an_profil = ich), '[]'::jsonb));
  end if;
  return jsonb_build_object(
    'jahr', p_jahr,
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id)
                         || jsonb_build_object('korrekturen', g.korrekturen, 'erstellt_am', g.erstellt_am,
                                               'archiviert', g.archiviert_am is not null)
                         order by g.datum, g.erstellt_am)
                        from public.tagesbericht_tage g
                       where g.profil_id = ich
                         and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel)
                           order by t.funktion_id, t.position, t.id)
                          from public.tagesbericht_themen t
                         where t.id in (select e.thema_id from public.tagesbericht_eintraege e
                                          join public.tagesbericht_tage g on g.id = e.tag_id
                                         where g.profil_id = ich
                                           and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31))), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_auskunft(int) from public, anon;
grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;

-- tagesbericht_aufbewahrung_purgen : le corps de 20261125110000, à l'octet
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  ne int := 0;
  nt int := 0;
  nr int := 0;
  z jsonb;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les trois tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen
      in share row exclusive mode;
  end if;
  -- AVANT et dû : UNE requête, donc un seul instantané (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze))
    into vorher, faellig;
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : les entrées d'abord (clé étrangère vers le jour), puis le jour, puis les rappels
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics ne = row_count;
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics nt = row_count;
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics nr = row_count;
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen));
  end if;
  geloescht := jsonb_build_object('tagesbericht_eintraege', ne, 'tagesbericht_tage', nt, 'tagesbericht_erinnerungen', nr);
  if (vorher ->> 'tagesbericht_eintraege')::int - ne <> (nachher ->> 'tagesbericht_eintraege')::int
     or (vorher ->> 'tagesbericht_tage')::int - nt <> (nachher ->> 'tagesbericht_tage')::int
     or (vorher ->> 'tagesbericht_erinnerungen')::int - nr <> (nachher ->> 'tagesbericht_erinnerungen')::int
     or (aus and geloescht <> faellig) then
    raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
  end if;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, tagesbericht_tage, tagesbericht_erinnerungen), Tag des Jahres J bis 31.12.(J+3). Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
