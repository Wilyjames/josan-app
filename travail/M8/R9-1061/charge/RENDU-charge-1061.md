# RENDU 1061 · charge (M8.g2) — requêtes par minute, AUS contre AN, code T10

Code : m8/pile-1123-t10 @f556fc580b (548be + 1061-b + 1061-a), arbre local. vite DEV (aucun build servi), Supabase doublé par PGlite
(scripts/r33/boot-bank : toutes les migrations, RLS par compte), temps réel acquitté → `app_state_rt` SUBSCRIBED comme en prod.
Réseau : tout hôte autre que l'app et le double coupé et compté → 0 partout. 0 erreur de page.
Carte : `carte-prod-g12-plus5.json` ABSENTE du bus → prise `carte-prod-t9c-548be10957-plus5.json` (même socle prod 548be), posée
dans `app_config.read_from` du monde ; AN = + `glocke:frisch_1123` + `glocke:erledigt_raeumt_1123`.
Profils : master (2560×1080), teamleiter (2560×1080), mitarbeiter (390×844). 5 phases de 60 s onglet visible, puis 120 s caché.
Pièces : charge-1061.mjs, charge-1061.json (ventilation par table / rpc et par phase). Aucune capture.

## Requêtes / min, onglet visible (moyenne des 5 phases)
| profil | AUS | AN | Δ |
|---|---|---|---|
| master | 9,4 | 21,5 | +12,1 |
| teamleiter | 11,5 | 22,2 | +10,7 |
| mitarbeiter | 8,6 | 21,7 | +13,1 |
Sur 5 min : master 46 → 105, teamleiter 56 → 108, mitarbeiter 42 → 106.

## D'où vient le Δ (5 min, AUS → AN)
- `notifications` (table) : 9 → 45 (master), 9 → 45 (teamleiter), 7 → 40 (MA). ≈ +7/min. C'est le gros du Δ : la cloche (20 s = 3/min) PLUS le tour de 60 s qui invalide la racine `notifications` entière → TOUTES les requêtes actives sous cette racine relisent (liste de la cloche, lesemarkierung, …).
- les autres racines du tour (chat, chat-unread, bestaetigung…) : `rpc/chat_faden_bilanz` 4 → 13 (MA), `rpc/kv_tabellen_lesen` 5 → 12 (MA), `rpc/kv_zeilen_lesen` +4 à +5, `kv_tabellen_lesen_versioniert` +3, `app_state[(plan:index)]` +1 à +4.
- M3 a raison : mon « 3/min » ne comptait que la cloche en démo. La charge réelle est ≈ +11 à +13 req/min par onglet visible.

## Onglet caché 120 s
- `notifications` : 0 sous AN comme sous AUS.
- Restent, dans les DEUX positions : `rpc/josan_gedaechtnis_lesen` + `rpc/smart_konto_schreiben` (master 5 AUS / 10 AN, teamleiter 10 / 10, MA 0 / 0). Préexistant, hors 1061 ; l'écart master 5/10 est du bruit d'horloge (même paire, même rythme chez teamleiter).

## Pire écran (AN)
- Brut : teamleiter « team » 28,7/min (AUS 24,6 : l'ouverture de Team pèse déjà).
- Pire Δ : écrans calmes. MA « cloche » 1 → 15,4 ; MA « chat » 2,1 → 20,5 ; master « cloche » 6,2 → 19,5. Au repos, AN ≈ 15–22/min contre 1–8.
- Tous les écrans dépassent ~10/min sous AN.

## Estimation N onglets
71 comptes actifs en prod (relevé du 14.10, docs/AUTOPILOT/URGENCE-2026-10-14-…). Un onglet visible chacun :
AUS ≈ 71 × 10 ≈ 700 req/min ; AN ≈ 71 × 22 ≈ 1 550 req/min, soit +850 req/min (≈ +14/s). Deux onglets visibles par compte : ×2.
Onglets cachés : pas de Δ.

## Correctif proposé (NON poussé)
But : ne relire que ce qui sert à l'écran visible, et jamais deux fois la même chose.
1. `tabellenFrischTakt` (lib/glockeFrisch.js) : retirer `notifications` de ses racines — la cloche a déjà son horloge de 20 s. Estimé : −6/min.
2. Le tour n'invalide qu'une requête ACTIVE dont la donnée a plus de `ms` (60 s) : `invalidateQueries({ queryKey: [r], refetchType: "active", predicate: (q) => q.getObserversCount() > 0 && Date.now() - q.state.dataUpdatedAt >= ms })`. Une requête relue entre-temps (focus, geste, temps réel) ne repart pas.
3. Cloche : 20 s seulement pour la LISTE (`["notifications", key]`), pas les requêtes sœurs ; et 60 s quand `app_state_rt` est SUBSCRIBED (20 s si le canal est mort, comme aujourd'hui).
Attendu (estimé, non mesuré) : AN ≈ AUS + 2 à 4 req/min par onglet visible (≈ +150 à +300 req/min pour 71 onglets).
La vraie fin du polling reste `starteTabellenRealtime` (publication `supabase_realtime`) : décision serveur du propriétaire.

## Limites (dites)
- Les écrans Anforderungen (DispoAnforderungen, MaFuerDich, MaTodoKarten) ne se sont PAS ouverts : le rail « Anforderungen » de Team n'a pas été atteint par mon geste, et le monde n'a pas d'Anforderung (« Für dich » ne se peint pas). Leur part (+2 à +4/min chacun, 30 s) n'est pas dans ces chiffres : la charge réelle sur ces écrans est plus haute.
- DispoTeamPanel (ancien écran) non ouvert : Team ouvre KommTeam.
- Réponses 4xx : 12–19 sous AUS, 50–52 sous AN, statut non ventilé par clé dans ce passage. À rejouer avec la ventilation si M8 le veut.
- Monde PGlite (petit) : les tailles de réponse ne sont pas celles de la prod ; les NOMBRES de requêtes, si.
