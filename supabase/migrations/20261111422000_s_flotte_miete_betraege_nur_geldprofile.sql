-- ============================================================
--  M2.s-flotte · 11.11.2026 · S-FLOTTE-01 — MIETMATERIAL : LES MONTANTS NE
--  PARTENT PLUS DU SERVEUR QUE VERS LES PROFILS D'ARGENT.
--
--  FAUTE. `src/modules/material/miete.js:330` (MIETE_GELD_ROLLEN) ne montre
--  les euros de la Miete qu'à cinq profils : Administrator, Geschäftsführung,
--  Lohnbuchhaltung, Materialwirtschaft, Einsatzleitung. Les dix autres profils
--  Dispo voient « — » à l'écran. Mais le serveur leur envoie la ligne entière
--  `state:material` (aucune ligne dans app_state_lesematrix) : `miete[].preis`,
--  `miete[].endkosten`, `miete[].nebenkosten[].betrag`, et les mêmes montants
--  dans `audit[].vorher / nachher` des gestes de Miete. Le montant est caché
--  par l'écran, pas par le serveur. Décision n°34 : aucun montant de Miete
--  montré à un profil de plus.
--  Banc : src/__tests__/m2-s-flotte/s-flotte-01-miete-betraege-pglite.test.js.
--
--  CE QUE POSE CETTE MIGRATION (deux lignes de réglage, aucune fonction,
--  aucune donnée métier, RIEN NE CHANGE tant que l'interrupteur est AUS) :
--   ① app_state_eigen_spec['state:material'] reçoit une part Dispo :
--      la ligne entière MOINS les montants de la Miete pour qui n'a pas le
--      droit ; `schreiben: ganz` : qui écrit la clé aujourd'hui l'écrit aussi
--      par sa part (app_state_eigen_schreiben remet les montants cachés depuis
--      la valeur du serveur, mêmes gardes, même matrice d'écriture).
--      La part « ma » (20261110110100) n'est pas touchée.
--   ② app_state_lesematrix['state:material'] avec scharf = FALSE.
--      C'EST L'INTERRUPTEUR (AUS). Fiche : docs/schalter/material-miete-betraege.md.
--      Tant qu'il est AUS, app_state_lese_urteil rend null pour la clé
--      (« when not m.scharf then null ») : lecture REST comme avant, octet
--      pour octet, pour les 16 rôles.
--
--  LE DROIT. Il n'existe pas de droit « montants de la Miete ». L'expression
--  `lohn.select|material.katalog.write` donne, sur les droits de PRODUCTION
--  (supabase/baseline/rollenrechte-produktion.json), exactement les cinq
--  profils de MIETE_GELD_ROLLEN ; le banc exige cette égalité et rougit si
--  l'une des deux listes bouge. Aucun droit n'est créé, aucun n'est retiré.
--
--  RETOUR : update public.app_state_lesematrix set scharf = false
--           where grundschluessel = 'state:material';
-- ============================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:material' and spec ? 'ma') then
    raise exception 's-flotte 422000 : la part « ma » de state:material (20261029180600) est attendue';
  end if;
  if exists (select 1 from public.app_state_eigen_spec
              where grundschluessel = 'state:material' and (spec ? 'ohne' or spec ? 'teile' or spec ? 'dispo' or spec ? 'schreiben')) then
    raise exception 's-flotte 422000 : state:material porte déjà une part Dispo — relire avant de poser';
  end if;
  if exists (select 1 from public.app_state_lesematrix where grundschluessel = 'state:material') then
    raise exception 's-flotte 422000 : app_state_lesematrix porte déjà state:material — relire avant de poser';
  end if;
end $$;

update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object(
         'schreiben', 'ganz',
         'ohne', jsonb_build_array(
           jsonb_build_object(
             'recht', 'lohn.select|material.katalog.write',
             'pfade', '[["miete","*","preis"],["miete","*","endkosten"],["miete","*","nebenkosten","*","betrag"]]'::jsonb))
           || (select jsonb_agg(jsonb_build_object(
                        'recht', 'lohn.select|material.katalog.write',
                        'wenn', jsonb_build_object('aktion', a),
                        'pfade', '[["audit","*","vorher","preis"],["audit","*","vorher","endkosten"],["audit","*","vorher","nebenkosten"],
                                   ["audit","*","nachher","preis"],["audit","*","nachher","endkosten"],["audit","*","nachher","nebenkosten"]]'::jsonb)
                      order by a)
                 from unnest(array['miete_angelegt', 'miete_geaendert', 'miete_rueckgabe_bestaetigt', 'miete_rueckgabe_zurueckgenommen']) a)),
       notiz = coalesce(notiz || ' · ', '')
               || 'S-FLOTTE-01 11.11.2026 (20261111422000) : part Dispo sans les montants de la Miete pour qui n''a pas lohn.select|material.katalog.write ; armée par app_state_lesematrix.scharf.'
 where grundschluessel = 'state:material';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz)
values ('state:material', 'lohn.select|material.katalog.write', false,
        'S-FLOTTE-01 11.11.2026 (20261111422000) : INTERRUPTEUR AUS. Armé : la ligne entière pour les profils d''argent de la Miete (miete.js MIETE_GELD_ROLLEN) ; les autres profils Dispo par app_state_eigen_lesen, sans les montants ; le Mitarbeiter sa part, inchangée. Fiche docs/schalter/material-miete-betraege.md.');
