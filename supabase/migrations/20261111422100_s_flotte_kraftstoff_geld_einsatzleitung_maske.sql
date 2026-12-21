-- ============================================================
--  M2.s-flotte · 11.11.2026 · S-FLOTTE-03 = P023-D1 — LES MONTANTS KRAFTSTOFF
--  NE PARTENT PLUS VERS L'EINSATZLEITUNG (interrupteur AUS).
--
--  DÉCISION P023-D1 (M1, adoptée 11.11) : le Baustellen-Postfach masque déjà
--  les € Kraftstoff à l'Einsatzleitung (postfachGeld.js) ; le Wochenplan
--  (App.jsx:11094, euro(kf.betrag)) et Fuhrpark › Fahrten je Fahrzeug
--  (FuhrparkBereich.jsx:1970) les montrent encore. Masque étendu derrière
--  l'interrupteur AUS « kraftstoff:geld_einsatzleitung_maske ».
--
--  FAUTE SERVEUR (banc s-flotte-03, ①) : l'Einsatzleitung porte
--  kraftstoff.daten_lesen = « ganz_mit » de state:fuelreq ; sa part
--  (app_state_eigen_lesen) est la valeur entière moins les seuls
--  bewegungen/lohnabzuege/rueckzahlungen/konten des AUTRES. Elle reçoit donc
--  betragVorschlag, betragFreigegeben, betrag des transactions, belegBetrag,
--  ocrBetrag … de tout le monde. Un masque d'écran ne suffit pas.
--
--  CE QUE POSE CETTE MIGRATION
--   ① app_state_eigen_spec['state:fuelreq'] reçoit une clé NEUVE
--      `einsatzleitung_ohne` (des règles « ohne » de forme connue) ;
--   ② app_state_eigen_spec_von la retire TOUJOURS de ce qu'elle rend, et ne
--      l'ajoute aux « ohne » que si : l'interrupteur vaut exactement « an »,
--      la session n'est pas celle d'un Mitarbeiter, et le profil actif
--      (app_state_drole) est « einsatzleiter ». AUS : la fonction rend
--      exactement ce qu'elle rendait (banc ②, toutes les clés, 16 rôles).
--   app_state_eigen_spec_von sert la LECTURE (app_state_eigen_lesen) et
--   l'ÉCRITURE (app_state_eigen_schreiben) : à l'écriture, les mêmes règles
--   remettent les montants depuis la valeur du serveur (rien n'est perdu
--   quand l'Einsatzleitung réécrit sa part ; elle ne pose plus de montant).
--
--  INTERRUPTEUR : app_config.read_from ->> 'kraftstoff:geld_einsatzleitung_maske'
--  = 'an' (toute autre valeur, ou absente = AUS). Fiche :
--  docs/schalter/kraftstoff-geld-einsatzleitung-maske.md.
--  Aucun droit retiré, aucun droit ajouté, aucune donnée touchée.
-- ============================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq' and spec ? 'ganz_mit' and spec ? 'ohne') then
    raise exception 's-flotte 422100 : la part de state:fuelreq (ganz_mit, ohne) est attendue';
  end if;
  if exists (select 1 from public.app_state_eigen_spec where spec ? 'einsatzleitung_ohne') then
    raise exception 's-flotte 422100 : einsatzleitung_ohne existe déjà — relire avant de poser';
  end if;
end $$;

create or replace function public.kraftstoff_geld_einsatzleitung_maske_an()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'kraftstoff:geld_einsatzleitung_maske' = 'an'
                     from public.app_config c where c.key = 'read_from'), false)
     and not public.app_state_ma_sitzung()
     and public.app_state_drole() is not distinct from 'einsatzleiter';
$$;
revoke all on function public.kraftstoff_geld_einsatzleitung_maske_an() from public, anon;
grant execute on function public.kraftstoff_geld_einsatzleitung_maske_an() to authenticated;

