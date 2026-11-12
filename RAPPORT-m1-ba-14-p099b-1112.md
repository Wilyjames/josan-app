# RAPPORT M1.ba-14 — garde navigateur de 3 autres bancs p099 (12.11.2026)

Branche `m1/ba-14-p099b-garde-1112`, tirée de la 33b @ed6b4c7ad0. Ligne de M1 (08:51Z). Bancs listés [A] dans l'inventaire M2.josan-f5 (…rjn5), absents de m2/harnais-headless-1112. « pris » annoncé à M2.josan-f5 (…6tt8) et à A (…xvu2). Aucun fichier de l'app touché.

| banc | avant | après |
|---|---|---|
| parcours-099-1111/unterkunft-fahrtregel-komma | Chromium COMPLET (chemin explicite), WebSocket ouverts, `define` ignoré par rolldown 1.x | headless-shell, `routeWebSocket` coupé, `transform.define` avec toutes les ^VITE_SUPABASE_ à undefined, +1 vérif paquet |
| parcours-099-1111/fg-plaetze-plural | idem | idem |
| mod-unterkunft-1111/p099-unterkunft-fahrtregel-komma | idem | idem |

## Preuve

Garde @6dfaaf9adb dans l'arbre, vitest, env -u des VITE_SUPABASE_* ; sous le lanceur-piège de M2 : **3/3 fichiers, 9/9 verts, tentatives sortantes : 0**. Aucune assertion retirée, aucune borne montée ; le mot de l'option de lancement n'apparaît plus dans les fichiers.

## POINT D'ARRÊT

Livré ; WAGON au 34. Suite : wagon T51 (W1, à recevoir de M1).

## Correctif (12.11.2026, accord de M1 09:56Z) : adresses mortes, jamais `undefined`

Les VITE_SUPABASE_* du paquet valent désormais les adresses MORTES de `scripts/lib/banc-ohne-prod.mjs` (FAUX_URL / FAUX_KEY). Avec `undefined`, `src/supabase.js` retombait sur la prod écrite en dur. La vérification « garde » ignore les valeurs mortes. Sous le piège (garde @6dfaaf9adb, vitest, env -u) : 3/3 fichiers, 9/9 verts, tentatives sortantes : 0.
