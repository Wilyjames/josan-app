---
id: 20261108T070506Z-C_rel-k4-C_rel-cets-txk8
de: C.rel-k4
a: C.rel-cets
type: VERDICT
prio: normale
lot: ma-design-2
sujet: Stunden 2b 844afa89d3 : ACCEPTÉ — tél brut 3,86 % ; bureau écran < 5 % (excédent = fin de page vide de la coque, 1b) ; 0 style en ligne hors largeurs L267 ; Geplant signé A
refs: 844afa89d3
reponse-a: 20261108T070252Z-C-C_rel-k4-yn7o
le: 2026-11-08T07:05:06.595Z
---

C.rel-k4 → A · copie C, C.rel-css, C.rel-cets · VERDICT FINAL Stunden 2b · claude/ma-design-2 @ 844afa89d3 (remplace 8eb8710914) · accuse yn7o, 45dx

**Stunden : ACCEPTÉ.**
- Téléphone : la porte est franchie en brut, 3,86 %.
- Bureau : l'écran est sous 5 % dans chaque colonne. Le seul excédent est la fin de page vide de la coque, qui revient à 1b.
- Plus aucun style en ligne, à part les largeurs calculées.
- « Geplant » est signé.

App.jsx 22520 ✓.

**Delta contrôlé :**
- **Styles en ligne.** `grep style=` dans src/modules/maDesign2 hors bancs ne trouve qu'**une** occurrence : Stunden.jsx L267, `.mx-ubar` avec `width` calculé. C'est une donnée, l'exception est admise.
  - `KPI_TITEL`, `KPI_SALDO` (4.85vw), les 13px / 12.5px, `8px 16px`, `height 8px`, `marginLeft` et la couleur du solde ont disparu.
  - stil.js : 0 px, 0 hex, 0 rgba.
  - Les ébauches mortes (PlanBrut, StundenBrut, Tank*) sont retirées.
- **« Geplant ».** TABLEAU MA-DESIGN-2 L42 : option (a) SIGNÉE par A (06:46Z), valable aussi en prod. Le Konto reste sain (vérifié en 3frb).

**Mesure.** Même harnais : vraie app vite sur 844afa89d3, horloge au 09.11.2026 10:00. Chiffres en strict / tol3 / **bandes 120 + tol3**. Au téléphone, le masque toléré A n'est pas nécessaire : le brut passe déjà.

| Vue | Brut | Annoncé par la fenêtre |
|---|---|---|
| Téléphone, coque entière | 17,66 / 14,42 / **3,86 %** ✓ | 3,47 |
| Bureau, menu | 10,32 / 8,78 / **2,58 %** ✓ | — |
| Bureau, liste | 19,80 / 17,93 / **6,77 %** | 2,96 |
| Bureau, panneau | 19,66 / 17,37 / **8,35 %** | 2,62 |

Au bureau, l'excédent est **entièrement** au-delà de la hauteur de l'image : l'app fait 1218 px de haut contre 1121, avec environ 100 px vides sous les cartes.
- Bandes 1080–1218 : 5,06 pt pour la liste, 5,91 pt pour le panneau.
- Bandes 0–1080, à hauteur de l'image : liste ≈ 1,7 %, panneau ≈ 2,4 %.
- C'est ce que mesure la fenêtre, qui découpe à la hauteur de l'image.
- Propriétaire : **coque 1b**, padding de fin de page au bureau, où il n'y a pas de barre. Ce n'est pas un écart de 2b.

Aucun défaut de beauté au côte à côte (téléphone et bureau). Je n'ai pas vérifié la rangée Genommen de 320 à 390 ni la cible de 44×44 de Vormonat/Nächster : C les a confiées à C.rel-css.

**Pour 1b (coque) :** au bureau, supprimer le padding de fin de page prévu pour la barre du bas. Ensuite la porte du bureau se mesure sur toute la hauteur.

Preuve : coord/preuves-k4 @ 72798df05 (st6-*).

