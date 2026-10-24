-- =============================================================================
-- 20261024120000_t11_divergenz_gezielt_aufheben.sql
-- LA MARQUE DE DIVERGENCE SE LÈVE LÀ OÙ ELLE EST NÉE.
-- =============================================================================
-- POURQUOI. Mesure du 24.10.2026 (docs/RENDUS/divergenzmarken-24-10.md) : seize
-- Divergenzmarken ouvertes en production, et UNE SEULE porte pour les lever —
-- `divergenz_aufheben(wer, grund)`, qui fait `update … where aufgehoben_am is
-- null` : aucun filtre, ni par id, ni par geste, ni par source. Deux
-- conséquences, et les deux sont graves.
--
--  ① LE SUCCÈS NE PEUT PAS SE SIGNER. `baustelleCascade.js` pose une marque
--    quand sa branche « tabellen » tombe, et referme son journal de cascade
--    quand la même branche réussit. Elle ne pouvait PAS lever sa propre marque
--    au succès : la seule porte disponible aurait du même geste levé la marque
--    d'une restauration qui, elle, n'a réellement pas atteint les tables.
--    Lever une telle marque « signerait » une réconciliation fausse — c'est le
--    risque que la mesure nomme avant tout autre.
--
--  ② L'HUMAIN LÈVE À L'AVEUGLE. Le geste de levée est un acte signé (décision
--    de Wilfrid, 24.09.2026 : « c'est un humain qui affirme que les deux étages
--    se sont rejoints, jamais un programme »). Mais il n'avait aucun moyen de
--    dire SUR QUOI il signait : il levait tout ce qui était ouvert à cette
--    seconde, y compris une marque née entre sa lecture et son clic.
--
-- CE QUE CETTE MIGRATION FAIT, ET RIEN DE PLUS.
--  · `divergenz_marken.quelle` — d'où vient la marque. Pour la cascade, c'est
--    son identifiant DÉTERMINISTE de journal (« baustelle_geloescht:koln-hbf ») :
--    le même pour l'échec et pour la reprise réussie, donc le lien tient même
--    quand la reprise a lieu des jours plus tard, depuis un autre poste.
--  · `divergenz_marke_aufheben(id, wer, grund)` — UNE marque, par son id.
--  · `divergenz_quelle_aufheben(quelle, wer, grund)` — les marques D'UNE source,
--    et rien d'autre ; une source vide est REFUSÉE, pour que la porte ciblée ne
--    dégénère jamais en « lever tout » par mégarde.
--  · `divergenz_aufheben(wer, grund, erwartet)` — le « lever tout » RESTE celui
--    de l'humain, et devient borné : il faut dire COMBIEN de marques on croit
--    lever. Si le compte réel diffère, rien n'est levé et le motif nomme les
--    deux chiffres. L'ancienne forme à deux arguments ne lève plus rien : elle
--    répond en nommant les trois portes.
--
-- CE QU'ELLE NE FAIT PAS. Elle ne lève AUCUNE marque, ne touche aucune ligne
-- existante, n'écrit ni ne supprime une donnée. Les seize marques de production
-- restent ouvertes : les refermer est un geste humain, et il se fait maintenant
-- par la porte qui convient à chacune (par id après contrôle, ou par source
-- pour une cascade rejouée au vert). La colonne `quelle` reste nulle pour
-- elles : elles sont nées avant qu'elle existe.
--
-- Garde : src/__tests__/t11-divergenz-gezielt-aufheben-pglite.test.js
-- ÉCRITE ET JAMAIS APPLIQUÉE depuis la fenêtre qui l'écrit : seul le banc
-- l'exécute, en mémoire (PGlite). La pose passe par la fenêtre POSE.
-- =============================================================================

-- ---------------------------------------------------------------------------
--  1. D'OÙ VIENT LA MARQUE.
-- ---------------------------------------------------------------------------
alter table public.divergenz_marken add column if not exists quelle text;
comment on column public.divergenz_marken.quelle is
  'D''ou vient la marque : pour une cascade, son identifiant deterministe de journal (« baustelle_geloescht:<nom> »). Nul pour une marque posee sans source — elle ne se leve alors que par son id, ou par le geste borne de l''humain.';

-- Les marques OUVERTES d'une source : la seule lecture que la levée ciblée
-- fait, et la table en portera peu de lignes ouvertes à la fois.
create index if not exists divergenz_marken_offen_quelle_idx
  on public.divergenz_marken (quelle) where aufgehoben_am is null;

-- ---------------------------------------------------------------------------
--  2. LA POSE PORTE SA SOURCE.
--     Le corps ne change pas d'un signe par rapport à k4b (20260912320000) :
--     même garde de droit, même motif obligatoire, mêmes replis. Un argument
--     de plus, en dernier et avec son défaut, pour que les appels à cinq
--     arguments nommés qui existent déjà (backup.js:1991 et :2008,
--     demo/global.js:901) continuent de passer au mot près.
--     Le DROP est nécessaire : garder les deux formes rendrait un appel à cinq
--     arguments ambigu, et PostgreSQL le refuserait.
-- ---------------------------------------------------------------------------
drop function if exists public.divergenz_setzen(text, text, text, jsonb, jsonb);

create function public.divergenz_setzen(
  p_geste text, p_wer text, p_grund text,
  p_kv_stand jsonb default null, p_tabellen_stand jsonb default null,
  p_quelle text default null)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare v_id uuid;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz setzen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  insert into public.divergenz_marken (geste, wer, grund, kv_stand, tabellen_stand, quelle)
  values (coalesce(nullif(btrim(p_geste), ''), 'manuell'),
          coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
          p_grund, p_kv_stand, coalesce(p_tabellen_stand, public.betriebsdaten_zaehlen()),
          nullif(btrim(coalesce(p_quelle, '')), ''))
  returning id into v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------------
