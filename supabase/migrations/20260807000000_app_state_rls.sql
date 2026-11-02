-- ============================================================
--  JOSAN-P0-001 — L'AUTORISATION DE `app_state` (décision Wilfrid 07.08 : « oui »).
--
--  LE CONSTAT. Toute l'app lit et écrit une seule table, `app_state`, avec la
--  clé publiable — celle qui vit en clair dans le navigateur de chacun. Les
--  cloisons entre profils sont posées DANS L'ÉCRAN (DISPO_ALLOW) ; elles
--  tiennent à l'écran, mais quelqu'un qui parle directement à la base avec
--  cette même clé passait à côté d'elles. Salaires et documents médicaux
--  compris.
--
--  CE QUE CETTE MIGRATION FERME. La porte ANONYME : sans session Supabase
--  (e-mail + mot de passe de l'AuthGate), plus aucune lecture ni écriture.
--  Un curl avec la clé publiable seule reçoit une liste vide et des refus
--  d'écriture.
--
--  CE QU'ELLE NE PRÉTEND PAS FAIRE. Séparer les rôles PAR LIGNE (un
--  Mitarbeiter connecté ne pourrait lire que « ses » clés). Le KV app_state
--  n'a pas la granularité pour cela — une clé porte souvent les données de
--  tous (state:lohn, plan:week:*). Ce cloisonnement-là reste celui de
--  l'écran, comme aujourd'hui ; le fermer par ligne exigerait d'éclater le
--  KV, ce qui est un chantier de modèle de données, pas une policy.
--
--  POURQUOI C'EST SANS CASSE. L'app entière vit derrière l'AuthGate
--  (supabase.auth.signInWithPassword) : chaque requête du client porte le JWT
--  de session, donc le rôle `authenticated`. Le temps réel utilise
--  postgres_changes sur cette table : la RLS s'applique aussi aux événements,
--  et les abonnés connectés continuent de les recevoir. Aucun chemin du code
--  ne fait de DELETE sur app_state : aucune policy delete n'est donc ouverte
--  — le refus est le comportement voulu.
--
--  APPLICATION : coller ce fichier tel quel dans le SQL Editor de Supabase
--  (ou `supabase db push`). Réversible : `alter table public.app_state
--  disable row level security;` et drop des trois policies.
-- ============================================================

alter table public.app_state enable row level security;

-- Lecture : réservée aux sessions connectées.
drop policy if exists app_state_lesen on public.app_state;
create policy app_state_lesen
  on public.app_state for select
  to authenticated
  using (true);

-- Écriture (upsert = insert + update) : réservée aux sessions connectées.
drop policy if exists app_state_einfuegen on public.app_state;
create policy app_state_einfuegen
  on public.app_state for insert
  to authenticated
  with check (true);

drop policy if exists app_state_aendern on public.app_state;
create policy app_state_aendern
  on public.app_state for update
  to authenticated
  using (true)
  with check (true);

-- Pas de policy DELETE : personne n'efface app_state depuis le client,
-- et le refus par défaut est exactement ce qu'on veut.

-- Ceinture et bretelles : retirer à `anon` les droits de table hérités des
-- GRANT par défaut. Même sans RLS, anon ne pourrait alors rien demander.
revoke select, insert, update, delete on public.app_state from anon;
