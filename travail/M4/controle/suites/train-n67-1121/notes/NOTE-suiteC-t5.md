# Tranche 5/8 — train HN6+7 — suite-C (écrite par M6 d'après le message de suite-C, 11:05Z ; la fenêtre ne commite pas)
Tête jouée : b62be1f409 (arbre ae6325b620). Le build est identique à fddad43023 (index-pqi4xmG5.js, vérifié par CTRL, qo9a) : la tranche vaut pour fddad43023.
EXIT=1 · Test Files 6 failed | 1122 passed | 3 skipped (1131) · Tests 5 failed | 9877 passed | 1 expected fail | 14 skipped (9897)
Rouges, chacun rejoué seul (--maxWorkers=1) :
1. profils-1111/verw-c-sondes.rouge — garde de lanceur SONDES_DIST : son verdict est la passe « piege » (verte, NOTE-M6-t1-t2-piege).
2. components/r9-hf4-zahlfeld-paie — rouge en tranche, VERT seul (6/6) : instable selon l'ordre.
3. lot-f-lesen-1111/dokumente-seit-pglite ① — test de temps (15,52 contre 8,60) : rouge sous charge, VERT seul (7/7).
4. lauf4/heritage ⑤ — ROUGE seul (1/12) dans le worktree de la tranche.
5. lauf4/liens ⑧ — ROUGE seul (1/11) dans le worktree de la tranche.
6. m8-nuit-css-d-1121/ckl-wer-kontrast-1280 — rouge en tranche (« point A.1.1 absent »), VERT seul (2/2).
Les rejeux de 4 et 5 se sont faits dans le worktree que la tranche venait de réécrire (artefacts LAUF-4). M6 les rejoue sur fddad43023, sur un arbre PROPRE : le résultat est ajouté ci-dessous.
Sautés : 14 = 13 tests dans 6 fichiers (sql3-gruppe-anlegen-einmal-pglite, noms-3g-generes-hors-depot, av-06, av-15 ×2, rouge-client-chat-glocke ×5, p58-48px.nav ×3) + 1 garde verw-c-sondes.

## Rejeu M6 11:2xZ, sur fddad43023, arbre PROPRE (wt-skript, git status vide avant et après)
- lauf4/liens : VERT 11/11 → le rouge ⑧ de la tranche venait des artefacts réécrits par la tranche. Pas un défaut.
- lauf4/heritage ⑤ : ROUGE 1/12, VRAI ROUGE apporté par HN6+7. Reçu : src/__tests__/nuit-1121-personal/n145-lesefehler-mesure.test.js et n203-buero-fehlertext.test.js.
  Ces deux bancs sont neufs dans HN6+7 (0635d83a72 n°145 et 597bee87be n°203, absents de 726322). Leur nom commence par n<NNN>, avec NNN ≤ max_n du relevé d'héritage, donc le banc ⑤ les compte comme des bancs hérités sans ligne d'héritage.
  Remède (F3) : un commit de banc seul sur fddad43023 qui renomme les deux fichiers sans préfixe n<NNN> (contenu inchangé). Puis T5 rejouée sur ces deux fichiers et heritage, seuls.
