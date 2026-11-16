-- =============================================================================
--  M2.s-droits · S-PAIE-02 (11.11.2026, trouvée par M2.s-paie) — on ne CRÉE plus par la table
--  une clé du KV qu'on ne peut pas LIRE.
--  DERRIÈRE UN INTERRUPTEUR, STANDARD AUS (porte « e42_43 » de app_state_c15_schalter).
-- =============================================================================
--  CE QUI A ÉTÉ MESURÉ (banc src/__tests__/m2-s-droits/s-paie-02-einfuegen-nur-lesbar-pglite.test.js ;
--  banc .rouge de M2.s-paie : src/__tests__/m2-s-paie/s-paie-02-insert-ohne-lesen.rouge.test.js) :
--  la policy app_state_einfuegen ne demande que app_state_schreibbar(key). Un profil qui écrit
--  une clé sans la lire ne peut pas la MODIFIER (UPDATE : 0 ligne, la policy de lecture joue),
--  mais il la CRÉE quand elle n'existe pas encore. Exemple : le Teamleiter (schreiben.lohn sans
--  lohn.select) sur state:azkkorrektur, state:azkeinstellungen, state:monatsabschluss.
--  CE QUE FAIT CE FICHIER : une policy RESTRICTIVE d'INSERT sur app_state, vraie tant que la porte
--  est AUS ; porte EIN : l'insertion par la table exige AUSSI app_state_lesbar(key).
--  Ce qui ne change pas :
--    · la part (app_state_eigen_schreiben / _eintrag / _zeile, SECURITY DEFINER) crée et écrit
--      comme avant : c'est le chemin des profils qui lisent « en part » ;
--    · le Mitarbeiter crée seulement des clés qu'il lit (matrice : ses 39 clés écrites sont lues) ;
--    · UPDATE et lecture : inchangés.
--  Ligne de 20261111400000 (state:warueck écrivable par le bereich verwaltung) : jugée comme les
--  autres (le banc la joue, avec et sans lecture).
--  ROLLBACK : update public.app_state_c15_schalter set scharf = false where tuer = 'e42_43';
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e42_43', false, 'M2.s-droits S-PAIE-02 (11.11.2026) : INSERT dans app_state par la table exige aussi app_state_lesbar(key). Standard AUS. Fiche docs/schalter/einfuegen-nur-lesbar.md.')
on conflict (tuer) do nothing;

drop policy if exists app_state_einfuegen_nur_lesbar on public.app_state;
create policy app_state_einfuegen_nur_lesbar on public.app_state
  as restrictive for insert to authenticated
  with check (not (select public.c15_tuer_zu('e42_43')) or public.app_state_lesbar(key));
