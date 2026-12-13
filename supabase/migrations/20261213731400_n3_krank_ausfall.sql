-- =============================================================================
-- 20261213731400 · N3 · LIGNES 19 ET 94 — UNE KRANKMELDUNG DÉCOUVRE SES SCHICHTEN : UN « AUSFALL » SANS MOTIF, CÔTÉ SERVEUR
-- (Z1, lot N3 « reste Q2 », 13.12.2026 ; clé n3:q2_reste_1213, AUS par défaut).
--
-- LE MANQUE. Une Krankmeldung saisie (bureau ou Mitarbeiter) ne prévenait la chaîne de remplacement que si un poste
-- ouvrait ensuite le Wochenplan (la réconciliation d'absences du navigateur et son pont Ausfall, src/modules/
-- zwillingZustand/ausfall.js). Personne n'ouvre le plan : personne ne cherche d'Ersatz.
--
-- CE QUI CHANGE (clé AN seulement). Un déclencheur APRÈS écriture de « state:antraege » (le magasin des absences) compare
-- l'état d'avant et celui d'après. Pour chaque absence qui NAÎT ou DEVIENT valable, ou dont la période change :
--   · Krankmeldung (« krank ») : dès sa création (« eingereicht », « beantragt », en examen, « rueckfrage ») ou son accord ;
--   · Urlaub et « abwesend » : à leur accord seulement (comme le pont du poste, qui émet pour TOUTE absence accordée :
--     le fait ne permet donc pas de déduire un motif — 20261213110500 ①) ;
-- il cherche les Schichten de la personne (la copie serveur plan:week:<semaine>, cellule du Kasten : maId / abMaId ; le
-- nom seulement si l'absence ne porte AUCUN identifiant ; maId et mitarbeiterId différents : l'absence est écartée ; écrite par un Mitarbeiter : seulement à SON identifiant — t6/C), d'aujourd'hui (Berlin) à la fin de l'absence, hors Schicht stornée, et écrit pour chacune UN fait
-- « ausfall » dans la file du Zwilling — LA MÊME LIGNE que zwilling_ausfall_melden (id ereignis:ausfall:schicht:<réf>,
-- réf = kurzHash « schicht:<semaine>|<bloc>|<jour> », la clé t7 que le poste hache aussi sous cette clé : poste et serveur
-- écrivent le MÊME fait, jamais deux). Puis n3_ereignis_start (20261213661000) démarre la chaîne de remplacement
-- existante : proposition « starten abwesenheit_ersatz », avec les niveaux d'autonomie du moteur.
--
-- CE QUI NE SORT JAMAIS. Le fait porte : la Schicht (référence hachée), la date de la Schicht, le profil qui agit
-- (einsatzleiter), et pour seul contenu « Ausfall · fehlt <von>–<bis> » (champ « ursache », la ligne que la file peint déjà). Ni le type d'absence, ni un motif, ni un diagnostic, ni un
-- nom, ni une pièce. Le mot « krank » n'est écrit nulle part (fait, titre, file du Netz, trace) : seulement « Ausfall ».
-- La clé du catalogue de lecture santé (lot du 22.11) n'est ni lue ni allumée.
-- LA GARDE 42501 de zwilling_ereignis_melden sur « krankmeldung » reste intacte : ce chemin ne passe pas par elle.
--
-- DROITS. Le déclencheur suit l'écriture du magasin, que ses propres gardes (trg_* de app_state, RLS) autorisent déjà ;
-- il n'ouvre aucune lecture : la fonction est SECURITY DEFINER, search_path '', EXECUTE retiré à tous. Le hachage :
-- service_role seulement. Une panne ici n'empêche JAMAIS l'écriture de l'absence (bloc d'exception, rien n'est levé).
-- PAIE. Aucune table de paie lue ni écrite ; AbwesenheitenView.jsx et lohn* ne sont pas touchés.
-- ADDITIF : deux fonctions neuves, un déclencheur neuf ; aucune table, aucune ligne effacée, aucun corps redéfini.
-- AUS (clé absente ou ≠ « an ») : la fonction rend à la première ligne, sans rien lire : l'écriture d'hier, à l'octet.
-- ROLLBACK : supabase/rollback/20261213731400_n3_krank_ausfall_inverse.sql (ferme le déclencheur, n'efface rien).
-- BANC : src/__tests__/n3-q2-1213/12-krank-ausfall-pglite.test.js
-- =============================================================================

-- ① le hachage du poste (assistenten.js#kurzHash) : deux FNV-1a 32 bits, graines 2166136261 et 374761393, en hexadécimal
create or replace function public.n3_kurz_hash(p text)
returns text language plpgsql immutable security definer set search_path = '' as $$
declare
  t text := coalesce(p, '');
  h1 bigint := 2166136261;
  h2 bigint := 374761393;
  c int;
  i int;
begin
  for i in 1..length(t) loop
    c := ascii(substr(t, i, 1));
    h1 := ((h1 # c) * 16777619) % 4294967296;
    h2 := ((h2 # c) * 16777619) % 4294967296;
  end loop;
  return lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
end;
$$;
revoke all on function public.n3_kurz_hash(text) from public, anon, authenticated;
grant execute on function public.n3_kurz_hash(text) to service_role;

-- ② le déclencheur : une absence qui naît ou devient valable → un Ausfall sans motif par Schicht découverte
create or replace function public.n3_abwesenheit_ausfall()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_neu jsonb;
  v_alt jsonb;
  v_heute date;
  v_ich uuid;
  a record;
  w record;
  v_w jsonb;
  v_mon date;
  b jsonb;
  bi int;
  d int;
  r jsonb;
  c jsonb;
  v_tag date;
  v_side jsonb;
  v_ref text;
  v_id text;
  v_prof text[];
  v_fehlt text;
  v_treffer boolean;
  v_ma_ich text;
  v_ist_ma boolean := false;
begin
  if not public.n3_ereignis_start_an() then return null; end if;
  begin
    v_ich := auth.uid();
    -- t6 / C (Q7x) : un Mitarbeiter qui écrit n'identifie que LUI-MÊME — l'identité de l'absence doit être la sienne
    select p.mitarbeiter_id, (p.role::text = 'mitarbeiter') into v_ma_ich, v_ist_ma from public.profiles p where p.id = v_ich;
    v_ist_ma := coalesce(v_ist_ma, false);
    v_heute := (now() at time zone 'Europe/Berlin')::date;
    begin
      v_neu := coalesce(nullif(regexp_replace(coalesce(new.value, ''), '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g'), ''), '[]')::jsonb;
      v_alt := case when tg_op = 'UPDATE'
                    then coalesce(nullif(regexp_replace(coalesce(old.value, ''), '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g'), ''), '[]')::jsonb
                    else '[]'::jsonb end;
    exception when others then
      return null;
    end;
    if jsonb_typeof(v_neu) is distinct from 'array' then return null; end if;
    if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;
    select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_prof
      from unnest(public.zwilling_ereignis_profile('ausfall') || 'einsatzleiter'::text) x;

    for a in
      with roh as (
        select e, (k = 1) as neu
          from (select e, 1 as k from jsonb_array_elements(v_neu) e union all select e, 0 from jsonb_array_elements(v_alt) e) u
         where jsonb_typeof(e) = 'object'
           and coalesce(e ->> 'deletedAt', '') = ''
           and ((e ->> 'typ' = 'krank' and e ->> 'status' in ('eingereicht', 'beantragt', 'in_pruefung', 'pruefung', 'rueckfrage', 'genehmigt'))
                or (e ->> 'typ' in ('urlaub', 'abwesend') and e ->> 'status' = 'genehmigt'))
           -- t6 (Q7x) : la garde d'écriture du Mitarbeiter ne juge que maId et le nom — une entrée dont maId et
           -- mitarbeiterId sont présents ET différents n'identifie personne de sûr : écartée
           and not (coalesce(btrim(e ->> 'maId'), '') <> '' and coalesce(btrim(e ->> 'mitarbeiterId'), '') <> ''
                    and btrim(e ->> 'maId') <> btrim(e ->> 'mitarbeiterId'))
      ), sig as (
        select distinct neu,
               nullif(btrim(coalesce(nullif(btrim(e ->> 'maId'), ''), e ->> 'mitarbeiterId', '')), '') as mk,
               -- t6 : le nom ne sert que si AUCUN identifiant n'est présent (comme app_state_ma_antraege_sicht)
               case when coalesce(btrim(e ->> 'maId'), '') = '' and coalesce(btrim(e ->> 'mitarbeiterId'), '') = ''
                    then lower(regexp_replace(btrim(coalesce(e ->> 'name', '')), '\s+', ' ', 'g')) else '' end as nk,
               public.zwilling_datum_sicher(left(e ->> 'von', 10)) as von,
               public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as bis
          from roh
      )
      select n.mk, n.nk, n.von, n.bis from sig n
       where n.neu and n.von is not null and n.bis is not null and n.bis >= n.von and n.bis >= v_heute
         and n.bis - n.von <= 366 and (n.mk is not null or n.nk <> '')
         and (not v_ist_ma or (nullif(btrim(v_ma_ich), '') is not null and n.mk = btrim(v_ma_ich)))   -- t6 / C : un Mitarbeiter, son identifiant seul
         and not exists (select 1 from sig o where not o.neu and o.mk is not distinct from n.mk and o.nk = n.nk
                                               and o.von = n.von and o.bis = n.bis)
    loop
      v_fehlt := 'Ausfall · fehlt ' || to_char(a.von, 'DD.MM.YYYY') || '–' || to_char(a.bis, 'DD.MM.YYYY');
      for w in select substr(s.key, 11) as tag, s.value from public.app_state s
                where s.key like 'plan:week:%' and length(s.key) between 11 and 120 loop
        v_mon := public._uk_js_berlin_tag(substring(w.value from '"monday"\s*:\s*"([^"]*)"'));
        continue when v_mon is null or v_mon + 6 < greatest(a.von, v_heute) or v_mon > a.bis;
        begin v_w := w.value::jsonb; exception when others then continue; end;
        continue when jsonb_typeof(v_w) <> 'object' or jsonb_typeof(v_w -> 'blocks') <> 'array';
        for b, bi in select x, (n - 1)::int from jsonb_array_elements(v_w -> 'blocks') with ordinality o(x, n) loop
          continue when jsonb_typeof(b) <> 'object';
          for d in 0..6 loop
            v_tag := v_mon + d;
            continue when v_tag < greatest(a.von, v_heute) or v_tag > a.bis;
            continue when jsonb_typeof(b -> 't') <> 'array' or coalesce(btrim(b -> 't' ->> d), '') = '';
            v_side := case when jsonb_typeof(b -> 'd') = 'array' then b -> 'd' -> d end;
            if jsonb_typeof(v_side) = 'array' then
              continue when btrim(coalesce(v_side ->> 6, '')) = 'Storniert' or btrim(coalesce(v_side ->> 6, '')) ~* '^Ausfallschicht';
            end if;
            v_treffer := false;
            for r in select x from jsonb_array_elements(case when jsonb_typeof(b -> 'p') = 'array' then b -> 'p' else '[]'::jsonb end) x loop
              continue when jsonb_typeof(r) <> 'array' or jsonb_typeof(r -> d) <> 'array';
              c := r -> d;
              if (a.mk is not null and (btrim(coalesce(c ->> 4, '')) = a.mk or btrim(coalesce(c ->> 5, '')) = a.mk))
                 or (a.mk is null and a.nk <> '' and (lower(regexp_replace(btrim(coalesce(c ->> 1, '')), '\s+', ' ', 'g')) = a.nk
                                     or lower(regexp_replace(btrim(coalesce(c ->> 2, '')), '\s+', ' ', 'g')) = a.nk)) then
                v_treffer := true;
                exit;
              end if;
            end loop;
            continue when not v_treffer;
            v_ref := public.n3_kurz_hash('schicht:' || w.tag || '|' || bi || '|' || d);
            v_id := 'ereignis:ausfall:schicht:' || v_ref;
            insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
            values (v_id, 'ereignis', 'ausfall', 'ausfall', 'schicht', v_ref, public.zwilling_ereignis_titel('ausfall', v_tag),
                    jsonb_build_object('tag', to_char(v_tag, 'YYYY-MM-DD'), 'handelt', 'einsatzleiter', 'ziel', 'plan', 'ursache', v_fehlt),
                    v_tag, 'rot', v_prof, false, case when v_ich is null then '{}'::uuid[] else array[v_ich] end)
            on conflict (id) do update
              set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, letzte_am = now(),
                  inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
                  offen = z.offen or excluded.frist is distinct from z.frist,
                  geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
            perform public.n3_ereignis_start(v_id);
          end loop;
        end loop;
      end loop;
    end loop;
  exception when others then
    return null;   -- l'absence est écrite quoi qu'il arrive ici
  end;
  return null;
end;
$$;
revoke all on function public.n3_abwesenheit_ausfall() from public, anon, authenticated;

drop trigger if exists trg_99n3_abwesenheit_ausfall on public.app_state;
create trigger trg_99n3_abwesenheit_ausfall after insert or update of value on public.app_state
  for each row when (new.key = 'state:antraege') execute function public.n3_abwesenheit_ausfall();
