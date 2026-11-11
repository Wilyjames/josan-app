# PATCHS-STYLES — index (A.u-styles-prep, branche a/u-styles-prep-1111)

Une ligne par faute. Lignes = `src/styles.js` ou `src/styles/…` sur origin/a/u-styles-1111 (= origin/a/fix-styles-1111 pour ces lignes). A.u-styles applique ; ici on ne touche à aucune feuille.

| faute | fichier:ligne | état | banc (rouge → vert) |
|---|---|---|---|
| HOTFIX-TEAM-1 (cale `.mobbar-platz` sous Team en plein écran, téléphone) | src/styles.js:12680 | **prêt** (remis à A.u-styles 11.11 03:58Z) | hotfix-team-1-mobbar-platz-vollbild.rouge.test.js · 1 → 0 |
| 026-2 (motif du refus NamensWahl hors cadre à 390) | src/styles.js:14305 | en cours | — |
| 023-F3 (Postfach Kraftstoff ouvert défilé de 36 px) | src/styles/scrollFein.js:86 | en cours | — |
| P007-2 (bulle d'un mot long hors écran, fil MA) | src/styles/ma-app.js:1615 | en cours | — |
| P035-2 (boutons de décision désactivés peints actifs) | src/styles/refonte/kommunikation.js:221 | en cours | — |
| 051-F6 (libellé du Grund coupé à 390) | src/styles.js (à placer) | en cours | — |

## Écartées
| faute | raison |
|---|---|
| P061-5 | A.u-styles (déjà dans la base, ccd7c8945) |
| P036-F2, P065-G4, P005-06, P092-4, F74, PH-H1 | faites par a/fix-styles-1111 @8886bbb4b0 (train 31) |
| F91, F16 | refusées, non rouvertes |
| P070-07 (Papierkorb au téléphone) | déjà traitée par a/rev-papierkorb-1111 a53999bf60 (PK-8, mise en cartes, modulPremium.js) |
| P062-6 (note LN sans coupure) | correction du rapport dans LnManagementView.jsx:601 → module ln (M1.r26), pas styles.js |
| P029-5 (carte Unterkunft) | correction dans UnterkunftHaeuser.jsx → module unterkunft (M1.r28) |
| 098 (Kostenmodell, mot de 300 car.) | règle dans la feuille du module statistik (M1.c-stat), dit par le rapport |
| P007-3 (bandeau « Kein Netz » pousse la saisie) | la part CSS (ma-app.js) dépend d'une variable publiée par OfflineLeiste.jsx (src/components, M1.c-components) : à préparer quand le composant la publie |
| HOTFIX-TEAM A…E (hauteur périmée après « Zurück », bouton übernehmen, Anfragen rogné, titre du fil, volet droit) | JS / CSS de dispoteam → RENDU « FAUTE HOTFIX-TEAM-CSS-A » et « …-B..E » à M1.t-dispoteam (bus …6hw7, …8j8c) |