--  3. UNE MARQUE, PAR SON ID.
--     Le geste le plus étroit de la maison : l'humain a lu la ligne, il la
--     nomme, il signe. Rend 0 quand la marque n'existe pas ou qu'elle est
--     déjà levée — relever n'est pas une erreur, c'est un non-geste, et le
--     chiffre le dit.
-- ---------------------------------------------------------------------------
create or replace function public.divergenz_marke_aufheben(
  p_id uuid, p_wer text, p_grund text)
returns integer
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare n int;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz aufheben' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  if p_id is null then
    raise exception 'Die Marke ist Pflicht: ohne id gibt es kein Ziel' using errcode = '23514';
  end if;
  update public.divergenz_marken
     set aufgehoben_am = now(),
         aufgehoben_von = coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
         aufhebung_grund = p_grund
   where id = p_id and aufgehoben_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------
--  4. LES MARQUES D'UNE SOURCE.
--     C'est la porte que la cascade appelle quand sa branche réussit : elle ne
--     peut lever QUE ce que cette cascade-là a posé. Une source vide est
--     refusée, et c'est le coeur de la borne : sans cette garde, un appelant
--     dont la source est tombée à null lèverait tout, et le ferait en silence.
-- ---------------------------------------------------------------------------
create or replace function public.divergenz_quelle_aufheben(
  p_quelle text, p_wer text, p_grund text)
returns integer
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare n int; v_quelle text;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz aufheben' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  v_quelle := nullif(btrim(coalesce(p_quelle, '')), '');
  if v_quelle is null then
    raise exception 'Quelle ist Pflicht: ohne Quelle waere das ein Aufheben von allem'
      using errcode = '23514';
  end if;
  update public.divergenz_marken
     set aufgehoben_am = now(),
         aufgehoben_von = coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
         aufhebung_grund = p_grund
   where quelle = v_quelle and aufgehoben_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------
--  5. LE « LEVER TOUT » RESTE À L'HUMAIN, ET IL EST BORNÉ.
--     La borne n'est pas un plafond arbitraire : c'est le NOMBRE ATTENDU.
--     L'humain lit la liste des marques ouvertes, compte, et signe pour ce
--     compte-là. Si une marque est née entre sa lecture et son clic, le compte
--     ne tombe plus juste et RIEN n'est levé — il relit. C'est exactement la
--     précaution que la mesure demande avant de s'en servir (« vérifier
--     qu'aucune des 16 n'est un wiederherstellung dont le défaut reste non
--     résolu »), rendue impossible à oublier.
--
--     L'ancienne forme à deux arguments ne lève donc plus rien : elle répond
--     en nommant ce qu'elle veut et les deux portes plus étroites. Le DROP est
--     nécessaire pour que l'appel à deux arguments atteigne la forme neuve au
--     lieu d'être ambigu.
--
--     LA REQUÊTE À LIRE AVANT DE SIGNER :
--       select id, geste, quelle, wer, grund, gesetzt_am
--         from public.divergenz_marken
--        where aufgehoben_am is null order by gesetzt_am;
-- ---------------------------------------------------------------------------
drop function if exists public.divergenz_aufheben(text, text);

create function public.divergenz_aufheben(
  p_wer text, p_grund text, p_erwartet integer default null)
returns integer
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare n int; v_offen int;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz aufheben' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  if p_erwartet is null or p_erwartet < 1 then
    raise exception 'Die erwartete Anzahl ist Pflicht (mindestens 1). Erst lesen, dann zaehlen, dann zeichnen: select id, geste, quelle, grund from public.divergenz_marken where aufgehoben_am is null. Fuer eine einzelne Marke: divergenz_marke_aufheben(id, wer, grund). Fuer eine Kaskade: divergenz_quelle_aufheben(quelle, wer, grund).'
      using errcode = '23514';
  end if;
  select count(*) into v_offen from public.divergenz_marken where aufgehoben_am is null;
  if v_offen <> p_erwartet then
    raise exception 'Die erwartete Anzahl stimmt nicht: % erwartet, % offen. Es wurde nichts aufgehoben — bitte die Liste neu lesen.',
      p_erwartet, v_offen using errcode = '23514';
  end if;
  update public.divergenz_marken
     set aufgehoben_am = now(),
         aufgehoben_von = coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
         aufhebung_grund = p_grund
   where aufgehoben_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------
--  6. LES DROITS — exactement ceux de k4b, étendus aux deux portes neuves.
--     Ouvertes au navigateur, refusées à qui n'a pas `config.write` : la garde
--     est DANS la fonction, et c'est elle qui tranche.
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'public.divergenz_setzen(text, text, text, jsonb, jsonb, text)',
    'public.divergenz_marke_aufheben(uuid, text, text)',
    'public.divergenz_quelle_aufheben(text, text, text)',
    'public.divergenz_aufheben(text, text, integer)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

comment on function public.divergenz_marke_aufheben(uuid, text, text) is
  'Leve UNE marque de divergence, par son id. Le motif est obligatoire : c''est la signature de l''humain qui affirme que les deux etages se sont rejoints.';
comment on function public.divergenz_quelle_aufheben(text, text, text) is
  'Leve les marques OUVERTES d''une seule source (pour une cascade : son identifiant deterministe de journal). Une source vide est refusee.';
comment on function public.divergenz_aufheben(text, text, integer) is
  'Leve TOUTES les marques ouvertes — geste humain, borne par le nombre attendu. Si le compte reel differe, rien n''est leve.';
