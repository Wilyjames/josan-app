-- =============================================================================
-- 20261223658000 · Compte 2, 24.12.2026 (Chef, 23.12., 23:57 : « le mot Leitwerk ne me plaît pas … c'est cela que tu vas appeler digital zwilling »)
--   — DANS LES TEXTES DE LA BASE, LA VILLE S'APPELLE « Digitaler Zwilling ». TEXTES SEULEMENT.
-- Le catalogue des droits (quatre lignes : groupe, titre, explication) et les deux phrases de fonctions qui nommaient la ville « Leitwerk ».
-- CE QUI NE CHANGE PAS : aucun droit, aucun nom de droit (planspiel.*), aucune attribution, aucune signature, aucun droit d'exécution.
-- GARDE : une fonction dont le texte n'est ni l'ancien ni le nouveau → erreur, rien n'est changé. Rejouable.
-- ROLLBACK : supabase/rollback/20261223658000_name_digitaler_zwilling_1224_inverse.sql
-- =============================================================================
update public.rechte_katalog k set gruppe = n.gruppe, label = n.label, erklaerung = n.erklaerung
from (values
  ('planspiel.lesen', 'Digitaler Zwilling', 'Digitalen Zwilling ansehen', 'Sieht den ganzen Digitalen Zwilling: Häuser, Räume, Motoren, Kosten und Ergebnisse. Nur ansehen.'),
  ('planspiel.simulieren', 'Digitaler Zwilling', 'Digitaler Zwilling: simulieren und übernehmen', 'Probiert im Digitalen Zwilling alles frei aus, übernimmt ein Ergebnis und beantwortet Vorschläge. Was dabei in der App geschieht, braucht weiter das eigene Recht dafür.'),
  ('planspiel.einstellen', 'Digitaler Zwilling', 'Digitalen Zwilling einstellen', 'Stellt den Digitalen Zwilling ein: Fristen, Vertretungen, Zuständigkeiten. Soll, Abläufe und Motoren gehören nicht dazu.'),
  ('planspiel.tief', 'Digitaler Zwilling', 'Digitaler Zwilling: Soll, Abläufe und Motoren einstellen', 'Stellt Soll, Abläufe und Motoren ein. Das hat nur der Administrator, es lässt sich niemandem sonst geben.')
) as n(recht, gruppe, label, erklaerung)
where k.recht = n.recht and (k.gruppe, k.label, k.erklaerung) is distinct from (n.gruppe, n.label, n.erklaerung);

do $name$
declare f record; d text;
begin
  for f in select * from (values
    ('planspiel_freigabe_setzen', '''Leitwerk: ''', '''Digitaler Zwilling: '''),
    ('planspiel_rechte_wache', 'Das Leitwerk gehört zum Büro.', 'Der Digitale Zwilling gehört zum Büro.')) as x(name, alt, neu)
  loop
    select pg_get_functiondef(p.oid) into d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = f.name;
    if d is null then continue; end if;   -- Neue Datenbank : 661000 und 661100 legen die Funktion erst später an. In der Produktion unverändert.
    if position(f.neu in d) > 0 then continue; end if;
    if position(f.alt in d) = 0 then raise exception 'name_digitaler_zwilling: % hat einen unerwarteten Text, nichts geändert', f.name; end if;
    execute replace(d, f.alt, f.neu);
  end loop;
end $name$;
