-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — state:rechnungzuordnung, projeté par entrée
-- =============================================================================
-- Le moteur : 20261028020000 (trg_17_app_state_feldprojektion).
--
-- MESURÉ DANS LE CODE (ln/rechnungRepository.js, torWache("ln", je
-- zeitraumZuordnen/aufheben : "dateien") — décision E3) :
--   ln       bestaetigen, ablehnen, vorschlagWiederherstellen : l'entrée entière
--            (nr, betrag, bestaetigt, manuell, zeitraum, abgelehnt…)
--   dateien  zeitraumZuordnen : des entrées entières, TOUJOURS
--            { bestaetigt: true, manuell: true, zeitraum: true | anr } ;
--            aufheben : retirer une entrée. Une entrée que dateien POSE a donc
--            cette forme ; il ne pose ni un Vorschlag confirmé (manuell false)
--            ni un refus.
--   plan     duplication d'un Kasten (App.jsx:8580, nachDuplikationReindexieren)
--            SEULEMENT (précision du Inhaber, 27.10.2026 : « le plan ne déplace
--            que quand on duplique, sinon rien ») : réindexer « tag|bi » vers un
--            bi plus grand, même semaine, valeur égale hors baustelleKey/
--            kastenKey/key/schichtKey ; ni retirer, ni poser.
--   Zeitraum / ANR : zeitraumZuordnen pose la période ou l'ANR comme but ;
--            l'entrée de ln est reprise entière, quel que soit son but.
--   ganz     config.write : restauration, sortie d'usine.
-- La matrice (dateien, ln) juge toujours la CLÉ.
--
-- ROLLBACK :
--   update public.app_state_feldprojektion set scharf = false where grundschluessel = 'state:rechnungzuordnung';
-- =============================================================================

insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, notiz) values
('state:rechnungzuordnung', 'ln', '{ln}', '{}',
 'LN-Management : confirmer, refuser, re-proposer une Zuordnung (l entree entiere).'),
('state:rechnungzuordnung', 'dateien', '{dateien}', '{}',
 'Postfach : rattacher une facture a une periode / ANR (entrees manuelles confirmees), detacher.'),
('state:rechnungzuordnung', 'plan', '{plan}', '{}',
 'Duplication de Kasten : reindexer vers le haut, rien d autre (Inhaber, 27.10.2026).'),
('state:rechnungzuordnung', 'ganz', '{}', '{config.write}',
 'Restauration / sortie d usine.')
on conflict (grundschluessel, gruppe) do update
  set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

insert into public.app_state_feldprojektion (grundschluessel, form, leer, notiz) values
('state:rechnungzuordnung',
 '{"p":"karte",
   "neu":[{"g":"ln"},{"g":"dateien","wenn":["wert:bestaetigt=true","wert:manuell=true","wert:zeitraum=true||hat:anr"]}],
   "weg":[{"g":["ln","dateien"]}],
   "wert":{"p":"wahl","zweige":[{"g":"ln"},{"g":"dateien","wenn":["wert:bestaetigt=true","wert:manuell=true","wert:zeitraum=true||hat:anr"]}]},
   "verschieben":{"g":"plan","richtung":"auf","felder":["baustelleKey","kastenKey","key","schichtKey"]},
   "sonst":{"g":"-"}}',
 '{}',
 'Carte tag|bi -> Zuordnung ; une entree se juge entiere.')
on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
