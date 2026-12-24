-- A4 · 24.12.2026 — LECTURE SEULE. Des faits du Zwilling ont-ils été fermés à tort par un navigateur ? Aucun nom, aucun id.
-- DEUX CAUSES, la même trace : une lecture tombée à l'ouverture ; ou une AUTRE SEMAINE ouverte dans le plan (sans aucune panne).
-- LA TRACE, tout à la fois : fermé par l'app (« nicht_mehr_gemeldet », pas par la tâche de nuit) ; dans le même passage au moins DEUX règles de
--   la semaine se sont vidées ensemble ; aucun fait de ces règles n'a été redit dans ce passage.
-- ohne_durchgang_danach : plus aucune app n'a mesuré la règle depuis. Ce sont ceux que 20261223684000 rouvre (même règle de Frist).
-- danach_neu_gemessen : une app l'a mesurée depuis. Un cas encore vrai s'est en général rouvert tout seul ; mais ce passage peut avoir eu le même défaut.
-- nur_eine_regel : une seule règle s'est vidée ; on ne peut pas distinguer un cas réglé d'un cas fermé à tort.
-- « LN fehlt » : une troisième cause (un total publié avant la liste, à chaque ouverture) ne laisse PAS cette trace ; l'app corrigée rouvre ces cas elle-même.
-- LIMITE : un fait fermé à tort puis rouvert ne garde aucune trace (geschlossen_am est effacé). Le passé est donc plus grand que ce compte.
with zu as (
  select z.id, z.quelle, z.herkunft, z.geschlossen_am, z.frist, p.zuletzt,
         exists (select 1 from public.zwilling_fakten f where f.quelle = z.quelle and f.herkunft = z.herkunft and f.letzte_am = z.geschlossen_am) as redit
    from public.zwilling_fakten z left join public.zwilling_melde_puls p on p.quelle = z.quelle and p.herkunft = z.herkunft
   where z.quelle = 'kompass' and not z.offen and z.ende = 'nicht_mehr_gemeldet' and not (coalesce(z.daten, '{}'::jsonb) ? 'abschluss')
     and z.herkunft in ('schicht_problem', 'schicht_unbestaetigt', 'ln_fehlt', 'einweisung_fehlt', 'abwesenheit_offen', 'fahrt_nach_planaenderung', 'unterkunft_fehlt', 'ln_abgelehnt',
         'ln_scan_ohne_zuordnung', 'ln_freigabe_ohne_empfaenger', 'ln_unterschrift_fehlt', 'ln_ruecklauf_zu_pruefen', 'ln_zuordnung_abweichung', 'ln_korrektur_angefordert')
), g as (
  select zu.*, (select count(distinct y.herkunft) from zu y where y.geschlossen_am = zu.geschlossen_am and not y.redit) as regeln from zu
)
select (g.geschlossen_am at time zone 'Europe/Berlin')::date as tag, g.herkunft as regel, count(*) as geschlossen,
       count(*) filter (where g.regeln >= 2 and not g.redit) as mit_spur,
       count(*) filter (where g.regeln >= 2 and not g.redit and (g.zuletzt is null or g.zuletzt <= g.geschlossen_am)
                          and (g.frist is null or g.frist >= (now() at time zone 'Europe/Berlin')::date)) as ohne_durchgang_danach,
       count(*) filter (where g.regeln >= 2 and not g.redit and g.zuletzt > g.geschlossen_am) as danach_neu_gemessen,
       count(*) filter (where g.regeln < 2) as nur_eine_regel
  from g group by 1, 2 order by 1 desc, 2;
