# RAPPORT — m2/s-komm-1111 (M2.s-komm : serveur de la communication)

Poste : RPC, vues, RLS, index, temps réel des domaines team, chat, notifications / mitteilungen, push.
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30, 742 migrations).
Plage de migrations : 20261111423000–423999. Bancs : `src/__tests__/m2-s-komm/`. Tout est prouvé EN LOCAL (pglite) ; aucune base distante lue.

## 1. Inventaire (état final après les 742 migrations, lu au catalogue pglite)

- 63 tables dans les domaines (team_*, dispo_chat/dm/gruppe_*, alle_kanal_*, ma_chat_*, konversationen / nachrichten, interne_post, anschlaege, notifications, mitteilungen, push_*, ma_nicht_stoeren, edge_drossel, erinnerungen). **Toutes ont la RLS active.** 45 sont FERMÉES (0 policy) : on n'y entre que par des RPC `security definer`.
- 278 fonctions dans les domaines, dont ~170 appelables par `authenticated`. **Aucune n'est appelable par `anon`. Aucune `security definer` sans `search_path`.**
- Temps réel : la publication `supabase_realtime` ne porte que `app_state_signal` et `role_permissions` ; le client ne s'abonne qu'à ces deux tables (`src/data/realtimeTabellen.js`). Cohérent : aucune table de message n'est publiée.
- Déjà écrit ailleurs, NON refait : chat D3 (20261111208000, a/rev-chat-1111) ; points 1, 4, 8 de RAPPORT-claude-komm-12-b (M1.t-serveur).

## 2. Fautes (une ligne par faute)

| n° | objet | type | état | propriétaire | preuve |
|---|---|---|---|---|---|
| S-KOMM-01 | policy `sakra_kanal_nachrichten_select` (20260912160000:880-885) : `e.nachricht_id = id` capturé par `e.id` → un message adressé à UN Mitarbeiter est lu par TOUS les Mitarbeiter | fuite | PROUVÉE, à router (domaine ln) | M2.s-chantier | `rouge-s-komm-01-sakra-kanal-empfaenger-pglite.test.js` : rouge sous `M2_ROUGE=1` (1 échec / 3) |

## 3. Migrations (numéros pris)
Aucune pour l'instant.

## 4. Bancs
| banc | commande | code |
|---|---|---|
| rouge-s-komm-01-sakra-kanal-empfaenger-pglite | `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-s-komm-01` | 1 (rouge voulu : 1 échec, 2 verts) ; sans la variable : 0 (3 sautés) |

## POINT D'ARRÊT
11.11 ~05:00Z — inventaire fait ; lecture en profondeur des 4 sous-domaines (groupes Team, chat Dispo, chat MA / demandes, cloche / push) en cours ; S-KOMM-01 prouvée. Suite : prouver chaque faute trouvée par un banc, écrire les migrations de la plage 423xxx, premier RENDU.
