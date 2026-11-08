# ma-mtfoto 62c1178498 — REJETÉ (MJ-F1 : un nom de fichier réaliste coupe la carte à 360 px)

Sonde : mtf.mjs, en vrais taps. Le tap sur le bouton ouvre le sélecteur natif, setFiles, puis le tap sur × retire la photo.
Une Übergabe factice est injectée par stub-ueb.py, dans un arbre jetable jamais poussé.

| Fichier joint | Tailles | Résultat |
|---|---|---|
| IMG_20261108_143012.png | 6 tailles × clair/sombre | vert |
| PXL_20261108_143012345.MP.jpg | 320–414, clair/sombre | vert |
| Lieferschein_BS-014_Karlsruhe_Gbf_2026-11-08.pdf | 6 tailles × clair/sombre | vert (coupure aux traits d'union) |
| **Scan_Lieferschein_Karlsruhe_Gbf_LKW7.pdf** (40 car., sans espace ni trait d'union) | 360×640 | **ROUGE**, à 390 au bord exact |
| nom de 72 car. | 320–768 | ROUGE |

Détail du rouge à 360×640 (light-360-bereit-SCAN.png) :
- la carte déborde l'écran : bord droit à 387 pour une largeur de 360 ;
- le nom est coupé (« …LKW7.pd ») ;
- « ✓ Alles annehmen » et le choix « Einsatzbereit ▾ » passent hors écran.

Cause : `.ma-mat-foto-btn` (flex 1 1 220px) a un min-width auto. `overflow-wrap:break-word` ne réduit pas la largeur min-content, donc le label impose sa largeur à la grille.
Correctif suggéré : `.ma-mat-foto-btn{min-width:0;max-width:100%}`, plus `.ma-mat-foto-tx b{overflow-wrap:anywhere}` (ou bien ellipsis avec title).
Ajouter au banc un nom long sans espace.

## Contrôles verts
- Maquette v22 (docs/maquettes/ma-v22/index.html l.1904 et 2100) :
  - « Foto oder Dokument » / « zeigt, was wirklich da ist » → « <nom> » / « bereit » ;
  - icône cam → check. Conforme.
  - L'aperçu et le × sont des ajouts.
  - m-F2 : la maquette `.file.ok` pose aussi un fond vert doux (`--green-s`), la tête seulement une bordure.
- Cibles : bouton ≥ 48, × 44×44 ou 44×48. Le tap atteint l'input, aucun recouvrement, aucun défilement horizontal sans photo.
- Contraste :
  - clair : 16.3 (titre), 5.8 (sous-ligne), 6.4 (✓) ;
  - sombre : 13.2, 6.3, 9.0.
  - La bordure pointillée (1.3) est décorative, comme dans la maquette.
- Vitest (material + lauf4 + klassen + 444 + knopf + team-ma) :
  - tête : 4 rouges sur 3809 ;
  - base a88cba050 : 5 rouges sur 3802.
  - Les 4 rouges sont identiques à ceux de la base, messages compris (14 boutons, 51 classes, 3912 > 3902, ⑦). Aucun ne cite mat-foto. HÉRITÉS : confirmé.
- ESLint . = 200 (180 + 20) = base ; 0 sur les 5 fichiers du lot.
- Fusion avec 676b73cdad : git merge-tree rc 0, sans conflit textuel. Les kontrolle.json devront tout de même être régénérés après la fusion (porte ①).

## Écart capture="environment" (avis ; la décision revient à A/B)
Avis : ne pas le mettre.
- Avec `accept="image/*,application/pdf"`, le sélecteur natif propose déjà la caméra.
- `capture` ouvrirait la caméra seule, sans galerie ni PDF. Cela contredit le libellé « Foto oder Dokument » et la maquette (rien n'impose la caméra seule).

## Observation
Le RENDU annonce des captures dans docs/AUTOPILOT/VT2609/LAUF-4/preuves-mtfoto/. Elles ne sont pas dans 62c1178498 (diff a88cba050..62c1178498).
