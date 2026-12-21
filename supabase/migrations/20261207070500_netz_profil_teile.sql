-- =============================================================================
-- 20261207070500 · NETZ — LOT 2 « PARTIES PARALLÈLES » (M3-P2, 07.12.2026 ; clé netz:profil_teile_1206).
-- BROUILLON M3-P2 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261206120500 (lot 1).
-- Décisions de la propriétaire : Q2 (06.12) — une étape peut être partagée en PARTIES PARALLÈLES, chacune à un profil Cockpit ;
-- l'étape est faite quand TOUTES ses parties le sont. Réponses du 07.12 : Urlaub 1 et 3 = VW + TL ; Rechnung schreiben
-- (Baustellenende 3, Storno 4, Vom Einsatz 4) = LN + PM ; argent au niveau 1 ; Lohn et Geld ≤ 1 inchangés. La saisie se fait À
-- L'ÉCRAN (Ablaufvorlagen › Bearbeiten) : rien n'est écrit en dur dans un modèle.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:profil_teile_1206 — elle n'agit que si netz:profil_empfang_1206 est AN aussi.
-- Fiche docs/schalter/netz-profil-teile-1206.md.
--  · AUS : les fonctions netz_teile_* rendent null / false / l'entrée telle quelle ; les cinq corps redéfinis sont ceux du lot 1
--    PLUS des lignes « -- lot P2 » sans effet : l'app d'avant, à l'octet. Un champ `teile` est refusé comme hier.
--  · AN :
--    ① une étape de modèle peut porter `teile` : 2 à 4 parties { profil, titel, frist_werktage }, profils de la liste fermée,
--       distincts ; jamais avec `profil` sur la même étape. Sans `teile` : l'étape d'avant à l'octet ;
--    ② GARDE LOHN par partie : sur une étape Lohn, chaque partie va à « lohn » ou à une entrée de la liste fermée
--       (netz_teile_lohn_darf) ; urlaub_antrag#1 et #3 → teamleiter n'y sont permis QUE comme partie ;
--    ③ une tâche par partie (`kette:<dossier>:folge_<n>:teil_<k>`, au profil) ; un membre du profil d'une partie de l'étape n
--       lit le porteur de n + 1 et inscrit le relais ; le relais n'est inscrit que quand TOUTES les parties de n sont faites ;
--    ④ moteur : paliers 1 et 2 d'une étape à parties → les membres de CHAQUE partie (profil vide : la Leitung) ; 3 et 4
--       inchangés. Aucun niveau (netz_motor_stufe / netz_motor_schutz) n'est touché.
-- CORRECTIONS DU LOT 1 (relecture RX-P1, décision M3 du 07.12), sous la clé du lot 1 (netz:profil_empfang_1206 AN) :
--    (a) la garde Lohn juge l'IDENTITÉ de l'étape — Ablauf + empreinte md5(funktion_id || '|' || titel), l'empreinte des
--        classes d'étape (20261202000480, F2) — et non plus sa position : déplacer une étape ne trompe plus la garde ;
--        même liste fermée (netz_profil_pruefen redéfinie ; netz_profil_lohn_erlaubt reste, inchangée, plus appelée) ;
--    (b) profil sans membre actif : la tâche (client, `leitung` rendu par netz_profil_empfang) ET la cloche (moteur) vont à la
--        MÊME personne, le porteur de la fonction Leitung (palier 3) ; les comptes Geschäftsführung seulement sans porteur.
-- Aucune table, aucune donnée, aucune lecture de paie, 0 DELETE. Mêmes signatures et droits pour les corps redéfinis.
-- Corps redéfinis (générés par scripts/profil-lot2-gen.mjs depuis les corps EN VIGUEUR — ceux du lot 1 —, lignes « -- lot P2 ») :
--   tagesbericht_ablauf_schreiben, tagesbericht_ablauf_empfaenger, tagesbericht_ablauf_weitergabe_eintragen,
--   netz_motor_ticken, netz_motor_ausfuehren (tous de 20261206120500).
-- Inverse : supabase/rollback/20261207070500_netz_profil_teile_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN ou
-- tant qu'une étape de modèle porte `teile` ; rend les cinq corps et les trois aides du lot 1 à l'octet, retire netz_teile_*).
-- =============================================================================

-- ① l'interrupteur (la clé du lot ET celle du lot 1) -------------------------------------------------------------------------
create or replace function public.netz_teile_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((select value ->> 'netz:profil_teile_1206' from public.app_config where key = 'read_from'), '') = 'an'
     and public.netz_profil_empfang_an();
end;
$$;
revoke all on function public.netz_teile_an() from public, anon, authenticated;
grant execute on function public.netz_teile_an() to service_role;

