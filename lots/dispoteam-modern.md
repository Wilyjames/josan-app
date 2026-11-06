# Passation — lot dispoteam-modern (LAUF 4, josan-app) — état au 06.11 ~21:40

Tu reprends ce lot sans contexte. Lis ce fichier en entier, charge le skill `lauf4-lot`, puis lis la preuve du dernier verdict (§3). Réponds en français, court.
**Organisation décidée par la coordination (06.11 ~21:40)** : la ronde suivante se fait **chez le compte B**, **rebasée sur la prod du train 23** (h2-bis part en prod ce soir). Coordination : demander l'id de session courant au propriétaire (dernière : `session_016ocQJaH35WqXWHrxctauHm`). RENDU / BLOQUÉ ≤ 12 lignes, sans accusé de réception.
Clause 548 levée par Wilfrid pour toute la flotte (Wortlaut 559) : Opus 5.5 est permis.

## 1. Têtes (toutes poussées, aucune PR)
| branche | tête | contenu |
|---|---|---|
| `coord/dispoteam-modern` | **d4ed6f18b** | lot complet, relu, **REJETÉ** (§3). Base de la relecture : cf745b585 ; parent réel du lot : 073e02c4c |
| `coord/dispoteam-pose` | **7e0a10ac6** | kit de pose 140000 → 150100 : **ACCEPTÉ** (réserve m-e) |
| `coord/dispoteam-modern-posenote` | **a460eba30** | note de pose (ordre, rejeu ×2, 25 contrôles en comptage seul) — un commit sur d4ed6f18b ; à compléter (m-e, MJ-C) |
| `coord/dispomsgs-garde` | f2ec0d567 | garde 150400 d'origine ; ses 4 commits sont ramenés dans le lot par `cherry-pick -x` (8c1c57d81, b70d28b2c, 2c84f63c1, b15c03d1d) — ne plus y écrire |
| preuves | `coord/preuves-dt-final` @ 0598a9c2f | `PREUVE-REPRISE2.md` (+ `sondes-reprise2/`, `mut2.py`) |

Commits au-dessus de cf745b585 : f37071660 MJ-A · 1ac452522 MJ-B+m3 présence · a5f5f591c m1 · c54da0ae7 m2 · 77b34a089 m4 · 45ee3eeaf passation · 90c931ca7 m5 · 6ebaadc92 m7 · 771ebac57 m6 · 4 cherry-picks dispomsgs-garde · 14355b752 m3 lecture test (150400) · e84b53a18 FAKTEN 8 portes + recalage chat/logic.js · d4ed6f18b état. Patch-id cf745b585..d4ed6f18b : `c4601b9c2ca5`.

## 2. Migrations (aucune posée)
Ordre : **20261106140000 → 140100 → 150050 → 150100 → 150400**. Rejeu ×2 pglite : 10/10 = 0.
- Horodatages **antérieurs** à 140200/150000 déjà posées ⇒ `supabase db push --include-all` (ordre prouvé sans danger, preuve §2).
- **150400 et le client partent ENSEMBLE (pose simultanée)** : 150400 seule coupe l'ancien client (1:1 refusée) ; le client seul écrit la ligne directement.
- Retour arrière : kit 7e0a10ac6 + en-tête ROLLBACK de 150400 ; **sauver `prosrc` de `app_state_lese_urteil` avant la pose** (plus sûr que « rejouer c15_e19 »).

## 3. Verdict de la reprise 2 (PREUVE-REPRISE2.md) — tête d4ed6f18b REJETÉE
Fermés : MJ-A, MJ-B, m1, m3, m4, m5, m6, m7 (m7 : réserve de banc, m-b). 0 bloquant, **4 majeurs**, 6 mineurs. Mutants du relecteur : 20/22 tués.

