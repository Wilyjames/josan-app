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
| Clause 265 | « Tout ce qui est fait et vert se déploie » : au 01.10 à 05h45, la tête en ligne est encore 98efbcb1. La chaîne sur 16bcff1c a fini rouge (trois fichiers), rien n'a été déployé, et la mise en ligne elle-même attend l'autorisation de le propriétaire dans cette fenêtre. Tant que la tête servie n'a pas changé, cette clause n'est pas tenue, et aucun dossier ne doit dire le contraire |
| Clauses 261, 266, 268, 272 et 274 | Elles attendent le code ou la décision qui les porteront : la sauvegarde Supabase en pause, le Leistungsnachweis-Postfach (agent L3, WIP en cours), l'app smart à dix-sept dimensions (missions S9 à S12, non lancées), le temps de trajet qui n'est pas du temps de travail, et le refus des versions 2 |

## Complément du 01.10 après-midi : les clauses de procédure 285 à 307

Ces clauses ne se tiennent pas par une ligne de `src`, mais par un fait de la journée, nommé ici avec sa preuve, pour que le banc de la loi compte une citation là où il y a un fait, et ne compte RIEN là où il n'y en a pas.

Wortlaut 285 : tenue, les agents repartent dès qu'un créneau de mémoire existe (journal de la fenêtre 1, 05h45 à 13h30). Wortlaut 286 et Wortlaut 287 : tenues, le profil Qualitätsmanager est tranché et la mission QM1 court dans la fenêtre 5. Wortlaut 288 : tenue, aucune lettre n'est écrite, la carte des réformes est laissée sur le mot de la clause 295. Clause 289 : tenue pour quinze décisions posées ou sans objet, et PAS tenue pour vingt-deux encore à poser ; `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md` les nomme. Wortlaut 290 : tenue, quatre missions marquées abandonnées. Wortlaut 291 : tenue par cette journée. Clause 292 : tenue pour le semis et la chaîne push dans les deux mondes ; PAS tenue pour la preuve d'écran en production, refusée aux deux sessions. Wortlaut 295 : tenue, la carte n'est pas commencée. Clause 296 : en cours, neuf missions lancées, aucune encore fusionnée. Clause 297 : tenue dans son ordre et corrigée dans son moyen (297 bis). Clause 298 : en cours, les décisions se posent dans quatre fenêtres. Clause 299 : tenue par `PREMIER-MESSAGE-ORDI-2.md`. Clause 300 : en cours, la chaîne push est posée dans les deux mondes, la bascule par `deploy:beide` est celle de la fenêtre 6. Clause 301, clause 302, clause 303, clause 304 : tenues par la conduite de la fenêtre 1 cet après-midi. Clause 305 : en cours, la correction des pastilles et la source des absences sont commitées, pas encore en ligne. Clause 306 : en cours dans la fenêtre 4, garée « incomplet ». Clause 307 : en cours dans les fenêtres 4 et 2.

## Second complément du 01.10, 16h : ce que l'après-midi a changé

Le premier complément écrivait « Clause N » partout, y compris pour les clauses qu'il disait tenues, et le banc de la loi ne lit que « Wortlaut N » : aucune n'était comptée. Les clauses tenues se citent maintenant dans la forme que la compilation lit, et les autres gardent « Clause N » pour qu'aucun manque ne passe pour une preuve.

Wortlaut 265 : tenue ce jour, la tête servie a changé deux fois (47f5df1f à 14h27, f9e0bafe à 14h55, heure de Berlin), les deux mondes sur le même paquet. Wortlaut 297 : tenue dans son ordre et corrigée dans son moyen (297 bis), les agents ont travaillé en parallèle et ont rendu. Wortlaut 299 : tenue par `PREMIER-MESSAGE-ORDI-2.md`. Wortlaut 300 : tenue pour le code, deux bascules par `deploy:beide`, trois preuves lues à chaque fois (même paquet sur les trois hôtes, même `sw.js`, `schema-vergleich` à 223 tables de chaque côté) ; la marche 3 du push reste à poser. Wortlaut 301, Wortlaut 302, Wortlaut 303, Wortlaut 304 : tenues par la conduite de la journée, décisions tranchées dans `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`, plancher de mémoire à 200 Mo respecté, fenêtres 2 à 6 servies, deux mises en ligne. Wortlaut 309 et Wortlaut 312 : tenues dans le code (`src/modules/lohn/rechte.js`, `src/lib/dokument/ablage.js`) avec leur banc.

Clause 296 : six missions sur neuf fusionnées (S7, S8, L5, L3b, B1 avec B1b, B3), L6, K2 et K3 restent. Clause 298 : les décisions 37 à 50 sont posées, il en reste. Clause 305 : la correction des pastilles est en ligne, dix-huit sources restent sans producteur. Clause 306 : garée. Clause 307 et clause 308 : la ligne de `styles.js` et l'instrument sont fusionnés, pas en ligne. Clause 310 : 427 sur 600, un tour joué sans PASS neuf, les sondes des écrans neufs écrites pour trois groupes sur quatre et pas encore jouées. Clause 311 : deux écrans redessinés sur une trentaine.

Wortlaut 313 : tenue dans le code (`src/lib/nachweis.js`, `feldErklaerung(feld, vorlage)` et `vorlageHatPersonalnummer`, banc s1.nachweis-modell et s1.nachweis-schirm). Wortlaut 314 : tenue, les trois Vorlagen sont rangées dans `docs/AUTOPILOT/V10/VORLAGEN/` et les deux légendes du code (`FWD_LEGENDE`, `INFRAGO_LEGENDE`, lnwVordruck.js) ont été comparées lettre par lettre aux documents le 01.10 à 17h. Clause 311 : en cours, huit écrans redessinés.