-- ② (a) l'identité d'une étape : son empreinte (celle des classes d'étape, 20261202000480 F2)
create or replace function public.netz_teile_abdruck(p_s jsonb)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select md5(coalesce(p_s ->> 'funktion_id', '') || '|' || btrim(coalesce(p_s ->> 'titel', '')));
$$;
revoke all on function public.netz_teile_abdruck(jsonb) from public, anon, authenticated;
grant execute on function public.netz_teile_abdruck(jsonb) to service_role;

-- ③ (a) l'étape est-elle une étape Lohn ? Fonction Lohn, ou classée « paie » à sa place (le juge du lot 1), ou classée « paie »
--   sous son empreinte à n'importe quelle place de l'Ablauf (une étape déplacée reste une étape Lohn). Jamais une paie lue.
create or replace function public.netz_teile_lohn_schritt(p_ablauf text, p_nr int, p_s jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.netz_verteilung_lohn_funktion(p_s ->> 'funktion_id')
      or exists (select 1 from public.netz_schutz_klassen k
                  where k.art = 'schritt' and k.kategorie = 'paie'
                    and (k.element = p_ablauf || '#' || p_nr::text
                         or (k.element like p_ablauf || '#%' and k.fingerabdruck = public.netz_teile_abdruck(p_s))));
end;
$$;
revoke all on function public.netz_teile_lohn_schritt(text, int, jsonb) from public, anon, authenticated;
grant execute on function public.netz_teile_lohn_schritt(text, int, jsonb) to service_role;

-- ④ (a) GARDE LOHN PAR IDENTITÉ : la liste fermée du lot 1 (mêmes 9 déplacements, tableau v2 et réponses du 07.12), chaque
--   entrée tenue par l'Ablauf ET l'empreinte de l'étape du catalogue (pas sa place) ; « nur_teil » : permis seulement comme
--   PARTIE parallèle (lot 2 : Urlaub 1 et 3 = VW + TL). « lohn » toujours permis.
create or replace function public.netz_teile_lohn_darf(p_ablauf text, p_s jsonb, p_profil text, p_teil boolean)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select p_profil = 'lohn'
      or exists (select 1 from (values
           ('monatsabschluss_lohn', md5('ln_ausgang|Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege)'), 'lnb', false),
           ('monatsabschluss_lohn', md5('tank_ln|Rückzahlungen und Lohnabzüge aus Tank des Monats melden'), 'kraftstoff', false),
           ('monatsabschluss_lohn', md5('buchhaltung|Kontoführung: Lohnzahlungen anweisen und abgleichen'), 'master', false),
           ('monatsabschluss_lohn', md5('steuer|Steuerberater: Lohnjournal übermitteln'), 'verwaltung', false),
           ('urlaub_antrag', md5('verwaltung|Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen'), 'verwaltung', false),
           ('urlaub_antrag', md5('einsatzleitung|Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen'), 'einsatzleiter', false),
           ('urlaub_antrag', md5('verwaltung|Entscheidung im Antrag eintragen und den Mitarbeiter informieren'), 'verwaltung', false),
           ('vorschuss', md5('buchhaltung|Kontoführung: Vorschuss auszahlen und erfassen'), 'master', false),
           ('neueinstellung', md5('personal_lohn|PSA & Materialbestellung: PSA bestellen'), 'verwaltung', false),
           ('urlaub_antrag', md5('verwaltung|Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen'), 'teamleiter', true),
           ('urlaub_antrag', md5('verwaltung|Entscheidung im Antrag eintragen und den Mitarbeiter informieren'), 'teamleiter', true)
         ) l(ablauf, abdruck, profil, nur_teil)
         where l.ablauf = p_ablauf and l.abdruck = public.netz_teile_abdruck(p_s) and l.profil = p_profil
           and (coalesce(p_teil, false) or not l.nur_teil));
$$;
revoke all on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) to service_role;

-- ⑤ (a) netz_profil_pruefen (lot 1) redéfinie : la garde Lohn par l'identité. Clé du lot 1 AUS : null EN PREMIER (inchangé).
create or replace function public.netz_profil_pruefen(p_ablauf text, p_nr int, p_s jsonb)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v text;
begin
  if not public.netz_profil_empfang_an() or p_s is null or jsonb_typeof(p_s) <> 'object' or not (p_s ? 'profil')
     or jsonb_typeof(p_s -> 'profil') = 'null' then
    return null;
  end if;
  if jsonb_typeof(p_s -> 'profil') <> 'string' or not ((p_s ->> 'profil') = any (public.netz_profil_liste())) then
    raise exception 'Ablauf ungültig: Schritt % — Profil unbekannt', p_nr using errcode = '22023';
  end if;
  v := p_s ->> 'profil';
  -- « was zum Lohn geht, bleibt beim Lohn » : l'IDENTITÉ de l'étape (lot 2, constat (a) ; lot 1 : sa position)
  if v <> 'lohn' and public.netz_teile_lohn_schritt(p_ablauf, p_nr, p_s) and not public.netz_teile_lohn_darf(p_ablauf, p_s, v, false) then
    raise exception 'Ablauf ungültig: Schritt % — was zum Lohn geht, bleibt beim Lohn', p_nr using errcode = '22023';
  end if;
  return v;
end;
$$;
revoke all on function public.netz_profil_pruefen(text, int, jsonb) from public, anon, authenticated;
grant execute on function public.netz_profil_pruefen(text, int, jsonb) to service_role;

-- ⑥ (b) la Leitung d'un profil vide : le porteur de la fonction Leitung (palier 3 du moteur) ; sans porteur, les comptes
--   Geschäftsführung actifs (le rôle « chefin » qui reçoit la tâche côté client). Jamais rendu hors du serveur.
create or replace function public.netz_teile_leitung(p_tag date)
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v uuid[];
begin
  v := public.netz_motor_empfaenger(3, null, p_tag);
  if cardinality(v) > 0 then
    return v;
  end if;
  return coalesce((select array_agg(p.id order by p.id) from public.profiles p
                    where p.role = 'disposition' and coalesce(p.aktiv, true)
                      and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}'::text[])))), '{}'::uuid[]);
end;
$$;
revoke all on function public.netz_teile_leitung(date) from public, anon, authenticated;
grant execute on function public.netz_teile_leitung(date) to service_role;

-- ⑦ (b) netz_profil_empfaenger (lot 1) redéfinie : profil sans membre → netz_teile_leitung (hier : netz_motor_empfaenger(3) seul).
create or replace function public.netz_profil_empfaenger(p_palier int, p_ablauf text, p_nr int, p_tag date, p_vorab uuid[])
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_profil text;
  v_m uuid[];
begin
  if not public.netz_profil_empfang_an() or p_palier is null or p_palier not in (1, 2) or p_ablauf is null or p_nr is null then
    return p_vorab;
  end if;
  select s ->> 'profil' into v_profil
    from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and (s ->> 'nr') = p_nr::text and jsonb_typeof(s -> 'profil') = 'string'
   limit 1;
  if v_profil is null or not (v_profil = any (public.netz_profil_liste())) then
    return p_vorab;
  end if;
  v_m := public.netz_profil_mitglieder(v_profil);
  if cardinality(v_m) > 0 then
    return v_m;
  end if;
  return public.netz_teile_leitung(p_tag);
end;
$$;
revoke all on function public.netz_profil_empfaenger(int, text, int, date, uuid[]) from public, anon, authenticated;
grant execute on function public.netz_profil_empfaenger(int, text, int, date, uuid[]) to service_role;

-- ⑧ (b) netz_profil_empfang (lot 1) redéfinie : profil vide → `leitung`, l'id du porteur de la fonction Leitung (celui que le
--   moteur sonne) ; null sans porteur (le client pose alors la tâche au rôle Geschäftsführung). Profil occupé : la réponse du lot 1.
create or replace function public.netz_profil_empfang(p_profil text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text;
  v_n int;
begin
  if not public.netz_profil_empfang_an() then
    raise exception 'Profil-Empfang ist ausgeschaltet' using errcode = '55000';
  end if;
  v_konto := public.tagesbericht_ablauf_konto();
  if p_profil is null or not (p_profil = any (public.netz_profil_liste())) then
    raise exception 'Profil unbekannt' using errcode = '22023';
  end if;
  v_n := coalesce(cardinality(public.netz_profil_mitglieder(p_profil)), 0);
  if v_n = 0 then
    return jsonb_build_object('profil', p_profil, 'anzahl', 0, 'besetzt', false,
                              'leitung', (public.netz_motor_empfaenger(3, null, public.tagesbericht_heute()))[1]);
  end if;
  return jsonb_build_object('profil', p_profil, 'anzahl', v_n, 'besetzt', v_n > 0);
end;
$$;
revoke all on function public.netz_profil_empfang(text) from public, anon;
grant execute on function public.netz_profil_empfang(text) to authenticated, service_role;

-- ⑨ les parties envoyées à l'écriture : null (clé AUS, absent, null) | les parties vérifiées | 22023
create or replace function public.netz_teile_pruefen(p_ablauf text, p_nr int, p_s jsonb, p_profil text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_t jsonb;
  v_raus jsonb := '[]'::jsonb;
  v_profile text[] := '{}'::text[];
  v_p text;
  v_titel text;
  k text;
  v_lohn boolean;
begin
  if not public.netz_teile_an() or p_s is null or jsonb_typeof(p_s) <> 'object' or not (p_s ? 'teile')
     or jsonb_typeof(p_s -> 'teile') = 'null' then
    return null;
  end if;
  if p_profil is not null then
    raise exception 'Ablauf ungültig: Schritt % — Profil oder Teile, nicht beides', p_nr using errcode = '22023';
  end if;
  if jsonb_typeof(p_s -> 'teile') <> 'array' or jsonb_array_length(p_s -> 'teile') not between 2 and 4 then
    raise exception 'Ablauf ungültig: Schritt % — zwei bis vier Teile', p_nr using errcode = '22023';
  end if;
  v_lohn := public.netz_teile_lohn_schritt(p_ablauf, p_nr, p_s);
  for v_t in select e.value from jsonb_array_elements(p_s -> 'teile') with ordinality e(value, o) order by e.o loop
    if jsonb_typeof(v_t) <> 'object' then
      raise exception 'Ablauf ungültig: Schritt % — Teil', p_nr using errcode = '22023';
    end if;
    for k in select jsonb_object_keys(v_t) loop
      if k not in ('profil', 'titel', 'frist_werktage') then
        raise exception 'Ablauf ungültig: Schritt % — ein Teil kennt kein Feld „%“', p_nr, k using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(v_t -> 'profil') is distinct from 'string' or not ((v_t ->> 'profil') = any (public.netz_profil_liste())) then
      raise exception 'Ablauf ungültig: Schritt % — Profil unbekannt', p_nr using errcode = '22023';
    end if;
    v_p := v_t ->> 'profil';
    if v_p = any (v_profile) then
      raise exception 'Ablauf ungültig: Schritt % — jedes Profil nur einmal', p_nr using errcode = '22023';
    end if;
    v_profile := v_profile || v_p;
    v_titel := btrim(coalesce(v_t ->> 'titel', ''));
    if jsonb_typeof(v_t -> 'titel') is distinct from 'string' or length(v_titel) not between 1 and 120 then
      raise exception 'Ablauf ungültig: Schritt % — Titel eines Teils (1–120 Zeichen)', p_nr using errcode = '22023';
    end if;
    if jsonb_typeof(v_t -> 'frist_werktage') is distinct from 'number'
       or (v_t ->> 'frist_werktage')::numeric <> trunc((v_t ->> 'frist_werktage')::numeric)
       or (v_t ->> 'frist_werktage')::numeric not between 0 and 30 then
      raise exception 'Ablauf ungültig: Schritt % — Frist eines Teils in Werktagen (0–30)', p_nr using errcode = '22023';
    end if;
    if v_lohn and not public.netz_teile_lohn_darf(p_ablauf, p_s, v_p, true) then
      raise exception 'Ablauf ungültig: Schritt % — was zum Lohn geht, bleibt beim Lohn', p_nr using errcode = '22023';
    end if;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('profil', v_p, 'titel', v_titel,
                                                             'frist_werktage', (v_t ->> 'frist_werktage')::numeric::int));
  end loop;
  return v_raus;
end;
$$;
revoke all on function public.netz_teile_pruefen(text, int, jsonb, text) from public, anon, authenticated;
grant execute on function public.netz_teile_pruefen(text, int, jsonb, text) to service_role;

-- ⑩ un compte porte-t-il une PARTIE de l'étape (copie figée ou modèle) par son profil ? clé AUS : false
create or replace function public.netz_teile_traegt(p_schritt jsonb, p_profil_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.netz_teile_an()
     and p_profil_id is not null and jsonb_typeof(p_schritt) = 'object' and jsonb_typeof(p_schritt -> 'teile') = 'array'
     and exists (select 1 from jsonb_array_elements(p_schritt -> 'teile') t
                  where jsonb_typeof(t -> 'profil') = 'string' and p_profil_id = any (public.netz_profil_mitglieder(t ->> 'profil')));
end;
$$;
revoke all on function public.netz_teile_traegt(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.netz_teile_traegt(jsonb, uuid) to service_role;

-- ⑪ les parties d'une étape de la copie figée (null : clé AUS, étape sans parties)
create or replace function public.netz_teile_von_schritt(p_folge jsonb, p_nr int)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.netz_teile_an() and jsonb_typeof(p_folge) = 'array' then
    (select s.value -> 'teile' from jsonb_array_elements(p_folge) s(value)
      where s.value -> 'nr' = to_jsonb(p_nr) and jsonb_typeof(s.value -> 'teile') = 'array' limit 1) end;
$$;
revoke all on function public.netz_teile_von_schritt(jsonb, int) from public, anon, authenticated;
grant execute on function public.netz_teile_von_schritt(jsonb, int) to service_role;

-- ⑫ l'étape n à parties est-elle faite ? Toutes les tâches `<n>:teil_<k>` erledigt | geprueft → une tâche « erledigt » ;
--   sinon null (« noch nicht erledigt »). Clé AUS ou étape sans parties : p_t tel quel.
create or replace function public.netz_teile_fertig(p_folge jsonb, p_nr int, p_auf_n text, p_koord jsonb, p_t jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_teile jsonb := public.netz_teile_von_schritt(p_folge, p_nr);
begin
  if v_teile is null then
    return p_t;
  end if;
  if exists (select 1 from generate_series(1, jsonb_array_length(v_teile)) g
              where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_koord) = 'array' then p_koord else '[]'::jsonb end) t(value)
                                 where t.value ->> 'id' = p_auf_n || ':teil_' || g
                                   and coalesce(t.value ->> 'status', '') in ('erledigt', 'geprueft'))) then
    return null;
  end if;
  return jsonb_build_object('id', p_auf_n, 'status', 'erledigt');
end;
$$;
revoke all on function public.netz_teile_fertig(jsonb, int, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_teile_fertig(jsonb, int, text, jsonb, jsonb) to service_role;

-- ⑬ la tâche de l'étape n + 1 quand elle est à parties : celle de sa partie 1 (clé AUS, sans parties, déjà trouvée : p_m)
create or replace function public.netz_teile_aufgabe(p_folge jsonb, p_nr int, p_auf text, p_koord jsonb, p_m jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when p_m is null and public.netz_teile_von_schritt(p_folge, p_nr) is not null and jsonb_typeof(p_koord) = 'array' then
    (select t.value from jsonb_array_elements(p_koord) t(value) where t.value ->> 'id' = p_auf || ':teil_1' limit 1)
  else p_m end;
$$;
revoke all on function public.netz_teile_aufgabe(jsonb, int, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_teile_aufgabe(jsonb, int, text, jsonb, jsonb) to service_role;

-- ⑭ le relais de n + 1 a-t-il été posé depuis une PARTIE de l'étape n ? (clé AUS, sans parties : false)
create or replace function public.netz_teile_von(p_folge jsonb, p_nr int, p_von text, p_auf_n text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_von is not null and p_von in (select p_auf_n || ':teil_' || g
                                                   from generate_series(1, jsonb_array_length(public.netz_teile_von_schritt(p_folge, p_nr))) g), false);
$$;
revoke all on function public.netz_teile_von(jsonb, int, text, text) from public, anon, authenticated;
grant execute on function public.netz_teile_von(jsonb, int, text, text) to service_role;

-- ⑮ le moteur : paliers 1 et 2 d'une étape à parties → les membres de CHAQUE partie (profil vide : la Leitung, ⑥) ; sinon
--   (clé AUS, palier 3/4, étape sans parties) p_vorab tel quel.
create or replace function public.netz_teile_empfaenger(p_palier int, p_ablauf text, p_nr int, p_tag date, p_vorab uuid[])
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_teile jsonb;
  v_t jsonb;
  v_m uuid[];
  v uuid[] := '{}'::uuid[];
begin
  if not public.netz_teile_an() or p_palier is null or p_palier not in (1, 2) or p_ablauf is null or p_nr is null then
    return p_vorab;
  end if;
  select s -> 'teile' into v_teile
    from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and (s ->> 'nr') = p_nr::text and jsonb_typeof(s -> 'teile') = 'array'
   limit 1;
  if v_teile is null then
    return p_vorab;
  end if;
  for v_t in select e.value from jsonb_array_elements(v_teile) e(value) loop
    if jsonb_typeof(v_t -> 'profil') = 'string' and (v_t ->> 'profil') = any (public.netz_profil_liste()) then
      v_m := public.netz_profil_mitglieder(v_t ->> 'profil');
      if cardinality(v_m) = 0 then v_m := public.netz_teile_leitung(p_tag); end if;
      v := v || v_m;
    end if;
  end loop;
  if cardinality(v) = 0 then
    return p_vorab;
  end if;
  return (select array_agg(distinct x order by x) from unnest(v) x);
end;
$$;
revoke all on function public.netz_teile_empfaenger(int, text, int, date, uuid[]) from public, anon, authenticated;
grant execute on function public.netz_teile_empfaenger(int, text, int, date, uuid[]) to service_role;

-- >>> lot P2 : CORPS GÉNÉRÉS (scripts/profil-lot2-gen.mjs) — ne pas éditer à la main
-- tagesbericht_ablauf_schreiben : corps en vigueur + lignes « -- lot P2 »
create or replace function public.tagesbericht_ablauf_schreiben(p_ablauf jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_id text;
  v_name text;
  v_version int;
  v_archiv boolean;
  v_schritte jsonb := '[]'::jsonb;
  v_s jsonb;
  v_i int := 0;
  v_titel text;
  v_frist int;
  v_aufgabe uuid;
  v_profil text;   -- lot P1 : le profil Cockpit de l'étape (clé netz:profil_empfang_1206 ; AUS : toujours null)
  v_teile jsonb;   -- lot P2 : les parties parallèles de l'étape (clé netz:profil_teile_1206 ; AUS : toujours null)
  v_alt public.tagesbericht_ablaeufe;
  k text;
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — Abläufe pflegt die Geschäftsführung' using errcode = '42501';
  end if;
  if p_ablauf is null or jsonb_typeof(p_ablauf) <> 'object' then
    raise exception 'Ablauf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_ablauf) loop
    if k not in ('id', 'name', 'version', 'schritte', 'archiviert') then
      raise exception 'Ablauf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  v_id := p_ablauf ->> 'id';
  if v_id is null or v_id !~ '^[a-z0-9_]{2,40}$' then
    raise exception 'Ablauf ungültig: Kennung (a–z, 0–9, _ ; 2–40 Zeichen)' using errcode = '22023';
  end if;
  v_name := btrim(coalesce(p_ablauf ->> 'name', ''));
  if length(v_name) not between 1 and 80 then
    raise exception 'Ablauf ungültig: Name (1–80 Zeichen)' using errcode = '22023';
  end if;
  if p_ablauf ? 'version' and jsonb_typeof(p_ablauf -> 'version') not in ('number', 'null') then
    raise exception 'Ablauf ungültig: Version' using errcode = '22023';
  end if;
  v_version := case when jsonb_typeof(p_ablauf -> 'version') = 'number' then (p_ablauf ->> 'version')::numeric::int end;
  if p_ablauf ? 'archiviert' and jsonb_typeof(p_ablauf -> 'archiviert') not in ('boolean', 'null') then
    raise exception 'Ablauf ungültig: archiviert' using errcode = '22023';
  end if;
  v_archiv := coalesce((p_ablauf ->> 'archiviert')::boolean, false);
  if jsonb_typeof(p_ablauf -> 'schritte') is distinct from 'array' or jsonb_array_length(p_ablauf -> 'schritte') = 0 then
    raise exception 'Ablauf ungültig: mindestens ein Schritt' using errcode = '22023';
  end if;
  if jsonb_array_length(p_ablauf -> 'schritte') > 8 then
    raise exception 'Ablauf ungültig: höchstens 8 Schritte' using errcode = '22023';
  end if;
  for v_s in select e.value from jsonb_array_elements(p_ablauf -> 'schritte') with ordinality e(value, o) order by e.o loop
    v_i := v_i + 1;
    if jsonb_typeof(v_s) <> 'object' then
      raise exception 'Ablauf ungültig: Schritt %', v_i using errcode = '22023';
    end if;
    -- forme FERMÉE : ni retour, ni suivant, ni lien, ni ablauf (liste sans retour, sans récursion, P5)
    for k in select jsonb_object_keys(v_s) loop
      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage', 'aufgabe_id') and not (k = 'profil' and public.netz_profil_empfang_an()) and not (k = 'teile' and public.netz_teile_an()) then   -- lot P2 : « teile » seulement clé AN (hier : sans « and not (k = 'teile' …) »)
        raise exception 'Ablauf ungültig: Schritt % kennt kein Feld „%“ (kein Rücksprung, kein Ablauf im Ablauf, kein Link)', v_i, k
          using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(v_s -> 'nr') is distinct from 'number' or (v_s ->> 'nr')::numeric <> v_i then
      raise exception 'Ablauf ungültig: Schritte in der Reihenfolge 1, 2, 3 … (kein Rücksprung)' using errcode = '22023';
    end if;
    -- E1 (28.11) : ARCHIVER un modèle dont une fonction a été archivée depuis reste possible (la fonction doit exister) ;
    -- un modèle actif (créer, modifier, « Wieder aktiv ») garde la règle : fonction existante et NON archivée.
    if not exists (select 1 from public.tagesbericht_funktionen f
                    where f.id = (v_s ->> 'funktion_id') and (f.archiviert_am is null or v_archiv)) then
      raise exception 'Ablauf ungültig: Schritt % — Funktion unbekannt oder archiviert', v_i using errcode = '22023';
    end if;
    v_titel := btrim(coalesce(v_s ->> 'titel', ''));
    if jsonb_typeof(v_s -> 'titel') is distinct from 'string' or length(v_titel) not between 1 and 120 then
      raise exception 'Ablauf ungültig: Schritt % — Titel (1–120 Zeichen)', v_i using errcode = '22023';
    end if;
    if jsonb_typeof(v_s -> 'frist_werktage') is distinct from 'number'
       or (v_s ->> 'frist_werktage')::numeric <> trunc((v_s ->> 'frist_werktage')::numeric)
       or (v_s ->> 'frist_werktage')::numeric not between 0 and 30 then
      raise exception 'Ablauf ungültig: Schritt % — Frist in Werktagen (0–30)', v_i using errcode = '22023';
    end if;
    v_frist := (v_s ->> 'frist_werktage')::numeric::int;
    v_profil := public.netz_profil_pruefen(v_id, v_i, v_s);   -- lot P1 : liste fermée des profils, garde Lohn (22023) ; clé AUS ou sans profil : null (hier : —)
    v_teile := public.netz_teile_pruefen(v_id, v_i, v_s, v_profil);   -- lot P2 : forme, profils, garde Lohn par partie (22023) ; clé AUS ou sans parties : null (hier : —)
    -- NETZ 1a (28.11) : l'ANCRE de l'étape — l'Aufgabe (tagesbericht_themen) qu'elle exécute. Facultative ; absente,
    -- l'étape garde exactement sa forme d'avant (un modèle posé ne change pas d'un octet). Présente : une Aufgabe
    -- EXISTANTE de la MÊME fonction, non archivée (pour archiver le modèle, archivée suffit, comme la fonction).
    v_aufgabe := null;
    if v_s ? 'aufgabe_id' and jsonb_typeof(v_s -> 'aufgabe_id') <> 'null' then
      if jsonb_typeof(v_s -> 'aufgabe_id') <> 'string'
         or (v_s ->> 'aufgabe_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        raise exception 'Ablauf ungültig: Schritt % — Aufgabe (Kennung)', v_i using errcode = '22023';
      end if;
      v_aufgabe := (v_s ->> 'aufgabe_id')::uuid;
      if not exists (select 1 from public.tagesbericht_themen t
                      where t.id = v_aufgabe and t.funktion_id = (v_s ->> 'funktion_id')
                        and (t.archiviert_am is null or v_archiv)) then
        raise exception 'Ablauf ungültig: Schritt % — Aufgabe unbekannt, archiviert oder einer anderen Funktion', v_i
          using errcode = '22023';
      end if;
    end if;
    v_schritte := v_schritte || jsonb_build_array(jsonb_build_object('nr', v_i, 'funktion_id', v_s ->> 'funktion_id',
                                                                      'titel', v_titel, 'frist_werktage', v_frist)
                                                  || case when v_aufgabe is null then '{}'::jsonb
                                                          else jsonb_build_object('aufgabe_id', v_aufgabe::text) end || case when v_profil is null then '{}'::jsonb else jsonb_build_object('profil', v_profil) end || case when v_teile is null then '{}'::jsonb else jsonb_build_object('teile', v_teile) end);   -- lot P2 : sans parties, l'étape d'avant à l'octet (hier : « … jsonb_build_object('profil', v_profil) end); »)
  end loop;

  select * into v_alt from public.tagesbericht_ablaeufe a where a.id = v_id for update;
  if not found then
    if v_version is not null then
      raise exception 'Ablauf unbekannt — bitte neu laden' using errcode = '22023';
    end if;
    insert into public.tagesbericht_ablaeufe (id, name, version, schritte, geaendert_von, archiviert_am)
    values (v_id, v_name, 1, v_schritte, auth.uid(), case when v_archiv then now() end)
    on conflict (id) do nothing;
    if not found then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    return public.tagesbericht_ablauf_json(v_id);
  end if;
  -- un rejeu identique (réseau coupé après l'écriture) rend le modèle tel quel
  if v_alt.name = v_name and v_alt.schritte = v_schritte and (v_alt.archiviert_am is not null) = v_archiv then
    return public.tagesbericht_ablauf_json(v_id);
  end if;
  if v_version is distinct from v_alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_ablaeufe a
     set name = v_name, schritte = v_schritte, version = a.version + 1,
         archiviert_am = case when v_archiv then coalesce(a.archiviert_am, now()) end,
         geaendert_am = now(), geaendert_von = auth.uid()
   where a.id = v_id;
  return public.tagesbericht_ablauf_json(v_id);
end;
$$;

-- tagesbericht_ablauf_empfaenger : corps en vigueur + lignes « -- lot P2 »
create or replace function public.tagesbericht_ablauf_empfaenger(p_funktion text, p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_heute date := public.tagesbericht_heute();
  v_ids uuid[];
  v_liste jsonb;
begin
  if p_funktion is null or p_datum is null then
    raise exception 'Funktion und Datum sind Pflicht' using errcode = '22023';
  end if;
  -- les dossiers en cours (state:ketten), lus une fois : la porte du bureau (R3) et la garde du référentiel (E1)
  begin
    v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_liste := '[]'::jsonb;
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
  -- DSGVO R3 (relecture croisée du 25.11) : un compte BUREAU ne sonde pas les porteurs. Il ne lit QUE le jour
  -- même, et SEULEMENT la fonction de l'étape n + 1 d'un dossier `funktion_folge` en cours dont il porte
  -- l'étape n aujourd'hui (celle qu'il va transmettre) — sinon 42501. La leitung garde la vue large.
  if v_konto is distinct from 'leitung' then
    if p_datum <> v_heute then
      raise exception 'Keine Berechtigung — nur für heute, beim Weitergeben' using errcode = '42501';
    end if;
    if not exists (
      select 1
        from jsonb_array_elements(v_liste) d(v)
        cross join lateral (select case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                        then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) f(schritte)
        cross join lateral jsonb_array_elements(f.schritte) n(s)
        cross join lateral jsonb_array_elements(f.schritte) m(s)
       where d.v ->> 'kette' = 'funktion_folge'
         and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
         and jsonb_typeof(n.s -> 'nr') = 'number' and jsonb_typeof(m.s -> 'nr') = 'number'
         and (m.s ->> 'nr')::numeric = (n.s ->> 'nr')::numeric + 1
         and m.s ->> 'funktion_id' = p_funktion
         and (public.netz_profil_traegt(n.s, auth.uid()) or public.netz_teile_traegt(n.s, auth.uid()) or exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t   -- lot P2 : ou membre du profil d'une partie de l'étape n (hier : sans « netz_teile_traegt … or »)
                      where t.profil_id = auth.uid()))) then   -- lot P1 (hier : « … auth.uid())) then »)
      raise exception 'Keine Berechtigung — nur die nächste Funktion Ihres eigenen Schrittes' using errcode = '42501';
    end if;
  end if;
  if p_datum < v_heute - 7 or p_datum > v_heute + 7 then
    raise exception 'Datum außerhalb des Fensters (heute − 7 bis heute + 7)' using errcode = '22023';
  end if;
  -- E1 (28.11) : une fonction d'un modèle NON archivé, OU d'un dossier `funktion_folge` EN COURS (non interrompu) —
  -- la copie figée prise au départ ne dépend plus du modèle : archiver le modèle n'arrête pas les chaînes lancées.
  if not exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and s.value ->> 'funktion_id' = p_funktion)
     and not exists (
       select 1
         from jsonb_array_elements(v_liste) d(v)
        cross join lateral jsonb_array_elements(case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                                     then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) n(s)
        where d.v ->> 'kette' = 'funktion_folge'
          and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
          and n.s ->> 'funktion_id' = p_funktion) then
    raise exception 'Keine Berechtigung — diese Funktion gehört zu keinem Ablauf' using errcode = '42501';
  end if;
  select coalesce(array_agg(t.profil_id order by t.profil_id), '{}') into v_ids
    from public.tagesbericht_ablauf_traeger(p_funktion, p_datum) t;
  return jsonb_build_object('funktion_id', p_funktion, 'datum', p_datum,
                            'besetzt', coalesce(array_length(v_ids, 1), 0) > 0,
                            'empfaenger', to_jsonb(v_ids));
end;
$$;

-- tagesbericht_ablauf_weitergabe_eintragen : corps en vigueur + lignes « -- lot P2 »
create or replace function public.tagesbericht_ablauf_weitergabe_eintragen(p_kette_id text, p_nr integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto    text := public.tagesbericht_ablauf_konto();
  v_heute    date := public.tagesbericht_heute();
  v_row      record;
  v_liste    jsonb;
  v_koord    jsonb;
  v_i        integer;
  v_d        jsonb;
  v_folge    jsonb;
  v_funktion text;
  v_n        jsonb;
  v_j        integer;
  v_e        jsonb;
  v_rang     integer;
  v_jetzt    text;
  v_name     text;
  v_drole    text;
  v_auf_n    text;
  v_auf_m    text;
  v_t        jsonb;
  v_m        jsonb;
begin
  if p_kette_id is null or left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200
     or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Ablauf und Schritt sind Pflicht' using errcode = '22023';
  end if;
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:ketten' for update;
  begin
    v_liste := coalesce(nullif(v_row.value, ''), '[]')::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select (o.i - 1)::integer, o.d into v_i, v_d
    from jsonb_array_elements(v_liste) with ordinality o(d, i)
   where o.d ->> 'id' = p_kette_id and o.d ->> 'kette' = 'funktion_folge'
   limit 1;
  if v_d is null then
    raise exception 'Keine Berechtigung — kein solcher Ablauf' using errcode = '42501';
  end if;
  v_folge := v_d #> '{kontext,folge,schritte}';
  if jsonb_typeof(v_folge) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select s.value ->> 'funktion_id' into v_funktion
    from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1;
  if v_funktion is null then
    raise exception 'Diesen Schritt gibt es im Ablauf nicht' using errcode = '22023';
  end if;
  -- SON étape : l'appelant porte la fonction de l'étape n aujourd'hui (ni l'étape d'autrui, ni la suivante)
  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) and not public.netz_profil_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) and not public.netz_teile_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) then   -- lot P2 : ou membre du profil d'une partie (hier : sans « and not public.netz_teile_traegt … »)
    raise exception 'Keine Berechtigung — Sie tragen diesen Schritt heute nicht' using errcode = '42501';
  end if;
  if v_d -> 'abgebrochen' is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    raise exception 'Der Ablauf ist abgebrochen' using errcode = '22023';
  end if;
  if p_nr >= jsonb_array_length(v_folge) then
    -- dernière étape : rien à inscrire au dossier (sa fin se lit sur la tâche)
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', null, 'unveraendert', true);
  end if;
  select e.value into v_n from jsonb_array_elements(v_d -> 'schritte') e(value)
   where e.value ->> 'code' = 'folge_' || p_nr limit 1;
  if v_n is null or v_n ->> 'stand' is distinct from 'erledigt' then
    raise exception 'Dieser Schritt ist im Ablauf noch nicht gesetzt' using errcode = '22023';
  end if;
  select (o.i - 1)::integer, o.e into v_j, v_e
    from jsonb_array_elements(v_d -> 'schritte') with ordinality o(e, i)
   where o.e ->> 'code' = 'folge_' || (p_nr + 1) limit 1;
  if v_e is null then
    raise exception 'Der nächste Schritt fehlt im Ablauf' using errcode = '22023';
  end if;
  if v_e ->> 'stand' = 'erledigt' then
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', true);
  end if;
  -- les tâches (state:koordination) : la n faite, la n + 1 posée en relais de la n
  v_auf_n := 'kette:' || p_kette_id || ':folge_' || p_nr;
  v_auf_m := 'kette:' || p_kette_id || ':folge_' || (p_nr + 1);
  begin
    select coalesce(nullif(a.value, ''), '{}')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then
    v_koord := null;
  end;
  if jsonb_typeof(v_koord) is distinct from 'array' then
    raise exception 'Die Aufgaben sind nicht lesbar — nichts eingetragen' using errcode = '22023';
  end if;
  select t.value into v_t from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_n limit 1;
  v_t := public.netz_teile_fertig(v_folge, p_nr, v_auf_n, v_koord, v_t);   -- lot P2 : étape à parties → « erledigt » seulement quand TOUTES les parties le sont ; clé AUS ou sans parties : v_t tel quel (hier : —)
  if v_t is null or coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft') then
    raise exception 'Dieser Schritt ist noch nicht erledigt' using errcode = '22023';
  end if;
  select t.value into v_m from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_m limit 1;
  v_m := public.netz_teile_aufgabe(v_folge, p_nr + 1, v_auf_m, v_koord, v_m);   -- lot P2 : l'étape n + 1 à parties → la tâche de sa partie 1 ; clé AUS ou sans parties : v_m tel quel (hier : —)
  if public.netz_teile_von(v_folge, p_nr, v_m ->> 'abhaengigVon', v_auf_n) then v_auf_n := v_m ->> 'abhaengigVon'; end if;   -- lot P2 : relais posé depuis une partie de l'étape n ; clé AUS : jamais (hier : —)
  if v_m is null or v_m ->> 'refId' is distinct from p_kette_id or v_m ->> 'abhaengigVon' is distinct from v_auf_n then
    raise exception 'Die Weitergabe fehlt — zuerst „Erledigt melden und weitergeben“' using errcode = '22023';
  end if;
  -- le rang suivant du dossier (kette.js naechsterRang : le plus grand rang, oui compris, + 1)
  select coalesce(max(greatest(coalesce((case when jsonb_typeof(e.value -> 'rang') = 'number' then (e.value ->> 'rang')::numeric end), 0),
                               coalesce((case when jsonb_typeof(e.value #> '{freigabe,rang}') = 'number' then (e.value #>> '{freigabe,rang}')::numeric end), 0))), 0)::integer + 1
    into v_rang from jsonb_array_elements(v_d -> 'schritte') e(value);
  select p.name, p.drole into v_name, v_drole from public.profiles p where p.id = auth.uid();
  v_jetzt := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_e := v_e || jsonb_build_object(
    'stand', 'erledigt', 'rang', v_rang + 1,
    'freigabe', jsonb_build_object('von', v_name, 'rolle', v_drole, 'am', v_jetzt, 'rang', v_rang, 'sammel', false),
    'ergebnis', jsonb_build_object('tor', 'todoRepository.todoSpeichern', 'aufgabe', v_auf_m, 'schonDa', true, 'von', v_name),
    'refus', null,
    'versuche', coalesce((case when jsonb_typeof(v_e -> 'versuche') = 'number' then (v_e ->> 'versuche')::integer end), 0) + 1,
    'am', v_jetzt);
  v_d := jsonb_set(v_d, array['schritte', v_j::text], v_e) || jsonb_build_object('geaendertAm', v_jetzt);
  v_liste := jsonb_set(v_liste, array[v_i::text], v_d);
  update public.app_state
     set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:ketten' and version is not distinct from v_row.version;
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', false);
end;
$$;

-- netz_motor_ticken : corps en vigueur + lignes « -- lot P2 »
create or replace function public.netz_motor_ticken()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.netz_motor_uhr;
  w jsonb;
  v_test boolean;
  v_jetzt timestamptz := now();
  v_heute date;
  v_start timestamptz;
  v_start_tag date;
  v_lage jsonb;
  v_max_a int;
  v_max_g int;
  n_neu int := 0;
  n_exec int := 0;
  n_glocken int := 0;
  n_beob int := 0;
  n_gekappt int := 0;
  v_res text;
  d jsonb;
  r record;
  v_grund text;
  v_ende jsonb;
  v_obj text;
  v_fd boolean;
  v_id uuid;
  v_palier int;
  v_letzt timestamptz;
  v_schwelle int;
  v_nr int;
  v_pass int;
  v_stufen boolean;   -- M9 (01.12) R3c
  v_neu_echt boolean := false;   -- M9 (01.12) R3a
  v_neu_stufen boolean := false;   -- M9 (01.12) R3c
  v_epoche timestamptz;   -- M9 (01.12) R3a/R3c : le début de l'échelle en cours
  v_folge jsonb;   -- M9 (01.12) R2 : l'étape suivante au modèle
  v_vorab uuid[];   -- M9 (01.12) R3e : les destinataires, comptés AVANT de sonner
  v_max_e int;   -- M9 (01.12) netz-motor-3 C : cloches par destinataire et par jour de Berlin
  n_einheiten int := 0;   -- M9 (01.12) netz-motor-3 C : le plafond par passage, palier 4 (la GF) = UNE unité
  v_einheit int;   -- M9 (01.12) netz-motor-3 C
  v_epoche_tag date;   -- M9 (01.12) netz-motor-3 C : jour de Berlin du début de l'échelle
  v_rang int := 0;   -- M9 (01.12) netz-motor-3 C : rang d'une étape dans l'arriéré (lissage)
  v_ursprung date;   -- M9 (01.12) netz-motor-3 C : origine de l'échelle d'une étape (lissée)
  v_episode timestamptz;   -- M9 (01.12) netz-motor-3 A : début de l'épisode d'une étape rouverte (null = depuis toujours)
  v_d_erl boolean;   -- M9 (01.12) netz-motor-3 A : observations (true = vu là, false = vu absent, null = pas jugeable)
  v_d_abg boolean;   -- M9 (01.12) netz-motor-3 A
  v_f_ende boolean;   -- M9 (01.12) netz-motor-3 A
  v_f_sig boolean;   -- M9 (01.12) netz-motor-3 A
  v_n int;   -- M9 (01.12) netz-motor-3 A/G : rang d'une clé répétée
  v_st int;   -- M9 (01.12) netz-motor-3 H : niveau d'un geste créé
  v_tuer boolean;   -- M9 (01.12) netz-motor-3 G : la porte notification_upsert est là
  n_vorg int := 0;   -- M9 (01.12) netz-motor-3 H : gestes de niveau 1 (proposés / « würde vorgeschlagen »)
  n_wuerde int := 0;   -- M9 (01.12) netz-motor-3 H : simulation, destinataires qui SERAIENT sonnés (niveau ≥ 2)
  v_gekappt uuid[] := '{}'::uuid[];   -- M9 (01.12) netz-steuerung-4 (8b) : les gestes déjà comptés « gekappt » dans ce passage (ⓖ, deux tours)
  v_perf boolean := false;   -- M9 (02.12) netz-perf : la clé netz:perf_1202 (AUS = un passage d'un bloc, comme hier)
  v_t0 timestamptz := clock_timestamp();   -- M9 (02.12) netz-perf : le début de CETTE tranche
  v_budget interval;   -- M9 (02.12) netz-perf : le budget d'une tranche (2 s ; un banc peut le baisser, jamais le monter)
  v_phase text := 'b';   -- M9 (02.12) netz-perf : où en est le passage (b, c, d, f, g1, g2)
  v_pos int := 0;   -- M9 (02.12) netz-perf : le dernier élément traité de la liste de la phase
  v_liste jsonb;   -- M9 (02.12) netz-perf : la liste de la phase, figée à son début (la sémantique du curseur d'hier)
  v_i int;   -- M9 (02.12) netz-perf
  x_j jsonb;   -- M9 (02.12) netz-perf
  v_n_scheibe int := 0;   -- M9 (02.12) netz-perf : éléments traités dans CETTE tranche (au moins un avant de céder)
  v_teil boolean := false;   -- M9 (02.12) netz-perf : le budget est épuisé, le passage continue à la tranche suivante
  v_sl public.netz_perf_lauf;   -- M9 (02.12) netz-perf
  v_dmap jsonb;   -- M9 (02.12) netz-perf : les dossiers par « modèle:anlass » (le premier gagne, comme limit 1)
  v_glocken jsonb;   -- M9 (02.12) netz-perf : les Glocken actives des types jugés, lues une fois
  v_esk boolean := false;   -- lot G2 : la clé zwilling:eskalation_1204 (AUS = l'échelle d'hier : w.paliers pour toutes les étapes)
  v_ketten jsonb;   -- lot G2 : les chaînes en vigueur, { "ablauf#nr": [{ palier, nach_werktagen }, …] } (netz_eskalation_ketten, une fois par tranche)
  v_kette jsonb;   -- lot G2 : la chaîne de l'étape (null : l'échelle d'hier)
  v_k_p int;   -- lot G2 : le palier suivant de la chaîne (1 erinnerung, 2 vertretung, 3 leitung, 4 gf)
  v_k_wt int;   -- lot G2 : ses jours ouvrés après l'échéance
  v_se boolean := false;   -- lot T1 : la clé netz:schritt_ende_1204 (AUS = le moteur d'hier : un « melden » décidé ne ferme rien)
  v_meld jsonb;   -- lot T1 : les « melden » décidés des étapes ouvertes nées du moteur, { "ablauf#nr|clé d'objet": heure de la décision } (netz_schritt_ende_meldungen, une fois par tranche)
  v_mk text;   -- lot T1 : la clé de l'étape jugée dans v_meld
  v_katalog jsonb;   -- lot T1-greffe : les conditions de fin du catalogue (étapes démarrées par le Netz sans réglage), lues une fois par tranche à l'entrée de ⓒ (hier : —)
begin
  if not public.netz_motor_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  -- M9 (02.12) netz-perf : AN = la tranche ne fait jamais la queue derrière une autre (skip locked) ; un passage commencé reprend où il
  -- s'est arrêté, avec SON heure et SON jour (netz_perf_lauf), ses listes figées et ses compteurs (hier : for update, un bloc)
  v_perf := coalesce((select value->>'netz:perf_1202' from public.app_config where key='read_from'),'') = 'an';
  if v_perf then
    select * into u from public.netz_motor_uhr where id = 1 for update skip locked;
    if not found then return jsonb_build_object('lauf', 'laeuft'); end if;
    select * into v_sl from public.netz_perf_lauf where id = 1 for update;
    -- un passage en tranches abandonné (plus d'une heure, ou commencé un autre jour de Berlin) n'est pas repris : on en commence un
    -- neuf (ses gestes restent ; tout est idempotent par clé)
    if v_sl.phase is not null and (v_sl.begonnen < now() - interval '1 hour' or v_sl.lauf_heute is distinct from public.tagesbericht_heute()) then
      v_sl.phase := null;
    end if;
    v_budget := make_interval(secs => least(2000, greatest(1, coalesce(nullif(current_setting('netz.perf_budget_ms', true), '')::int, 2000))) / 1000.0);
  else
    select * into u from public.netz_motor_uhr where id = 1 for update;
  end if;
  if v_perf and v_sl.phase is not null then
    v_jetzt := v_sl.lauf_jetzt; v_heute := v_sl.lauf_heute; v_phase := v_sl.phase; v_pos := v_sl.pos; v_liste := v_sl.liste;
    w := v_sl.zust -> 'w'; v_test := (v_sl.zust ->> 'test')::boolean;
    v_max_a := (v_sl.zust ->> 'max_a')::int; v_max_g := (v_sl.zust ->> 'max_g')::int; v_max_e := (v_sl.zust ->> 'max_e')::int;
    v_tuer := (v_sl.zust ->> 'tuer')::boolean; v_stufen := (v_sl.zust ->> 'stufen')::boolean;
    v_start := (v_sl.zust ->> 'start')::timestamptz; v_start_tag := (v_sl.zust ->> 'start_tag')::date;
    v_epoche := (v_sl.zust ->> 'epoche')::timestamptz; v_epoche_tag := (v_sl.zust ->> 'epoche_tag')::date;
    n_neu := (v_sl.zust ->> 'neu')::int; n_exec := (v_sl.zust ->> 'exec')::int; n_glocken := (v_sl.zust ->> 'glocken')::int;
    n_beob := (v_sl.zust ->> 'beob')::int; n_gekappt := (v_sl.zust ->> 'gekappt')::int; n_vorg := (v_sl.zust ->> 'vorg')::int;
    n_wuerde := (v_sl.zust ->> 'wuerde')::int; n_einheiten := (v_sl.zust ->> 'einheiten')::int; v_rang := (v_sl.zust ->> 'rang')::int;
    v_gekappt := coalesce((select array_agg(g::uuid) from jsonb_array_elements_text(v_sl.zust -> 'gekappt_ids') g), '{}'::uuid[]);
    v_esk := coalesce((v_sl.zust ->> 'esk')::boolean, false);   -- lot G2 : la clé lue au DÉBUT du passage vaut pour toutes ses tranches
    v_se := coalesce((v_sl.zust ->> 'se')::boolean, false);   -- lot T1 : la clé lue au DÉBUT du passage vaut pour toutes ses tranches
    update public.netz_perf_lauf set xid = txid_current()::text where id = 1;   -- l'heure et le jour du passage valent dans cette transaction
  else
  if v_perf then
    update public.netz_perf_lauf set xid = txid_current()::text, lauf_jetzt = v_jetzt, lauf_heute = public.tagesbericht_heute(),
           begonnen = v_jetzt, scheiben = 0 where id = 1;
  end if;
  w := public.netz_motor_werte();
  v_test := public.netz_motor_testmodus();
  v_heute := public.tagesbericht_heute();
  v_max_a := case when jsonb_typeof(w -> 'max_aktionen_pro_lauf') = 'number' then greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int)) else 25 end;
  v_max_g := case when jsonb_typeof(w -> 'max_glocken_pro_lauf') = 'number' then greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int)) else 10 end;
  v_max_e := case when jsonb_typeof(w -> 'max_glocken_pro_empfaenger_tag') = 'number' then greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)) else 3 end;   -- M9 (01.12) netz-motor-3 C (hier : sans)
  v_tuer := to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is not null;   -- M9 (01.12) netz-motor-3 G (hier : sans)
  v_stufen := public.netz_motor_schalter('netz:stufen_1201');   -- M9 (01.12) R3c
  v_esk := public.netz_eskalation_an();   -- lot G2 : la clé, lue une fois au début du passage (hier : —)
  v_se := public.netz_schritt_ende_an();   -- lot T1 : la clé, lue une fois au début du passage (hier : —)

  -- ⓐ le point de départ
  -- M9 (01.12) netz-motor-3 B : une COUPURE (passage manqué, clé éteinte puis rallumée, plus de 2 h sans passage) ne remet RIEN
  -- à zéro : ni an_seit, ni echt_seit, ni l'échelle, ni les Einsprüche, ni les relais, ni les clés (quelle_id stables). Seuls le
  -- tout premier passage (an_seit), le passage RÉEL (testmodus éteint : echt_seit, R3a) et le passage AN de stufen
  -- (stufen_seit, R3c) fixent un départ (hier : plus de 2 h sans passage = an_seit et echt_seit remis à maintenant)
  if u.letzter_lauf is null or u.an_seit is null then   -- M9 (01.12) netz-motor-3 B (hier : « or u.letzter_lauf < v_jetzt - interval '2 hours' »)
    u.an_seit := v_jetzt; u.echt_seit := null;
  end if;
  if v_test then
    u.echt_seit := null;
  elsif u.echt_seit is null then
    u.echt_seit := v_jetzt;
    v_neu_echt := true;   -- M9 (01.12) R3a (hier : rien de plus)
  end if;
  v_neu_stufen := v_stufen and u.stufen_seit is null;   -- M9 (01.12) R3c : la clé stufen vient de passer AN
  u.stufen_seit := case when v_stufen then coalesce(u.stufen_seit, v_jetzt) end;   -- M9 (01.12) R3c (hier : non suivi)
  update public.netz_motor_uhr set an_seit = u.an_seit, echt_seit = u.echt_seit, stufen_seit = u.stufen_seit where id = 1;   -- M9 (01.12) R3c (hier : sans stufen_seit)
  -- M9 (01.12) R3a : départ réel (neuf ou repris) = l'échelle repart de zéro ; un geste qui SONNE né avant (wartet / vorgeschlagen)
  -- ne part plus (hinfaellig, tracé motor) ; R3c : la clé stufen passe AN = les rappels en attente d'avant tombent de même
  -- (hier : exécutés au premier passage réel, l'échelle reprenait au palier atteint)
  if not v_test and (v_neu_echt or v_neu_stufen) then
    update public.netz_motor_aktionen x
       set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = v_jetzt, erledigt_von = 'motor'
     where not x.simuliert and x.zustand in ('wartet', 'vorgeschlagen') and x.erstellt_am < v_jetzt
       and (x.aktion = 'erinnern' or (v_neu_echt and x.aktion = 'starten'));   -- M9 (01.12) netz-motor-3 B : les RELAIS en attente restent (une chaîne sans dossier ne s'ouvrirait plus) (hier : « in ('starten', 'weitergeben') »)
  end if;
  v_start := case when v_test then u.an_seit else u.echt_seit end;
  v_start_tag := (v_start at time zone 'Europe/Berlin')::date;
  v_epoche := case when v_test then u.an_seit else greatest(u.echt_seit, u.stufen_seit) end;   -- M9 (01.12) R3a/R3c
  v_epoche_tag := (v_epoche at time zone 'Europe/Berlin')::date;   -- M9 (01.12) netz-motor-3 C
  end if;   -- M9 (02.12) netz-perf : fin du début de passage (une tranche qui reprend ne le rejoue pas)
  v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());
  -- M9 (02.12) netz-perf : (1) les dossiers par clé, une fois (hier : un parcours du tableau par étape suivie, ⓒ) ;
  -- (2) les Glocken actives des types que ce passage juge (signaux des étapes ouvertes, sources des propositions ouvertes,
  -- conditions schritt_ende) : UNE lecture de notifications par type, rangée dans la lage — netz_motor_fakt_da y lit la
  -- réponse (hier : une lecture de notifications par jugement)
  v_dmap := coalesce((select jsonb_object_agg(k.k, k.x) from (
              select distinct on ((e.x ->> 'modell') || ':' || (e.x ->> 'anlass')) (e.x ->> 'modell') || ':' || (e.x ->> 'anlass') k, e.x
                from jsonb_array_elements(v_lage -> 'dossiers') with ordinality e(x, o)
               where (e.x ->> 'modell') is not null and (e.x ->> 'anlass') is not null
               order by (e.x ->> 'modell') || ':' || (e.x ->> 'anlass'), e.o) k), '{}'::jsonb);
  if to_regclass('public.notifications') is not null then
    v_glocken := coalesce((select jsonb_object_agg(t.typ, coalesce((select jsonb_object_agg(o.objekt, true)
                   from (select distinct left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) objekt
                           from public.notifications n where n.typ = t.typ and n.zurueckgezogen_am is null) o), '{}'::jsonb))
                 from (select distinct substr(z.q, 8) typ from (
                         select x.signal q from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.signal like 'glocke:%'
                         union all select p.quelle from public.tagesbericht_netz_vorschlaege p where p.stand = 'offen' and p.erstellt_am >= v_start and p.quelle like 'glocke:%'
                         union all select k.value ->> 'quelle' from jsonb_each(case when v_se then public.netz_schritt_ende_katalog() else '{}'::jsonb end) k where (k.value ->> 'quelle') like 'glocke:%' and k.key in (select x.ablauf_id || '#' || x.nr::text from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor')   -- lot T1-greffe : les Glocken des conditions du catalogue des étapes ouvertes nées du moteur, dans la MÊME lecture (clé AUS : aucune ligne)
                         union all select e.value ->> 'quelle' from jsonb_each(case when jsonb_typeof(w -> 'schritt_ende') = 'object' then w -> 'schritt_ende' else '{}'::jsonb end) e
                          where jsonb_typeof(e.value) = 'object' and (e.value ->> 'quelle') like 'glocke:%') z) t), '{}'::jsonb);
    v_lage := v_lage || jsonb_build_object('glocken', v_glocken);
  end if;

  <<lauf>> loop   -- M9 (02.12) netz-perf : les phases ⓑ…ⓖ ; « exit lauf » quand le budget de la tranche est épuisé (AN seulement)

  -- ⓑ observer les dossiers en cours (suivi seulement : aucune cloche, aucun geste)
  if v_phase = 'b' then   -- M9 (02.12) netz-perf : la liste figée au début de la phase (hier : le curseur)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(e.x order by e.o) from jsonb_array_elements(v_lage -> 'dossiers') with ordinality e(x, o)
                            where not (e.x ->> 'abgebrochen')::boolean), '[]'::jsonb);
      v_pos := 0;
    end if;
    for d, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for d in select x from jsonb_array_elements(v_lage -> 'dossiers') x where not abgebrochen)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
    v_nr := (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    -- une étape précédente encore suivie ouverte, ou un relais en attente : c'est au relais d'ouvrir (et de sonner)
    if v_nr is not null and (d ->> 'anlass') ~ '^[a-z0-9_]{2,40}$'
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr < v_nr and x.stand = 'offen'
                          and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.vorgang_id = x.id and s.aktion = 'schliessen' and s.simuliert
                                                         and (x.grund is distinct from 'wieder_offen' or s.erstellt_am >= x.eroeffnet_am))))   -- M9 (01.12) netz-motor-3 A : fermée à blanc dans l'épisode en cours (hier : la clé sim:schliessen:vorgang:<id> seule)
       and not exists (select 1 from public.netz_motor_aktionen a where a.aktion = 'weitergeben' and a.ablauf_id = d ->> 'modell'
                          and a.anlass = d ->> 'anlass' and a.nr = v_nr and a.zustand in ('wartet', 'vorgeschlagen'))
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr = v_nr and x.stand = 'geschlossen')   -- M9 (01.12) netz-motor-3 A : l'observation ne rouvre jamais une étape arrêtée par la Leitung (hier : la ligne existante suffisait, do nothing)
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr = v_nr and x.stand = 'offen')   -- M9 (02.12) netz-perf : déjà suivie ouverte = netz_motor_vorgang_oeffnen rendrait null sans rien écrire ; on ne l'appelle plus (hier : appelée, verrou de la ligne par on conflict)
       and public.netz_motor_vorgang_oeffnen(d ->> 'modell', v_nr, d ->> 'anlass', null, 'dossier', null) is not null then
      n_beob := n_beob + 1;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'c'; v_liste := null; v_pos := 0;
  end if;

  -- ⓒ fermeture observée des étapes suivies
  -- M9 (01.12) netz-motor-3 A : une fermeture REFUSÉE (nein : abgelehnt / eingespruch) laisse l'étape ouverte. Elle n'est
  -- reproposée que sur un FAIT NOUVEAU, c.-à-d. (1) une raison de fermeture DIFFÉRENTE de celles déjà refusées, ou (2) la même
  -- raison observée de nouveau APRÈS avoir été observée ABSENTE au moins une fois depuis le refus (le dossier a rouvert
  -- l'étape puis l'a refaite ; la Glocke est revenue puis repartie ; le fait D2 / la condition schritt_ende est retombé puis
  -- revenu). « Observée absente » = jugée (jamais sur un fait non jugeable : groupe D2 éteint, dossier disparu) ; tracé par
  -- netz_motor_aktionen.fakt_weg_am sur la fermeture refusée. Clé : schliessen:vorgang:<id>, puis :<n> (hier : une seule
  -- fermeture par étape, jamais reproposée)
  if v_phase = 'c' then   -- M9 (02.12) netz-perf : la liste figée (lignes entières) au début de la phase (hier : le curseur, même requête, même ordre)
    if v_se then v_meld := public.netz_schritt_ende_meldungen(); end if;   -- lot T1 : les « melden » décidés, lus une fois par tranche à l'entrée de ⓒ (seule phase qui les lit), clé AN seulement (hier : —)
    if v_se then v_katalog := public.netz_schritt_ende_katalog(); if exists (select 1 from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor' and v_katalog #>> array[x.ablauf_id || '#' || x.nr::text, 'quelle'] like 'bedingung:%') then v_lage := v_lage || jsonb_build_object('schritt_ende_ketten', public.netz_schritt_ende_ketten_stand()); end if; end if;   -- lot T1-greffe : le catalogue et, s'il faut juger une condition de chaîne, state:ketten réduit — une fois par tranche (hier : —)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.eroeffnet_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.netz_motor_vorgaenge x where x.stand = 'offen'
              and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.vorgang_id = x.id and s.aktion = 'schliessen' and s.simuliert
                                             and (x.grund is distinct from 'wieder_offen' or s.erstellt_am >= x.eroeffnet_am)))), '[]'::jsonb);   -- M9 (01.12) netz-motor-3 A : épisode en cours (hier : la clé sim:schliessen:vorgang:<id> seule)
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * … order by x.eroeffnet_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id loop ; netz-steuerung-6 (3) : l'ordre)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.netz_motor_vorgaenge, x_j);   -- M9 (02.12) netz-perf
    v_grund := null;
    v_d_erl := null; v_d_abg := null; v_f_ende := null; v_f_sig := null;   -- M9 (01.12) netz-motor-3 A (hier : v_grund seul)
    v_episode := case when r.grund = 'wieder_offen' then r.eroeffnet_am end;   -- M9 (01.12) netz-motor-3 A
    if r.herkunft = 'dossier' then
      d := v_dmap -> (r.ablauf_id || ':' || r.anlass);   -- M9 (02.12) netz-perf : le premier dossier de ce modèle et de cet anlass (hier : select x into d from jsonb_array_elements(v_lage -> 'dossiers') x where modell, anlass limit 1)
      if d is not null then
        v_d_abg := (d ->> 'abgebrochen')::boolean;   -- M9 (01.12) netz-motor-3 A : chaque observation gardée (hier : la première raison seule)
        v_d_erl := exists (select 1 from jsonb_array_elements(d -> 'schritte') s where (s ->> 'nr')::int = r.nr and s ->> 'stand' = 'erledigt');   -- M9 (01.12) netz-motor-3 A
      end if;
    end if;
    v_ende := w #> array['schritt_ende', r.ablauf_id || '#' || r.nr::text];
    if v_se and r.herkunft = 'motor' and jsonb_typeof(v_ende) is distinct from 'object' then v_ende := v_katalog -> (r.ablauf_id || '#' || r.nr::text); end if;   -- lot T1-greffe : étape née du moteur sans réglage = la condition de fin du CATALOGUE (21 conditions, katalog.js) ; chaîne introuvable = null = jamais fermée (hier : aucune)
    if jsonb_typeof(v_ende) = 'object' and coalesce(v_ende ->> 'quelle', '') ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' then   -- M9 (01.12) netz-motor-3 A : toujours jugée (hier : seulement sans raison avant)
      v_obj := case when r.signal is not null and starts_with(r.anlass, substr(r.signal, length(split_part(r.signal, ':', 1)) + 2) || ':')
                    then substr(r.anlass, length(substr(r.signal, length(split_part(r.signal, ':', 1)) + 2)) + 2) else r.anlass end;
      v_fd := public.netz_motor_fakt_da(v_ende ->> 'quelle',
                substr(v_ende ->> 'quelle', length(split_part(v_ende ->> 'quelle', ':', 1)) + 2) || ':' || v_obj, v_lage);
      v_f_ende := case when v_fd is null then null
                       else (coalesce(v_ende ->> 'wenn', 'da') = 'da' and v_fd) or (v_ende ->> 'wenn' = 'weg' and not v_fd) end;   -- M9 (01.12) netz-motor-3 A (hier : v_grund := 'fakt_da' si rempli)
    end if;
    if v_se and r.herkunft = 'motor' and v_f_ende is not true then   -- lot T1 : étape née du moteur (aucun dossier où cliquer « erledigt ») — un « melden » DÉCIDÉ (Ja de la Leitung, ou niveau 3) pour la même étape et le même objet vaut la condition de fin observée (hier : —)
      v_mk := r.ablauf_id || '#' || r.nr::text || '|' || coalesce(public.netz_schritt_ende_kennung(public.netz_schritt_ende_objekt(r.anlass, r.signal)), '');   -- lot T1 : l'objet de l'étape = son Anlass moins le type de son signal (l'expression de v_obj)
      if v_meld ? v_mk and (v_episode is null or (v_meld ->> v_mk)::timestamptz >= v_episode) then v_f_ende := true; end if;   -- lot T1 : une étape rouverte n'est refermée que par un « melden » décidé DEPUIS sa réouverture
    end if;   -- lot T1
    if r.signal is not null then
      v_f_sig := public.netz_motor_fakt_da(r.signal, r.anlass, v_lage);   -- M9 (01.12) netz-motor-3 A : toujours jugé (hier : seulement sans raison avant)
    end if;
    v_grund := case when v_d_abg then 'abgebrochen' when v_d_erl then 'erledigt' when v_f_ende then 'fakt_da'
                    when v_f_sig is false then 'signal_weg' end;   -- M9 (01.12) netz-motor-3 A : même ordre de priorité qu'hier (hier : quatre si successifs)
    -- M9 (01.12) netz-motor-3 A : la raison d'une fermeture refusée est vue ABSENTE → fakt_weg_am (hier : sans)
    update public.netz_motor_aktionen x set fakt_weg_am = v_jetzt
     where x.vorgang_id = r.id and x.aktion = 'schliessen' and not x.simuliert and x.zustand in ('eingespruch', 'abgelehnt')
       and x.fakt_weg_am is null and (v_episode is null or x.erstellt_am >= v_episode)
       and ((x.grund = 'abgebrochen' and v_d_abg is false) or (x.grund = 'erledigt' and v_d_erl is false)
         or (x.grund = 'fakt_da' and v_f_ende is false) or (x.grund = 'signal_weg' and v_f_sig is true));
    if v_grund is not null then
      -- M9 (01.12) netz-motor-3 A : déjà calculée (en attente, faite, simulée, tombée) dans l'épisode, ou couverte par un refus
      -- sans fait nouveau : rien (hier : la clé unique suffisait — et le plafond comptait ces passages « gekappt »)
      if exists (select 1 from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and x.simuliert = v_test
                    and (v_episode is null or x.erstellt_am >= v_episode) and x.zustand not in ('eingespruch', 'abgelehnt'))
         or exists (select 1 from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and not x.simuliert
                       and (v_episode is null or x.erstellt_am >= v_episode) and x.zustand in ('eingespruch', 'abgelehnt')
                       and x.grund = v_grund and x.fakt_weg_am is null) then
        continue;
      end if;
      if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
      v_n := (select count(*)::int from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and x.simuliert = v_test);   -- M9 (01.12) netz-motor-3 A
      v_id := public.netz_motor_aktion_anlegen('schliessen:vorgang:' || r.id::text || case when v_n > 0 then ':' || v_n::text else '' end,   -- M9 (01.12) netz-motor-3 A : :<n> pour une fermeture reproposée (hier : une clé par étape)
                                               'schliessen', r.id, null, r.ablauf_id, r.nr, r.anlass, r.signal, null, v_grund, v_test);
      if v_id is not null then
        n_neu := n_neu + 1;
        if (select x.stufe from public.netz_motor_aktionen x where x.id = v_id) = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
        -- M9 (01.12) R2 : mode test = fermeture À BLANC (le geste « simuliert » EST l'état simulé ; l'étape réelle reste « offen ») ;
        -- le relais est simulé comme ausfuehren le ferait (fait observé, étape née après le départ, étape suivante au modèle) :
        -- un « weitergeben » simuliert avec ses destinataires calculés, aucune cloche ; l'étape suivante d'un dossier est
        -- ensuite observée (ⓑ) et son escalade simulée (ⓕ) (hier : l'étape suivie n'était jamais fermée en mode test)
        if v_test and v_grund in ('erledigt', 'fakt_da') and (r.eroeffnet_am >= u.an_seit or r.herkunft = 'motor') and r.nr < 8 then   -- M9 (01.12) netz-motor-3 B : comme ausfuehren (hier : née après an_seit seulement)
          v_folge := null;
          select s into v_folge from public.tagesbericht_ablaeufe a,
                 jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
           where a.id = r.ablauf_id and a.archiviert_am is null and (s ->> 'nr') = (r.nr + 1)::text
           limit 1;
          if v_folge is not null then
            v_id := public.netz_motor_aktion_anlegen('weitergeben:' || r.id::text || case when v_episode is not null then ':' || floor(extract(epoch from v_episode))::bigint::text else '' end,   -- M9 (01.12) netz-motor-3 A : comme ausfuehren (hier : 'weitergeben:<id>')
                                                     'weitergeben', r.id, null, r.ablauf_id, r.nr + 1,
                                                     r.anlass, r.signal, null, null, true);
            if v_id is not null then
              -- M9 (01.12) netz-motor-3 F : le relais simulé ne compte PAS dans n_neu — en réel il naît dans l'exécution de la
              -- fermeture (ausfuehren), hors du plafond des créations ; la simulation plafonnait deux fois plus tôt (hier : n_neu + 1)
              v_vorab := public.netz_motor_empfaenger(1, v_folge ->> 'funktion_id', v_heute);
              v_vorab := public.netz_profil_empfaenger(1, r.ablauf_id, r.nr + 1, v_heute, v_vorab);   -- lot P1 : étape à profil → ses membres (sans membre : la Leitung) ; clé AUS : v_vorab tel quel (hier : —)
              v_vorab := public.netz_teile_empfaenger(1, r.ablauf_id, r.nr + 1, v_heute, v_vorab);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
              v_st := (select x.stufe from public.netz_motor_aktionen x where x.id = v_id);   -- M9 (01.12) netz-motor-3 H
              update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end,
                     glocken_tag = case when v_st >= 2 and cardinality(v_vorab) > 0 then v_heute end   -- M9 (01.12) netz-motor-3 C/H (hier : empfaenger seul)
               where x.id = v_id;
              if v_st = 1 then n_vorg := n_vorg + 1; else n_wuerde := n_wuerde + coalesce(cardinality(v_vorab), 0); end if;   -- M9 (01.12) netz-motor-3 H
            end if;
          end if;
        end if;
      end if;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'd'; v_liste := null; v_pos := 0;
  end if;

  -- ⓓ fermeture observée des propositions ouvertes (nées après le départ) ; ⓔ démarrages (niveau ≥ 2)
  if v_phase = 'd' and to_regclass('public.tagesbericht_netz_vorschlaege') is not null then   -- M9 (02.12) netz-perf (hier : if to_regclass(…) is not null)
    if v_liste is null then   -- M9 (02.12) netz-perf : la liste figée (hier : le curseur, même requête, même ordre)
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.erstellt_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", regexp_replace(x.quelle, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.tagesbericht_netz_vorschlaege x
              where x.stand = 'offen' and x.erstellt_am >= v_start), '[]'::jsonb);
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * from tagesbericht_netz_vorschlaege … loop ; netz-steuerung-6 (3) : l'ordre)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.tagesbericht_netz_vorschlaege, x_j);   -- M9 (02.12) netz-perf
      v_fd := public.netz_motor_fakt_da(r.quelle, r.anlass, v_lage);
      if v_fd is false then
        if exists (select 1 from public.netz_motor_aktionen a
                    where a.schluessel = case when v_test then 'sim:' else '' end || 'schliessen:vorschlag:' || r.id::text) then continue; end if;
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        v_id := public.netz_motor_aktion_anlegen('schliessen:vorschlag:' || r.id::text, 'schliessen', null, r.id, r.ablauf_id, r.nr, r.anlass,
                                                 r.quelle, null, 'signal_weg', v_test);   -- M9 (01.12) netz-motor-3 H : l'id gardé (hier : « if … is not null »)
        if v_id is not null then
          n_neu := n_neu + 1;
          if (select x.stufe from public.netz_motor_aktionen x where x.id = v_id) = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
        end if;
      elsif r.tun = 'starten'
            and (public.netz_motor_stufe('starten', r.ablauf_id, 1, r.quelle, v_test) ->> 'stufe')::int >= 2
            and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = r.ablauf_id and x.anlass = r.anlass and x.nr = 1
                               and not (x.stand = 'geschlossen' and x.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')))   -- M9 (01.12) netz-motor-3 A : une étape 1 arrêtée peut repartir (001500 la rouvre) (hier : toute ligne bloquait)
            and not exists (select 1 from public.netz_motor_aktionen a
                             where a.schluessel = case when v_test then 'sim:' else '' end || 'starten:vorschlag:' || r.id::text) then
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        if public.netz_motor_aktion_anlegen('starten:vorschlag:' || r.id::text, 'starten', null, r.id, r.ablauf_id, 1, r.anlass,
                                            r.quelle, null, null, v_test) is not null then
          n_neu := n_neu + 1;
        end if;
      end if;
    end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
  end if;
  if v_phase = 'd' then v_phase := 'f'; v_liste := null; v_pos := 0; end if;   -- M9 (02.12) netz-perf

  -- ⓕ escalade : un palier par étape et par jour, compté à partir de max(échéance, début de l'échelle)
  -- M9 (01.12) R3 : (a) l'échelle commence à v_epoche (départ réel, ou passage AN de stufen : (c)) — rien d'avant ne compte ;
  -- (b) le palier suivant se compte sur les rappels RÉELLEMENT faits (ausgefuehrt ; kein_empfaenger = personne à ce palier,
  -- on monte) — un rappel proposé ou en attente bloque la montée ; (d) un Einspruch / refus d'un rappel arrête l'échelle ;
  -- M9 (01.12) netz-motor-3 H : simulation — un rappel simulé de NIVEAU 1 « würde vorgeschlagen » (il attendrait un humain) BLOQUE
  -- la montée comme en réel ; seul un rappel simulé de niveau ≥ 2 (« würde läuten ») compte comme fait (hier : tout rappel
  -- simulé comptait comme fait) ;
  -- M9 (01.12) netz-motor-3 B : l'Einspruch / le refus d'un rappel vaut pour TOUTE l'étape (épisode), quel que soit le départ
  -- (hier : oublié à chaque nouvelle échelle) ;
  -- M9 (01.12) netz-motor-3 G : un rappel dont la cloche n'a pas été posée (kein_empfaenger, grund ohne_glocke : porte absente)
  -- n'est PAS fait : le même palier repart au passage suivant (clé :<n>), dès que la porte est là ; tant qu'elle manque, aucun
  -- rappel n'est créé (hier : compté fait, l'échelle s'épuisait sans que personne ne soit sonné, et ne repartait jamais) ;
  -- M9 (01.12) netz-motor-3 C : LISSAGE de l'arriéré — une étape dont l'échéance précède le début de l'échelle prend son
  -- origine à v_epoche + floor(rang / max_glocken_pro_empfaenger_tag) jours ouvrés (rang = place dans l'arriéré ouvert, par
  -- échéance puis id) : l'arriéré démarre par tranches de N étapes par jour ouvré au lieu de partir d'un bloc (hier : toutes
  -- les étapes à v_epoche, paliers synchrones)
  if v_phase = 'f' then   -- M9 (02.12) netz-perf : la liste figée (hier : le curseur, même requête, même ordre ; le rang du lissage C suit, gardé)
    if v_esk then v_ketten := public.netz_eskalation_ketten(); end if;   -- lot G2 : les chaînes, lues une fois par tranche à l'entrée de ⓕ (seule phase qui les lit), clé AN seulement (hier : —)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.frist, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.netz_motor_vorgaenge x
                            where x.stand = 'offen' and x.frist is not null), '[]'::jsonb);
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * … order by x.frist … loop)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.netz_motor_vorgaenge, x_j);   -- M9 (02.12) netz-perf
    v_episode := case when r.grund = 'wieder_offen' then r.eroeffnet_am end;   -- M9 (01.12) netz-motor-3 A
    v_ursprung := greatest(r.frist, v_epoche_tag);   -- M9 (01.12) netz-motor-3 C
    if r.frist < v_epoche_tag then   -- M9 (01.12) netz-motor-3 C : l'arriéré, lissé
      if v_rang / v_max_e > 0 then v_ursprung := public.netz_motor_werktage_plus(v_epoche_tag, v_rang / v_max_e); end if;
      v_rang := v_rang + 1;
    end if;
    -- une fermeture déjà calculée pour cette étape : on ne relance pas
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'schliessen'
                and (a.zustand in ('vorgeschlagen', 'wartet') or (v_test and a.zustand = 'simuliert'
                     and (v_episode is null or a.erstellt_am >= v_episode)))) then continue; end if;   -- M9 (01.12) R3a : en réel, une fermeture SIMULÉE ne bloque pas (hier : simuliert bloquait aussi le réel) ; netz-motor-3 A : épisode en cours
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'erinnern'
                and (v_episode is null or a.erstellt_am >= v_episode)
                and (a.zustand in ('eingespruch', 'abgelehnt')
                  or (a.simuliert = v_test and a.erstellt_am >= v_epoche
                      and (a.zustand in ('vorgeschlagen', 'wartet') or (a.zustand = 'simuliert' and a.stufe < 2)))))   -- M9 (01.12) netz-motor-3 B/H (hier : même départ seulement ; simuliert jamais bloquant)
      then continue; end if;   -- M9 (01.12) R3b/R3d (hier : sans)
    select max(a.palier), max(coalesce(a.erledigt_am, a.erstellt_am)) into v_palier, v_letzt from public.netz_motor_aktionen a
     where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test
       and a.erstellt_am >= v_epoche and (v_episode is null or a.erstellt_am >= v_episode)
       and (a.zustand = 'ausgefuehrt' or (a.zustand = 'kein_empfaenger' and a.grund is distinct from 'ohne_glocke')
         or (a.zustand = 'simuliert' and a.stufe >= 2));   -- M9 (01.12) netz-motor-3 G/H : ni une cloche non posée, ni un « würde vorgeschlagen » (hier : « in ('ausgefuehrt', 'kein_empfaenger', 'simuliert') »)
    v_palier := coalesce(v_palier, 0) + 1;
    v_kette := case when v_esk then v_ketten -> (r.ablauf_id || '#' || r.nr::text) end;   -- lot G2 : la chaîne en vigueur de l'étape (celle de l'étape, sinon de l'Ablauf ; garde-fous appliqués) (hier : —)
    if v_kette is not null then   -- lot G2 : le palier suivant DE LA CHAÎNE (un palier absent de la chaîne est sauté) et ses jours ouvrés
      select k.p, (k.e ->> 'nach_werktagen')::int into v_k_p, v_k_wt   -- lot G2
        from (select x.e, x.o, array_position(array['erinnerung', 'vertretung', 'leitung', 'gf'], x.e ->> 'palier') p   -- lot G2
                from jsonb_array_elements(v_kette) with ordinality x(e, o)) k   -- lot G2
       where k.p >= v_palier order by k.o limit 1;   -- lot G2
      if v_k_p is null then continue; end if;   -- lot G2 : la chaîne est épuisée — aucun palier de plus
      v_palier := v_k_p;   -- lot G2
    end if;   -- lot G2
    if v_palier > 4 then continue; end if;
    if v_letzt is not null and (v_letzt at time zone 'Europe/Berlin')::date >= v_heute then continue; end if;
    v_schwelle := case when jsonb_typeof(w #> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]]) = 'number'
                       then (w #>> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]])::numeric::int end;
    if v_kette is not null then v_schwelle := v_k_wt; end if;   -- lot G2 : les jours ouvrés de la chaîne de l'étape (hier : w.paliers, les mêmes pour toutes)
    if v_schwelle is null or v_schwelle < 1 then continue; end if;
    if public.netz_motor_werktage_seit(v_ursprung, v_heute) < v_schwelle then continue; end if;   -- M9 (01.12) netz-motor-3 C : origine lissée (hier : greatest(r.frist, jour de v_epoche))
    if not v_test and not v_tuer then n_gekappt := n_gekappt + 1; continue; end if;   -- M9 (01.12) netz-motor-3 G : pas de porte, pas de rappel (hier : créé, puis « ohne_glocke »)
    v_vorab := null;
    if v_test then   -- M9 (01.12) netz-motor-3 C : simulation — le plafond par destinataire et par jour, comme le réel (ⓖ) (hier : sans)
      v_st := (public.netz_motor_stufe('erinnern', r.ablauf_id, r.nr, r.signal, true) ->> 'stufe')::int;
      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);
      v_vorab := public.netz_profil_empfaenger(v_palier, r.ablauf_id, r.nr, v_heute, v_vorab);   -- lot P1 : paliers 1–2 d'une étape à profil → ses membres ; clé AUS : v_vorab tel quel (hier : —)
      v_vorab := public.netz_teile_empfaenger(v_palier, r.ablauf_id, r.nr, v_heute, v_vorab);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
      if v_palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, r.funktion_id, v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (clé AUS ou rien de réglé : v_vorab tel quel) (hier : —)
      if v_st >= 2 and exists (select 1 from unnest(v_vorab) e
                                where (select count(*) from public.netz_motor_aktionen g
                                        where g.glocken_tag = v_heute and g.simuliert and e = any (g.empfaenger)) >= v_max_e) then
        n_gekappt := n_gekappt + 1; continue;
      end if;
    end if;
    if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
    v_n := (select count(*)::int from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test
             and a.palier = v_palier and a.zustand = 'kein_empfaenger' and a.grund = 'ohne_glocke' and a.erstellt_am >= v_epoche);   -- M9 (01.12) netz-motor-3 G
    v_id := public.netz_motor_aktion_anlegen('erinnern:' || r.id::text || ':' || v_palier::text || ':' || floor(extract(epoch from greatest(v_epoche, v_episode)))::bigint::text
                                               || case when v_n > 0 then ':' || v_n::text else '' end,   -- M9 (01.12) netz-motor-3 G/A : :<n> = nouvel essai après une cloche non posée ; épisode d'une étape rouverte (hier : une clé par échelle)
                                             'erinnern', r.id, null, r.ablauf_id, r.nr, r.anlass, r.signal, v_palier, null, v_test);   -- M9 (01.12) R3a/R3c : une clé par échelle (hier : 'erinnern:<id>:<palier>', une fois pour toujours)
    if v_id is not null then
      n_neu := n_neu + 1;
      v_st := (select x.stufe from public.netz_motor_aktionen x where x.id = v_id);   -- M9 (01.12) netz-motor-3 H
      if v_st = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
      if v_test then   -- M9 (01.12) R2 : escalade simulée = destinataires calculés, aucune cloche (hier : sans destinataires)
        update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end,
               glocken_tag = case when v_st >= 2 and cardinality(v_vorab) > 0 then v_heute end   -- M9 (01.12) netz-motor-3 C/H (hier : empfaenger seul)
         where x.id = v_id;
        if v_st >= 2 then n_wuerde := n_wuerde + coalesce(cardinality(v_vorab), 0); end if;   -- M9 (01.12) netz-motor-3 H
      end if;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'g1'; v_liste := null; v_pos := 0;
  end if;

  -- ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours pour les relais nés au premier
  if not v_test then
    for v_pass in 1 .. 2 loop
      continue when v_phase = 'g2' and v_pass = 1;   -- M9 (02.12) netz-perf : une tranche qui reprend au second tour
      v_phase := 'g' || v_pass;
      if v_liste is null then   -- M9 (02.12) netz-perf : la liste figée au début du tour (hier : le curseur — les relais nés au tour 1 attendent le tour 2)
        v_liste := coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'aktion', a.aktion, 'palier', a.palier, 'vorgang_id', a.vorgang_id,
                                                    'ablauf_id', a.ablauf_id, 'nr', a.nr) order by a.faellig_ab, a.erstellt_am, (select x.frist from public.netz_motor_vorgaenge x where x.id = a.vorgang_id) nulls last, a.ablauf_id collate "C", a.nr nulls last, regexp_replace(a.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", a.aktion collate "C", a.palier nulls last, a.vorgang_id nulls last, a.id)
                               from public.netz_motor_aktionen a where a.zustand = 'wartet' and a.faellig_ab <= v_jetzt), '[]'::jsonb);   -- M9 (01.12) R3e (hier : id, aktion)
        v_pos := 0;
      end if;
      for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select a.id, … order by a.faellig_ab, … loop ; netz-steuerung-6 (3) : l'ordre)
        if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
        v_n_scheibe := v_n_scheibe + 1;
        select * into r from jsonb_to_record(x_j) as t(id uuid, aktion text, palier int, vorgang_id uuid, ablauf_id text, nr int);   -- M9 (02.12) netz-perf
        -- M9 (02.12) netz-perf : AN — un geste qu'une décision humaine tient en ce moment n'est pas attendu : il reste « wartet » pour le passage
        -- suivant (for update skip locked) ; sans concurrence, rien ne change (hier : netz_motor_ausfuehren attendait le verrou)
        if v_perf then
          perform 1 from public.netz_motor_aktionen k where k.id = r.id for update skip locked;
          if not found then continue; end if;
        end if;
        if n_exec >= v_max_a then if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; exit; end if;   -- M9 (01.12) netz-steuerung-4 (8b) : un geste retenu est compté UNE fois par passage, pas une fois par tour (hier : n_gekappt + 1 à chaque tour)
        -- M9 (01.12) R3e : le plafond compte les DESTINATAIRES (le palier 4 sonne toute la GF), comptés avant de sonner ;
        -- un geste qui dépasserait attend le passage suivant (hier : un geste = une cloche)
        -- M9 (01.12) netz-motor-3 C : (1) le palier 4 compte pour UNE unité « GF » (une GF plus grande que max_glocken_pro_lauf
        -- n'attend plus indéfiniment) ; (2) aucun destinataire ne reçoit plus de max_glocken_pro_empfaenger_tag cloches du moteur
        -- par jour de Berlin (glocken_tag) : un geste dont UN destinataire est au plafond attend (passage suivant, jour suivant ;
        -- il garde sa place : ordre faellig_ab) (hier : plafond en destinataires seulement, aucun plafond par personne)
        if r.aktion in ('starten', 'weitergeben', 'erinnern') then
          v_vorab := public.netz_motor_empfaenger(coalesce(r.palier, 1),
            case when r.aktion = 'erinnern' then (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id)
                 else (select s ->> 'funktion_id' from public.tagesbericht_ablaeufe a,
                              jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                        where a.id = r.ablauf_id and (s ->> 'nr') = coalesce(r.nr, 1)::text limit 1) end, v_heute);
          v_vorab := public.netz_profil_empfaenger(coalesce(r.palier, 1), r.ablauf_id, case when r.aktion = 'erinnern' then (select x.nr from public.netz_motor_vorgaenge x where x.id = r.vorgang_id) else coalesce(r.nr, 1) end, v_heute, v_vorab);   -- lot P1 : comptés avant de sonner ; clé AUS : v_vorab tel quel (hier : —)
          v_vorab := public.netz_teile_empfaenger(coalesce(r.palier, 1), r.ablauf_id, case when r.aktion = 'erinnern' then (select x.nr from public.netz_motor_vorgaenge x where x.id = r.vorgang_id) else coalesce(r.nr, 1) end, v_heute, v_vorab);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
          if r.aktion = 'erinnern' and r.palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id), v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)
          v_einheit := case when r.aktion = 'erinnern' and r.palier = 4 then least(1, cardinality(v_vorab)) else cardinality(v_vorab) end;   -- M9 (01.12) netz-motor-3 C (hier : cardinality)
          if n_einheiten + v_einheit > v_max_g then if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; continue; end if;   -- M9 (01.12) netz-steuerung-4 (8b) : compté une fois par passage (hier : « n_gekappt := n_gekappt + 1 » à chaque tour ; netz-motor-3 C : n_einheiten, hier n_glocken + cardinality(v_vorab))
          if exists (select 1 from unnest(v_vorab) e
                      where (select count(*) from public.netz_motor_aktionen g
                              where g.glocken_tag = v_heute and not g.simuliert and e = any (g.empfaenger)) >= v_max_e) then
            if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; continue;   -- M9 (01.12) netz-steuerung-4 (8b) : compté une fois par passage (hier : « n_gekappt := n_gekappt + 1 » à chaque tour ; netz-motor-3 C, plafond par destinataire)
          end if;
        end if;
        v_res := public.netz_motor_ausfuehren(r.id, 'motor');
        n_exec := n_exec + 1;
        if r.aktion = 'schliessen' and r.vorgang_id is not null and v_res = 'ausgefuehrt' then n_vorg := n_vorg + (select count(*)::int from public.netz_motor_aktionen x where x.vorgang_id = r.vorgang_id and x.aktion = 'weitergeben' and not x.simuliert and x.stufe = 1 and x.erstellt_am = v_jetzt); end if;   -- M9 (01.12) netz-steuerung-4 (8a) : le relais de niveau 1 que netz_motor_ausfuehren crée en fermant est un geste de niveau 1 créé par ce passage (hier : non compté dans vorgeschlagen)
        if v_res = 'ausgefuehrt' and r.aktion in ('starten', 'weitergeben', 'erinnern') then
          n_glocken := n_glocken + coalesce(cardinality((select x.empfaenger from public.netz_motor_aktionen x where x.id = r.id)), 0);   -- M9 (01.12) R3e (hier : + 1)
          n_einheiten := n_einheiten + v_einheit;   -- M9 (01.12) netz-motor-3 C (hier : sans)
        end if;
      end loop;
      exit lauf when v_teil;   -- M9 (02.12) netz-perf
      v_liste := null; v_pos := 0;
    end loop;
  end if;
  exit lauf;   -- M9 (02.12) netz-perf : le passage est complet
  end loop lauf;

  -- M9 (02.12) netz-perf : budget épuisé — le passage s'arrête AVANT l'élément v_pos + 1 de la phase v_phase ; tout est gardé pour la tranche
  -- suivante (même heure, même jour, mêmes listes, mêmes compteurs) ; l'horloge du moteur (netz_motor_uhr) n'avance qu'à la fin
  if v_teil then
    update public.netz_perf_lauf
       set phase = v_phase, pos = v_pos, liste = v_liste, lauf_jetzt = v_jetzt, lauf_heute = v_heute, xid = null,
           scheiben = coalesce(scheiben, 0) + 1, begonnen = coalesce(begonnen, v_jetzt),
           zust = jsonb_build_object('w', w, 'test', v_test, 'max_a', v_max_a, 'max_g', v_max_g, 'max_e', v_max_e, 'tuer', v_tuer,
                    'stufen', v_stufen, 'start', v_start, 'start_tag', v_start_tag, 'epoche', v_epoche, 'epoche_tag', v_epoche_tag,
                    'neu', n_neu, 'exec', n_exec, 'glocken', n_glocken, 'beob', n_beob, 'gekappt', n_gekappt, 'vorg', n_vorg,
                    'wuerde', n_wuerde, 'einheiten', n_einheiten, 'rang', v_rang, 'gekappt_ids', to_jsonb(v_gekappt))
     where id = 1;
    if v_esk then update public.netz_perf_lauf set zust = zust || '{"esk": true}'::jsonb where id = 1; end if;   -- lot G2 : la clé du passage, gardée pour la tranche suivante
    if v_se then update public.netz_perf_lauf set zust = zust || '{"se": true}'::jsonb where id = 1; end if;   -- lot T1 : la clé du passage, gardée pour la tranche suivante
    return jsonb_build_object('lauf', 'teil', 'phase', v_phase, 'pos', v_pos);
  end if;
  if v_perf then
    update public.netz_perf_lauf set phase = null, pos = null, liste = null, zust = null, xid = null, lauf_jetzt = null, lauf_heute = null,
           letzte_scheiben = coalesce(scheiben, 0) + 1, scheiben = 0, begonnen = null, letzte_dauer = clock_timestamp() - coalesce(begonnen, v_jetzt)
     where id = 1;
  end if;

  update public.netz_motor_uhr
     set letzter_lauf = v_jetzt, letzter_modus = case when v_test then 'test' else 'echt' end,
         letzte_zaehler = jsonb_build_object('beobachtet', n_beob, 'neu', n_neu, 'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt,
                                             'vorgeschlagen', n_vorg, 'wuerde_laeuten', n_wuerde)   -- M9 (01.12) netz-motor-3 H (hier : sans vorgeschlagen / wuerde_laeuten)
   where id = 1;
  return jsonb_build_object('lauf', case when v_test then 'test' else 'echt' end, 'beobachtet', n_beob, 'neu', n_neu,
                            'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt,
                            'vorgeschlagen', n_vorg, 'wuerde_laeuten', n_wuerde);   -- M9 (01.12) netz-motor-3 H (hier : sans vorgeschlagen / wuerde_laeuten)
