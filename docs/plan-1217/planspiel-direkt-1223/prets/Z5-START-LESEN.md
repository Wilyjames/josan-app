# Z5 : l'ouverture demande moins de choses au serveur

`c4/app-start-lesen-1223` @ c38373c70b5 · base 3ad4ba9ac80 · aucune migration · clé `perf:start_lesen_1223` (éteinte : l'app d'hier) · fiche `docs/schalter/perf-start-lesen-1223.md`.

- **Documents** : le repère de la dernière lecture n'arrivait jamais au serveur ; toute la liste revenait à chaque fois. Réparé : 112,6 → 0,1 kB.
- **Demandes identiques** : pendant l'ouverture (20 s), une même lecture ne part qu'une fois et sert à tous. C'est la fenêtre de C2-VITESSE (`leseFenster.js`), ouverte plus tôt ; je n'en ai pas écrit une deuxième.

| Rechargement, base inventée | Demandes | Répétées | Volume |
|---|---|---|---|
| Direction | 138 → 115 | 27 → 5 | 4,9 → 4,2 MB |
| Einsatzleitung | 88 → 90 | 7 → 3 | |

Mon ancien chiffre « 8 Mo de documents » était faux : du remplissage de la base d'essai.
Essais : 7/7 à moi, 1 918 voisins verts, un rouge qui demande les réglages de build (r355 ⑧). Pas essayé : staging, le vrai canal, un vrai téléphone.
Reste : les anciens moteurs après l'affichage, l'un après l'autre (en cours).
