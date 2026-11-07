# PREUVE — ma-chat-plus t-1 « Mein Status » 64177f48e (B.ma2 yng0, base prod 09734a96e) · UI + responsive : **ACCEPTÉ**
Les droits et le SQL sont chez C.aud-droits. App.jsx, roles.js, styles.js, Team Dispo et dispoteam : non touchés.
- Méthode : app réelle (vite, `?dev=ma`, Team du MA). En démo, `MeinStatus` ne s'affiche pas (`geladen` reste faux sans serveur). Dans l'arbre jetable, `stub-st.py` simule les réponses de rpc (meiner, setzen, lesen). Rien n'est poussé.
- **Cloche .nbell-ruf, mesurée sans la fermer** (st-cloche.mjs, st-2.mjs) : elle s'affiche à l'ouverture et disparaît seule en ~6,5 s. Elle est fixe dans la bande y 58–117 et porte un bouton de fermeture.
  - À 1024 et 1280, scrollY 0, « Ändern » est à y 504 et y 472 : le centre frappe « Ändern » tout le temps, la cloche ne chevauche jamais.
  - La page ne défile pas jusqu'à mettre la carte sous la cloche (scrollIntoView start : y reste 0).
  - Le recouvrement vu par B venait donc de sa page injectée, pas de l'app : **ce n'est pas un défaut réel masqué**.
  - Au téléphone (375, 320), « Ändern » est juste sous la ligne de flottaison (sous la barre du bas), mais le clic réel Playwright l'atteint.
- **14 tailles** (320×568 → 1920×1080, dont 568×320, 667×375, 844×390, 896×414), sonde st.mjs : sur la carte et sur l'éditeur ouvert, 0 défilement horizontal, 0 débordement, 0 coupé, 0 ellipsis, tous les boutons passent le clic réel.
- **Puce** (st-puce.mjs : vraie bulle d'un collègue injectée dans un fil réel, texte de 60 signes) : 0 défilement horizontal, rien hors de la bulle, rien de coupé, de 320 à 1440 (une ligne à 1440).
- **Style v22** : carte à jetons (--linie, --flaeche, --sp-*), chips ≥ 36 px, emojis ≥ 40 px (36 sous 360 px), rien de flottant, clair et sombre par jetons. Sobre et conforme à la grammaire de la maquette, qui ne montre pas cette fonction.
- Bancs chat + ma-chat-plus : 346/346. ESLint 0. merge-tree contre la prod 09734a96e : 0 conflit de source.
## Mineurs
- m-ST1 baustellenChat.js `.cst-puce` dans `.bub-n` : à 320 et 375, la puce reste à droite du nom dans une colonne de ~80–125 px, sur 6 à 7 lignes, avec des coupures au milieu des mots (`overflow-wrap:anywhere`, « Donaudam|pfschifffah… »). Piste : `.bub-n{flex-wrap:wrap}` pour que la puce passe sous le nom.
- m-ST2 : à 320, éditeur ouvert, le FAB ✎ de Team (z 45) mord sur « Abbrechen » au repos. Un petit défilement le libère, et le clic réel passe.
- Limite annoncée par B : la puce n'apparaît qu'à côté des auteurs du fil. Aucun fil de la démo n'a de message d'un autre : à voir en staging.
