-- RÜCKWEG zu 20261223658000 : die Texte von gestern (« Leitwerk »). Nur Texte, kein Recht.
update public.rechte_katalog k set gruppe = n.gruppe, label = n.label, erklaerung = n.erklaerung
from (values
  ('planspiel.lesen', 'Leitwerk', 'Leitwerk ansehen', 'Sieht das ganze Leitwerk: Häuser, Räume, Motoren, Kosten und Ergebnisse. Nur ansehen.'),
  ('planspiel.simulieren', 'Leitwerk', 'Leitwerk: simulieren und übernehmen', 'Probiert im Leitwerk alles frei aus, übernimmt ein Ergebnis und beantwortet Vorschläge. Was dabei in der App geschieht, braucht weiter das eigene Recht dafür.'),
  ('planspiel.einstellen', 'Leitwerk', 'Leitwerk einstellen', 'Stellt das Leitwerk ein: Fristen, Vertretungen, Zuständigkeiten. Soll, Abläufe und Motoren gehören nicht dazu.'),
  ('planspiel.tief', 'Leitwerk', 'Leitwerk: Soll, Abläufe und Motoren einstellen', 'Stellt Soll, Abläufe und Motoren ein. Das hat nur der Administrator, es lässt sich niemandem sonst geben.')
) as n(recht, gruppe, label, erklaerung)
where k.recht = n.recht;
do $name$
declare f record; d text;
begin
  for f in select * from (values
    ('planspiel_freigabe_setzen', '''Digitaler Zwilling: ''', '''Leitwerk: '''),
    ('planspiel_rechte_wache', 'Der Digitale Zwilling gehört zum Büro.', 'Das Leitwerk gehört zum Büro.')) as x(name, alt, neu)
  loop
    select pg_get_functiondef(p.oid) into d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = f.name;
    if d is null then continue; end if;   -- Neue Datenbank : 661000 und 661100 legen die Funktion erst später an. In der Produktion unverändert.
    if position(f.alt in d) > 0 then execute replace(d, f.alt, f.neu); end if;
  end loop;
end $name$;
