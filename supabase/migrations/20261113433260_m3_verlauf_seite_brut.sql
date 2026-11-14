-- 20261113433260 · H1 verlauf_seite_brut · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4 Q1) : ex-20261112431200 (source @2331a52873, corps md5 3654fdee).
-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé.
-- =============================================================================
--  M3 · W1 (12.11.2026, M2.t-serveur pour M3 perf) — une porte qui rend AUSSI le domaine brut.
--  Numéro 20261112431200 (réserve M2 431200–431290, inscrit par M2).
--  POURQUOI : à l'ouverture du Wochenplan, deux lectures partent ensemble : verlaufListe() (RichtigstellungMarke,
--  domaine null) puis verlaufListe("plan") (App.jsx, provenance du style). La seconde est un sous-ensemble de la
--  première, mais le client ne peut pas la filtrer EXACTEMENT : verlauf_seite garde une ligne si
--  l.domaene = p_domaene OU payload->>'domaene_roh' = p_domaene, et ne rend que coalesce(domaene_roh, domaene).
--  LE GESTE : verlauf_seite N'EST PAS TOUCHÉE (sa forme est vérifiée par plusieurs bancs et rejouée par des
--  migrations plus anciennes). Une porte NOUVELLE, verlauf_seite_brut, mêmes 7 paramètres, APPELLE verlauf_seite
--  — mêmes lignes, même ordre, mêmes masques (B2 compris), mêmes règles de lecture par construction : auth.uid()
--  reste celui du JWT — et ajoute UNE colonne, domaene_brut = l.domaene de la même ligne (clé primaire id, am).
--  Elle ne révèle que le domaine stocké d'une ligne que l'appelant voit déjà.
--  Le client ne l'appelle que sous read_from["verlauf.ein_lesen"] = "an" (AUS par défaut) ; porte absente → il
--  relit par verlauf_seite, comme avant.
--  ROLLBACK : drop function public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer);
-- =============================================================================
create or replace function public.verlauf_seite_brut(
  p_domaene text default null, p_von timestamptz default null, p_bis timestamptz default null,
  p_ref text default null, p_vor_am timestamptz default null, p_vor_id bigint default null, p_limit integer default 200)
returns table(server_id bigint, id text, ts timestamptz, domaene text, aktion text, akteur text, rolle text, ref text,
              vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean, domaene_brut text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
         s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo, l.domaene
    from public.verlauf_seite(p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit) s
    left join public.event_log l on l.id = s.server_id and l.am = s.ts
   order by s.ts desc, s.server_id desc
$$;

revoke all on function public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) from public, anon;
grant execute on function public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) to authenticated, service_role;
