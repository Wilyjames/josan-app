# Z5 : l'ouverture demande moins de choses au serveur

`c4/app-start-lesen-1223` @ 262b53c7361 · base 3ad4ba9ac80 · aucune migration · clé `perf:start_lesen_1223` (éteinte : l'app d'hier) · fiche `docs/schalter/perf-start-lesen-1223.md`.

- **Documents** : le repère de la dernière lecture n'arrivait jamais au serveur ; toute la liste revenait à chaque fois. Réparé : 112,6 → 0,1 kB.
- **Demandes identiques** : pendant l'ouverture (20 s), une même lecture ne part qu'une fois et sert à tous. C'est la fenêtre de C2-VITESSE (`leseFenster.js`), ouverte plus tôt ; je n'en ai pas écrit une deuxième.

| Rechargement, base inventée | Demandes | Répétées | Volume |
|---|---|---|---|
| Direction | 138 → 115 | 27 → 5 | 4,9 → 4,2 MB |
| Einsatzleitung | 88 → 90 | 7 → 3 | |

Mon ancien chiffre « 8 Mo de documents » était faux : du remplissage de la base d'essai.
Essais : 7/7 à moi, 1 918 voisins verts, un rouge qui demande les réglages de build (r355 ⑧). Pas essayé : staging, le vrai canal, un vrai téléphone.

## Les sept surveillants de la coque, après l'affichage (clé `perf:start_motoren_1223`, éteinte)
Matériel, véhicules, carburant, AU, report de congé, logement, tâches : ils partent quand l'écran a fini de lire, un par un. Aucun n'est retiré. Au plus tard, tous sont partis après 45 s. `App.jsx` n'est pas touché. Fiche : `docs/schalter/perf-start-motoren-1223.md`.
- Une minute sans toucher : mêmes cloches (15 et 4) et mêmes faits (16 et 23), éteinte ou allumée ; dernier appel à 12,1 s (direction) et 9,4 s (Einsatzleitung).
- Téléphone ×4, avec les lots de C2 et de Z4 : 84 → 74 demandes avant le calme. **Pas de gain de temps prouvé** (8,8 et 8,9 s, bruit plus grand).
- Sans rapport avec mon lot, mesuré en passant : C2, Z4 et moi réunis, la Lage montre ses chiffres en 9 s environ ; mon lot seul, 20 s. Le gain vient surtout de `perf:app_tempo_1223` (C2) et des calculs de Z4.
- **À savoir pour la réunion** : C2 (`c2/app-tempo-1223`) et Z4 (`c4/app-start-rechnen-1223`) ont écrit tous deux `ficheLauf` dans `zellnameFiche.js`. Prendre un seul des deux fichiers en entier ; j'ai mesuré avec celui de Z4.
- 6 221 tests verts ; un rouge, `k713-1215` ⑥, compte les lignes de `modell.js`, que je n'ai pas touché.
- Une carte relue au même contenu (`conf2`, 442 kB au banc) ne relance plus le calcul des semaines. Temps mesuré, 24 passages chacun : 22,7 s éteinte, 22,3 s allumée ; ni gain ni perte prouvés.