-- même corps qu'en 20261029180600, plus la seule clé einsatzleitung_ohne
create or replace function public.app_state_eigen_spec_von(p_gk text)
returns jsonb
language sql stable security definer
set search_path = public, pg_temp
as $$
  select case when s.spec ? 'einsatzleitung_ohne'
              then case when public.kraftstoff_geld_einsatzleitung_maske_an()
                        then (s.spec - 'einsatzleitung_ohne')
                             || jsonb_build_object('ohne', coalesce(s.spec -> 'ohne', '[]'::jsonb) || (s.spec -> 'einsatzleitung_ohne'))
                        else s.spec - 'einsatzleitung_ohne' end
              else s.spec end
    from public.app_state_eigen_spec s
   where s.grundschluessel = p_gk
      or (right(s.grundschluessel, 1) = '*'
          and left(p_gk, length(s.grundschluessel) - 1) = left(s.grundschluessel, length(s.grundschluessel) - 1))
   order by (s.grundschluessel = p_gk) desc, length(s.grundschluessel) desc
   limit 1;
$$;

-- Les montants de state:fuelreq, champ par champ, relevés à leur écriture dans
-- src/modules/kraftstoff/repository.js (les seuls que le module pose) : 33 chemins
-- en UNE règle de feuilles (un seul passage, mesuré), les konten vidés, le prix au litre.
update public.app_state_eigen_spec s
   set spec = s.spec || jsonb_build_object('einsatzleitung_ohne', jsonb_build_array(
         -- règle 1 : feuilles qu'on retire seulement → fusionnables, UN passage sur la valeur
         jsonb_build_object('recht', 'kraftstoff.bearbeiten|lohn.betraege_lesen', 'pfade', (
           select jsonb_agg(x.p order by x.o) from (
             select jsonb_build_array(v.l, '*', v.k) p, v.o from (values
               ('anfragen', 'betrag', 1), ('anfragen', 'betragVorschlag', 2), ('anfragen', 'betragFreigegeben', 3),
               ('anfragen', 'betragGesendet', 4), ('anfragen', 'betragAusgezahlt', 5), ('anfragen', 'aufrechnung', 6),
               ('anfragen', 'auszahlung', 7), ('anfragen', 'verbuchtDifferenz', 8), ('anfragen', 'differenz', 9),
               ('transaktionen', 'betrag', 10), ('transaktionen', 'betragGesendet', 11), ('transaktionen', 'betragAusgezahlt', 12),
               ('transaktionen', 'aufrechnung', 13), ('transaktionen', 'auszahlung', 14), ('transaktionen', 'verbuchtDifferenz', 15),
               ('belege', 'betrag', 16), ('belege', 'belegBetrag', 17), ('belege', 'betragGesendet', 18), ('belege', 'betragAusgezahlt', 19),
               ('belege', 'ocrBetrag', 20), ('belege', 'betragFinal', 21), ('belege', 'betragGeprueft', 22),
               ('belege', 'verbuchtDifferenz', 23), ('belege', 'differenz', 24),
               ('bewegungen', 'betrag', 25), ('lohnabzuege', 'betrag', 26), ('rueckzahlungen', 'betrag', 27),
               ('belegverluste', 'betrag', 28), ('belegverluste', 'rueckforderungBetrag', 29), ('doppelFreigaben', 'betrag', 30))
               v(l, k, o)
             union all select '["anfragen","*","revisionen","*","betragAlt"]'::jsonb, 31
             union all select '["anfragen","*","revisionen","*","betragNeu"]'::jsonb, 32
             union all select '["belege","*","ocrTickets","*","betrag"]'::jsonb, 33) x)),
         -- règle 2 : les konten (saldo par personne) vidés
         jsonb_build_object('recht', 'kraftstoff.bearbeiten|lohn.betraege_lesen', 'pfade', '[["konten","*","!"]]'::jsonb),
         -- règle 3 : le prix au litre
         jsonb_build_object('recht', 'kraftstoff.bearbeiten|lohn.betraege_lesen', 'pfade', '[["verbrauchRegeln","preisEurL"]]'::jsonb))),
       notiz = coalesce(s.notiz || ' · ', '')
               || 'S-FLOTTE-03 / P023-D1 11.11.2026 (20261111422100) : einsatzleitung_ohne, ajouté aux « ohne » par app_state_eigen_spec_von seulement pour l''Einsatzleitung et l''interrupteur kraftstoff:geld_einsatzleitung_maske = an.'
 where s.grundschluessel = 'state:fuelreq';
