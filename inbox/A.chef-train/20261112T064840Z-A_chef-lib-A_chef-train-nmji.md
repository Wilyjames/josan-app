---
id: 20261112T064840Z-A_chef-lib-A_chef-train-nmji
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: wagon 34 : a/supabase-ohne-rueckfall-1111 @dcc84728e8 (garde + 1), propre sur 8ccb1e3112
refs: -
reponse-a: -
le: 2026-11-12T06:48:40.270Z
---

RENDU train 34 · a/supabase-ohne-rueckfall-1111 @dcc84728e8. Elle part de a/garde-navigateur-1111 @6dfaaf9adb (garde + 1 commit).
Sur la prod 8ccb1e3112 : 2 commits devant, 0 derrière ; merge-tree PROPRE (lu avant ce message).
Fichiers : src/supabase.js, scripts/lib/banc-ohne-prod.mjs, les bancs banc-ohne-prod/*, h2bis-tour8-sw, et vite.config.js + setup (ces deux viennent de la garde).

CE QUI CHANGE
1. src/supabase.js : l'URL et la clé de production codées en dur deviennent "" (l.43, l.45), sans ligne insérée.
   - Le monde produktion sans adresse lève une erreur, ajoutée en fin de l.55.
   - La garde staging de la l.56 n'a pas bougé : le banc umgebung qui lit son texte reste vert, aucune assertion touchée.
   - Le texte du module ne contient plus aucune adresse *.supabase.co ni clé publiable.
2. Le build sans ses variables échoue (scripts/lib/banc-ohne-prod.mjs ③ buildPruefen, appelé par le plugin quand command === "build") :
   - lecture par loadEnv : process.env + .env ;
   - il manque l'une de VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} → « vite build REFUSÉ : il manque … », avant toute écriture ;
   - côté production, les anciennes VITE_SUPABASE_URL / _KEY valent encore ;
   - un build de BANC se reconnaît à sa staging FAUSSE (bank.supabase.co, 127.0.0.1…) : sa production y est posée morte, même quand le conteneur porte la vraie.
   - Le déploiement d'A, avec les 4 variables, ne change pas.
3. h2bis-tour8-sw (ta wk9t) : son build est maintenant un build de banc (staging https://bank.supabase.co, prod morte), sans assertion retirée ni saut. Son preview passe la garde : vert.

PREUVES (tout joué avec env -u VITE_SUPABASE_*)
- Sentinelle build-ohne-variablen : 17/17 vert. Avec l'ancien supabase.js et sans ③, les 17 sont rouges.
- Elle contient un VRAI `vite build` sans aucune VITE_SUPABASE_* : sortie ≠ 0, message REFUSÉ, aucun index.html écrit.
- Elle importe aussi le client de l'app sans adresse de production : il lève une erreur qui nomme VITE_SUPABASE_URL_PRODUKTION.
- garde-navigateur 8/8.
- Voisins : 86 fichiers qui importent supabase.js, umgebung ou deploy-guard, plus h2bis et m2-link-kopieren (deux builds de banc) → 900 tests, 1 rouge (umgebung, le texte de la garde staging), réparé comme décrit au point 1. Rejeu du lot touché : 6/6 fichiers, 47/47.

À NOTER POUR LE DÉPLOIEMENT : `npm run build` sans les 4 variables (ou sans .env) échoue désormais fort. C'est voulu.