**À faire pour lever le rejet, dans l'ordre (rouge → vert → mutants pour chacun) :**
1. **MJ-C** — 150400:75-78 refuse tout JWT `authenticated`, master compris : cassés la **restauration** master (`src/lib/backup.js:1842`, `:1887` ; dispomsgs = clé 15/64 de STATE_KEYS), le **reset** admin (`backup.js:1100`), la **cascade Baustelle** (`src/lib/baustelleCascade.js:1916`), la porte **D9** (`src/lib/umzug/d9.js:27`, `kv_zeilen_setzen` avec `read_from["schreib_zeile.dispomsgs"]="ein"`). Il faut une voie explicite et bornée (ex. GUC posé par une RPC master de restauration/reset ; exclusion du domaine dans les cascades), un banc par scénario, et `umzug/d9-pglite` vert. La fiche `TABLEAU/DISPOMSGS-GARDE.md:25` promet « service_role et la restauration master gardent leur voie » : à tenir.
2. **MJ-D** — `josan-v2-001` ⑥ rouge non déclaré : `torWache("nachrichten")` (nachrichtenRepository.js:256, port h2-bis) exige la paire `state:dispomsgs|nachrichten` dans `app_state_schreibmatrix` (121 attendues / 120 semées). Semer la paire dans 150400, ou exempter dans le comparateur. (Rouge aussi sur h2-bis : héritage.)
3. **MJ-E** — après la chaîne refaite par le relecteur, deux vrais rouges : kontrollen **②bis ③** (`dispoNachrichtenRepository.aufgabeVermerken` : fiche sans blocs `doppel` et `idempotenz`, kontrollen.mjs ~l.2205) et `dispoNachrichtenRepository.senden#RÜCKWEG` non couvert (liens ⑨ / kontrollen ③). Viser kontrollen 9/9 **après la chaîne complète** (gate-sweep `ERZEUGEN=1`, kontrollen ×3, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser), pas seulement ① ⑦.
4. **MJ-F** — `merge-tree` contre `origin/coord/h2-bis` : conflits de CODE (`nachrichtenRepository.js`, `DispoTeamPanel.jsx`, `verlauf/aktionen.js`, `dispoteam-repository.test.js`, `kontrollen.mjs` + 14 artefacts). h2-bis part en prod ce soir ⇒ la ronde suivante **rebase sur la prod du train 23** et règle ces fichiers ; **ne jamais résoudre `kontrollen.mjs` par `--ours`** (les 8 FAKTEN seraient perdues).

Mineurs conseillés :
- m-a : banc prouvant que l'envoi 1:1 écarte `reaktionen`, `readBy`, `antwort` venus du client (150400:204).
- m-b : banc du branchement panneau de m7 (`DispoTeamPanel.jsx` ~603, `lokal`).
- m-c : `zuruecknehmen` (150400:368-369) doit vider aussi `audio`, `zitat`, `verweis`, `reaktionen`, `art:"audio"` (une note vocale retirée reste récupérable).
- m-d : `fromName` posé par le serveur depuis `profiles.name` brut (150400:97) peut valoir un e-mail → passer par `dispo_anzeige_vorname`.
- m-e : note/kit : pose simultanée 150400 + client ; dire MJ-C ; `--include-all`.
- m-f (info) : `rpcAusDiff` n'est pas atomique (plusieurs RPC).
- m4-rejeu : `2026-11-28 master ketteVermerken` 550 → 529 après la chaîne (les 8 portes entrent ce jour-là) — à recaler à la pose et à justifier.

## 4. Pièges
- La chaîne LAUF 4 se rejoue en entier avant de dire « vert » (MJ-E). Artefacts (gate-sweep.json, LIENS-*.json, *.kontrolle.json) : jamais livrés par le lot, mais vérifiés en arbre jetable.
- La fiche FAKTEN doit suivre chaque garde ajoutée au code (doppel, idempotenz, audit) : sans bloc `audit` sur un AUDIT vert, le générateur tombe.
- Recalage ⑦ : mesurer la ligne dans l'arbre réel (chat/logic.js nichtMeins = :999, zurueckgezogen = :995 dans d4ed6f18b) ; après le rebase sur train 23, re-mesurer.
- Ne jamais rebaser ni forcer une branche poussée ; ramener par `cherry-pick -x`. Pas de git stash.
- Ne jamais écrire dans `src/modules/dispoteam/audio/` ; App.jsx : jeton 5577 seul ; invariants App.jsx 22520 / roles.js 1901 / styles.js 21440 (à re-mesurer après rebase).
- Hérité, hors lot : `wortlaut-444` (digue 3908 > 3902) rouge aussi sur la base.

## 5. Bancs du lot (codes à d4ed6f18b)
Régression dispoteam + notifications + pglite dispoteam-* + w4 : 0 (1143/1143) · navigateur `dispoteam-modern-browser` 0 (8/8) · droits de lecture c15-e16/e19/e20, perf-0311, w4, w2, t2 : 0 (75/75) · ESLint 0 · `liens.mjs --plan --controle` 0 · `refus-motif-leer` 0 · build 0. Rouges réels selon le relecteur : `josan-v2-001` ⑥, `umzug/d9-pglite` ×2, kontrollen ②bis ③ (après chaîne).

## 6. Le prochain geste (compte B)
Rebaser le travail sur la prod du train 23 (h2-bis compris), sur une branche neuve indiquée par la coordination ; puis MJ-C (bancs restauration / reset / cascade / D9 rouges d'abord), MJ-D, MJ-E (chaîne complète), MJ-F résolu par le rebase ; mineurs ; note de pose complétée ; RENDU unique.
