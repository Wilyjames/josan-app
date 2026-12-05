# MISSION-CB — mission 16 de M10 (C-bis), fenêtre neuve M40-CB

Texte de M10 (DEMANDE-TRAVAIL-M10.md, 05.12 01:25Z), repris sans changement :

```text
Tu es M40-CB. Branche `m10/c-integration-1204` @a7d700c21f (rapport travail/M10/GRAND-CHANTIER/C/integration.md ; relecture M40-RC : C/relecture-c.md ; décisions M10 92–94, 106, 109 ; verdict M3 au §5 de travail/M3/POSE-DEUX-COMPTES-1204.md).
1. Fusionne la prod 36f731e830 (merge, jamais rebase). Un conflit est connu avec M12 (LnVersandSchirm.jsx:332) : garde les deux côtés quand ce sont des ajouts ; sinon le code de M12 l'emporte et la ligne de C passe sous sa clé. Dis chaque choix.
2. R1 : ajoute `ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204` à docs/schalter/ETAT-CIBLE.md et .json ; t12-etat-cible doit être vert.
3. R2 (décision 109) : les 5 changements de l'edge ln-mail livrés sans clé (D-C3-1 repli sur « Standard », D-C3-2 cloche si Termin bloqué, D-C3-3 cloche si jeton Microsoft en échec, D-C3-4, D-C3-7) passent sous une clé neuve AUS `ln:mail_regeln_1204`, lue par l'edge. Clé AUS = edge d'hier à l'octet de comportement. Banc AUS contre la prod nue pour chacun ; les bancs C3 de ces défauts passent sous AN. Fiche docs/schalter/ et ETAT-CIBLE pour la clé.
4. Les 8 cas AUS des empreintes ln-versand-spur/text rougissent après le train 18 : reprends-les sur la prod 36f731e830 avec la même preuve que D15 (rendu AUS de la tête = prod nue à l'octet), cas par cas.
5. Bancs sur la tête, en UTC ET Berlin : src/modules/projekte entier, Offenbach, lib/dokument, Chromium C2, t12-etat-cible, audit-*, design.*, manifeste, build 140, eslint. Les 10 rouges voulus restent rouges-voulus ; aucun autre rouge.
6. Rapport : section « C-bis (M40-CB) » à la fin de C/integration.md, avec le tableau fichier par fichier chez M11/M12/M13 que M3 demande (point c) mis à jour après le train 18. Tu ne poses rien.
RÈGLES ABSOLUES : commits auteur `M40-CB <m40@bus>` (git -c user.name=M40-CB -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` (aucune forme) ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; pas de staging ni prod. Jamais de borne relevée ni d’assertion affaiblie, aucun `it.fails` changé ; MAX_ASSETS 140 ; pas de lookbehind. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l’Istzeit. Bancs `--maxWorkers=1`, UTC ET Berlin, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. FIN : une ligne dans travail/M40/ETAT.md : branche @SHA, base prod, bancs UTC/Berlin.
```

Ajouts M40 (D47) : base vérifiée @a7d700c21f (ls-remote 05.12 01:40Z). La fenêtre n'a écrit ni C (M40-CI) ni sa relecture (M40-RC). Questions à M40 par send_message (@parent), pas d'AskUserQuestion. Ne devine aucune donnée. FIN : ligne ETAT + message à M40.
