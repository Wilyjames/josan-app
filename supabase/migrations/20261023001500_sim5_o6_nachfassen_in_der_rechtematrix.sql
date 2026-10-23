-- ============================================================
--  SIM5 (23.10.2026, O6) — LE DOMAINE `nachfassen` ENTRE DANS LA MATRICE
--  DES DROITS COTE SERVEUR.
--
--  Ordre de Wilfrid, 22.10 a 21 h 05 (ses mots) : « nn il ne decident rien
--  mais il dois lire pour pouvoir voir ce qui n a pas ete vite repondu et
--  pointer cela pour que ca soit rapidemnt fait ». Le geste « Nachfassen »
--  est le SEUL geste d'ecriture que le QM obtient sur les deux files : il
--  notifie le profil qui doit decider, s'inscrit au Verlauf avec son auteur
--  et son heure, et NE CHANGE PAS l'etat de la demande.
--
--  CE QUE CETTE MIGRATION REPARE, ET C'EST MA FAUTE. Le code porte le
--  domaine depuis 7287b2447 (roles.js, SCHREIB_BEREICHE.nachfassen, standard
--  master/chefin/qm) et le magasin `state:nachfassen` s'ecrit par la porte
--  `torWache("nachfassen")` (modules/audit/nachfassenRepository.js). LA
--  MATRICE SERVEUR, ELLE, NE LE CONNAISSAIT PAS : 101 paires semees contre
--  102 dans le code. Une porte dont les deux cotes ne disent pas la meme
--  chose — et du mauvais cote : la porte REST aurait REFUSE au QM le seul
--  geste que Wilfrid lui donne, en silence, apres que l'ecran le lui a
--  propose.
--
--  Le banc l15 (josan-v2-001, clause ⑥ « le semis du SQL ne peut pas deriver
--  du code : il est recalcule et compare ») l'a attrape. Il rejoue les
--  migrations dans un Postgres EN MEMOIRE (PGlite) : aucune base distante
--  n'est touchee pour le mesurer.
--
--  ECRITE ET JAMAIS APPLIQUEE PAR MOI. Je ne joue aucune migration sur
--  aucune base : ce fichier est une source, son application appartient a qui
--  tient les bases.
--
--  Les deux `on conflict do nothing` sont la pour la meme raison que chez
--  ses voisines : une migration se rejoue sans se plaindre.
-- ============================================================

-- La CLE et son DOMAINE : `state:nachfassen` s'ecrit par le domaine
-- `nachfassen`, et par lui seul.
insert into public.app_state_schreibmatrix (grundschluessel, bereich)
values ('state:nachfassen', 'nachfassen')
on conflict (grundschluessel, bereich) do nothing;

-- LE STANDARD DU DOMAINE — mot pour mot celui de roles.js. C'est la liste de
-- l'Audit-Mappe, l'autre outil que Wilfrid donne au QM, et non celle de
-- `qm_freigabe` : j'avais d'abord ecrit cette derniere (avec le teamleiter)
-- par ANALOGIE, et une borne de la maison l'a attrapee — l'ordre nomme LE QM.
insert into public.app_state_bereich_standard (bereich, drole) values
  ('nachfassen', 'master'),
  ('nachfassen', 'chefin'),
  ('nachfassen', 'qm')
on conflict (bereich, drole) do nothing;
