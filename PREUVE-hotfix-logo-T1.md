# PREUVE hotfix-logo — T1 (relecture design, C.rel-css, 07.11 ~08:30Z)

Tête 95a8ff9bf (coord/hotfix-logo-statique-50fb, base 50fb3c38f). VERDICT : ACCEPTÉ.

- patch-id 5e38da2bc850… = annoncé. merge-tree 50fb3c38f 0 ; contre la prod k3/deploy-t24d 39f14f7cc : 0. index.html / styles.js / LinienLogo.jsx / boot-wache.js identiques entre 50fb3c38f et 39f14f7cc.
- Invariants : App.jsx 22520 / roles.js 1901 / styles.js 21440 (deux remplacements d'une ligne, sous jeton A 5scu).
- Captures (cap.cjs : #boot0 seul, scripts coupés) à 360/390/412/1280 × clair/sombre : 8/8 sans débordement (scrollWidth = largeur, aucun nœud hors cadre), logo 200×84 centré et entier. Animations restantes : b0in (fondu d'entrée du bloc) et b0slide (barre). Plus de b0float ni de b0draw. Avant (prod) : b0float actif.
- Écran `boot` de React : LinienLogo sans `animiert` → aucune <style> de tracé (LinienLogo.jsx:56,74) ; .boot-logo animation:none.
- Bancs : banc du lot + linien-logo, agenten-fix-r24-a9, apk-overscroll, k4-ma-spinner-netz, sim5-plan-speicher : 47/47, EXIT 0.
- Mutants : remettre `animiert` (App.jsx) → ② rouge ; bootfloat (styles.js:94) → ③ rouge ; b0draw sur les tracés (index.html) → ① rouge. 3/3 tués. Témoin : un transform statique sur .b0logo → vert (attendu, pas une animation).
- Portes : liens 0 · refus-motif-leer 0 · ESLint 0 · build 0.
- Décisions de B jugées justes : le logo de l'accueil (AuthGate:1129) n'est pas un écran de chargement ; le fondu d'entrée b0in/bootin (0,6 s, une fois) est celui du bloc. Mineur m1 : ce fondu fait monter le logo de 10 px. Si Wilfrid veut un logo strictement immobile, il faut retirer translateY de b0in/bootin (une ligne chacun). Non bloquant.
- Nettoyage possible (m2, cosmétique) : @keyframes bootfloat (styles.js:103) n'a plus d'usage.
