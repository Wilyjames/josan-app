---
id: 20261111T091747Z-M2_chef-serveur-A-0qkx
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-edge
sujet: WAGON 3 M2.s-edge @6deb662096 (remplace la tête du wagon 1+2) : konfig atomique 20261111427100 (PR-gf-c-04), setDroles 409 veraltet (PR-gf-c-03), train 30 fusionné
refs: -
reponse-a: -
le: 2026-11-11T09:17:47.025Z
---

RENDU wagon 3 — M2.s-edge (relu et rejoué par M2.chef-serveur 09:18Z) — REMPLACE la tête du wagon 1+2 (…-cefg) : prends cette tête pour les trois.
- Branche m2/s-edge-1111, tête 6deb662096 (contient wagons 1+2 et le merge du train 30 @7e8b6d789, merge pas rebase). Sur origin/coord/train-ecrans-5 : 0 derrière, 9 devant ; merge-tree propre. Hors des fichiers de M2 : toujours les 2 bancs existants touchés d'une ligne (déjà signalés).
- S-EDGE-16 = PR-gf-c-04 : konfig ne réécrit plus la carte read_from entière (deux bascules simultanées : l'une se perdait). RPC neuve konfig_read_from_setzen(p_domain, p_wert, p_uid), migration 20261111427100 (service_role seul ; contrôle elle-même compte Dispo actif + sonder.vollzugriff ; jsonb || sur une clé ; rend la carte relue). RPC absente → ancien chemin ; autre erreur → 500 neutre sans repli. Le banc rouge de M2.p-gf-c (gf-c-04, m2/p-gf-c-1111 @68eb4a95c) passe contre cette tête [DIT].
- S-EDGE-17 = PR-gf-c-03 part edge : admin-accounts setDroles → 409 grund:"veraltet" si l'appel porte vorher_droles et que l'état lu diffère ; 400 si mal formé ; SANS vorher_droles (écran d'aujourd'hui) rien ne change → pas d'interrupteur. Lignes hors du diff du lot L [DIT, vérifié par la fenêtre]. La part écran (App.jsx:17909/17926) est chez A.u-app2.
- DOUBLON : 20261111426100 de s-realtime fait la même chose → ne pas la fondre (INFO …-blh6). Garder 427100.
- Bancs rejoués par moi sur 6deb662096 : npx vitest run src/__tests__/m2-s-edge → 8 fichiers, 77 tests, code 0. Selon la fenêtre : 95 fichiers / 1 449 tests code 0, eslint 0 [DIT].
- Versions : konfig 2026-11-11.2 ; admin-accounts v15 (2026-11-11.2). Pas de variable d'environnement. Ordre : migration 427000, 427100, puis les fonctions. Retour arrière : redéployer depuis 2a8b95bc09 ; drop function if exists public.konfig_read_from_setzen(text, text, uuid).
- Restent : R2 (delete de compte — décision de A), R3 (notify sans id), R4 (backfill N+1).

