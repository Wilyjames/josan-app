-- =============================================================================
-- gf38 L5 (13.11.2026, M3.gf38) — LES LEITLINIEN DE LA GESCHÄFTSFÜHRUNG ONT
-- LEUR CLÉ ET LEUR DROIT NOMMÉ : state:gfleitlinien, schreiben.leitlinien.
-- RIEN N'EST RETIRÉ. Numéro : A.mig (bus …93jh), accord M1 option (B) (…pr6g).
-- =============================================================================
-- Ordre du propriétaire (13.11) : la GF doit pouvoir « changer ou modifier la
-- vision de l'entreprise ». Aucune clé existante n'avait pour écrivains la GF et
-- l'Administrateur seuls (state:koordination s'écrit par les 14 profils).
--
-- LE DROIT (règle du propriétaire : un droit nouveau peut avoir un standard ;
-- personne ne perd rien) :
--  · catalogue : schreiben.leitlinien, standard master, chefin ; unentziehbar
--    master, chefin (mot pour mot rechteKatalog() de src/lib/rechteKatalog.js,
--    domaine `leitlinien` de SCHREIB_BEREICHE dans src/lib/roles.js) ;
--  · lignes : administrator, geschaeftsfuehrung — au PREMIER passage seulement
--    (tant que le catalogue ne connaît pas le droit) : un second passage ne rend
--    rien de ce que l'administrateur aurait retiré entre-temps ;
--  · matrice : ('state:gfleitlinien', 'leitlinien') — la clé neuve s'écrit par
--    ce seul domaine (app_state_matrix_urteil). Sa LECTURE suit la règle
--    commune des clés state:* (app_state_lesbar), inchangée.
-- Aucune table, aucune fonction, aucune policy, aucun DELETE.
--
-- ROLLBACK : aucun DELETE (règle de la maison : on archive). Le retour se fait
-- par l'écran : read_from["gf:profil_v2"] AUS (défaut) — plus rien ne lit ni
-- n'écrit state:gfleitlinien. Les lignes de droit restent, inertes ; un droit se
-- retire à un rôle par l'écran des droits (Administrateur), comme tout autre.
-- =============================================================================
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.leitlinien');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.leitlinien', 'schreiben', 'Allgemein', 'Unternehmensleitlinien (Geschäftsführung)',
       'Darf im Bereich „Unternehmensleitlinien (Geschäftsführung)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.',
       array['master', 'chefin']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'schreiben.leitlinien'),
      ('geschaeftsfuehrung', 'schreiben.leitlinien')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('leitlinien', 'master'), ('leitlinien', 'chefin')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
      ('state:gfleitlinien', 'leitlinien')
    on conflict do nothing;
  end if;
end
$do$;
