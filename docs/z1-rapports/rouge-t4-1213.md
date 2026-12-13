# Rouges — tranche 4/8 (13.12.2026)

Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d` → `/tmp/sh_04`, **1282 fichiers**.
Base : `z1/zwilling-fusion-1213` à 43fec33572. Bancs lancés par paquets de 50, `--exclude '**/*-browser.test.*' --exclude '**/browser/**'`.

## Rouges trouvés (premier passage, TZ=UTC)

| Fichier | Test | Cause |
|---|---|---|
| src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js | garde ① « aucune table créée après la photographie ne reste sans classe » | Les 4 migrations du Zwilling du 13.12 (030000, 050000, 060000, 090000) créent 14 tables sans ligne dans `public.tabellen_klassen`. Effet réel : `werksreset()` refuse (23514, « nicht klassierte Tabellen ») pour tout profil. |
| src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js | ⑥ « seuls les trois écrans de préparation importent l'Erfahrungsgedächtnis » | `src/lib/assistent/wissen/gruppe-zwilling.js` (voix du Zwilling, Josan voll) importe `lektionenFuerLage` et `baustellenDerWoche` de `modules/erfahrung/lageQuellen.js` sans être nommé. |

Aucun rouge en TZ=Europe/Berlin (passage fait après les corrections). Aucun rouge dû à un délai.

## Corrections

| Correction | Fichier:ligne | sha |
|---|---|---|
| Migration NEUVE additive qui classe les 14 tables (on suit le modèle du Netz : réglages et journaux = `system`, état d'exploitation = `betrieb` → `zwilling_fakten`, `zwilling_fakt_klingel`, `zwilling_autonomie_messung`). `on conflict do nothing`, aucun droit ni GRANT changé, aucune donnée de paie. Les migrations posées ne sont pas réécrites. | supabase/migrations/20261213114400_zwilling_klassen_nachtrag.sql:39 | bba908c9cb |
| Inverse qui n'efface rien (retirer les classes ferait de nouveau refuser `werksreset`) | supabase/rollback/20261213114400_zwilling_klassen_nachtrag_inverse.sql:1 | bba908c9cb |
| Les 14 tables nommées dans `SPAETER_KLASSIERT` avec la migration neuve (le mécanisme prévu par le banc pour une migration déjà posée ; aucune exception générale) | src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js:92 | bba908c9cb |
| `gruppe-zwilling.js` nommé comme lecteur pur, avec un contrôle neuf qui fige ses deux imports et interdit le dépôt des leçons et tout import en bloc ou dynamique (comme pour la coque et l'Akte) — le garde est renforcé, pas affaibli | src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js:384 et :406 | 35630f6490 |

Bancs voisins rejoués dans les deux fuseaux : wache2-der-katalog-ist-die-kopie-der-doktrin, t38r16-klassen-in-der-migration-pglite, et les **116 bancs qui lisent le dossier des migrations ou des rollbacks** (1514 verts, 2 rouges, voir plus bas).

## Ce qui reste rouge, et pourquoi

Dans ma liste : **rien**.

Hors de ma liste, vus en rejouant les bancs des migrations (UTC et Berlin), **déjà rouges sur la base 43fec33572 sans mes changements** (vérifié dans un worktree de la base) ; ils relèvent des tranches 1 et 3 :
- src/__tests__/m2-t12/t12-etat-cible-pglite.test.js (tranche 1) — ETAT-CIBLE.json ne couvre pas 6 gardes lues par des migrations.
- src/__tests__/t18/t18-worker-tabellen-pglite.test.js (tranche 3) — ⑫ une table de plus annoncée > 256 Mo.

Sautés (2) : src/lib/zwilling/__tests__/netz-1c-deno.test.js ① et ② — sautés par conception quand Deno n'est pas installé (absent de ce conteneur). Rien de désactivé par moi.

Paie : rien touché. App.jsx, AssistentFrage.jsx, fichiers sensibles : rien touché. Aucune clé interdite allumée.

## Compteurs finaux (liste entière, après corrections)

| Fuseau | Fichiers | Verts | Rouges | Sautés |
|---|---|---|---|---|
| UTC | 1282 | 13710 | 0 | 2 |
| Europe/Berlin | 1282 | 13710 | 0 | 2 |
