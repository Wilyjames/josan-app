# DELTA 33a — prod bcf6e6d236 (train 33a depuis 8ccb1e3112)

Fait par M2.chef-preuves, 12.11, signé M2 <m2@bus>. Train 33a : 132 commits, 108 fichiers. Il contient la GARDE NAVIGATEUR @6dfaaf9adb.

## Méthode (sans navigateur)
- **Bancs sans navigateur :** 512, présents dans l'arbre de la 33a, y compris les 38 copies [M2] et les 32 bancs entrés. 3 voies, BANK_TMP neuf par banc, env sans VITE_SUPABASE_* ni SUPABASE_ACCESS_TOKEN.
- **Bancs navigateur :** 87 bancs navigateur, ou lancés par un build ou un script node, sont EXCLUS de ce rejeu (interdit A …7qj4). Ceux des 38 [M2] sont joués à part, un par un, par la voie autorisée : voir plus bas.
- **Bancs copiés :** les bancs copiés d'autres branches dans le rejeu 33 (~255) ne sont pas repris. Ce delta est donc plus étroit que le 33.
- **Comparaison :** avec res33.tsv.

## Résultat : 512 bancs → 486 verts, 26 rouges
- **0 vert → rouge, 0 régression.**
- **1 rouge → vert :** ba10-1111/wochenplan-bestaetigen-bleibt-offen.rouge.mjs. La faute ba-10 « Ganze Woche bestätigen » est corrigée par le wagon ba-10 de la 33a → **PROUVÉE**.
- **32 bancs entrés :** tous verts.
- **Les 26 rouges :**
  - 24 copies [M2], déjà triées (bus …84mx) ;
  - p025 (date) ;
  - ba10-baustelle-woche : loupe F-2, A.chef-lib, encore ouverte.

## Hors de ce rejeu, sur la 33a
- **p070-02-link-kopieren :** réécrit sur /?ort= (m2/fix-p070-02-ort-1111 @7773e4daf4), 5/5 vert. La faute P070-02 (décision n°31, Link kopieren) est **PROUVÉE** : décision prise le 11.11, appliquée en prod (App.jsx:4961/4948).
- **p050-konto :** réparé, 4/4 vert (wagon @c793b72154). P050-F1 était déjà PROUVÉE : compte inchangé.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 406 | 0 | 42 | 17 | 79 | 12 | 556 |

## Bancs navigateur [M2] sur la 33a (voie autorisée, FEU de M2 07:29Z et 07:40Z)
- **La voie :**
  - arbre de la 33a (garde 6dfaaf9adb) ;
  - vitest --bail 1 ;
  - env -u des VITE_SUPABASE_* et SUPABASE_ACCESS_TOKEN ;
  - CHROME_PATH = chrome-headless-shell-1248 ;
  - lanceur-piège ; un banc à la fois ; dist et temp effacés après chaque banc.
- **Faux départs :**
  - 07:33Z : chemin du dossier temporaire trop long, Chromium n'a pas démarré, N = 0.
  - 07:35Z : p064 avec le Chromium COMPLET (son harnais le force), **N = 22, toutes vers Google, aucune vers Supabase, toutes refusées** → ARRÊT, déclaré à M2, qui les déclare à A.
  - 07:39Z : erreur d'ordre des arguments de env, aucun banc joué.
- **Passage valable 07:39Z–07:45Z, N = 0 pour chacun :**

| banc | 1er rouge (--bail 1) | type |
|---|---|---|
| p064-gf-material-browser | P064-01 « Bearbeiten » : le formulaire Miete hors de l'écran | app → M2.fautes-app |
| p067-gf-team-browser (3 verts) | P067-2 cloche › Öffnen : le message n'est pas à l'écran | app → A.u-app1 |
| p078-qm-lohn-erloes-browser (3 verts) | F2 « übernehmen » au QM : succès annoncé, rien d'écrit | app |
| p027-team-einsatzleiter-browser (version de v06) | P027-2 : clic qui attend 30 s (barre Team repliée) | banc (ma version réécrite @ddc01d91ff existe) |
| p085-komm-push-hinweis-leerzeichen | prémisse : `data-anker="team.push"` absent du rendu | banc probable (le bandeau a changé au 33) |
| p028-einsatzleitung-assistent-doku-browser | témoin : le refus Lohn ne dit plus « Lohn-Monat — Diese Ansicht … » | banc probable (témoin périmé) |
| p046-dokumente-schirm-browser | ① ✎ + nouvelle Ablauffrist : pas « noch nicht kontrolliert » | app |
| p047-team-schirm | ① Schwarzes Brett : attente de 30 s (barre repliée) | banc probable |
| p057-lohn-kommunikation | témoin ① : Team › Postfach ne porte pas le message (undefined) | banc probable (rail replié ?) |
| p021-cockpit-zahlen (réécrit, Chromium dans vitest, @1b8a02e6f6) | « Schichten Woche » du Cockpit undefined ≠ 7 | app → M2.fautes-app (tête donnée) |

- **Non lancés (« harnais à réécrire ») :** p011 et p081 mettent /opt/pw-browsers/chromium (complet) AVANT CHROME_PATH.
