# B.ma3 (coord/ma-v22-material) — correctif 027ec284db (t-1 MJ-M1, t-2 m-P1) — C.rel-dt

Base : tête de coord/hotfix-accueil a19e46998, qui contient 09734a96e. Delta propre du lot contre cette base : 8 fichiers, rien côté Dispo, App.jsx, roles.js ou styles.js. Le changement d'App.jsx (Tank) vient de la base, pas du lot.
merge-tree vs origin/main : 0 conflit.

Sonde `mat.mjs` relancée telle quelle : 14 tailles × clair/sombre, arbre jetable, stubs non poussés (`stub-mat.py`, `stub-mein.py`). **0 rouge.**

| Contrôle | Avant (f9b6e36c79) | Après (027ec284db) |
|---|---|---|
| Puces clair frist / abh | 6.42 / 5.99 | 6.42 / 5.99 |
| Puces SOMBRE frist / abh | 2.49 / 2.67 | **8.19 / 7.51** |
| Style en ligne sur les puces | oui | aucun (classe `.ma-mat-puce` + variante `[data-theme=dark]` dans maPremium.js) |
| Défilement horizontal, puces hors carte ou coupées | 0 | 0 |
| Palette pastille, blanc : ex-#c87fd5 | 2.82 | #9c4fb0 **5.05** |

La sonde pastille injecte une couleur fixe ; la palette réelle est donc calculée à part sur MitgliedPastille.jsx :
#5b6bd6 4.65 · #00897b 4.32 · #9c4fb0 5.05 · #3d7a9c 4.71 · #8d6e63 4.62 · #1B324E 13.02 · #7b5cd6 4.83 · #a36a1f 4.53.
#00897b (couleur de la maquette) reste à 4.32, mais la pastille est décorative (aria-hidden) et le nom complet la suit : observation seulement.

Fonction inerte tant que la Dispo n'écrit pas ces champs (rueckgabeBis, abholungAngefragt).

VERDICT : t-1 + t-2 @ 027ec284db ACCEPTÉ ; MJ-M1 levé, m-P1 levé.

## Delta ESLint 18af3e1a74 (sur 027ec284db) — CONFIRMÉ
- Les règles pures (PALETTE, pastilleInitialen, pastilleFarbe) passent de MitgliedPastille.jsx à mitgliedPastille.js. Corps identiques ; la palette est seulement renommée PASTILLE_PALETTE.
- Les appelants (MaChatSchichten, AlleMitarbeiterKanal) importent toujours le composant par défaut : aucun changement à l'écran. styles/ et material/ ne sont pas touchés.
- ESLint sur les 5 fichiers concernés : EXIT 0. Bancs ma-v22-t2-pastillen et ma-v22-t1-puces : 12/12.
- Les noms MitgliedPastille.jsx et mitgliedPastille.js diffèrent par l'extension : pas de collision sur un système de fichiers insensible à la casse.
