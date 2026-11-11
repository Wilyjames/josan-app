# RAPPORT — m2/s-komm-1111 (M2.s-komm : serveur de la communication)

Poste : RPC, vues, RLS, index, temps réel des domaines team, chat, notifications / mitteilungen, push.
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30, 742 migrations).
Plage de migrations : 20261111423000–423999. Bancs : `src/__tests__/m2-s-komm/`. Tout est prouvé EN LOCAL (pglite) ; aucune base distante lue ; rien posé, rien basculé.

## 1. Inventaire (état final après les 742 migrations, lu au catalogue pglite)

- 63 tables dans les domaines (team_*, dispo_chat/dm/gruppe_*, alle_kanal_*, ma_chat_*, konversationen / nachrichten, interne_post, anschlaege, notifications, mitteilungen, push_*, ma_nicht_stoeren, edge_drossel, erinnerungen). **Toutes ont la RLS active.** 45 sont FERMÉES (0 policy) : on n'y entre que par des RPC `security definer`.
- 278 fonctions dans les domaines, dont ~170 appelables par `authenticated`. **Aucune n'est appelable par `anon`. Aucune `security definer` sans `search_path`.**
- Temps réel : la publication `supabase_realtime` ne porte que `app_state_signal` et `role_permissions` ; le client ne s'abonne qu'à ces deux tables. Cohérent.
- Lecture en profondeur faite sur les 4 sous-domaines (groupes Team / Alle ; chat Dispo ; chat MA, demandes, échanges ; cloche, Mitteilungen, Schwarzes Brett, push) : ~170 RPC relues, chaque faute rejouée par script puis par banc.
- Déjà écrit ailleurs, NON refait : chat D3 (20261111208000, a/rev-chat-1111) ; points 1, 4, 8 de RAPPORT-claude-komm-12-b (M1.t-serveur).

## 2. Vu et sain (prouvé par script, pas de faute)

- Groupes Team : non-membre, ex-membre sorti ou retiré, compte désactivé → 42501 sur les 12 lectures / écritures ; lecture directe des 14 tables = 0 ligne.
- Idempotence correcte : team_gruppe_senden, team_alle_senden, bestaetigen, gelesen_setzen, reaktion_setzen, markieren, anlegen_einmal ; dispo_gruppe_senden, vermerken, sondages, rendez-vous, statuts ; team_tausch_*, team_eingang_melden ; même `sende_schluessel` → reconnu par le client.
- Push : double abonnement du même appareil = une ligne ; autre compte sur le même appareil → l'ancien propriétaire n'a plus rien ; pas de double push (prise + anti-rejeu) ; plafond 10 appareils ; désactivé et anon refusés.
- Cloche : insert / delete directs refusés ; un Mitarbeiter n'écrit ni à un collègue ni à `konto:` ; lecture client paginée, colonnes nommées, servie par `notifications_empfaenger_idx`. Aucun `.select("*")` dans les modules des domaines.
- Chat Dispo : Mitarbeiter, compte désactivé, anon → rien sur 20 lectures et 10 écritures ; un tiers est refusé sur feld / reagieren / anheften d'un message direct.
- Fuseaux : anniversaires, échéances, nicht_stoeren en heure de Berlin.

## 3. Fautes (une ligne par faute)

État : **CORRIGÉE** = migration + banc rouge avant / vert après sur cette branche ; **AUS** = corrigée derrière un interrupteur éteint (rien ne change tant que A ne bascule pas) ; **ROUTÉE** = chez un autre propriétaire, banc rouge + message bus ; **RESTE** = prouvée, pas encore corrigée.

