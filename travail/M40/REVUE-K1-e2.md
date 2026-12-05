# REVUE K1 — M13 e2-stammdaten (m13/e2-stammdaten-1205)

- **SHA relu : `8b21440612`** (= e3873c04c0 + 9e933f73e0 réépinglage + merge de la prod 8de73ed3ef ; 2 commits M13). Demande : inbox/M10/20261205T154006Z-M3-K1-relecture-e2.md ; rapport : inbox/M3/20261205T1545Z-M13-e2-pret.md.
- Relectrice indépendante K1 : n'a écrit ni le banc ni le réépinglage. Rien corrigé, rien poussé sur la branche relue.

## Verdict : **GO**

## Constats
**K1-e2-1 (OK) — preuve 137 A et périmètre.** La tête contient 8de73ed3ef (prod du journal ; 102200 est une migration seule, sans effet sur ce banc de front). Diff contre 8de73ed3ef : **un seul fichier**, `src/__tests__/t36/fixtures/stammdaten-e2.json`, 8 lignes (4 entrées sur 8 : master-voll, master-leer, master-demo, master-ziel). qm, lohn, einsatzleiter, buero inchangés. Aucun code, aucun banc, aucune assertion touchée ; roles.js, App.jsx, styles.js, AuthGate.jsx, lohn.js inchangés contre la prod.

**K1-e2-2 (OK) — bissection.** Rejouée par K1 (banc e2 seul, UTC) : **b0470d0c47** (parent de 355149a889) avec la fixture d'alors → **vert 8/8** ; **355149a889** (M12, 04.12, « lnb voit Projekte ») → **rouge 4/8** (les 4 master). 355149a889 est donc bien la première tête rouge sur cette lignée ; son seul changement de code est `roles.js` l.356 (« projekte » ajouté à la liste de lnb).

**K1-e2-3 (OK) — un seul écart, voulu.** HTML de la base (b0470d0c47, extrait par K1 avec une fixture factice locale, jamais commitée) contre HTML de la tête (8b21440612, fixture de 8de73ed3ef) : préfixe et suffixe communs, **seul écart = ajout de « LN-Management, »** dans « Auch: Administrator, Geschäftsführung, Statistiker, **LN-Management,** Projektmanager, Qualitätsmanagement » (Projekte & Nachträge), **identique dans les 4 vues master** ; rien de retiré. « LN-Management » est `DROLE_LABEL.lnb`. Les sha de la nouvelle fixture = sha256 du HTML de la tête, à l'octet, pour les 4 vues (les « laenge » comptent en unités UTF-16 côté JS : +6 par rapport au décompte Python, à cause des emoji, même écart sur la base — cohérent). Les 4 autres vues gardent leur sha (banc vert).

**K1-e2-4 (OK) — conforme à la décision de la propriétaire, aucun droit nouveau.** La ligne « Auch: » liste les rôles qui VOIENT la vue ; elle reflète roles.js tel qu'il est en prod depuis la pose de 355149a889 (avec 20261204400000). Le lot ne change pas roles.js. Banc lnb-projekte-1204 (liste, atterrissage « ln » inchangé, aucun droit d'écrire) : **5/5 UTC, 5/5 Berlin** sur la tête.

**K1-e2-5 (OK) — mode de réépinglage.** `T36_FIXTURE=schreiben` est le mode prévu par le banc ; l'en-tête du banc dit « à ne faire QUE sur la base » : ici le changement de DOM vient d'un lot relu et posé (décision propriétaire), pas du déplacement que E2 surveille ; le commit 9e933f73e0 l'explique. Remarque (sans effet) : pour la traçabilité, un réépinglage de ce type gagnerait à citer le sha du lot cause dans le commentaire du banc ; le commit le fait déjà.

## Bancs K1 sur 8b21440612 (`--maxWorkers=1`, UTC PUIS Europe/Berlin)
- e2-stammdaten-gleiches-dom : **8/8 UTC, 8/8 Berlin** (avec la fixture de 8de73ed3ef : 4/8, attendu).
- src/__tests__/t36/ entier : **11 fichiers, 52/52 UTC ; 52/52 Berlin**.
- lot-f-lesen-1111/dokumente-seit-pglite, seul : **7/7 UTC, 7/7 Berlin** (le rouge de charge annoncé par M13 ne se reproduit pas seul).
- lnb-projekte-1204 : 5/5 UTC, 5/5 Berlin.
- Pas de build : fixture de banc seule, aucun fichier de front.
