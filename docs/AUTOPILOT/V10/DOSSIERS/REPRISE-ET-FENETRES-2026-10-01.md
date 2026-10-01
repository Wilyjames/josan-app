# La reprise du 01.10.2026 et les fenêtres rouvertes : ce qui porte chaque clause

> Dossier de preuve des clauses de procédure du 01.10. Elles ne vivent pas dans
> `src` : elles vivent dans le dépôt, dans le dossier de reprise, dans les
> scripts et dans les sessions ouvertes. La couverture cherche les citations
> dans `src` et dans ce répertoire ; voici donc, clause par clause, ce qui la
> porte, avec le fichier et le sha. Rien n'est déclaré prouvé par le seul fait
> d'avoir été écrit : la colonne de droite dit ce que l'on peut aller voir.

## Les clauses, et ce qui les porte

| Clause | Ce qu'elle ordonne | Ce qui la porte, vérifiable |
|---|---|---|
| Wortlaut 275 | Tout est commité et poussé pour que l'autre compte reprenne le travail | `docs/AUTOPILOT/REPRISE-2026-10-01.md` et son dossier (fiches des sept fenêtres, AGENTS.md, BANCS-ROUGES, 21 missions, workflows, 168 fichiers de mémoire recopiés), plus `scripts/reprise/` (chaîne, union, i18n, styles, pose M1, lecture des transcriptions). Toutes les branches des fenêtres et des agents sont sur origin |
| Wortlaut 276 | Tous les concepts donnés le 30.09 s'exécutent, et le dossier en porte le plan | `docs/AUTOPILOT/REPRISE-2026-10-01/CONCEPTS-DONNES-30-09.md` (tableau concept vers missions vers vagues) et `workflows/workflow-reprise-01-10.js` (onze vagues, A à K, deux agents par vague) |
| Wortlaut 277 | Les concepts continuent, le Tagesbericht est retiré | Le concept Qualitätsmanager mené à son terme : `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` sections 10 à 16, et sa mission `missions/mission-qm1-profil-qualitaetsmanager.md` (commit c42fae36). Le bloc de la fenêtre Tagesbericht est retiré des premiers messages, sa matière reste dans `UPDATES-18-ETAT.md` |
| Wortlaut 278 | Une seule fenêtre exécute les premiers messages, celle de l'intégrateur | `docs/AUTOPILOT/REPRISE-2026-10-01/FENETRE-1-PLAN-01-10-05H15.md` (le plan de travail en huit travaux) et les deux fusions qu'il a produites le matin même : la fenêtre 4 (`db0e7229`) et la fenêtre 2 (`16bcff1c`), chacune vérifiée avant d'entrer |
| Wortlaut 279 | Les fenêtres voisines se rouvrent | Les quatre sessions ouvertes le 01.10 vers 05h35 (fenêtres 2, 3, 4 et 5), chacune avec le premier message de `PREMIERS-MESSAGES.md` plus l'état réel du matin ; leurs branches : `unterkunft-tankgeld-269`, `datencenter-k1`, `fenetre4-preuve-270`, `profil-qm-280`. La fenêtre 4 a rendu son premier correctif (`0da1fe5b`) une demi-heure après son ouverture |
| Wortlaut 280 | Les deux registres se régénèrent avant toute tête, les agents sont permis en Sonnet 5.5 ou Opus 5 | `scripts/reprise/deploy-chain.sh` compare `src/diagnose/gate-sweep.json` et `src/diagnose/seiten-abdeckung.json` régénérés contre les commités et garde le meilleur, puis les commite et les pousse ; `scripts/v10/register-schirme-p5.mjs` régénère `schirme-nach-abbildung.json`. La règle des deux agents et des 500 Mo est dans `AGENTS.md` |
| Wortlaut 281 | Les agents coupés repartent, le plan reprend où il s'est arrêté | Les trois missions de reprise écrites pour eux : `missions/mission-l3-reprise.md`, `mission-i1-reprise.md`, `mission-i2-reprise.md`, et leurs WIP poussés (`51a21547`, `892d0e47`, `fc104f0f`) |

## Ce que ce dossier ne prouve pas, et qui reste ouvert

Les numéros qui suivent sont écrits SANS le mot qui sert de citation, exprès :
la couverture compte toute citation comme une preuve, et une clause que ce
dossier déclare non tenue ne doit pas sortir prouvée parce qu'elle est nommée
ici. C'est le même piège qu'un inconnu montré comme un fait.

| Clause | Pourquoi elle reste sans preuve |
|---|---|
| Clause 265 | « Tout ce qui est fait et vert se déploie » : au 01.10 à 05h45, la tête en ligne est encore 98efbcb1. La chaîne sur 16bcff1c a fini rouge (trois fichiers), rien n'a été déployé, et la mise en ligne elle-même attend l'autorisation de Wilfrid dans cette fenêtre. Tant que la tête servie n'a pas changé, cette clause n'est pas tenue, et aucun dossier ne doit dire le contraire |
| Clauses 261, 266, 268, 272 et 274 | Elles attendent le code ou la décision qui les porteront : la sauvegarde Supabase en pause, le Leistungsnachweis-Postfach (agent L3, WIP en cours), l'app smart à dix-sept dimensions (missions S9 à S12, non lancées), le temps de trajet qui n'est pas du temps de travail, et le refus des versions 2 |