| n° | objet | type | état | migration / propriétaire | preuve |
|---|---|---|---|---|---|
| S-KOMM-01 | policy `sakra_kanal_nachrichten_select` : `e.nachricht_id = id` capturé par `e.id` → message adressé à UN Mitarbeiter lu par TOUS | fuite | ROUTÉE | M2.s-chantier (bus …iale) | rouge-s-komm-01 : 1 rouge / 3 |
| S-KOMM-02 | `team_namen_lesen` : nom recalculé par MESSAGE (fiche Stammdaten reparcourue) | lenteur | CORRIGÉE | 423000 | lot1 : même résultat ; 3 000 messages **538 ms → 10 ms** |
| S-KOMM-03 | citation (`team_gruppe_zitate`, `team_alle_zitate`) : après correction du message cité, l'ANCIEN texte reste servi à tout le fil | fuite | CORRIGÉE | 423010 | lot1 |
| S-KOMM-04 | `team_gruppe_nachricht_info` : compte désactivé « offen » pour toujours | logique | CORRIGÉE | 423020 | lot1 |
| S-KOMM-05 | `team_gruppe_zitat_senden` : rejeu d'un envoi déjà posé → 22023 si le cité a été retiré | idempotence | CORRIGÉE | 423020 | lot1 |
| S-KOMM-06 | `team_gruppe_mitglieder_setzen` / `_verlassen` : seul Verwalter = un compte qui ne peut pas gérer → groupe orphelin sans retour | logique | AUS `team:verwalter_wirksam` | 423030 | lot1 |
| S-KOMM-07 | `glocke_meldungen` hors bureau : `substr(n.an,4) = any(…)` → parcours entier de notifications à chaque cloche d'un Mitarbeiter | lenteur | CORRIGÉE | 423100 | lot2 : même résultat ; 20 007 cloches **16,3 ms → 5,6 ms**, plus de Seq Scan |
| S-KOMM-08 | `notification_update_schutz` : le destinataire ANNULE un retrait (`zurueckgezogen_am = null`), bouge `sichtbar_ab`, `source_id` | droit | AUS `glocke:empfaenger_schutz` | 423110 | lot2 |
| S-KOMM-09 | `mitteilungen` : un Mitarbeiter réécrit le texte et l'expéditeur d'une Mitteilung de la Dispo | droit | AUS `mitteilungen:ma_schutz` (UPDATE) ; INSERT forgé (`von_name`, `gelesen_dispo`, `created_by`, `gesendet_am`) : RESTE | 423110 | lot2 |
| S-KOMM-10 | compte désactivé : lit encore la cloche de son ancien profil (`eigene_meldungs_kanaele`) et le Schwarzes Brett (`sieht_anschlag`) | fuite | AUS `komm:konto_inaktiv_zu` ; RESTE : `glocke_meldungen` (`ma:*`), prise push (`push_faellige_beanspruchen`), `ist_teilnehmer`, `team_bilder_lesen(p_alle)`, `alle_kanal_profil_lesen` | 423120 | lot2 |
| S-KOMM-11 | `glocke_zurueckziehen` : un tiers du bureau retire la cloche d'un message direct (`dm:`, `dg:`) entre deux autres | droit | AUS `glocke:dm_zurueckziehen` | 423120 | lot2 |
| S-KOMM-12 | `dispo_nachricht_vermerken` / `_reagieren` / `_feld` : temps QUADRATIQUE (`v_neu := v_neu \|\| […]`), verrou de la liste tenu pendant ce temps | lenteur | CORRIGÉE | 423200 | lot3-dispo : même liste écrite ; 2 000 messages **2 209 / 2 230 / 2 219 ms → 46 / 31 / 31 ms** |
| S-KOMM-13 | `nachrichten` : un participant réécrit / retire le message d'un AUTRE, change son auteur ; fil archivé modifiable par UPDATE | droit | AUS `chat:tabellen_schutz` ; INSERT forgé (`von_name`, `created_at`, `gepinnt`) : RESTE (le client hors ligne envoie son heure : à trancher avec M1.t-chat) | 423210 | lot3-chat |
| S-KOMM-14 | `konversation_teilnehmer` : UPDATE de `konversation_id` → on s'invite dans un autre fil et on le lit | fuite | AUS `chat:tabellen_schutz` | 423210 | lot3-chat |
| S-KOMM-15 | `interne_post_empfaenger` : UPDATE de `post_id` → lecture du courrier interne d'un autre | fuite | AUS `chat:tabellen_schutz` | 423210 | lot3-chat |
| S-KOMM-16 | `chat_ungelesen_tabellen` : `autor_id <> auth.uid()` oublie les messages sans auteur | logique | CORRIGÉE | 423210 | lot3-chat : 1 → 2 |
| S-KOMM-20 | client `chat/repository.js:701-707` : fil tables = les 300 plus ANCIENS messages | logique | ROUTÉE | M1.t-chat (bus …oye7) | rouge-client : 2 rouges |
| S-KOMM-21 | client `notifications/repository.js:1310` : `_lesen` rend la ligne d'une collègue du même profil | logique | ROUTÉE | M1.t-notif (bus …gwuz) | rouge-client : 2 rouges |
| S-KOMM-22 | client `chat/repository.js:879` : `.neq("autor_id", uid)` oublie les messages sans auteur | logique | ROUTÉE | M1.t-chat (bus …oye7) | rouge-client : 1 rouge |
| S-KOMM-30 | listes SANS borne ni pagination : `team_gruppe_lesen` (10 000 msgs : 339 ms, 3,1 Mo), `team_alle_lesen(null)` (5 000 : 148 ms, 1,3 Mo ; le client envoie toujours `null`), `dispo_gruppe_lesen` (20 000 : 2,2 s, 30 Mo), `glocke_meldungen` bureau (20 000 : 415 ms, 4,6 Mo), `team_tausch_lesen` (20 000 : 1,7 s, 9 Mo), `team_anforderungen_lesen` (5 000 : 800 ms, 5 Mo) | lenteur | RESTE — demande un paramètre serveur (page / `p_seit`) ET le client : prochain lot (RPC neuves additives), puis FAUTE aux propriétaires des écrans | — | scripts de mesure (scratch), à refaire en banc |
| S-KOMM-31 | `dispo_gruppe_seit_lesen(p_seit)` : la lecture PARTIELLE rappelle la lecture complète du cadre (125 ms, 330 Ko pour 0 nouveauté) | lenteur | RESTE (prochain lot) | — | mesure scratch |
| S-KOMM-32 | `dispo_nachricht_senden` : champs libres non bornés (2 Mo acceptés), `ts` du client, destinataires non vérifiés ; même id deux fois → 23505 (le banc dispoteam-dispomsgs-garde ② le veut ainsi) | logique / idempotence | RESTE — borne = refus d'envois acceptés → AUS ; à faire | — | mesure scratch |
| S-KOMM-33 | `dispo_gruppe_reagieren` : un rejeu RETIRE la réaction (bascule) ; id inconnu → 23503 brut ; texte libre accepté | idempotence | RESTE — signature à étendre (`p_an`) + client | — | mesure scratch |
| S-KOMM-34 | `team_gruppen_meine_nachweise` rend le texte d'un message RETIRÉ | fuite (faible) | RESTE — à trancher (valeur de preuve d'une Unterweisung confirmée) ; si fermé : AUS | — | mesure scratch |
| S-KOMM-35 | `notification_quittungen` : accusé au nom de `global` lisible / effaçable par tous ; double accusé → 23505 | intégrité | RESTE (table miroir KV, pas lue par le client) | — | mesure scratch |
| S-KOMM-36 | `nachrichten_select` : `ist_teilnehmer()` par ligne (39 000 non lus : 546 ms contre 9,7 ms sans RLS) | lenteur | RESTE — réécriture de policy, à faire avec M2.s-droits | — | mesure scratch |
| S-KOMM-37 | 12 index sur `notifications` ; `glocke_lesen_idx` et `ungelesen_idx` paraissent inutiles (5–9 % d'écriture) | lenteur (mineure) | RESTE — il faut `idx_scan` de la prod : DEMANDE à A avant tout `drop index` | — | mesure scratch |
| S-KOMM-38 | erreurs brutes (23514 / 23502) au lieu de 22023 sur un id mal formé (`team_gruppe_senden`, `team_alle_senden`, `dispo_gruppe_senden`) | cosmétique | RESTE (le client envoie des uuid) | — | — |
| S-KOMM-39 | 34 clés étrangères vers `profiles` sans index dans les domaines (coût : suppression d'un compte) | lenteur (mineure) | RESTE | — | catalogue |

À trancher par un coordinateur (PAS une faute, comportement voulu par un banc) : un tiers Dispo lit les messages directs d'autrui dans `state:dispomsgs` (banc ⑥ « les 15 profils lisent la liste », filtrage par le client) alors que le serveur lui refuse épingles, sondages, rendez-vous du même fil.

## 4. Chiffres avant / après

| objet | charge | avant | après |
|---|---|---|---|
| team_namen_lesen('alle') | 3 000 messages, 301 fiches | 538 ms | 10 ms |
| glocke_meldungen (Mitarbeiter) | 20 007 cloches | 16,3 ms (Seq Scan) | 5,6 ms (index) |
| dispo_nachricht_vermerken | 2 000 messages directs | 2 209 ms | 46 ms |
| dispo_nachricht_reagieren | idem | 2 230 ms | 31 ms |
| dispo_nachricht_feld | idem | 2 219 ms | 31 ms |

(pglite / WASM : plus lent qu'un Postgres natif ; ce sont les rapports qui comptent.)

## 5. Migrations (numéros pris : 9)

| fichier | contenu | interrupteur |
|---|---|---|
| 20261111423000_s_komm_team_namen_einmal_je_autor.sql | S-KOMM-02 | — |
| 20261111423010_s_komm_zitat_nach_bearbeiten.sql | S-KOMM-03 | — |
| 20261111423020_s_komm_gruppe_info_und_zitat_rejeu.sql | S-KOMM-04, 05 | — |
| 20261111423030_s_komm_gruppe_verwalter_wirksam.sql | S-KOMM-06 + `komm_schalter_an(text)` | `team:verwalter_wirksam` |
| 20261111423100_s_komm_glocke_meldungen_adressen_index.sql | S-KOMM-07 | — |
| 20261111423110_s_komm_glocke_mitteilung_schutz.sql | S-KOMM-08, 09 | `glocke:empfaenger_schutz`, `mitteilungen:ma_schutz` |
| 20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql | S-KOMM-10, 11 | `komm:konto_inaktiv_zu`, `glocke:dm_zurueckziehen` |
| 20261111423200_s_komm_dispo_nachricht_linear.sql | S-KOMM-12 | — |
| 20261111423210_s_komm_chat_tabellen_schutz.sql | S-KOMM-13 à 16 | `chat:tabellen_schutz` |

Ordre : 423030 avant 423110, 423120, 423210 (elles appellent `komm_schalter_an`). Toutes rejouables (`create or replace`, `drop trigger if exists`). Aucune n'écrit de donnée, aucun DELETE, aucun grant ni policy changé. Les 6 interrupteurs sont AUS par défaut (clé absente de `app_config.read_from`) ; fiches : `docs/schalter/team-verwalter-wirksam.md`, `glocke-empfaenger-schutz.md`, `mitteilungen-ma-schutz.md`, `komm-konto-inaktiv-zu.md`, `glocke-dm-zurueckziehen.md`, `chat-tabellen-schutz.md`.

Pour le train (fichiers que je n'écris pas) : ajouter les 9 numéros à `ausstehend` du manifeste (`supabase/baseline/`) et, si le banc d'ordre du train les exige, à sa liste.

## 6. Bancs

| banc | commande | code |
|---|---|---|
| lot1-gruppen-pglite (11 tests) | `npx vitest run src/__tests__/m2-s-komm` | 0 |
| lot2-glocke-pglite (11 tests) | idem | 0 |
| lot3-dispo-chat-pglite (4 tests) | idem | 0 |
| lot3-chat-tabellen-pglite (8 tests) | idem | 0 |
| ensemble du dossier | `npx vitest run src/__tests__/m2-s-komm` | 0 — 34 verts, 8 sautés (les rouges) |
| rouge-s-komm-01-sakra-kanal-empfaenger-pglite | `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-s-komm-01` | 1 (rouge voulu : 1 échec / 3) |
| rouge-client-chat-glocke | `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-client` | 1 (rouge voulu : 5 échecs / 5) |
| bancs voisins (219 fichiers qui citent les fonctions touchées, la cloche, les migrations) | voir RENDU | voir RENDU |

Chaque banc de lot monte DEUX mondes : VOR (sans les migrations 423xxx) où la faute est affirmée, NACH où la correction est affirmée ; interrupteur AUS = comportement de VOR.

