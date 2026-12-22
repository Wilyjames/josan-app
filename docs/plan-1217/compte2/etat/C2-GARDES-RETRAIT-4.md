# État C2-GARDES-RETRAIT-4 — 22.12.2026

## 1. Identité
- Nom : C2-GARDES-RETRAIT-4 ; session session_013TyqLF4yQyoQm4kyU5JeBZ ; parent COORD2 (session_013TyqLHrk3FbtwnUwvU93ET, « @parent »).
- Mission (vague 1) : remise compte2/REMISE-GARDES-2.md, suite : points 1, 3, 4, 7 ; point 8 suite (niveau4, selbst, pupitre Planspiel) ;
  point 9 suite (filtres PAIE_NAME, scripts morts, pglite-ausschluss) ; bancs de garde (garde-p015, pilot-1218, verw-c-sondes,
  oublis, voreinstellung-1219) ; gate-sweep démonté d'un bloc + LIENS refaits ; puis m3-lohn-audit-fix-1208 et _kasten-ohne-paie/garde-statique.
- Mission (vague 2, ordre 03:18Z) : compte2/REMISE-GARDES-4.md dans l'ordre : (1) ~300 bancs à filtre PAIE_NAME ; (2) instantanés
  de paie fichenIndex/schalterManifest ; (3) points 2 et 5 de GARDES-2 ; (4) pglite-ausschluss. Petits paquets PRÊT.
- Ordres suivants : q11 (rouge cycles-scenes de h89) ; hint-orange/aud-d10 : lister les vrais défauts de paie et les corriger
  sous clé AUS (05:22Z) ; état poussé toutes les 10 min avec ces 7 rubriques.
- Règles : changement visible = clé AUS + fiche ; jamais la vraie base, jamais de vrai nom ni montant ; pas de git add -A, stash,
  --no-verify, force-push, PR, rebase ; commits COMPTE2 ; rien posé soi-même.
- Base de travail : h89 reprise/c2-hotfix-h89-1221 @ 96f4924f75.

## 2. STATUT
EN COURS (07:57Z) — q13 PRÊT ; (4) pglite/serveur-ausschluss : lots de bancs en cours.

## 3. PASSÉ
### Vague 1 (tout CONTROLE-OK, lignes PRÊT dans compte2/PRETS.md)
| branche | sha | contenu |
|---|---|---|
| c2/gardes-retrait4-p1-1221 | 017f4ec314 | pilot-1218 sans contre-épreuve paie, oublis sans surveillant, 39 bancs v2 sans __ohnePaie |
| c2/gardes-retrait4-p2-1221 | 6103c51636 | gate-sweep sans gardeFs, gesperrt.json/script/banc supprimés, liens.test sans istPaie, LIENS refaits |
| c2/gardes-retrait4-p3-1221 | d4cfd13a58 | montages-fremd démonté (point 3) |
| c2/gardes-retrait4-p4-1221 | 853836f1ad | 20 bancs : numéros de ligne → motif (point 4) |
| c2/gardes-retrait4-p5-1221 | f24b5977f2 | reinheit ne refuse plus rien (point 1) |
| c2/gardes-retrait4-p6-1221 | a063a61eee | point 8 suite sous fix:autonomie_ohne_deckel_1221 (AUS, clé existante, fiche complétée) |
| c2/gardes-retrait4-p7-1221 | b2371aecff | scripts morts : bank-wache, paie-garde.wache/vite/hooks, natif-ausschluss ; session-start.sh |
| c2/gardes-retrait4-p8-1221 | 80ca1a8595 | m3-lohn-audit-fix-1208 (arête Zufuhr V2 nommée), garde-statique supprimé |
| bus | — | compte3/outils-c3/verif-pret.sh : PROD lue dans PROD-SHA (point 7) |
Les 8 se fusionnent sans conflit deux à deux et sur la prod h84 (9be3292e52). Aucune migration, aucune clé neuve.
Voisins : arbre union h80+p1…p6 contre h80, 13 387 tests UTC et Berlin : 0 échec nouveau.

