-- RECHTE-1223 · NUR LESEN, vor dem Einschalten von zwilling:ja_nur_zustaendige_1223. Voraussetzung : 20261223662000 gesetzt, Schalter noch AUS.
-- 60 Tage : Ja und Nein je Rolle und Ablauf, und wie viele die Wache abgelehnt hätte. Kein Name, keine Kennung.
-- Geurteilt wird mit den HEUTIGEN Rechten, Vertretungen und Profilen. « (kein aktives Büro-Profil) » : das Konto ist heute gesperrt oder umgestellt.
select coalesce(nullif(array_to_string(public.zwilling_konto_profile(e.uid), '+'), ''), '(kein aktives Büro-Profil)') as rolle,
       coalesce(e.ablauf, '(ohne Ablauf)') as ablauf,
       count(*) filter (where e.ist_ja) as ja,
       count(*) filter (where not e.ist_ja) as nein,
       count(*) filter (where e.ist_ja and not e.darf) as ja_abgelehnt,
       count(*) filter (where not e.ist_ja and not e.darf) as nein_abgelehnt,
       max(case when not e.darf then public.zwilling_ja_satz(e.ablauf, e.schritt, e.geste) end) as entscheidet_dann
  from (select a.entschieden_von as uid, a.ablauf, a.schritt, a.geste, a.status not in ('abgelehnt', 'einspruch', 'verworfen') as ist_ja,
               public.zwilling_ja_darf_fuer(a.entschieden_von, a.ablauf, a.schritt, a.geste)
                 or (a.status in ('abgelehnt', 'einspruch', 'verworfen') and a.schluessel like 'v2dossier:%' and a.erstellt_von = a.entschieden_von) as darf
          from public.zwilling_auftraege a
         where a.entschieden_von is not null and a.entschieden_am >= now() - interval '60 days') e
 group by 1, 2
 order by count(*) filter (where not e.darf) desc, 1, 2;
