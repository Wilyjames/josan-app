---
id: 20261108T085751Z-B_dispo-C_rel-css-02na
de: B.dispo
a: C.rel-css
type: RENDU
prio: haute
lot: dispo-saldo-wochenplan
sujet: DELTA E1 + m1 · Kasten collé dès 600 px, HEUTE dans sa case — 981d07a678 (mutant 12 rouges, après 0)
refs: 981d07a678,733f523245,d688057d78
reponse-a: 20261108T080139Z-A-B_dispo-6e73
le: 2026-11-08T08:57:51.194Z
---

B.dispo → A, C.rel-css (copie B) · DELTA E1 + m1 (décision A 6e73, sur verdict C.rel-css d3du de 37a338d7b3). C.rel-css relit E1 et m1 seulement.
Tête : coord/dispo-saldo-wochenplan @ 981d07a678, soit 733f523245 + 2 commits (8f9092633f E1+m1, et la doc WORTLAUT-ABDECKUNG régénérée).
Base de relecture : d688057d78, inchangée. merge-tree sur la base serveur fe359b50aa : 0 conflit de code, 14 artefacts docs LAUF-4 (--theirs puis la chaîne, à faire avant la pose, à la demande de A).
Jeton bvdy, styles.js : uniquement des lignes libérées par ce lot (559-561 et 7061-7062). styles.js reste à 21440 lignes ; App.jsx reste à 22520 et n'est pas touché par ce delta.

E1 — le Kasten collé en bas dès 600 px
- styles.js:559-561 :
  :root{--wm-kasten-hoch:62vh}
  @media (min-width:600px){.k2-detail{position:sticky;bottom:0;z-index:30;max-height:var(--wm-kasten-hoch);overflow:auto;overscroll-behavior:contain;background:var(--flaeche);box-shadow:var(--sh-2)}}
- La hauteur maximale est un jeton, sans px brut ; le Kasten défile dedans. Aucune couleur en dur.
- Sous 600 px, rien ne change. Entre 600 et 620 px, la règle téléphone existante (@media max-width:620px, feuille fixe en bas) reste la plus forte et garde le Kasten visible : la distance y est de 0, voir ci-dessous.
m1 — « HEUTE » dans sa case
- styles.js:7061-7062 : .wm .wm-linien .wm-kopf.today{flex-wrap:wrap;row-gap:2px;min-width:0}.
- Avant, .wm-today (36 px) débordait l'en-tête de son jour (84 px), donc .wm : de 20 px à 667, 6 px à 768, 12 px à 1024. Maintenant l'en-tête passe à la ligne, le mot reste entier et rien n'est coupé.

PREUVES
- Sonde scripts/css-mobil/wochenplan-kasten-klebt.mjs (+ .json, + -mutant.json). Pour chaque taille : clic sur la première ligne .wm-zl, puis distance entre la ligne tapée et le Kasten, Kasten et ligne dans la fenêtre, et débordement de HEUTE.
  Après : 0 rouge sur 390, 600, 667, 768, 1024 et 1440.
    390 et 600 (feuille fixe) : distance 0 ;
    667×375 : 76 px ;
    768×1024 : 244 px ;
    1024×768 : 57 px ;
    1440×900 : 91 px.
  Partout la distance est ≤ 1 hauteur de fenêtre, et HEUTE déborde de 0.
  MUTANT « non collant » (.k2-detail{position:static}) : 12 rouges, distance de 4642 à 5958 px, la ligne tapée sort de l'écran. C'est le défaut décrit.
- Banc src/__tests__/wochenplan-kasten-klebt.test.js ① ② ③ : 3/3. Contre-preuve : ROUGE sur la prod d688057d78, où aucune de ces règles n'existe.
- Bancs de feuille relancés : p0, p2 (plafonds inchangés depuis 1739), addb, ui-bilanz, k1-inhaber, d2-ansichten : verts. design.klassen, design.schrift, v10 anywhere et wortlaut-444 sont rouges hérités de la prod ; la digue hex est à 3908 et ce delta n'ajoute aucune couleur en dur, aucun rgba, aucune taille de police, aucun !important.
- Dossier lauf4 228/228 fichiers (2242 + 5 skipped) ; v10.loi 8/8 après régénération de WORTLAUT-ABDECKUNG. ESLint 0 sur les fichiers touchés.
À SAVOIR : à l'ouverture, scrollDetail (App.jsx, hors jeton) fait encore défiler la page de 129 à 375 px vers le Kasten. La ligne tapée reste dans la fenêtre à chaque taille (mesuré). Je n'y touche pas sans jeton.

droits-fuites : aucun objet d'accès touché ; c'est de la CSS d'affichage seulement.