end;
$$;

-- netz_motor_ausfuehren : corps en vigueur + lignes « -- lot P2 »
create or replace function public.netz_motor_ausfuehren(p_id uuid, p_wer text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a public.netz_motor_aktionen;
  v public.netz_motor_vorgaenge;
  p public.tagesbericht_netz_vorschlaege;
  u public.netz_motor_uhr;
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (hier : tagesbericht_heute())
  v_name text;
  v_neu uuid;
  v_empf uuid[] := '{}'::uuid[];
  v_ergebnis text := 'ausgefuehrt';
  v_lage jsonb;
  v_stufe int;
  v_n int;   -- M9 (01.12) mineure : le nombre de cloches réellement posées (hier : ignoré)
  v_sk jsonb;   -- lot t6b : ce qui vaut pour ce signal (canal, heures calmes) — lu seulement clé AN, moteur seul
  v_kanal text := 'glocke';   -- lot t6b : glocke = hier
  v_ruhe timestamptz;   -- lot t6b : la fin de la fenêtre d'heures calmes, si l'on est dedans
begin
  select * into a from public.netz_motor_aktionen x where x.id = p_id for update;
  if a.id is null then return 'unbekannt'; end if;
  if a.zustand not in ('wartet', 'vorgeschlagen') then return a.zustand; end if;
  if public.netz_motor_testmodus() then return 'testmodus'; end if;   -- mode test : RIEN n'est exécuté
  -- le moteur seul : le niveau est rejugé au moment d'agir (clé stufen éteinte, niveau baissé, garde-fou ajouté)
  if p_wer = 'motor' then
    v_stufe := (public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal) ->> 'stufe')::int;
    if v_stufe < 2 then
      update public.netz_motor_aktionen x
         set zustand = case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end, stufe = v_stufe, faellig_ab = null,
             erledigt_am = case when v_stufe = 0 then public.netz_perf_jetzt() end,   -- M9 (02.12) netz-perf (hier : now())
             erledigt_von = case when v_stufe = 0 then 'motor' end
       where x.id = a.id;
      return case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end;
    end if;
  end if;
  if p_wer = 'motor' and a.aktion in ('starten', 'weitergeben', 'erinnern') and public.netz_signal_kanal_an() then   -- lot t6b : le Netz SEUL, un geste qui sonne, clé AN (AUS : rien de plus n'est lu)
    v_sk := public.netz_signal_kanal_von(a.signal);   -- lot t6b
    v_kanal := case when a.aktion = 'erinnern' and coalesce(a.palier, 1) >= 3 then 'glocke' else coalesce(v_sk ->> 'kanal', 'glocke') end;   -- lot t6b : une escalade vers la Leitung / la GF sonne toujours (décision M10 pt 20)
    if v_kanal = 'glocke' then   -- lot t6b : heures calmes — un geste qui SONNERAIT attend la fin de la fenêtre ; rien d'autre n'est écrit
      v_ruhe := public.netz_signal_kanal_ruhe_bis(v_sk, public.netz_perf_jetzt());   -- lot t6b : heures calmes, ou samedi / dimanche si « wochenende »
      if v_ruhe is not null then   -- lot t6b
        update public.netz_motor_aktionen x set faellig_ab = v_ruhe where x.id = a.id;   -- lot t6b
        return 'wartet';   -- lot t6b : il repasse par tout le moteur au premier passage après la fenêtre (plafonds compris)
      end if;   -- lot t6b
    end if;   -- lot t6b
  end if;   -- lot t6b
  select coalesce(x.name, a.ablauf_id) into v_name from public.tagesbericht_ablaeufe x where x.id = a.ablauf_id;
  v_name := coalesce(v_name, a.ablauf_id);
  if a.vorgang_id is not null then
    select * into v from public.netz_motor_vorgaenge x where x.id = a.vorgang_id for update;
  end if;
  if a.vorschlag_id is not null then
    select * into p from public.tagesbericht_netz_vorschlaege x where x.id = a.vorschlag_id;
  end if;

  if a.aktion = 'schliessen' and a.vorgang_id is not null then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      update public.netz_motor_vorgaenge x set stand = 'geschlossen', geschlossen_am = public.netz_perf_jetzt(), geschlossen_von = p_wer, grund = a.grund   -- M9 (02.12) netz-perf (hier : now())
      
       where x.id = v.id;
      -- RELAIS : seulement après un fait observé (pas quand la raison a disparu), et seulement pour une étape née après
      -- le départ réel (aucun arriéré rattrapé)
      select * into u from public.netz_motor_uhr where id = 1;
      if a.grund in ('erledigt', 'fakt_da') and u.echt_seit is not null and (v.eroeffnet_am >= u.echt_seit or v.herkunft = 'motor') and v.nr < 8 then   -- M9 (01.12) netz-motor-3 B : une étape née d'un départ ou d'un relais (herkunft motor : toujours en réel, jamais un arriéré) relaie même née avant un départ réel repris — sinon une chaîne sans dossier ne s'ouvre plus (hier : née après echt_seit seulement)
        perform public.netz_motor_aktion_anlegen('weitergeben:' || v.id::text || case when v.grund = 'wieder_offen' then ':' || floor(extract(epoch from v.eroeffnet_am))::bigint::text else '' end,   -- M9 (01.12) netz-motor-3 A : une étape rouverte relaie de nouveau (hier : 'weitergeben:<id>', une fois pour toujours)
                                                 'weitergeben', v.id, null, v.ablauf_id, v.nr + 1,
                                                 v.anlass, v.signal, null, null, false);
      end if;
    end if;
  elsif a.aktion = 'schliessen' then
    if p.id is null or p.stand <> 'offen' then v_ergebnis := 'hinfaellig'; end if;
    -- la proposition reste telle quelle (stand) ; tagesbericht_netz_vorschlaege_lesen ne la rend plus (20261201001200)
  elsif a.aktion = 'starten' then
    v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());
    if p.id is null or p.stand <> 'offen' or public.netz_motor_fakt_da(p.quelle, p.anlass, v_lage) is false then
      v_ergebnis := 'hinfaellig';
    else
      v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, 1, a.anlass, p.quelle, 'motor', p.id);
      if v_neu is null then
        v_ergebnis := 'hinfaellig';
      else
        v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
        v_empf := public.netz_profil_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P1 : starten (hier : —)
        v_empf := public.netz_teile_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
        update public.netz_motor_aktionen x set vorgang_id = v_neu where x.id = a.id;
      end if;
    end if;
  elsif a.aktion = 'weitergeben' then
    v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, a.nr, a.anlass, a.signal, coalesce(v.herkunft, 'motor'), v.vorschlag_id);
    if v_neu is null then
      v_ergebnis := 'hinfaellig';   -- pas d'étape suivante au modèle, ou déjà suivie (observée au dossier)
    else
      v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
      v_empf := public.netz_profil_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P1 : weitergeben (hier : —)
      v_empf := public.netz_teile_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
    end if;
  elsif a.aktion = 'erinnern' then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);
      v_empf := public.netz_profil_empfaenger(a.palier, a.ablauf_id, v.nr, v_heute, v_empf);   -- lot P1 : erinnern, paliers 1–2 (hier : —)
      v_empf := public.netz_teile_empfaenger(a.palier, a.ablauf_id, v.nr, v_heute, v_empf);   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)
      if a.palier = 3 then v_empf := public.netz_verantwortung_empfaenger(a.ablauf_id, v.funktion_id, v_heute, v_empf); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)
    end if;
  end if;

  if v_ergebnis = 'ausgefuehrt' and a.aktion in ('starten', 'weitergeben', 'erinnern') then
    if cardinality(v_empf) = 0 then
      v_ergebnis := 'kein_empfaenger';
    else
      if v_kanal = 'glocke' then   -- lot t6b : la cloche d'hier (clé AUS, Ja de la Leitung, canal glocke)
      v_n := public.netz_motor_glocke(v_empf, a.id,   -- M9 (01.12) mineure : le nombre est lu (hier : perform)
        'Ablauf „' || v_name || '“ · Schritt ' || coalesce(a.nr, 1)::text,
        case a.aktion
          when 'starten' then 'Das Netz hat diesen Ablauf gestartet — der erste Schritt liegt heute bei dir.'
          when 'weitergeben' then 'Der vorige Schritt ist erledigt — dieser Schritt liegt heute bei dir.'
          else case a.palier
            when 1 then 'Dieser Schritt ist überfällig — bitte erledigen.'
            when 2 then 'Dieser Schritt ist überfällig — du bist als Vertretung gefragt.'
            when 3 then 'Dieser Schritt ist überfällig — zur Kenntnis der Leitung.'
            else 'Dieser Schritt ist überfällig — zur Kenntnis der Geschäftsführung.' end
        end);
      else   -- lot t6b : digest / still — le geste est fait, la cloche immédiate ne part pas ; destinataires et jour écrits comme hier (plafonds inchangés)
        v_n := public.netz_signal_kanal_ablegen(v_empf, a.id, v_kanal);   -- lot t6b
      end if;   -- lot t6b
      if v_n = 0 then v_ergebnis := 'kein_empfaenger'; end if;   -- M9 (01.12) mineure : aucune cloche posée (porte absente) = pas faite, tracée grund ohne_glocke (hier : ausgefuehrt)
    end if;
  end if;
  update public.netz_motor_aktionen x
     set zustand = v_ergebnis, erledigt_am = public.netz_perf_jetzt(), erledigt_von = p_wer,   -- M9 (02.12) netz-perf (hier : now())
         grund = case when v_n = 0 then 'ohne_glocke' else x.grund end,   -- M9 (01.12) mineure (hier : grund inchangé)
         glocken_tag = case when v_n > 0 then v_heute else x.glocken_tag end,   -- M9 (01.12) netz-motor-3 C : le jour de Berlin des cloches posées (plafond par destinataire et par jour) (hier : non tenu)
         empfaenger = case when cardinality(v_empf) > 0 then v_empf end
   where x.id = a.id;
  return v_ergebnis;
end;
$$;
-- <<< lot P2
