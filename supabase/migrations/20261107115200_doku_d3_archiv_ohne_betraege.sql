-- doku-mineurs · D-3 (AUDIT-dokumente, C.aud-doku) — LAUF 4, 07.11.2026.
-- CONSTAT : state:dokumentationen se lisait ENTIÈRE par tout profil Dispo (ligne KV et
-- kv_tabellen_lesen) ; le masquage des entrées « avec montants » n'existait qu'à l'écran
-- (dokumentation/archiv.js:166-175, archivFuer). Titre, numéro, nom de la personne
-- (fokus) et dateiId d'un Lohnbuch / d'une Mitarbeiter-Chronik / d'un Unternehmensbuch
-- avec montants sortaient vers teamleiter, einsatzleiter, fuhrpark, qm… Le PDF lui-même
-- est protégé depuis D-2 (20261107115000).
-- RÈGLE (Wortlaut 197 ③ : les montants vont à la Geschäftsführung et à l'Administrator ;
-- lohn.betraege_lesen = administrator, geschaeftsfuehrung, lohn) :
--   · la ligne ENTIÈRE ne se lit que par lohn.betraege_lesen (app_state_lesematrix) ;
--   · tout autre profil Dispo lit l'archive par app_state_eigen_lesen, MOINS les entrées
--     « avec montants » (« entfernen », moteur 20261027040820 / 20261103172000) :
--       betraege = true, ou Abteilung lohn de variante vide (la règle de D-2) ;
--     la variante ohneBetraege du Teamleiter et les livres sans montants restent ;
--   · il ÉCRIT par app_state_eigen_schreiben (« schreiben » : « ganz », jugé par la
--     matrice d'écriture comme avant) : les entrées cachées sont REMISES depuis le
--     serveur, et une entrée « avec montants » qu'il enverrait est retirée ;
--   · le Mitarbeiter : part vide (« ma » : {}) — il ne lisait pas la clé, il ne la lit pas.
-- Aucun profil ne perd l'archive : les 15 profils Dispo lisaient la ligne ; 3 la lisent
-- encore, 12 en lisent la part (banc doku-mineurs/d3).
-- Client : src/lib/kvEigen.js (EIGEN_SCHLUESSEL) — la porte du magasin demande la part
-- quand la ligne revient absente, et écarte la clé du chemin « tables » et des lignes.
-- RESTE NOMMÉ : une entrée mitarbeiter/unternehmen d'avant R33, SANS le champ betraege,
-- n'est pas reconnue (la forme « contient » ne dit pas l'absence) ; son PDF reste jugé
-- par app_state_datei_urteil. Les entrées cachées réécrites reviennent en fin de liste
-- (l'archive se trie à l'écran).
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:dokumentationen';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:dokumentationen';
--   (et retirer « state:dokumentationen » de EIGEN_SCHLUESSEL, src/lib/kvEigen.js)

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:dokumentationen', '{"schreiben": "ganz", "ma": {}, "ohne": [
     {"recht": "lohn.betraege_lesen", "entfernen": {"pfad": ["eintraege"],
       "wenn_eines": [{"betraege": true}, {"abteilungId": "lohn", "variante": ""}]}}]}',
   'doku-mineurs D-3 07.11.2026 : l''archive sans les entrees avec montants pour qui n''a pas lohn.betraege_lesen ; ecriture entiere, les entrees cachees remises du serveur. MA : pas de part.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:dokumentationen', 'lohn.betraege_lesen', true,
   'doku-mineurs D-3 07.11.2026 : la ligne entiere (entrees avec montants) ; les autres lisent par app_state_eigen_lesen.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
