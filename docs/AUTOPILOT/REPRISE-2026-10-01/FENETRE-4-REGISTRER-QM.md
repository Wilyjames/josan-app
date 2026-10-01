# Fenêtre 4 — « Registrer state:dienste dans la sauvegarde et la sortie d'usine » (revue premium, QM-Freigabe)

## Description
Fenêtre de Wilfrid ouverte le 30.09 (d'abord sur l'enregistrement de `state:dienste` dans la sauvegarde et la sortie d'usine), devenue la fenêtre de la revue premium des écrans et des décisions de Wilfrid sur cette revue (Wortlaut 270), puis de la QM-Freigabe de la Kontrolle (domaine `qm_freigabe`). Elle a travaillé dans `.claude/worktrees/trusting-euler-f3cc45` et remis ses shas à la fenêtre 1 ; elle a fait la revue premium de 110 captures (`docs/AUTOPILOT/REVUE-PREMIUM-30-09/`, index.html) et corrigé neuf défauts d'écran (b2ee814b, 40d78908, 22f499e2, fusionnés par la fenêtre 1 dans 161302b1/f8f55189), ainsi que le voile `.phc-voile` (fusionné 4b99ac8e).

## Branche et shas
`claude/trusting-euler-f3cc45`, poussée. 13348ea6 = **Wortlaut 270** (les quatre décisions de Wilfrid sur la revue premium) sur la base 22f33dbd : fusionné dans v2-socle le 01.10 (8d6c2e40, 270 inséré avant 271). **775f03c4 = WIP** commité par la fenêtre 1 le 01.10 vers 00h15 (fenêtre fermée) : `kontrolle.js`, `dokument/gabarite.js`, `Bestaetigen.jsx`, `backup.js`, bancs (responsive-shell : la langue n'est plus bornée à 60 px mais à `calc(6.5em + 24px)` ; k1907/k1867 ; lauf500.familie17 ; matrice r06 ; bauB lohn), `i18n.auto.js`, registres `gate-sweep.json` et `seiten-abdeckung.json` ; 230 lignes, NON vérifiées par la fenêtre.

## Travail fait
- `state:dienste` dans la sauvegarde et la sortie d'usine (clé lue sans écrivain, mémoire `cle-lue-sans-ecrivain-na-pas-de-classe.md`).
- Revue premium du 30.09 : 110 clichés, neuf défauts corrigés (en colonne la base devient hauteur ; un sticky colle au contenu du défileur ; voile fixed cadré sur un ancêtre…), mémoires `revue-premium-30-09.md`, `en-colonne-la-base-devient-hauteur.md`, `sticky-colle-au-contenu-du-defileur.md`.
- Wortlaut 270 inscrit (quatre décisions de la revue : onglets, …) sur sa branche.
- QM-Freigabe de la Kontrolle en cours (domaine `qm_freigabe`), probablement avec `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` (rôle, Aufgaben, interactions ; commité tel quel sur v2-socle par la fenêtre 1, auteur à confirmer).

## Reste à faire
- La fenêtre 1 fusionne le WIP 775f03c4 une fois vérifié par la fenêtre 4 (bancs ciblés, Gate Sweep, Kontrolle) : union sur `i18n.auto.js`, régénérer `gate-sweep.json` et `seiten-abdeckung.json`.
- Finir la QM-Freigabe (portes, zones, bancs, écran), lier au concept Qualitätsmanager si Wilfrid le décide.
- Le banc `agenten-responsive-shell` : sa correction (60 px → `calc(6.5em + 24px)`) est l'un des treize rouges de 953fa6d6 ; elle est dans ce WIP.

## Premiers fichiers à lire en rouvrant
Wortlaut 270 (`git show 13348ea6:docs/ANFORDERUNGEN-WORTLAUT.md | grep -n "(270)"`), `git log claude/trusting-euler-f3cc45 -4`, `docs/AUTOPILOT/REVUE-PREMIUM-30-09/index.html`, `src/lib/kontrolle.js`, `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md`, `memoire/revue-premium-30-09.md`.
