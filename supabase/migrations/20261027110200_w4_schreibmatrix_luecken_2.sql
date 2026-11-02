-- =============================================================================
-- Release 3.1 · Befund A1, suite (27.10.2026) — CINQ CLÉS DE PLUS
-- =============================================================================
-- Audit des écrivains (docs/W4-SCHREIBMATRIX-LUECKEN.md) : cinq clés de
-- domaine écartées de la matrice ont une union de domaines finie, et aucun
-- chemin d'un profil hors de cette union.
--  · state:unterkunft     unterkunft ∪ verwaltung (mitarbeiterEntfernt) ∪ plan
--  · state:fahrgemeinschaft  fahrgemeinschaft ∪ verwaltung ∪ plan
--  · state:personalakte   verwaltung (personalakteTrennen n'écrit que s'il y a
--                         à déplacer, et écrit alors aussi state:verwaltung)
--  · state:dateien_status dateien ∪ plan (archivage de cascade) ∪ anschlaege
--                         (loeschen archive la pièce jointe d'un Aushang)
--  · state:dateien_archiv dateien ∪ plan
-- Fichier à part : 20261027110000 est déjà annoncé au déploiement.
-- ROLLBACK : rejouer app_state_luecken_rechte de 20261027110000.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select distinct public.rolle_aus_drole('dispo', s.drole), 'schreiben.' || s.bereich
  from (values
    ('unterkunft', 'master'), ('unterkunft', 'chefin'), ('unterkunft', 'einsatzleiter'),
    ('unterkunft', 'verwaltung'), ('unterkunft', 'unterkunft'),
    ('fahrgemeinschaft', 'master'), ('fahrgemeinschaft', 'chefin'), ('fahrgemeinschaft', 'einsatzleiter'),
    ('fahrgemeinschaft', 'fuhrpark'), ('fahrgemeinschaft', 'fahrgemeinschaft'),
    ('dateien', 'master'), ('dateien', 'chefin'), ('dateien', 'teamleiter'), ('dateien', 'einsatzleiter'),
    ('dateien', 'lnb'), ('dateien', 'kraftstoff'), ('dateien', 'fuhrpark'), ('dateien', 'verwaltung'),
    ('dateien', 'lohn')
  ) as s(bereich, drole)
 where public.rolle_aus_drole('dispo', s.drole) is not null
on conflict do nothing;

create or replace function public.app_state_luecken_rechte(p_key text)
returns text[]
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case public.app_state_grundschluessel(p_key)
    when 'state:notation'          then array['schreiben.notation', 'schreiben.durchfuehrung', 'schreiben.plan']
    when 'state:fuhrpark'          then array['schreiben.fuhrpark', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:material'          then array['schreiben.material', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:anschlaege'        then array['schreiben.anschlaege']
    when 'state:anschlag_lesungen' then array['schreiben.lesequittung', 'schreiben.anschlaege']
    when 'state:koordination'      then array['schreiben.koordination']
    when 'state:unterkunft'        then array['schreiben.unterkunft', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:fahrgemeinschaft'  then array['schreiben.fahrgemeinschaft', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:personalakte'      then array['schreiben.verwaltung']
    when 'state:dateien_status'    then array['schreiben.dateien', 'schreiben.plan', 'schreiben.anschlaege']
    when 'state:dateien_archiv'    then array['schreiben.dateien', 'schreiben.plan']
  end;
$$;
