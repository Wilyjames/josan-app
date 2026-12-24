# COORD2 · mise en ligne · reprise dans l'autre compte · 24.12.2026, 10:06

Je suis le seul à poser (test puis production). J'ai tout arrêté sur ordre du Chef, 10:01 à 10:03. À lire avec `COORD4.md` (même dossier) et `../passation-coord2/` (ordres, méthode, accès).

## Production maintenant
- La tête exacte est écrite en bas de `prets/FILE-LOTS-1224.md`, « Posés ». Dernière prouvée au moment d'écrire : **h176, 2cb1d990d49** (paie d7450a53be7, clés éteintes). **h168, 5d337c8940a** (Fuhrpark, bouton à sa place du 22.12.) était en test et devait suivre : voir la dernière ligne « Posés ». La nouvelle base est la plus récente des deux, prouvée par `curl https://josan-cockpit.de` et l'étiquette Worker, jamais supposée.
- Branches : chaque pose est poussée sur `c2/<lot>-1224`.
- Clés éteintes ce matin, à laisser éteintes : `css:info_unten_1223`, `seite:ein_block_1224`, `planung:kasten_fluss_1121`, `ma:platz_1223`, `ressourcen:platz_1223`.
- En TEST seulement, allumées à 09:58 : `zeitbefund:abrechnung_trotz_abwesenheit_1224` et `zeitbefund:abrechnung_folgt_schicht_1224`. En production : éteintes jusqu'aux trois « bon » (A6, ABNAHME-2, Z5), puis ensemble.

## La file, prête
`outils-coord2/lots/reihe.txt`, dans l'ordre, `sha|lot|phrase`, `#` = retenu. Tout est réuni à blanc et les conflits sont réglés (branches `coord2/…`) ; dernière réunion entière : `coord2/probe-reihe-0953`, la tête `d9b351047a9` se bâtit (Z5).
Retenus :
- h115 CSS-BUERO, h132 Wochenplan (44058a2ead1, réuni avec h115 : poser h115 avant), h180 Heute, h135 Stammdaten : seulement après la vérification avec le bon « avant » (`controle/CLES-AVANT-1222-CORRIGE.tsv`).
- h163 (488ada20abf) : ne pas poser tel quel. h119 (e35d3479aac) : attend le sha de Z1. h131 : remplacé par 8593747c503 de S5 avec le Kompass de Z0. h138 : attend la tête refaite de CSS-BUERO, elle passe devant.
- h113 : ne plus poser. h114 : déjà contenu, sera « nichts Neues ».
Avec un geste en plus :
- **h127** : poser la migration 20261224003100 en production juste avant (déjà en test).
- **h135** : clé `stammdaten:wie_vorher_1224` = an, test puis production.
- **h167** : clé `fix:urlaub_nachholen_1224` = an, test puis production.
- h182 (285419308ed) d'abord ; clés de paie comme dit plus haut.

## Refaire le poste
1. Dossier de travail `S`, trois worktrees de `Wilyjames/josan-app` : `$S/wt-h94`, `$S/wt-hotma` (poses), `$S/wt-lot` (réunions), `node_modules` lié au dépôt principal ; `$S/bus` = worktree de `reprise/plan-1217`.
2. Copier `outils-coord2/*.sh` dans `$S/prod/`, `lots/` dans `$S/prod/lots/`, `pruef/` dans `$S/pruef/` ; `migs-reihe.sh` dans `$S/prod/srv/`. Remplacer dans tous l'ancien chemin `/tmp/claude-0/s/500686123543/scratchpad` par le nouveau.
3. Accès : `../passation-coord2/06-ACCES.md` et `11-ACCES-PROUVES.md`. Jamais une valeur dans le chat, le bus ou un commit.
4. Lancer : `bash $S/prod/lots-band3.sh <sha en production> 0`, en arrière-plan, délai 2 h. Une pose = un lot, test puis production, environ 6 minutes. Bon seulement si « ALLES DA », « smoke 4 + 4 », « STARTET SAUBER ». `lots/band.txt` = le journal.
5. Lots neufs : `probe.sh <base>` réunit toute la file à blanc et dit les conflits. `merge1.sh` refait seul les fichiers calculés. Ne pas changer `lots-band3.sh` pendant qu'il tourne.
6. Si `api.supabase.com` répond 502 : ce n'est ni l'app ni la base ; `sql.sh` et `pose.sh` réessaient.
7. Ne pas lancer la suite entière d'essais sur la machine qui pose : elle fait croire que l'app ne démarre pas.

## Lu en production aujourd'hui, nombres seulement
- Offenbach, 14.12. : Mühlberg 5 personnes, Kaiserlei 7, Ledermuseum 11, aucune sans heure au Wochenplan. Les LN datent du 11.12. ; « 00: 00 - 08:00 » (espace) se lit depuis `hotfix:uhrzeit_lesen_1215`. Heures à reprendre : Kaiserlei et Ledermuseum 00:00–08:00, Mühlberg 00:00–10:00 et Funktionscode 275. Kaiserlei : 6 lignes au LN, 7 personnes au plan.
- Paie : 724 jours, 0 personne changée par les clés ; 0 décompte existant, donc 0 perdu ; congés : 17 personnes, 0 écart ; Kraftstoff : 2 personnes avec plusieurs trajets, 0 écart ; 0 nom porté par deux personnes actives.
- Lexoffice : 15 en attente, 5 envoyés (le dernier le 08.12.), 12 déjà là-bas. L'envoi reste un geste humain. « An Lexoffice senden » vu à l'écran à 1440 et 360.

## Réponses attendues du Chef
1. Lieferant dans Lexoffice : nom du Mitarbeiter (mon conseil, avec l'étiquette corrigée) ou de la Tankstelle ?
2. Migration 20261224003200 (cloche, contenu médical) : ne pas poser sans son mot.

## Jamais
Migrations 20261223150700, 520400, 540100, 540200, 550000, 637000, 664000, 674000, 684000 ; 20261224000100, 001300, 001700, 001800. Retour à la version Cloudflare ad019fdc. `lohn:austritt_abwesenheit_1223` sans `lohn:nach_austritt_unbezahlt_1223`. 91dc750c0a2, 5a2db27fc63, bbe13972203, f3540e01d61, 308c2b829d3.

## Dernière minute, 10:08 (plus neuf que tout ce qui est au-dessus)
- Production = h176, 2cb1d990d49. h168 (5d337c8940a) : test vert, production REFUSÉE à 10:06 par Cloudflare (code 971, trop de demandes). Rien n'a changé en production. À poser en premier. Entre deux poses, si 971 : attendre le temps indiqué, pas de `wrangler` pour regarder.
- h180 (740abb6dc00) et h119 (e35d3479aac, remplacé par e312c99f89b, 6 essais rouges à comparer) : retenus. h163 (488ada20abf) : retenu. h138 = 155e0d809b7 + 2caac606744, essais à faire.
- Clés de paie du décompte : avec `lohn:krank_tag_antwort_1224` ou après, jamais avant.
- h147 (c457ba53f02, Z3) : retenu, PAS vert ; 11 fichiers rouges à comparer, parties 7 et 8 pas jouées. a2b0fcc6d09 : ne pas poser. Voir Z3.md.
