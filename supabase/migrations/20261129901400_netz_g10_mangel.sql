-- =============================================================================
-- 20261129901400 · NETZ G10 (remarque de M3, bus t31p, 29.11) — Rückgabe mit Mangel : AVANT tout allumage de
-- tagesbericht:netz_rueckgabe_mangel. BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- CE QUI CHANGE dans le cas Mangel de tagesbericht_netz_ereignisse_fuhrpark() (corps de 20261129901300), et rien d'autre :
--  ① RÉGRESSION de G9 réparée : un texte entièrement non latin (cyrillique, arabe, emoji…) que la normalisation vide est un
--     Mangel (« царапина на двери ») — le test : reste-t-il un signe non ASCII hors ponctuation et espaces Unicode
--     (sans dépendre de la classe [[:alnum:]], qui ne voit pas ces lettres sous la collation C) ;
--  ② Josan : la signature d'un protocole coché inclut aussi le md5 de ses Bemerkungen normalisées (le formulaire n'a PAS de
--     texte par ligne : formular.zustand ne porte que ok / mangel / nicht_geprueft ; le texte libre du protocole est la seule
--     description) — un dégât neuf décrit autrement, sur une ligne déjà cochée, fait un fait ; recopié à l'identique, non ;
--  ③ vides en plus : « … festgestellt / erkennbar / vorhanden / bekannt / gefunden / sichtbar » après « kein… + dégât »
--     (« keine Mängel festgestellt », « Keine sichtbaren Vorschäden festgestellt »), les graphies ue / oe / ae
--     (« wie uebernommen », « unveraendert », « beschaedigung »), « k.A. », « keine Angaben » ; les accents NFD (lettre +
--     diacritique combinant U+0300–U+036F) se normalisent comme les accents NFC (les diacritiques sont supprimés).
-- Les autres cas (Wartung, Versicherung, Bußgeld, TÜV) sont repris À L'OCTET. Mêmes droits, même commentaire ; aucune donnée
-- touchée ; aucun DELETE ; aucune table neuve ; aucun redéploiement de la fonction edge.
-- Inverse : supabase/rollback/20261129901400_netz_g10_mangel_inverse.sql (le corps posé de 901300, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-g10-mangel-pglite.test.js.
-- =============================================================================

do $g10$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') is null then
    raise exception '20261129901400 : 20261129901300 doit être posée avant' using errcode = 'P0001';
  end if;
end
$g10$;

create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_fp jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_fp := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:fuhrpark'), ''), '{}')::jsonb;
  exception when others then
    v_fp := '{}'::jsonb;
  end;
  if jsonb_typeof(v_fp) is distinct from 'object' then return '[]'::jsonb; end if;

  with fz as (   -- véhicules présents : id, statut et (HU/TÜV) le jour d'échéance seulement
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status,
           case when left(coalesce(f.v ->> 'tuevBis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(f.v ->> 'tuevBis', 10) end tuev
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), pa as (     -- G9 (901300) + G10 (901400) : TOUS les protocoles non révoqués ; la SIGNATURE du Mangel (null = aucun), jamais le texte
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, p.v ->> 'art' art, coalesce(p.v ->> 'ts', '') ts,
           case when left(coalesce(p.v ->> 'ts', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'ts', 10) end tag,
           case
             when jsonb_typeof(p.v -> 'formular') = 'object' then   -- formulaire Josan : les CASES décident ; le texte ne sert qu'à « neuf ou recopié »
               (select case when count(*) > 0 or j.sd
                            then 'j:' || coalesce(string_agg(z.key, ',' order by z.key), '') || case when j.sd then ':d' else '' end
                                 || case when n.t <> '' then ':' || md5(n.t) when n.fremd then ':' || md5(n.roh) else '' end end
                  from jsonb_each_text(case when jsonb_typeof(p.v -> 'formular' -> 'zustand') = 'object' then p.v -> 'formular' -> 'zustand' else '{}'::jsonb end) z
                 where z.value = 'mangel')
             when n.t = '' then case when n.fremd then 't:' || md5(n.roh) end   -- G10 : écriture non latine (ou emoji) = un Mangel
             when n.t in ('ok', 'o k', 'okay', 'i o', 'io', 'in ordnung', 'alles ok', 'alles okay', 'alles in ordnung', 'alles gut', 'alles i o', 'nein', 'nichts', 'nix', 'na', 'n a', '0', 'x', 'k a', 'ka', 'wie ubernommen', 'wie uebernommen', 'wie bei ubernahme', 'wie bei uebernahme', 'wie bei der ubernahme', 'wie bei der uebernahme', 'wie ubergeben', 'wie uebergeben', 'unverandert', 'unveraendert', 'ohne befund', 'ob', 'o b') or n.t ~ '^(kein|keine|keinen|keiner|keinerlei|ohne)( (neue|neuen|weitere|weiteren|sonstige|sonstigen|besondere|besonderen|sichtbare|sichtbaren|erkennbare|erkennbaren|bekannte|bekannten))*( (mangel|maengel|schaden|schaeden|vorschaden|vorschaeden|kratzer|delle|dellen|beschadigung|beschadigungen|beschaedigung|beschaedigungen|auffalligkeit|auffalligkeiten|auffaelligkeit|auffaelligkeiten|beanstandung|beanstandungen|befund|befunde|bemerkung|bemerkungen|problem|probleme|defekt|defekte|vorkommnis|vorkommnisse|angabe|angaben))?( (festgestellt|erkennbar|vorhanden|bekannt|gefunden|sichtbar))?$' then null
             else 't:' || md5(n.t)
           end sig
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'protokolle') = 'array' then v_fp -> 'protokolle' else '[]'::jsonb end) p(v)
      cross join lateral (select coalesce(p.v -> 'formular' ->> 'schaedenDokumentiert', '') = 'true' sd) j
      cross join lateral (   -- t : minuscules latines sans accent (NFD compris), tirets et espaces Unicode → espace ; fremd : reste-t-il
                             --  un signe non ASCII hors ponctuation (cyrillique, arabe, emoji…) ; roh : pour la signature seulement
        select btrim(regexp_replace(lower(translate(replace(replace(m.m, 'ß', 'ss'), 'ẞ', 'ss'), 'ÄÖÜäöüÀÁÂÃàáâãÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕóòôõÚÙÛúùûÇçÑñ–—‒−‐‑…„“”‚‘’«»·•   ​̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡', 'aouaouaaaaaaaaeeeeeeeeiiiiiiiioooooooouuuuuuccnn                     ')), '[^a-z0-9]+', ' ', 'g')) t,
               btrim(regexp_replace(translate(m.m, '–—‒−‐‑…„“”‚‘’«»·•   ​̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡', '                     '), '[' || chr(1) || '-' || chr(127) || ']', '', 'g')) <> '' fremd,
               lower(btrim(m.m)) roh
          from (select coalesce(p.v ->> 'maengel', '') m) m) n
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
       and coalesce(p.v ->> 'widerrufen', 'false') <> 'true'
  ), pk as (     -- le Mangel du protocole PRÉCÉDENT du même véhicule (un défaut recopié n'est pas un fait neuf)
    select pa.id, pa.fz_id, pa.art, pa.tag, pa.sig, lag(pa.sig) over (partition by pa.fz_id order by pa.ts, pa.id) vorher
      from pa
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag > to_char(v_heute, 'YYYY-MM-DD') and er.tag <= to_char(v_heute + 30, 'YYYY-MM-DD')
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis <= to_char(v_heute + 60, 'YYYY-MM-DD') and vs.bis >= to_char(v_heute - 30, 'YYYY-MM-DD')
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis > vs.bis)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag <= to_char(v_heute, 'YYYY-MM-DD') and er.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- HU/TÜV (20261129900200) : échéance dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet = id du véhicule
    -- et jour d'échéance (« <id>.<AAAAMMJJ> ») : un nouveau cycle HU est un nouvel Anlass, proposé une fois.
    select 'fuhrpark:tuev_faellig', fz.id || '.' || replace(fz.tuev, '-', '')
      from fz
     where coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') = 'an'
       and fz.status <> 'stillgelegt' and fz.tuev is not null and length(fz.id) <= 71
       and fz.tuev <= to_char(v_heute + 30, 'YYYY-MM-DD') and fz.tuev >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- Rückgabe mit Mangel (20261129901200, G9 20261129901300) : restitution non révoquée, ≤ 30 jours, Mangel NEUF ; objet = id du protocole
    select 'fuhrpark:rueckgabe_mangel', pk.id
      from pk join fz on fz.id = pk.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') = 'an'
       and pk.art = 'rueckgabe' and pk.sig is not null and pk.sig is distinct from pk.vorher and pk.tag is not null
       and pk.tag <= to_char(v_heute, 'YYYY-MM-DD') and pk.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld / HU-TÜV / Rückgabe mit Mangel als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';
