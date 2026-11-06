# Lot dispomsgs-garde (suite de dispoteam-modern, au-dessus de cf745b585)

## État
- 06.11 ~20:45 · BANCS ROUGES seulement (pas de correction) sur `coord/dispomsgs-garde` depuis cf745b585 : `src/__tests__/dispoteam-dispomsgs-garde-pglite.test.js` (S1 AUS et EIN, droits de PROD) et `src/modules/dispoteam/__tests__/dispoteam-dispomsgs-garde.test.js` (client). 17 rouges / 1 vert (⑤ en EIN = déjà fermé, conforme à la prod mesurée). Raisons : RPC absentes, module `dispomsgsGarde.js` absent, 16 comptes Dispo (15 profils + test) réécrivent la ligne, MA/sans profil/désactivé lisent en S1 AUS. Migration réservée 20261106150400. Démarrage de la correction : après le verdict de la relecture de cf745b585.
- 06.11 ~21:30 · CORRECTION au-dessus de 63121f203 : migration `20261106150400_dispoteam_dispomsgs_garde.sql` (trigger `trg_00_dispomsgs_garde` : aucune session authenticated/anon n'écrit la ligne, quel que soit le chemin ; RPC SECURITY DEFINER `search_path=''` : `dispo_nachricht_senden` / `_vermerken` / `_reagieren` / `_feld` (réponse, tâche, annulation d'une Erinnerung planifiée par son auteur) ; aucun DELETE de la ligne ; lecture : ligne `app_state_lesematrix` (`schreiben.nachrichten`, scharf) ; rejouable) + client `dispomsgsGarde.js` (`rpcAusDiff`) et `uebernehmen` en mode serveur par RPC (démo inchangée ; App.jsx non touché). Bancs : pglite 18/18 (AUS+EIN), client 7/7 ; mutants SQL 7/7 et client 6/6 tués ; ESLint 0, liens 0, refus 0, build 0, invariants 22520/1901/21440. **BLOQUÉ** : `src/__tests__/rechte/c15/c15-e16-ma-lesung-pglite.test.js` (autre lot) attend « avec e16 AUS, la MA lit state:dispomsgs » — rouge par construction ; proposition : ajouter 20261106150400 à son `OHNE_ENV` (même précédent que S1 EIN).
- 06.11 ~22:30 · PORT h2-bis (277441862 + 33038a83b) sur la structure dispoteam-modern : garde client `torWache("nachrichten")` (still : gelesen, zustellen) ; Verlauf par geste en forme objet `spure({aktion})` (senden, uebernehmen Showroom, aufgabeVermerken, zuruecknehmen ; gelesen muet, jamais le texte) + libellés des 9 codes du lot dans verlauf/aktionen.js ; double clic (senden `wiederholung` sans 2e cloche, aufgabeVermerken une fois) ; RÜCKWEG `zuruecknehmen` (absender seul, motif, bulle vidée et marquée, cloche retirée) — client, bouton dans Blase (pas en groupe), CSS, ET geste serveur `dispo_nachricht_feld 'zuruecknehmen'` (150400) + `rpcAusDiff`. Bancs d'origine h2-bis verts chez moi (gate-sweep-gruen 6/6, repository « ohne das Recht » nouvelle règle) ; + UI 1/1 ; pglite 20/20 ; client 8/8 ; mutants retrait SQL/client/UI 4/4. Non portés (artefacts fabriqués ou docs d'ancre, à la pose) : PORTES-TABLES, PROFIL-TAGE, drehbuch/*.kontrolle.json, gate-sweep.json/.mjs, kontrollen.mjs, ANKER-*. Rouge HÉRITÉ (déjà sur cf745b585, prouvé) : K-1676 ② `kaskade_wiederaufnahme_verweigert` sans libellé (hotfix 62365e7d6, hors lot). BLOQUÉ toujours : c15-e16.
- 06.11 ~22:50 · DÉBLOQUÉ (coordination, OUI) : 20261106150400 ajoutée à OHNE_ENV de c15-e16-ma-lesung-pglite (renvoi à dispoteam-dispomsgs-garde-pglite ⑤) ; commentaire de nachrichtenRepository.js corrigé (règle « aucun droit d'accès » levée par décision déléguée). package.json : la ligne test:audio-browser (lot audio 7f46fd4a0) est gardée. → RENDU.

## Plan — garde serveur sur state:dispomsgs (lot de suite, au-dessus de cf745b585)

Migration réservée : **20261106150400_dispoteam_dispomsgs_garde.sql** (pose APRÈS 150100).

## Serveur (migration 150400)
1. `public.dispo_nachricht_senden(p_msg jsonb)` SECURITY DEFINER, `search_path=''` :
   appelant = compte de `dispo_team_konten` (actif, hors test) ; from/fromId IMPOSÉS = auth.uid / e-mail du profil ;
   id neuf (refus si l'id existe) ; ajout en fin de liste seulement ; texte 4000, titre 140, art dans la liste client ;
   `readBy` = [] , `zugestellt` = {} à l'entrée.
2. `public.dispo_nachricht_vermerken(p_ids text[], p_was text)` : `gelesen` | `zugestellt` —
   n'ajoute QUE l'appelant (readBy / zugestellt[konto]) sur des messages dont il est destinataire (to/toIds/cc).
3. `public.dispo_nachricht_reagieren(p_id text, p_emoji text)` : retire/ajoute l'appelant seulement dans `reaktionen`.
4. `public.dispo_nachricht_feld(p_id, p_feld, p_wert)` pour les gestes restants, chacun avec son ayant droit :
   antworten (destinataire d'une Frage, sa réponse seulement), aufgabeErledigt (destinataire ou auteur),
   erinnerungAbsagen (auteur), aufgabeVermerken (destinataire).
5. Écriture directe fermée : `state:dispomsgs` passe en clé « RPC seulement » dans la matrice
   (app_state_schreibmatrix / Ergänzung : aucun droit ne l'ouvre ; service_role et la restauration master gardent leur voie).
6. Lecture : MA, sans profil, désactivé ⇒ lesbar=false sur state:dispomsgs MÊME en S1 AUS
   (ligne de app_state_lesematrix scharf=true, ou e16 ciblé) ; miroir chat_kv_nachrichten domaine dispomsgs suit (policy lesbar(quelle)).
7. Idempotent, rejouable, ROLLBACK écrit en tête.

## Client (sans App.jsx : aucun jeton nécessaire)
- `src/modules/dispoteam/nachrichtenRepository.js` : `_nachrichtenRoh.uebernehmen(alt, neu)` ne fait plus `sSet` en mode
  serveur : il calcule le diff (nouveaux messages / vermerks / réactions / champs) et appelle les RPC ci-dessus
  (via `dispoRpc`). Le Showroom (App.jsx 2208 → setDispoMsgs → uebernehmen) passe donc par les RPC sans toucher App.jsx.
  Un diff non exprimable (suppression, modification d'un message d'autrui) ⇒ refus + toast, rien n'est écrit.
- Démo (MEM) : inchangée (sSet local).
- Retirer le commentaire « KEINE Garde hier » (l.179-184) ; mettre à jour `logic.js` si besoin.
- À vérifier avant de coder : `src/lib/backup.js` (restauration master de state:dispomsgs) — voie service_role ou exemption master explicite.

## Bancs (rouge → vert → mutants)
- `src/__tests__/dispoteam-dispomsgs-garde-pglite.test.js` (harnais S1, droits de PROD, mondes AUS/EIN) :
  le banc de risque d'aujourd'hui (15 profils effacent/forgent) devient ROUGE, puis vert :
  UPDATE direct refusé pour les 15 ; RPC : envoyer = from forcé ; effacer impossible ; vermerken d'autrui impossible ;
  readBy seulement pour soi ; non-destinataire ne peut pas marquer lu ; test/inactif/MA refusés ; MA lesbar=false en AUS et EIN.
- Client `src/modules/dispoteam/__tests__/dispoteam-dispomsgs-garde.test.js` : uebernehmen → bons appels RPC par diff ;
  diff de suppression refusé ; Showroom (spiegel) passe par senden.
- Régression : dispoteam + notifications + les 3 pglite du lot + S1 (`src/__tests__/s1/s1-rls-fermer-pglite.test.js`,
  dont la table des pertes attendues gagne state:dispomsgs en écriture directe — à déclarer).
- Mutants SQL (from non forcé, readBy d'autrui, ajout sans contrôle destinataire, MA lecture) et client.

## Ordre de pose
140000 → 140100 → 150050 → 150100 → **150400** → client.
150400 posée SANS le client ⇒ l'ancien client (sSet entier) est refusé : envoi Dispo-Team en erreur ⇒ poser ensemble.
