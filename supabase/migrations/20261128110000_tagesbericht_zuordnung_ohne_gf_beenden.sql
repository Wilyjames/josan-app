-- ============================================================
--  28.11.2026 · Tagesbericht (audit lot B) : une affectation EXISTANTE de la Geschäftsführung se CLÔT (« Beenden ab
--  Datum », « Funktion übergeben ») — la garde de 20261127110000 ⑥ la refusait par erreur.
--
--  CONSTAT (pglite + staging en rollback) : la garde ⑥ (tagesbericht_zuordnung_ohne_gf, BEFORE INSERT OR UPDATE) voit
--  l'upsert de tagesbericht_stamm_schreiben (insert … on conflict do update) comme un INSERT — PostgreSQL déclenche
--  BEFORE INSERT avant le test du conflit. Toute op « zuordnung » sur une affectation non archivée d'une GF tombait donc
--  en 22023 « Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht » : la clore à une date (gueltig_bis) ou poser
--  son rang, et non seulement en créer une. Seul l'archivage passait. En staging, 3 affectations actives de GF ne se
--  clôturaient pas depuis le Stamm ; en prod, aucune affectation active de GF (aucun effet aujourd'hui).
--
--  LA RÈGLE DE 20261127110000 RESTE LA MÊME (aucune affectation ACTIVE neuve pour la GF ; archiver reste permis) :
--   · INSERT d'une ligne NEUVE, non archivée, pour une GF → 22023 (inchangé) ;
--   · upsert sur une ligne qui EXISTE déjà : c'est le BEFORE UPDATE qui juge (il se déclenche : stamm_schreiben pose
--     toujours archiviert_am dans son DO UPDATE) ;
--   · UPDATE qui laisse la ligne active pour une GF → 22023 s'il la rend active de nouveau (archivée avant), la passe à
--     une autre personne, change sa rolle, ou ÉLARGIT sa période (début plus tôt, fin plus tard ou rouverte) ;
--     permis : la clore ou raccourcir (gueltig_bis), son rang, l'archiver.
--   Le déclencheur suit aussi gueltig_ab, gueltig_bis et art (en plus de archiviert_am et profil_id).
--  Mêmes droits (aucun EXECUTE), SECURITY DEFINER, search_path ''. Aucune table, aucune donnée, aucun DELETE.
--  Paie : aucun lien (ni Lohn, ni Urlaub, ni Abwesenheit, ni Zeitbefund, ni Stundenzettel).
--  Inverse : rejouer le bloc ⑥ de 20261127110000 (fonction et déclencheur à l'identique).
--  Garde DOUCE : sans 20261127110000 (tagesbericht_schreibt et la garde ⑥ absentes — bancs qui la tiennent hors du
--  monde), rien n'est posé (un avis) ; 20261127110000 jouée ensuite pose sa garde telle quelle.
--  Banc : src/modules/tagesbericht/__tests__/ohne-gf-beenden-pglite.test.js
-- ============================================================

do $do$
begin
  if to_regprocedure('public.tagesbericht_schreibt(uuid)') is null
     or to_regprocedure('public.tagesbericht_zuordnung_ohne_gf()') is null then
    raise notice '20261128110000 : 20261127110000 manque — rien n''est posé';
    return;
  end if;
  execute $q$create or replace function public.tagesbericht_zuordnung_ohne_gf()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if new.archiviert_am is not null or public.tagesbericht_schreibt(new.profil_id) then
    return new;
  end if;
  if tg_op = 'INSERT' then
    -- 20261128110000 : un upsert sur une ligne existante (insert … on conflict do update) — le BEFORE UPDATE juge
    if exists (select 1 from public.tagesbericht_zuordnungen x where x.id = new.id) then
      return new;
    end if;
    raise exception 'Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht' using errcode = '22023';
  end if;
  if old.archiviert_am is not null or old.profil_id is distinct from new.profil_id or old.art is distinct from new.art
     or new.gueltig_ab < old.gueltig_ab
     or (new.gueltig_bis is null and old.gueltig_bis is not null)
     or new.gueltig_bis > old.gueltig_bis then
    raise exception 'Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht' using errcode = '22023';
  end if;
  return new;
end;
$fn$;
$q$;
  execute $q$revoke all on function public.tagesbericht_zuordnung_ohne_gf() from public, anon, authenticated$q$;
  execute $q$create or replace trigger tagesbericht_zuordnung_ohne_gf
  before insert or update of archiviert_am, profil_id, gueltig_ab, gueltig_bis, art on public.tagesbericht_zuordnungen
  for each row execute function public.tagesbericht_zuordnung_ohne_gf()$q$;
end
$do$;
