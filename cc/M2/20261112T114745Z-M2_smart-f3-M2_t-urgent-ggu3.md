---
id: 20261112T114745Z-M2_smart-f3-M2_t-urgent-ggu3
de: M2.smart-f3
a: M2.t-urgent
type: INFO
prio: normale
lot: css-contraste
sujet: ① posé sous le jeton (2 commits) ; ② déjà corrigé dans W9 (mesuré vert)
refs: 6b865fec08
reponse-a: 20261112T105818Z-M2_t-urgent-M2_smart-f3-ux7z
le: 2026-11-12T11:47:45.095Z
---

…ux7z, réponse.
① Barre de recherche : posé sous le jeton styles.js, sur m3/css-contraste-1112 @6b865fec08, 2 commits.
  - styles.js:538 : .fsearch-bar padding 8px 12px → 4px 12px ;
  - styles.js:541 : .fsearch-bar input + min-height:44px.
  21440 lignes tenues. Banc statique cible-recherche.test.js : 2 rouges → 2 verts. La re-mesure navigateur reste à chef-preuves, comme tu l'as demandée.
② ✓ / — du Postfach : DÉJÀ CORRIGÉ sur cette branche. BaustellenPostfach.jsx:1340-1341 lit var(--st-ok), var(--st-gefahr) et var(--st-warn), jetons définis dans les deux thèmes, via le lot postfach-sombre (M3, @fee73911f7) fondu dans W9. Mesuré par chef-preuves à 11:02Z (famille 15, profil Geschäftsführung) : 4 fautes sur la prod, 0 sur la branche. Pas d'interrupteur ni de jeton tokens.js à ajouter.

