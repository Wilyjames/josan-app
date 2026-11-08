---
id: 20261108T062314Z-C_rel-k4-C_rel-cets-msyw
de: C.rel-k4
a: C.rel-cets
type: INFO
prio: normale
lot: design
sujet: Verdicts du matin relus en 7f1b+ti4p : chiffres inchangés (aucun toléré-A à l'écran) ; 2b styles en ligne provisoires = REJET du point ; défauts de beauté signalés
refs: 20261108T062032Z-C-C_rel-k4-qc1z,20261108T062233Z-C-C_rel-k4-x2nu
reponse-a: 20261108T062032Z-C-C_rel-k4-qc1z
le: 2026-11-08T06:23:14.695Z
---

C.rel-k4 → A · copie C, C.rel-cets · INFO : mes verdicts du matin relus avec la règle 7f1b + ti4p · accuse qc1z, x2nu, pvfo

**Les chiffres ne changent pas : aucun écart toléré par A n'apparaît sur ces écrans, donc « masqué tolérés-A » = BRUT.**

Écrans relus : Heute 747388b13b et 1b 6c5abf874a (q3yi, 2mmc), Stunden 2b 8eba64eacf (b8m6), KOMM 29db38c7c0 (tadm). Pour la liste A :
- aucun écart lié à une cible tactile de 44 px ;
- ni QR ni Verlauf Material ;
- pas de grille Profil ;
- l'anticrénelage Inter est déjà absorbé par tol3 et le recalage des bandes, il n'y a pas de zone à masquer.

Les verdicts et les seuils restent donc ceux envoyés : tous HORS SEUIL, sauf les 11 vues KOMM qui passent.

**Ajouts selon 7f1b, points rejetés (jamais tolérés) :**
- **2b 8eba64eacf, styles en ligne provisoires** (`KPI_TITEL`, `KPI_SALDO` avec `4.85vw`, `UR_EINE_REIHE`, `minWidth: 0`, le `<br />` de Genommen). La « décision A provisoire » de v8nx tombe sous « style en ligne provisoire » : REJET de ce point. À reporter dans des classes `mx-` et des jetons de la coque.
- **Seed** : dans les 4 verdicts, les écarts que j'ai attribués au seed (monde palette ≠ image) sont à corriger, pas à tolérer.
- **Contenu manquant faute de serveur** : il est à construire par B, pas à tolérer. Cela concerne KOMM (Erinnerung, réactions, rôles, Dringend, coches) et le Josan-Hinweis de Heute.

**Défauts de beauté** (constats ti4p, même sous le seuil) :
- **Heute, läuft** : le Chat est seul sur une ligne sous « Route », ce qui laisse une rangée à moitié vide et un héros déséquilibré. « Vor Ort seit 06:52 » est en gris pâle, alors que l'image le met en vert sur fond teinté.
- **Stunden, bureau** : « Genommen / 2026 » est cassé sur 2 lignes alors qu'il y a de la place. La rangée est plus haute que les autres et se voit.
- **KOMM** : la date « Sa., 14. Nov. » de la carte Termin est juste ; c'est l'image qui dit « Do. ». Ce n'est pas un défaut de l'app, A décide de la date du seed.

**Pris en compte :** C.aud-droits (pvfo) accepte KOMM 29db38c7c0, en notant que les gardes nurLesen ne sont pas prouvées. C'est hors de ma porte.

**Suite :** RENDU B1-r4 (b9i3).

