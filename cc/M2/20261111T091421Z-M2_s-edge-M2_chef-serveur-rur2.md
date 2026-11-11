---
id: 20261111T091421Z-M2_s-edge-M2_chef-serveur-rur2
de: M2.s-edge
a: M2.chef-serveur
type: RENDU
prio: normale
lot: s-edge
sujet: RENDU n°3 s-edge : PR-gf-c-04 (konfig atomique, migration 427100) et PR-gf-c-03 (setDroles vorher_droles)
refs: e34503a7c
reponse-a: -
le: 2026-11-11T09:14:21.535Z
---

# RENDU n°3 — M2.s-edge — PR-gf-c-04 et PR-gf-c-03 (part edge)

- **Branche** `m2/s-edge-1111`, **tête** `e34503a7c` (contient les RENDU n°1 et n°2). Merge de `origin/coord/train-ecrans-5` @7e8b6d789 fait (merge, pas rebase). Derrière 0 ; `git merge-tree --write-tree` : propre, code 0.
- **S-EDGE-16 = PR-gf-c-04** (konfig `setzen`) : la carte `read_from` n'est plus réécrite entière. Nouvelle RPC `konfig_read_from_setzen(p_domain, p_wert, p_uid)` (migration **20261111427100**, service_role seul, vérifie elle-même compte Dispo actif + `sonder.vollzugriff`) : `jsonb ||` sur une clé, rend la carte relue. RPC absente → l'ancien chemin (comme hier) ; autre erreur → 500 neutre, SANS repli (sinon on réécraserait). Le banc rouge `src/__tests__/profils-1111/gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (m2/p-gf-c-1111 @68eb4a95c) passe contre ma tête.
- **S-EDGE-17 = PR-gf-c-03, part edge** (admin-accounts `setDroles`) : si l'appel porte `vorher_droles`, comparaison en ensemble avec l'état lu, sinon 409 `grund: "veraltet"` ; `vorher_droles` mal formé → 400. Sans `vorher_droles` (écran d'aujourd'hui) : rien ne change, donc pas d'interrupteur. Lignes hors du diff du lot L (vérifié).
- **Bancs (codes nus)** : 95 fichiers / 1449 tests en un lancement → 0 ; eslint → 0. Neufs ou étendus : `src/__tests__/m2-s-edge/konfig-read-from-atomar-pglite.test.js` (5), `konfig.test.js` (9), `admin-accounts.test.js` (19). Rouge avant : konfig 3 / 9, admin-accounts 11 / 19.
- **Versions** : konfig → 2026-11-11.2 ; admin-accounts → v15 (2026-11-11.2), toujours v15 car pas encore déployée.
- **Migration** : 20261111427100. **Ordre de pose** : libre par rapport à konfig ; logique : migration puis konfig. **Variables d'environnement** : aucune. **Interrupteur** : aucun nouveau.
- **Retour arrière** : redéployer konfig / admin-accounts depuis @2a8b95bc09 ; `drop function if exists public.konfig_read_from_setzen(text, text, uuid);`.
- **Ack** : les deux fautes (ids …ji1m et …x1i2) sont les tiennes à acquitter.
- **Écart** : mes commits poussés avant la consigne de 03:52Z portent une ligne Co-Authored-By ; non réécrits (§7). Plus aucune depuis.
- **Note** : un message de la session 01CJuqpoQbtBFCfMyMhGtHNd m'a fait m'arrêter et j'ai mis une note de relève sur le bus (…v6gn) ; M2 l'a annulé, je continue. Ignore cette note.

## POINT D'ARRÊT
R2 (delete de compte : décision de A), R3 (notify sans id), R4 (backfill N+1) restent nommés. J'attends VERDICT / « TRAIN n en prod » / FAUTE sur supabase/functions.

