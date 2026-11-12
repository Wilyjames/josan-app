# TEAM-CHAT PHASE 2 · DROITS (T2-b, T2-f, T2-i) — B.t2droits

Coordinateur : B (`session_013TyqLHg7pupmaGcFQaNCwD`). Relecteurs : C.aud-droits (droits), C.rel-dt.
Modèle : Opus 5.5 (Wortlaut 559). Branche `coord/team-chat-t2-droits`, base **a9295e063** (prod coord/hotfix-accueil).
Source : TEAM-CHAT-ECARTS.md §6 (origin/coord/team-chat-phase2 9179593a0), brief `20261107T091748Z-B-B_t2droits-j9oq`.
Migrations (sous-plage 20261108202000-202999) : **202000**, **202100**, **202200**. Rien posé en prod.

## Livré

| Lot | Objet (nouveau) | Droit | Banc (rouge sans le lot, `T2_ROT=1`) |
|---|---|---|---|
| T2-b | `team_einreichen_ziel` + `team_einreichen_abteilung(art)` | routage v16 fixe ; miroir client `chat/teamRechte.js EINREICHEN_ZIEL` | `t2b-…` ① 5 cas |
| T2-b | `team_bauleitung_rollen` | Bauleitung = `dispoChatRollen()` standard (aucun rôle neuf, D3) | `t2b-…` ② 2 cas |
| T2-b | `team_faden_runde(konv)` | Dispo actif : la Bauleitung d'un fil `b_…` ; MA : seulement s'il est participant (`app_state_ma_lese_beteiligt`, appelé, pas réécrit) | `t2b-…` ③ 6 cas ; ④ garde (verte des deux côtés) |
| T2-f | `team_eingaenge` + `team_eingang_melden` / `team_eingaenge_lesen` | MA dépose pour lui (Abteilung tirée du routage, accusé auto) ; D7 : toute la Disposition lit tout ; MA : les siens | `t2f-…` 25 cas |
| T2-i | `team_alle_*` | D6 : tout compte actif (Dispo + MA, hors test) lit et écrit ; texte seul ; pas d'uuid/e-mail/lecture d'autrui | `t2i-…` 17 cas |
| fuite | — | un MA ne lit pas le fil d'une Baustelle où il n'est pas planifié (REST, miroir, écrire-pour-participer, RPC) | `t2-fuite-…` 8 cas (①②③ garde de prod verte des deux côtés, ④ rouge) |

Décisions du lot (dans l'esprit des décisions de le propriétaire) : pas de push dans « Alle Mitarbeiter » (T2-h) ; texte seul ;
moderation = retirer sa propre nouvelle ; « krank » : seulement pour personal.gesundheit_lesen ou lohn.betraege_lesen, sinon « abwesend » sans ref ni id parlante (verdict q3e2).

## État

- 07.11.2026 — RENDU : bancs du lot EXIT=0 (63/63) ; T2_ROT=1 EXIT=1 (47 rouges) ; voisins EXIT=0 ; portes EXIT=0.
- 07.11.2026 — DELTA (VERDICT C.aud-droits q3e2) : T2-f « krank » → « abwesend » sans ref et id opaque (e:<md5>) pour qui n a ni personal.gesundheit_lesen ni lohn.betraege_lesen ; banc t2f ③ ROUGE sur e71e1a4da (10), VERT ; team-chat-t2 + banc ① de C EXIT=0 (83/83).
- 07.11.2026 — DELTA MJ-D1 (C.rel-dt fjkh, décision B) : EINREICHEN_ZIEL (chat/teamRechte.js) = seule source du routage ; banc croisé t2b-einreichen-kreuz (muet sans einreichen.js ; ROUGE sur l arbre fusionné avec T2-a 9a2… : problem/tausch → einsatzleitung, schicht_tausch absent).
- 07.11.2026 — DELTA 3 : cherry-pick ae770590c (einreichenZiel.js, fichier pur), teamRechte.js ré-exporte ① ; lot EXIT=0 ; kreuz avec T2-a ae770590c EXIT=1 (einreichen.js encore sur tausch/einsatzleitung : condition de train).
