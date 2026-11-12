# RAPPORT — M3.audit-ma · audit CSS complet du profil Mitarbeiter (code sonde « ma »)

Branche `m3/audit-ma-1111`, neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112. **Mesure seule : aucune correction.**

## Base d'audit
`bash scripts/m3-css/audit-base.sh $S/audit` → worktree détaché **e5cf6541b9** (local, jamais poussé) =
prod @8ccb1e3112 + fusion des têtes livrées (W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710,
W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, has-invalidation 18f7bcfb60, ma-gold 7bbb5a99e1)
+ `PATCH-App.jsx-has-invalidation.diff` appliqué dans l'arbre. `src/legacy/App.jsx` : 22 520 lignes.
Les outils partagés (`sonde.mjs`, `messen.js`, `audit-json.mjs`, `foto.mjs`) sont copiés **non commités**
dans `scripts/m3-css/` du worktree ; `node_modules` est un lien vers celui du clone.

## Sécurité des lancements (consigne M3.chef-css du 12.11, alerte A 06:04Z)
Les trois points imposés, appliqués ici :
1. **Sonde durcie** `origin/m3/css-balayage-1111` @444a8ce680 : elle force les 7 variables Supabase à
   `http://127.0.0.1:9` / `bidon` **avant** vite, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si
   vite a lu une vraie adresse. Sa première ligne dit « clés bidon vérifiées (7 variables…) », sa dernière
   « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
2. **Tout autre processus** (pilote de modales, photos) est lancé sous le préfixe
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon`,
   et son contexte Playwright pose **`ctx.route`** (abort de tout ce qui n'est pas 127.0.0.1/localhost/data:/blob:)
   **et `ctx.routeWebSocket`** (même règle) *avant* `newPage` — `page.route` ne voit pas les WebSocket.
3. **Jamais de `dist/` servi** (`vite preview` interdit), jamais un domaine de prod ou de staging. Vite DEV seul, port éphémère sur 127.0.0.1.

Déclaration au chef (son point 5) : un premier lancement avait eu lieu **avant** sa consigne, avec la sonde
@65da4a581d (routeWebSocket déjà présent, mais sans forçage des clés), de ~06:22:50Z à 06:23:39Z (49 s),
une seule commande, un seul vite, un seul Chromium. Il a rapporté **0 requête hors 127.0.0.1 et 0 WebSocket**,
et s'était terminé de lui-même avant le message ; `pgrep -cf 'chrom|vite'` = 0 ensuite (vérifié, pas supposé).
Mesure refaite intégralement avec la sonde durcie sur le même `.jsonl` (la dernière mesure gagne).

## Matrice
10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (hell, dunkel) × écrans du profil.
Tactile simulé (`hasTouch`, `pointer:coarse`) ≤ 1180 px, souris au-delà — la sonde le fait seule.

**Écrans du profil Mitarbeiter : 7**, lus dans la barre d'onglets `[data-anker^="ma-tab-"]` à l'exécution :
`heute, plan, stunden, chat, tank, material, profil`.
Les ancres `ma-tab-antr`, `ma-tab-fl`, `ma-tab-fremd` existent dans les sources mais **ne sont pas rendues**
par la barre vivante : `src/modules/maTabbar/MaNav.jsx` rend `MA_NAV_TABS` (6 onglets) + le bouton profil,
et le repli historique de `App.jsx` l. 19918 rend les mêmes 6. Elles viennent d'autres modules (tutoriel,
tests). Tranché seul (PROTOCOLE §5) : l'audit porte sur les 7 écrans réellement atteignables par le
Mitarbeiter du harnais (`?dev=ma&mid=timon-neuber&welt=ma`), et le fait est écrit ici plutôt que de compter
des cases vides.

## POINT D'ARRÊT
Sonde complète passée (140/140 cases, 0 erreur, 0 manquante). Découverte des sous-onglets et des modales
en cours ; restent : mesure des modales, vérification à l'œil des défauts les plus répandus, `ma-RESUME.md`, RENDU.
