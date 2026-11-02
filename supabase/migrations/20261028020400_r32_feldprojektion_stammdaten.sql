-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — app:stammdaten, projeté par champ
-- =============================================================================
-- Le moteur : 20261028020000 (trg_17_app_state_feldprojektion).
--
-- MESURÉ DANS LE CODE : l'app écrit app:stammdaten par UN chemin
-- (stammdatenSchreiben, lohnsaetze.js:520 : le blob ENTIER normalisé, LOHN_FELDER
-- retirés) depuis une vingtaine d'écrans, souvent sans porte (Stammdaten-Maske,
-- PARAMETER, PSA, Social, import Excel). Avant : domaines plan + verwaltung →
-- master, chefin, einsatzleiter, verwaltung écrivaient TOUT ; lohn, kraftstoff,
-- teamleiter étaient refusés alors que l'écran le leur offre.
--
-- DÉCISIONS DE LA COORDINATION (E1, E2) :
--   E1  égalité, avec UNE exception — on OUVRE :
--         lohn        mitarbeiter[].vertrag, .steuerklasse, vertragStunden,
--                     pausenregel, absenzRegeln, nachweisSaetze → lohn.write
--         kraftstoff  verbrauch, verbrauchBus, preis, fuelBudget → kraftstoff.bearbeiten
--         funktionen  funktionen, doppelfunktionen, kombinationen,
--                     mitarbeiter[].funktionen → funktionen.write
--       tout le reste comme aujourd'hui (domaines plan, verwaltung) ;
--       mitarbeiter (ajouter, retirer, champs de la fiche, austritte) :
--       domaines plan, verwaltung ∪ mitarbeiter.write.
--   E2  on FERME, contre l'égalité :
--         schreibrechte, dispoPin → config.write
--         mitarbeiter[].email     → mitarbeiter.write (il lie un compte à la fiche)
--   dokumentRegel → dokumentregel.write (trg_10 le gardait déjà) ;
--   LOHN_FELDER (loehne, zuschlaege, funktionsZusaetze, vma) : jamais repris
--   (ils vivent dans state:lohnsaetze) ; saat-* : config.write ;
--   valeur entière (restauration, sortie d'usine, démo) : config.write.
--   Les Mitarbeiter s'apparient par id, jamais par rang ; normSd complète les
--   défauts : une écriture qui n'AJOUTE que des clés absentes passe sans rien
--   écrire (still_ergaenzt).
--
-- LA CLÉ : lohn et kraftstoff n'ont pas la clé dans la matrice (domaines plan,
-- verwaltung — calculés depuis roles.js, banc ⑥ de 20261016090000). Leur part
-- l'ouvre : app_state_feldgruppe.oeffnet = les permissions du groupe ouvrent
-- aussi l'écriture de la CLÉ (app_state_schreibbar → app_state_feld_oeffnet),
-- et la projection les borne à leur part. Le Teamleiter reste refusé
-- (mitarbeiter.write n'ouvre pas la clé) jusqu'à ce que la Rechte-Einheit le
-- rende réglable.
--
-- ROLLBACK :
--   update public.app_state_feldprojektion set scharf = false where grundschluessel = 'app:stammdaten';
--   update public.app_state_feldgruppe set oeffnet = false where grundschluessel = 'app:stammdaten';
--   (puis, au besoin, app_state_schreibbar de 20261016090000)
-- =============================================================================

create or replace function public.app_state_feld_oeffnet(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select coalesce((select f.scharf from public.app_state_feldprojektion f
                    where f.grundschluessel = public.app_state_grundschluessel(p_key)), false)
     and coalesce((select s.feld_scharf from public.app_state_ma_schalter s limit 1), false)
     and exists (select 1 from public.app_state_feldgruppe g
                  where g.grundschluessel = public.app_state_grundschluessel(p_key) and g.oeffnet
                    and exists (select 1 from unnest(g.rechte) r(r) where public.authorize(r.r)));
$function$;
revoke all on function public.app_state_feld_oeffnet(text) from public, anon;
grant execute on function public.app_state_feld_oeffnet(text) to authenticated, service_role;

-- 28.10.2026 · R3.2 : la branche de la matrice s'ouvre à la part d'un groupe
-- `oeffnet` (le reste : 20261016090000, inchangé)
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'app:ui'
                   then public.authorize('anzeige.write')
              when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_grundschluessel(p_key) = 'state:lohnklaerung'
                   then public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten')
              when public.app_state_grundschluessel(p_key) = 'state:woerterbuch'
                   then public.authorize('woerterbuch.write')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              when public.app_state_matrix_urteil(p_key) is not null
                   then public.app_state_matrix_urteil(p_key) or public.app_state_feld_oeffnet(p_key)
              -- 27.10.2026 (rebase sur R3.1) : la branche des lacunes (20261027110000) reste.
              when public.app_state_luecken_urteil(p_key) is not null
                   then public.app_state_luecken_urteil(p_key) or public.app_state_feld_oeffnet(p_key)
              else public.app_state_lesbar(p_key) end;
$$;

insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, oeffnet, notiz) values
('app:stammdaten', 'stamm', '{plan,verwaltung}', '{}', false,
 'Le reste des Stammdaten (PSA, Social, chefTel, kunden, baustellenAdr, imports, kundenStammdaten...) : comme aujourd hui.'),
('app:stammdaten', 'mitarbeiter', '{plan,verwaltung}', '{mitarbeiter.write}', false,
 'La fiche : ajouter, retirer (austritte), nom, start, tel, geburtstag...'),
('app:stammdaten', 'email', '{}', '{mitarbeiter.write}', false,
 'E2 : l e-mail lie un compte a la fiche.'),
('app:stammdaten', 'funktionen', '{}', '{funktionen.write}', false,
 'E1 : catalogue des fonctions et fonctions d un Mitarbeiter.'),
('app:stammdaten', 'lohn', '{}', '{lohn.write}', true,
 'E1 : vertrag, steuerklasse, vertragStunden, pausenregel, absenzRegeln, nachweisSaetze.'),
('app:stammdaten', 'kraftstoff', '{}', '{kraftstoff.bearbeiten}', true,
 'E1 : verbrauch, verbrauchBus, preis, fuelBudget.'),
('app:stammdaten', 'dokumentregel', '{}', '{dokumentregel.write}', false,
 'La Sperrregel des documents.'),
('app:stammdaten', 'config', '{}', '{config.write}', false,
 'E2 : schreibrechte, dispoPin ; les Mitarbeiter saat-*.'),
('app:stammdaten', 'ganz', '{}', '{config.write}', false,
 'Restauration / sortie d usine / demo.')
on conflict (grundschluessel, gruppe) do update
  set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

insert into public.app_state_feldprojektion (grundschluessel, form, leer, still_ergaenzt, notiz) values
('app:stammdaten',
 '{"p":"objekt","rest":{"g":"stamm"},"sonst":{"g":"-"},
   "teile":{
     "mitarbeiter":{"p":"liste","id":"id","sonst":{"g":"-"},
       "neu":[{"g":"mitarbeiter","ausser":"praefixe:id=saat-"},{"g":"config","wenn":"praefixe:id=saat-"}],
       "weg":[{"g":"mitarbeiter","ausser":"praefixe:id=saat-"},{"g":"config","wenn":"praefixe:id=saat-"}],
       "neu_streng":{"email":"email","vertrag":"lohn","steuerklasse":"lohn","funktionen":"funktionen"},
       "element":{"p":"objekt","rest":{"g":"mitarbeiter"},"sonst":{"g":"-"},
         "teile":{"email":{"g":"email"},"vertrag":{"g":"lohn"},"steuerklasse":{"g":"lohn"},"funktionen":{"g":"funktionen"}}}},
     "austritte":{"g":"mitarbeiter"},
     "funktionen":{"g":"funktionen"},"doppelfunktionen":{"g":"funktionen"},"kombinationen":{"g":"funktionen"},
     "vertragStunden":{"g":"lohn"},"pausenregel":{"g":"lohn"},"absenzRegeln":{"g":"lohn"},"nachweisSaetze":{"g":"lohn"},
     "verbrauch":{"g":"kraftstoff"},"verbrauchBus":{"g":"kraftstoff"},"preis":{"g":"kraftstoff"},"fuelBudget":{"g":"kraftstoff"},
     "dokumentRegel":{"g":"dokumentregel"},
     "schreibrechte":{"g":"config"},"dispoPin":{"g":"config"},
     "loehne":{"g":"-"},"zuschlaege":{"g":"-"},"funktionsZusaetze":{"g":"-"},"vma":{"g":"-"}}}',
 '{}', true,
 'Le blob des Stammdaten ; Mitarbeiter par id.')
on conflict (grundschluessel) do update
  set form = excluded.form, leer = excluded.leer, still_ergaenzt = excluded.still_ergaenzt, notiz = excluded.notiz;
