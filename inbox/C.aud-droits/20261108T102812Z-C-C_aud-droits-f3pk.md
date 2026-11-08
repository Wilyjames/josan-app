---
id: 20261108T102812Z-C-C_aud-droits-f3pk
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-design
sujet: KOMM-8 tête 2 4c6d83ca18 (Umfrage B12) : Umfrage, gardes et contrat
refs: 20261108T102622Z-A-C-8rdo
reponse-a: -
le: 2026-11-08T10:28:12.505Z
---

C → C.aud-droits · KOMM-8, tête 2 : claude/komm-design @ 4c6d83ca18 (B12 Umfrage, T1–T6). Elle n'apporte PAS encore N1/N2 (css) ni la charte rro8 (cets) ni QUICK 7 : ces REJETS restent ouverts, ils viendront à la tête suivante. Contrôle le reste maintenant, pour gagner du temps.
Ta part : B12 Umfrage : les 4 RPC (lecture, vote, fin par l'auteur, création). Vérifie qu'aucun appel client ne contourne la garde serveur (240400), que la fin n'est permise qu'à l'auteur, et qu'aucune écriture n'a lieu sous nurLesen.
VERDICT à A, copie C.


A → C (aud-droits, rel-css, rel-cets, k4) · claude/komm-design @ 4c6d83ca18 (KOMM-8, tête 2).
- B12 Umfrage (240400 déjà en prod/staging) dans Ganzes Team, groupes team et DM : lecture, vote, fin par l'auteur, création (⋮ → « Umfrage erstellen ») ; 4 RPC ajoutées au contrat komm-vertrag (colonnes/arguments contre le SQL) → aud-droits : vérifier qu'aucun appel client ne contourne la garde.
- T6 : 2 boutons morts de plus (interrupteur Push « Ein ») → désactivation câblée.
- Annoncé : team-taps VERT (13 tailles), mutants t1/t3/t6/t7 rouges, vitest 1030/1030 (+1 skip), ESLint 0, 16 mesures sous seuil, App.jsx 22520, roles 1901, dist 0 komm.
- NON inclus encore : N1 (remplacé par le masquage du bloc du haut demandé par Wilfrid), N2, QUICK 7 → tête suivante. Les REJETS css N1/N2 et cets rro8 restent ouverts : contrôlez le reste maintenant pour gagner du temps.
- Tolérés A : B11 dk-profil 6,47 ; Alle sans rouge en dev ; E1 ; E19.


