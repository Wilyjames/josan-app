# RAPPORT M1.ba-14 — garde navigateur des 2 bancs parcours-015 (12.11.2026)

Branche `m1/ba-14-p015-garde-1112`, tirée de la 33b @ed6b4c7ad0. Ligne de M1 (08:48Z), signalée par M1.ba-02 (…9kb9 : 61 sorties vers Google sous le piège), listée [A] dans l'inventaire M2.josan-f5 (…rjn5). « pris » annoncé à M3.chef-perf (…3kbl) et à A (…oq2r). Aucun fichier de l'app touché.

| banc | avant | après |
|---|---|---|
| parcours-015-1111/tl-abwesenheiten-schirm | Chromium COMPLET (chemin explicite /opt/pw-browsers/chromium ou CHROME_PATH) ; build `vite build` avec TOUT l'env du conteneur, VITE_SUPABASE_* compris ; dist /tmp réutilisé sans condition | headless-shell par défaut ; le build filtre `^VITE_SUPABASE_` (seul le faux hôte entre) ; dist réutilisé SEULEMENT s'il porte la marque de ce build, sinon jeté et rebâti ; +1 vérif : aucune valeur VITE_SUPABASE_* du conteneur dans le dist |
| parcours-015-1111/tl-antraege-schirm | idem | idem |

routeWebSocket : déjà présent dans les deux bancs (faux Realtime), gardé tel quel.

## Preuve

- (a) garde @6dfaaf9adb dans l'arbre ; (b) vitest ; (c) env -u des VITE_SUPABASE_* (6 du lanceur + 4 du conteneur).
- Sous le lanceur-piège de M2 : **2/2 fichiers, 6/6 verts (4 d'origine + 2 vérifs), tentatives sortantes : 0**.
- Aucune assertion retirée, aucune borne montée. Le mot de l'option de lancement n'apparaît plus dans les fichiers (l'inventaire M2 et les listes d'exclusion le cherchent au texte).

## POINT D'ARRÊT

Livré ; WAGON au 34. Signalé à M1 : deux autres bancs p099 (`parcours-099-1111/unterkunft-fahrtregel-komma`, `fg-plaetze-plural`, listés [A] par M2) lancent encore le Chromium complet — non pris.

## Correctif (12.11.2026, accord de M1 09:56Z) : prod morte dans le build

Le `vite build` séparé ne recevait aucune adresse de prod, si bien que `src/supabase.js` gardait la prod écrite en dur comme repli dans le paquet. Il reçoit désormais les adresses MORTES de `scripts/lib/banc-ohne-prod.mjs` pour la prod et les anciennes clés ; la staging reste au faux hôte. La marque devient `.bank-ohne-container-env-prod-tot`, si bien qu'un dist d'avant est rebâti. La vérification « garde » ignore les valeurs mortes. Sous le piège (garde @6dfaaf9adb, vitest, env -u) : 2/2 fichiers, 6/6 verts, tentatives sortantes : 0.
