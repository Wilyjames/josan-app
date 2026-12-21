# C2-LANGSAM (F17, compte 2) — connexion lente + une main, écrans MA et V2

Écrit le 19.12.2026 par la fenêtre C2-LANGSAM. Branche `reprise/c2-langsam-1219` (depuis `origin/reprise/pose-1217-l`).

## Déjà là (non refait)
- `scripts/audit-1216/tel-erstanzeige.cjs` : démarrage à froid de l'app entière (écran de connexion), réseau 4G. Pas relancé tel quel. Sa copie paramétrée en Fast 3G a servi une seule fois pour la ligne « app entière » plus bas (copie dans le bloc-notes, pas dans le dépôt).
- `ma:nav_grossziel` (AUS) : la cible de la navigation MA au bureau (menu de gauche). La barre du bas au téléphone faisait déjà ≥ 2.75rem, et le banc le confirme.
- Le banc maquette C2 (`origin/reprise/c2-maquette-1219`) contrôle les cibles ≥ 2.25rem. Il a été lu, pas importé : pas de dépendance entre les deux.

## Ajouté
- `src/__tests__/c2-langsam-1219/_langsam.js` : outil réutilisable. Il assemble un écran seul (rolldown, minifié oxc, imports dynamiques hors du paquet comme dans l'app), le sert en gzip depuis un serveur local, puis le charge dans Chromium à 390 × 844, en tactile. Le réseau est freiné par CDP en **Fast 3G** (562,5 ms, 180 000 o/s) et le processeur ralenti ×4. Les requêtes vers l'extérieur sont bloquées par CDP et comptées. Il contrôle aussi la zone du pouce (cibles ≥ 2.75rem).
- `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` : le banc, avec 9 écrans.
- Correction dans `src/modules/v2/ansicht/stil.js` : au doigt (`pointer:coarse`), `.v2e-knopf[data-klein]`, `button.v2e-vd`, `.v2e-wahl button` et `.v2k-zeit button` font au moins 2.75rem. Cette feuille n'est posée que par les écrans V2, qui n'existent que clé AN. Clé AUS, l'app reste identique à l'octet. À la souris, rien ne change.

## Mesures (ms, Fast 3G + CPU ×4, 390 × 844, 19.12)
« Froid » : premier lancement, cache vide. La feuille globale (`styles.js`, environ 730 Ko gzip) et le code de l'écran passent tous les deux par le réseau lent.
« App ouverte » : la feuille est déjà là, et seul le code de l'écran est chargé. React est compté dans chaque écran, donc ces chiffres sont une borne haute.

| Écran | Froid (ms) | App ouverte (ms) | Code de l'écran (Ko gzip) | Cibles du pouce ≥ 2.75rem |
|---|---|---|---|---|
| V2 Lage | 8 246 | 3 378 | 422 | 9/12 (3 signalées) |
| V2 Wochenplan | 8 808 | 3 935 | 541 | 1/1 (corrigée) |
| V2 Dossier | 6 664 | 1 753 | 165 | 6/6 (4 corrigées) |
| V2 Vergleich | 6 528 | 1 642 | 155 | 0 dans la zone (3 au-dessus) |
| V2 Krise | 6 651 | 1 741 | 168 | 7/7 (4 corrigées) |
| V2 Stadt | 6 929 | 2 000 | 211 | 2/2 (2 corrigées) |
| MA Navigation | 6 276 | 974 | 60 | 6/6 |
| MA Einreichen | 6 581 | 1 283 | 104 | 10/10 |
| MA Plan (Zeilen) | 6 651 | 1 350 | 113 | 4/4 |
| **App entière (dist/, écran de connexion)** | « Anmelden » utilisable : 4 559. Préchargement complet : **38 130** (6,1 Mo transférés) | | | |

Ce que le banc exige :
- app ouverte ≤ 5 000 ms ;
- froid ≤ 15 000 ms (plafond anti-régression) ;
- zéro cible sous 2.75rem dans la zone du pouce, à part les 3 défauts signalés ;
- zéro requête hors du serveur local, zéro erreur de page.

Résultat : vert en UTC et en Europe/Berlin.

## Défauts
- **Trouvés : 15 cibles** sous 2.75rem dans la zone du pouce, et 2 lenteurs.
- **Corrigés : 12** (V2 Lage 1, Wochenplan 1, Dossier 4, Krise 4, Stadt 2), tous par `src/modules/v2/ansicht/stil.js`.
- **Signalés : 3 cibles et 2 lenteurs**, détaillés ci-dessous.
  1. **Cibles du Leitstand** (V2 Lage) : `src/modules/zwillingRegler/premium/leitstandStil.js:102`, le filtre segmenté « Vorwoche / Diese Woche / Nächste Woche ». Il mesure `min-height:40px` au doigt, soit 2.5rem.
     - Correction proposée : `@media(pointer:coarse){.zpl-filter button{min-height:2.75rem}}`, ce qui retire aussi le px.
     - Ce n'est pas une zone interdite. Mais c'est la feuille de prod du Leitstand, sans clé : la changer modifie l'app clé AUS. Je ne l'ai donc pas changée. Elle est à poser par le compte 1, sous clé ou en correctif.
  2. **Premier lancement > 5 s** sur tous les écrans (6,3 à 8,8 s). La cause est la feuille globale `src/styles.js`, environ 3,3 Mo brut et 730 Ko gzip, chargée en entier avant tout affichage.
     - Correction proposée : découper la feuille par module, chargée avec le morceau paresseux de l'écran. Ce n'est pas une correction simple.
  3. **Préchargement de l'app entière : 38 s en Fast 3G.** Le morceau `geteilt-*.js` pèse environ 2,5 Mo gzip, plus `App-*.js` (environ 640 Ko gzip) et `planspiel.gen` (environ 590 Ko gzip). Un Mitarbeiter qui se connecte vite attend ensuite ce préchargement.
     - Correction proposée : découper `geteilt` (manualChunks de `vite.config`) pour que l'espace MA ne charge que son code. C'est un chantier de structure, à décider par le compte 1.
