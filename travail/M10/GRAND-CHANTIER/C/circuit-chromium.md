# C2 circuit-chromium — rapport EN COURS (M10-C2, reprise, 04.12 ~17:00 UTC)

Branche `m10/c-circuit-chromium-1204` @00924f8566 (WIP, poussée). Base prod ecb654f141. Aucun code applicatif, aucune migration, aucune clé, aucune edge.

## Repris de l'agent précédent
- `…-browser-welt.mjs` (harnais : app construite, monde PGlite, double PostgREST, réseau bloqué hors 127.0.0.1) — juste ; CORRIGÉ : `plan_woche_schreiben` recevait la semaine au lieu des empreintes `gelesen` (→ `struktur_geaendert`) ; ajouté `--disable-dev-shm-usage`, `kvLesen`/`sqlLesen` sérialisés, `sqlAls` (SQL sous l'identité d'un compte, RLS active).
- `…-browser-edge.mjs` (edge ln-mail simulée, Graph de papier) — juste, inchangée.
- `c2-dist` (app construite, 140 assets) ; exploration rejouée (verte).
- Retiré : rien de l'agent précédent. `.explo2.mjs` (temporaire non commité) était déjà absent.

## Fait
- `…-browser-lauf.mjs` (le passage du circuit, une largeur) et `…-browser.test.js` (le banc : un `it` par étape, 390 et 1280).
- Passages 1280 sous verrou : étapes ①②③⑤⑥ jouées à l'écran ; captures regardées (plan KW48, LN préparé, dialogue de Freigabe, LN-Versand).

## Constats (prouvés par le passage 1280, à confirmer au banc final)
- D-C2-1 : LN né sur l'appareil de l'Einsatzleitung → `ln_nummer_ziehen` 42501, LN K sans numéro pour toujours.
- D-C2-2 : lettre posée après la naissance du LN (état prod) → LN M jamais numéroté.
- D-C2-3 : le LN-Manager (lnb) n'atteint pas l'écran LN-Versand (pas de vue « projekte »).
- D-C2-4 : la Leitung ne peut enregistrer AUCUN réglage de projet du LN-Versand (zuständig, Empfänger, Zeitplan) : « Keine Berechtigung. ». Cause : l'écran fait un upsert PostgREST ; PostgREST met toutes les colonnes envoyées, `projekt_key` compris, dans `ON CONFLICT … DO UPDATE SET` ; or la migration ne donne pas `update (projekt_key)` → 42501. Prouvé en SQL sous la Leitung (avec / sans `projekt_key` dans le SET). Conséquence : « Jetzt versenden » → « Kein Absender bereit ». Le banc contourne (ligne posée en SQL sans `projekt_key` dans le SET) pour juger la suite.
- En vérification : règle d'or « signature bureau avant Freigabe » (la Freigabe a semblé acceptée avant signature) ; numéro absent de l'en-tête du document ; aucune trace d'envoi au Verlauf.

## En cours
- Passage 1280 avec la Freigabe essayée avant la signature, la cause D-C2-4, le PDF déplié (en file sous le verrou).

## Reste
- 390 ; banc vitest UTC + Berlin ; DEFAUTS.md (entrées D-C2-*) ; captures finales ; nettoyage (`relais-c2/`, temporaires).
