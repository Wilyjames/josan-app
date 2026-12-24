-- =============================================================================
-- 20261224004300 · JUMEAU-2 (24.12.2026) — LE FAIT « EIN SCHRITT WARTET » VA AUSSI AU PROFIL QUI PORTE LE PAS.
--
-- CONSTAT (banc, données inventées, clés de production) : un Ablauf « Panne, Schaden oder Unfall mit einem Fahrzeug » est
-- au pas 2, « Fahrzeugausfall in der Einsatzplanung berücksichtigen », Frist heute, « Bei: Einsatzleitung ». Dans « Mein
-- digitaler Zwilling », l'Einsatzleitung ne voit pas ce pas ; le Fuhrpark, lui, le voit. Même chose pour « Betroffene
-- Schichten bis zur Erneuerung absichern » (Einsatzleitung) : seule la Verwaltung le reçoit.
-- CAUSE : zwilling_netz_spiegeln pose le fait `netz:funktion_folge:…#nr` avec la ligne de catalogue de l'ABLAUF ENTIER et sans
-- titulaire (`inhaber` vide). Les lectures (zwilling_fakten_lesen, planspiel_fassung_fakten_meine_1223) donnent alors le pas
-- aux profils de cette ligne, jamais à celui qui porte CE pas s'il n'est pas sur la ligne.
-- ICI : après avoir posé le fait, la fonction écrit son titulaire : le profil du pas (`profil`), sinon celui que
-- zwilling_hp_schritt_profil connaît déjà (Funktion → Abteilung, sinon la besitzerRolle de la tâche). Inconnu : vide, comme hier.
-- Les profils de la ligne gardent le fait (rien n'est retiré à personne). Une seule écriture par changement.
-- Méthode : remplacement contrôlé dans la définition EN VIGUEUR (elle a pu être réécrite par jumeau_nr_filter_setzen) ;
-- motif introuvable ou double : la migration échoue, rien n'est changé. Rejouable. Aucune table de paie.
-- Inverse : supabase/rollback/20261224004300_ablauf_schritt_an_traeger_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  c_alt constant text := '(excluded.titel, excluded.frist, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);';
  c_neu constant text := c_alt || '
      -- JUMEAU-2 1224 : le titulaire du fait est le profil qui porte CE pas
      update public.zwilling_fakten z set inhaber = x.inh
        from (select case when y.p = any (public.zwilling_buero_profile()) then array[y.p] else ''{}''::text[] end as inh
                from (select coalesce(nullif(v_s ->> ''profil'', ''''), public.zwilling_hp_schritt_profil(v_s ->> ''funktion_id'', v_t)) as p) y) x
       where z.id = v_id and z.inhaber is distinct from x.inh;';
  n int;
begin
  if position('JUMEAU-2 1224' in d) > 0 then return; end if;   -- déjà jouée
  n := (length(d) - length(replace(d, c_alt, ''))) / length(c_alt);
  if n <> 1 then raise exception 'JUMEAU-2 1224 : zwilling_netz_spiegeln — motif trouvé % fois (attendu : 1)', n using errcode = 'P0001'; end if;
  execute replace(d, c_alt, c_neu);
end
$mig$;
