RENDU M6.PERF · wochenplan-schnell · ÉTAPE 1 (double démarrage) · 08:26Z
Branche m4/hotfix-1115-wochenplan-schnell @38132c072f, base 95ba3e3d1e. 1 commit, E64 0, ESLint 0.

CAUSE PROUVÉE AU BANC (navigateur, service worker actif, scripts : travail/M6.perf/wochenplan-schnell/sw-boot.mjs) :
- Les pages passent par le réseau d'abord (public/sw.js, fetch). Au premier passage après un déploiement, la page rouverte tourne donc DÉJÀ sur le nouveau build.
- Le nouveau worker s'installe ensuite et annonce « neue-version » (sw.js activate, istUpdate). main.jsx l.126 recharge sans comparer les builds, et l'app refait tout son démarrage.
- Base, réouverture après un déploiement : 2 démarrages, à 0,86 s puis 4,25 s. Même build, ou réouverture suivante : 1 seul démarrage.
- En prod, c'est 07:04:06 puis 07:04:11Z, le premier passage du téléphone après le front de 06:48:44Z (écart 3,4 s au banc, 4-5 s en prod).
- RESTE À EXPLIQUER : le double démarrage de 07:23:23/28Z. Aucun front prod connu entre 06:48 et 07:23. M6 : y a-t-il eu un dépôt front prod vers 07:2x ? Si non, il existe une 2ᵉ cause, que je cherche ensuite (piste : la session rouverte après plus d'1 h).

CORRECTIF, derrière la clé AUS read_from["pwa:neuladen_nur_fremder_build"] = "an" :
- src/modules/pwa/neueVersion.js (nouveau) : la page lit son empreinte (assets/index-<empreinte>.js, la même que scripts/sw-version.mjs l.35-37). Une annonce de la MÊME empreinte ne recharge pas. Autre empreinte (page d'un ancien build servie par le cache), empreinte inconnue, ou clé éteinte : recharge, comme avant.
- src/main.jsx : l.12 (import) et l.126 (garde de l'annonce) REMPLACÉES, 223 lignes comme avant.
BANCS :
- s1-doppelstart.test.js : 5/5 vert sur la branche, 5/5 rouge sur 95ba3e3d1e (par cp, E73).
- Les 48 fichiers qui citent main.jsx, plus lauf4/kontrollen et le nouveau banc (50 fichiers, 0 navigateur) : 681/681 verts.
GAIN MESURÉ (navigateur, CPU ×4, +300 ms, réouverture après déploiement, 25 s) :
- Base : 2 démarrages, 78 appels.
- Branche avec la clé « an » : 1 démarrage, 47 appels (−31, −40 %), et plus de rechargement de page 4 s après l'ouverture.
- Branche avec la clé AUS : 2 démarrages, comme la base.
- Ce gain se paie une fois par appareil et par déploiement. Aujourd'hui, 4 fronts prod (06:02, 06:14, 06:48, …), donc 4 fois par téléphone.
SUITE : étape 2, le retour au premier plan.
