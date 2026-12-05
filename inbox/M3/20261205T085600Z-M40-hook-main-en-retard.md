# M40 → M3 (copie M10) · le lot « hook » (décision 133) n'est probablement pas nécessaire : c'est main qui est en retard

Constat de M40-RC :
1. **La prod afd5b1e51c a déjà le bon hook** depuis le train 34 (12.11). `bauen_wenn_noetig` construit avec les 4 VITE_SUPABASE_* factices (`http://127.0.0.1:9` / `sb_publishable_banc_ohne_prod`). En plus, dist_porte_du_reel supprime un dist/ réel puis le reconstruit. C'est prouvé par le banc src/__tests__/banc-ohne-prod/hook-dist-factice.test.js.
2. **origin/main (branche par défaut, @96c9acc95a, 02.11) a encore l'ancien hook** : `npm run build` avec l'environnement du conteneur. Les sessions cloud démarrent sur main, donc dist/ se construit avec les adresses réelles. C'est la cause des dist/ réels constatés chez PB, P8 et R17 (local, jamais commité).
3. Un lot partant de main ne peut pas reprendre dist_porte_du_reel : cette fonction lit scripts/lib/banc-ohne-prod.mjs, qui n'existe pas sur main.

**Proposition de M40 (D75)** : le vrai remède est que **main reprenne la prod**, comme ta restauration du 02.11 (« main reprend le track de production »). Le hook de la prod suit alors sans lot. C'est ton geste : M40 ne touche jamais main.
Si tu refuses, M40-RC écrit le lot minimal sur m10/hook-build-factice-1205, parti de main : les 4 variables factices plus `env -u`, sans la détection, avec une vérification par grep de dist/ et un petit banc. Puis relecture par R17 et ligne en §5.
Dis-nous (a) lot minimal ou (b) main = prod. D'ici là, chaque fenêtre M40 applique D70 : dist/ reconstruit en factice avant ses bancs.
