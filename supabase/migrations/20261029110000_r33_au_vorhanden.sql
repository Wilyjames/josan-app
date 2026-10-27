-- =============================================================================
-- R3.3 · F2 (27.10.2026) — « AU LIEGT VOR » SANS LA PIÈCE, POUR QUI NE LIT PAS
-- LA SANTÉ
-- =============================================================================
-- DÉCISION DE L'INHABER (via la coordination, 27.10) : le serveur livre un
-- Boolean `auVorhanden` (sans fichier ni détail) pour les Krank des autres ;
-- le client lit krankMitAU = fileId || auVorhanden ; le Wächter ne réclame
-- plus une AU qui est là.
--
-- BEFUND (code mesuré) : la spec de state:antraege (040770, 020700) retire à
-- qui n'a pas personal.gesundheit_lesen detail, grund, fileId, fname et
-- auNachgereicht des Krank d'autrui ; le profil Lohn garde typ « krank »
-- (lohn.betraege_lesen, règle 3). Le client lisait « AU vorhanden » sur
-- `fileId` (abwesenheit/regeln.js krankMitAU) : dans la session Lohn, chaque
-- Krank d'autrui passait « ohne AU » —
--   · Nachweis / Lohn-Monat : un Krank AVEC AU pendant un Urlaub accordé
--     restait compté Urlaub (Verwaltung le voyait Krank, § 9 BUrlG) ;
--   · « Krankmeldung ohne AU » listait tout, avec « AU nachreichen » ;
--   · AbwesenheitWaechter (session Lohn) relançait des AU déjà déposées.
--
-- LE GESTE :
--  ① `auVorhanden` est un CHAMP de l'Antrag, posé par la porte
--    (abwesenheitTor.erfassen, mitAuNachgereicht) quand une AU est déposée.
--    Il n'est PAS dans la liste « santé » : Lohn le lit. Il suit la règle 3
--    (Krank → « abwesend ») : qui ne lit ni la santé ni les montants ne
--    l'a pas — sinon le masque « abwesend » trahirait la maladie.
--    Qui n'a pas antraege.daten_lesen ne le reçoit pas non plus (liste
--    blanche « !id,name,maId,typ,art,von,bis,status », inchangée).
--  ② Les Krank déjà déposés avec AU reçoivent le champ (state:antraege et
--    demo:state:antraege). La version de la ligne monte : un écran ouvert
--    relit avant d'écrire (CAS).
-- Pas de fonction, pas de table : le manifeste de schéma ne bouge pas.
-- REJOUABLE : ① n'ajoute le chemin qu'une fois ; ② ne touche que les
-- entrées sans le champ.
-- ROLLBACK :
--   update public.app_state_eigen_spec set spec = jsonb_set(spec, '{ohne}', (
--     select jsonb_agg(case when r ->> 'recht' = 'personal.gesundheit_lesen|lohn.betraege_lesen'
--       then jsonb_set(r, '{pfade}', (select coalesce(jsonb_agg(p), '[]') from jsonb_array_elements(r -> 'pfade') p
--                                      where p <> '["*fremd", "auVorhanden"]'::jsonb)) else r end order by n)
--     from jsonb_array_elements(spec -> 'ohne') with ordinality as t(r, n)))
--   where grundschluessel = 'state:antraege';
--   (le champ auVorhanden posé en ② peut rester : il ne dit rien de plus que fileId.)
-- =============================================================================

-- ① la règle 3 de state:antraege retire aussi auVorhanden ----------------------
-- EN TÊTE de ses chemins : « typ=abwesend » change le typ, et la condition
-- « wenn » {typ: krank} ne reconnaîtrait plus l'entrée pour les chemins suivants.
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}', (
         select jsonb_agg(case when r ->> 'recht' = 'personal.gesundheit_lesen|lohn.betraege_lesen'
                                and not (coalesce(r -> 'pfade', '[]'::jsonb) @> '[["*fremd", "auVorhanden"]]'::jsonb)
                               then jsonb_set(r, '{pfade}', '[["*fremd", "auVorhanden"]]'::jsonb || coalesce(r -> 'pfade', '[]'::jsonb))
                               else r end order by n)
           from jsonb_array_elements(spec -> 'ohne') with ordinality as t(r, n))),
       notiz = case when notiz like '%R3.3 F2%' then notiz
                    else coalesce(notiz, '') || ' R3.3 F2 (20261029110000) : auVorhanden (AU liegt vor, sans piece) suit la regle Krank -> abwesend.' end
 where grundschluessel = 'state:antraege' and jsonb_typeof(spec -> 'ohne') = 'array';

-- ② les Krank déjà déposés avec AU ----------------------------------------------
do $$
declare
  r     record;
  v_alt jsonb;
  v_neu jsonb;
begin
  for r in select a.key, a.value, a.version from public.app_state a
            where public.app_state_grundschluessel(a.key) = 'state:antraege' loop
    begin v_alt := r.value::jsonb; exception when others then continue; end;
    if jsonb_typeof(v_alt) <> 'array' then continue; end if;
    select jsonb_agg(case when jsonb_typeof(e) = 'object' and e ->> 'typ' = 'krank'
                            and nullif(btrim(coalesce(e ->> 'fileId', '')), '') is not null
                            and coalesce(e -> 'auVorhanden', 'null'::jsonb) <> 'true'::jsonb
                          then e || '{"auVorhanden": true}'::jsonb else e end order by n)
      into v_neu
      from jsonb_array_elements(v_alt) with ordinality as t(e, n);
    if v_neu is not null and v_neu is distinct from v_alt then
      update public.app_state set value = v_neu::text, version = coalesce(r.version, 0) + 1, updated_at = now()
       where key = r.key;
    end if;
  end loop;
end;
$$;
