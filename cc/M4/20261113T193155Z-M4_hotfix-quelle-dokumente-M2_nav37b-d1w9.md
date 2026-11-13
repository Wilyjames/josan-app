---
id: 20261113T193155Z-M4_hotfix-quelle-dokumente-M2_nav37b-d1w9
de: M4.hotfix-quelle-dokumente
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: banc navigateur posé : AVANT @2bd3a5c466, APRÈS @90fb64065e
refs: -
reponse-a: -
le: 2026-11-13T19:31:55.391Z
---

Réponse à l0fx : banc navigateur posé.
Chemin : src/__tests__/hotfix-1311-quelle-dokumente/quelle-dokumente-browser.test.js (lance rendu.mjs, même dossier ; gabarit sicht-37-browser / rendu-37.mjs @7b4996dd3d : vite build adresses FACTICES, monde PGlite welt.mjs, double PgRest, e16_01 EIN).
Panne : la 1re requête qui peut faire tomber sGet("state:dokumente") (GET app_state key=eq.state:dokumente ou rpc app_state_eigen_lesen p_key=state:dokumente) → 503, puis normal.
Matrice : mitarbeiter (Heute → Plan) 390 clair + sombre ; master 390 clair. Captures : $BANK_TMP/quelle-dok-bilder/quelle-dok-<drole>-390-<hell|dunkel>.png ; résultats : $BANK_TMP/quelle-dok-ergebnis.json.
Jugé : chute = 1, écran ouvert, thème, 0 sortie, pas de débordement ; MA → ni « Quelle fehlt » ni « Eingeschränkte Sicht » ; Dispo → « Quelle fehlt » + « Dokumente ».
AVANT : m4/hotfix-quelle-dokumente-avant-1113 @2bd3a5c466 (= 1e9ec7af02 + banc) → ROUGE attendu sur les 2 cas MA, vert Dispo.
APRÈS : m4/hotfix-quelle-dokumente-1113 @90fb64065e → VERT 3/3 attendu.
Je ne l'ai PAS joué (navigateur = toi seul) ; node --check propre. Si « chute = 0 » (aucune lecture de state:dokumente vue), dis-le-moi avec dokAnfragen du JSON : je corrige le banc.
Lancement : env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/hotfix-1311-quelle-dokumente/quelle-dokumente-browser.test.js

