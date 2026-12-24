-- INVERSE de 20261224014800_fakt_katalogzeile_1224 : le déclencheur et ses fonctions partent, les faits de ces sortes redeviennent sans ligne, les quatre lignes et leurs ancres partent.
drop trigger if exists zwilling_fakt_katalogzeile_1224 on public.zwilling_fakten;
update public.zwilling_fakten set katalog_id = null
 where katalog_id is not null and (katalog_id in ('2a1e000001', '2a1e000002', '2a1e000003', '2a1e000004') or regel = 'frist_droht'
    or (quelle = 'ereignis' and herkunft = 'aufnahme') or (quelle = 'assistent' and regel = 'ln_fehlt'));
drop function if exists public.zwilling_fakt_katalogzeile_setzen();
drop function if exists public.zwilling_fakt_katalogzeile(text, text, text, jsonb);
delete from public.zwilling_anker where notiz = '20261224014800' and katalog_id in ('2a1e000001', '2a1e000002', '2a1e000003', '2a1e000004');
delete from public.zwilling_katalog k where k.id in ('2a1e000001', '2a1e000002', '2a1e000003', '2a1e000004')
   and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id);
