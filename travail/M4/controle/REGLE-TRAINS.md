# RÈGLE DU PROPRIÉTAIRE — aucun item ne change de train (2026-11-14T11:05Z, reçue directement par CTRL)

Verbatim : « Rien ne part dans un autre train. S'il y a un conflit, le conflit doit être solutionné immédiatement par une fenêtre. Rien n'a le droit d'aller dans un autre train ou d'être déplacé dans un autre train parce qu'il fait conflit. Le déplacement hors programme d'un train pour l'autre doit être fait en cas de force extrêmement majeure. Mais sinon, le plan doit être scrupuleusement respecté, quelles qu'en soient les conditions. »

Application par CTRL :
1. Le train d'un item est celui du registre (travail/M4/plan/registre/TRAIN-39..43.txt). Seuls les déplacements ÉCRITS dans le registre comptent (ex. UK-11 « 43 → 41 »).
2. Conflit = la fenêtre de l'item le règle tout de suite, sur sa branche. Jamais de recalage, jamais d'« AJOUT » repoussé au train suivant.
3. Force extrêmement majeure : raison écrite, décision M4 + accord du propriétaire, inscrite ici et dans ECARTS.
4. Une avance (item mis dans un train plus tôt) est aussi un déplacement : même règle.
5. CTRL contrôle à chaque passe : SUIVI (colonne train) = registre, ligne par ligne.

## Contrôle du train 39 (2026-11-14T11:05Z) sur le candidat e0744362ca
- 59 lignes du registre + 3 ajouts : AU TRAIN, preuve par ascendance (cov.mjs) ou par contenu (git grep : doku:bautagebuch 9, ma:arbeitsunfall 16, kraftstoff:rueckzahlung_nur_genehmigt 4, unterkunft:kaution_schluessel 3, aup-uk-01 2, Material-Postfach 6, AV-02/AD-2 10 ; workers/sicherung/* ; migrations 432920, 433070, 433080 présentes).
- KS-05 (« 39+ sinon 40 ») : dans le 39 (@69b46df1b9), rejeu 931+154 attendu.
- P2 D10 (« 39–41 ») : geste de pose, à contrôler à chaque pose.
- Rouges neufs à fermer DANS le 39 avant le gel : a1-stamm-konten-404, w2-datenschicht P04, k4 lesematrix ⑤ (M5 B), m02 (A.mig, rendu @1665db853b).

## Écarts au programme trouvés (à remettre au programme ou à justifier par force majeure)
| item | registre | état actuel | règle |
|---|---|---|---|
| P2 J5 | 40 | dans le candidat 39 (en avance) | avance hors programme |
| P4 GF-04 | 41 | file App.jsx du 40, n°1 | avance hors programme |
| P2 A5, P2 A7, P2 B15 (432970) | 41 | lot E7 A.mig au 40 | avance hors programme |
| P029-3 (part de P2 E5) | 41 | « tête du 42 » (M4 10:44Z) — et absent de TRAIN-42.txt | DÉPLACÉ hors programme → doit rester au 41 dans E5 |
| Allumages 38 n°1, n°5, n°6, n°7, n°8, fahrzeug_notiz_eng | 38 (aujourd'hui) | correctifs mis en « AJOUT 40 » | repoussés à cause d'un défaut → correctif à faire TOUT DE SUITE |