### Vague 2 (base h88 puis h89 ; tout CONTROLE-OK, PRÊT dans compte2/PRETS.md)
| paquet | sha | contenu |
|---|---|---|
| q1, q2 | — | en prod (h88) |
| q3 | b5aa3068fe | 55 bancs : filtres paie locaux neutres, pathspecs vidés, 20 contre-épreuves retirées (h89) |
| q4 | 2daa51b619 | point 2 : fichenIndex/schalterManifest lisent tout, .gesperrt.json + scripts sperre-erneuern supprimés (h89) |
| q5 | 7a2b18b81d | 8 bancs mixtes (einstellen-b, faisable, lernen, gedaechtnis, info-wert, ln-ruecklauf, r30-r33, team-unterkunft) (h89) |
| q6 | c719537d5d | _paieHorsScene, _buendelnBouchon, cssverdict, c2-paquet, _chromium-serie, _szeneWoche ; setup-paie-wache supprimé (→ h90). ATTENTION : son morceau r58 entre en conflit avec la correction r58 de COORD2 dans h89 → le laisser tomber |
| q7 | db76f3c2d7 | scripts/lib/paie-pfad.mjs neutre ; LAUF 4 code-anker/kontrollen/basis-tabelle/leser-anker sans paie |
| q8 | 4bcf1013fa | 17 bancs : pathspecs, prédicats locaux, contre-épreuves (→ h90) |
| q9 | 486786db18 | point 2 (modi-echt, meine-schritte-v2, besoin-i120) + point 5 (35 its Planspiel sans attentes de style) |
| q10 | 37c0553b04 | vite-config-fermeture supprimé ; fermeture.mjs istPaieName neutre |
| q11 | 96f4924f75 | cycles-scenes-1219 : SCC de 12 nommé, portes, pas de risque d'ordre d'init (dans h89) |
| q12 | 9c97721598 | post-pose, k436, ohne-marke, schalter-reinheit, bancGarde, sicht-1218, rollen-recht (base h89) |
| q13 | be9f1dc698 | hint-orange et aud-d10 lisent la paie (base h89) |
Décisions :
- Code d'app qui cache la paie (vie privée : un MA ne voit pas les salaires ; champs sensibles hors ligne ; Planspiel) = règle produit, gardé.
- hint-orange / aud-d10 (ordre 05:22Z) : relevé fait. AUCUN vrai défaut dans la paie : les 2 seuls type=number sont des Lohnart
  step="1" (LohnBereich.jsx:2536, legacy/App.jsx:16060), entiers ; les 3 « hint warn » sont des commentaires d'historique
  (AbwesenheitenView.jsx:180, UrlaubArbeitHinweis.jsx:28, LohnabzuegeTab.jsx:473). Donc pas de paquet app ni de clé AUS : q13 ouvre les bancs.
- garde-p015 et verw-c-sondes : gardes Supabase/réseau (règle gardée), pas la paie → non touchés.
- Bancs qui importent des prédicats d'app (signale.js, hotfixTexte1214, zwilling.js) = règles produit, gardés.

## 4. EN CE MOMENT (06:39Z)
- Worktree b86 (base h86) : outils/aus-lauf.sh UTC (tâche de fond) lance 14 lots de 150 bancs avec vite.aus-tmp.config.js
  (les deux exclusions retirées) ; résultats dans scratchpad/aus/lot-NN-UTC.json.
- EN COURS (06:39Z) : 2 057 bancs hors suite, lots de 150 sur h86 sans les deux exclusions : 4/14 faits en UTC
  (581/600 fichiers verts jusqu'ici ; puis Berlin) ; ne rentreront que les verts, les rouges resteront nommés.
- Aucun fichier non commité dans les worktrees de paquets.

## 5. PROCHAINES ÉTAPES
1. Finir les lots UTC, puis Berlin (aus-lauf.sh Europe/Berlin).
2. Paquet q14 : vite.config.js sans les deux exclusions ; listes pglite/serveur-ausschluss régénérées pour ne garder que
   les rouges, chacun nommé avec sa raison ; voisins UTC/Berlin ; lot_fini ; PRÊT.
3. Petits restes (ci-dessous).

## 6. RESTE
- (4) pglite-ausschluss (1 693 bancs) + serveur-ausschluss (427), nés de la garde de paie.
- Rouges connus du lot 00 : audit-selbst-1219/audit-selbst-pglite, selbst-d124-ordre-pglite (à analyser).
- liens.mjs paieTore/istPaie (nettoyage cosmétique) ; hors-service-1219 (scripts css-feinschliff rendus inertes) ;
  _schluessel.js (c2-vsk) ausgeschlossen/istPaie.

## 7. COMMENT REPRENDRE
- Paquet : `git worktree add <d> -b c2/gardes-retrait4-qN-1222 origin/reprise/c2-hotfix-h89-1221` ; `ln -s /home/user/josan-app/node_modules <d>/node_modules`.
- Voisins : vitest --reporter=json sur la base et la branche, en TZ=UTC et TZ=Europe/Berlin ; comparer « fichier > test ».
- Générés : node scripts/serveur-ausschluss-1219.mjs --pruefen, pglite-ausschluss-1219.mjs --pruefen (DÉRIVE déjà sur la base :
  même dérive = OK), messung-schalter-manifest.mjs --pruefen.
- Fusions : `git merge-tree --write-tree --name-only HEAD origin/<autre>` contre h89 et q6…q13.
- Contrôle : `python3 docs/plan-1217/controle/lot_fini.py <branche> <sha11> COORD2 C2` → CONTROLE-OK ; ligne PRÊT dans compte2/PRETS.md ; send_message @parent.
- (4) : config temporaire = vite.config.js sans les lignes qui lisent scripts/pglite-ausschluss-1219.json et scripts/serveur-ausschluss-1219.json ;
  lots de 150 ; un lot dépasse parfois 10 min → tâche de fond. Relancer saute les lots finis.
- Pièges : disque limité (supprimer les worktrees finis) ; lernen-1219 a besoin de maxBuffer ; liens ④ et banc-spielen rougissent
  sous charge (verts seuls) ; pupitre-probe-1218 ① épingle le nombre de lignes de PultRegler ; LIENS-PLAN à relancer après fusion.
