# État session C — plan 1217 (reprise sans lire la fenêtre)

Dépôt josan-app. Coordination : session_01XpNVG6GcYKFZtTFzbKcbPz (« @parent »).
Règles : 1 lot = 1 branche `reprise/c<n>-<nom>-1217`. Commit avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites seulement. Puis push, vérification `ls-remote` = local, et message « C LOT n PRÊT <branche> <sha> » avec les résultats UTC et Berlin et le build.
Interdits :
- sous-agent, autre session ;
- toucher à la paie, la lire ou l'importer (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js) ;
- ajouter une ligne à App.jsx, à AssistentFrage.jsx ou à un fichier épinglé (les gardes lisent les fichiers par numéro de ligne : modifier sur place, ou créer un fichier) ;
- stash, --no-verify, force-push, PR.
Toute nouveauté passe sous une clé AUS. Build ≤ 140 assets avec de fausses variables VITE_SUPABASE_* (y compris _PRODUKTION et _STAGING). Vitest avec --maxWorkers ≤ 2.

## Lots faits (tous poussés, ls-remote = local)
| Lot | Branche | SHA | Note |
|---|---|---|---|
| C16 | reprise/c16-rouges-1217 | 70a16a40c5 | rouges |
| C17 | reprise/c17-manifest-1217 | 4614e658fd | manifest prod de référence, actes ①② |
| C18 | — | — | pas de branche C (non attribué à C) |
| C19 | reprise/c19-sperre-1217 | c37e2d6370 | event trigger sperre_folgt, clé sicherheit:sperre_folgt_1217, acte ③ |
| C20 | reprise/c20-rechte-rouges-1217 | f5476b71b8 | revoke signale_v2_*, tests t2k et planspiel autorisés |
| C21 | reprise/c21-h4-1217 | f58652686a | rpc par défaut de vernetzung/leser |
| C22 | reprise/c22-gardes-1217 | cef7795ff9 | fichiers épinglés restaurés, zwillingStand microtâche |
| C23 | reprise/c23-gardes-1217 | 2ec5962336 | _paieCode, b6bis, design.klassen |
| C25 | reprise/c25-hotfix-antraege-css-1217 | 19ae0bb022 | hotfix CSS Anträge, clé hotfix:antraege_css_1217 — EN PROD, clé allumée (pose h) |
| C24a | reprise/c24-garde-f-1217 | 8456f7bac7 | ETAT-CIBLE +13 gardes, t12 vert |
Chaque lot a sa note dans docs/plan-1217/C<n>.md (C25 : voir ci-dessous).

## C25 — TERMINÉ, poussé, « C LOT 25 PRÊT » envoyé
- Base f911167e91, commit 19ae0bb022. Rien de non commité.
- Fichiers :
  - src/modules/ma-einreichen/ma-c2-1217.css (nouveau ; tous les sélecteurs exigent `[data-hotfix1217="an"]`) ;
  - MaC2EinreichenBlatt.jsx (2 lignes modifiées sur place : import, et attribut `data-hotfix1217` posé seulement si la clé est AN) ;
  - __tests__/c25-antraege-css-chromium.test.jsx (6 cas) ;
  - docs/schalter/hotfix-antraege-css-1217.md ;
  - schalterManifest.json et fichenIndex.json, régénérés par script.
- Captures (Playwright, dsf 1), AN et AUS à 390 et 650 : faites et vérifiées.
  - AN 390 : 2×2, tuiles de même hauteur, titres entiers, destinataire Krank coupé par « … », en-tête pleine largeur.
  - AN 650 : idem, titres sur une ligne.
  - AUS : identique à l'avant.
- Tests : c25 6/6 en UTC et Berlin ; bancs voisins 0 FAIL ; build rc=0, 139 assets.
- La clé est à allumer en prod par le coordinateur.

## C24a — TERMINÉ, poussé (8456f7bac7, ls-remote = local), rapport « C LOT 24a PRÊT » à envoyer juste après cet état
- Branche reprise/c24-garde-f-1217 = f911167e91 + merge de origin/reprise/pose-1217-h @ a96a7dd067 + commit 8456f7bac7.
- docs/schalter/ETAT-CIBLE.json : +13 entrées read_from (fix ×6, hotfix ×3, sicherheit ×4), prod "an" (lu en prod le 17.12, SELECT en lecture seule), staging null (= monde neuf, ce que t12 compare). Pas de script de génération. Note : docs/plan-1217/C24.md.
- Tests : t12, porte-rendu et netz-emoji-einheit 55/55 en UTC et Berlin ; build rc=0, 139 assets.

## C24 — suite complète : À RELANCER sur 8456f7bac7
- La première suite (sur f911167e91) a été ARRÊTÉE avant la fin de la tranche UTC 1/4, pour fusionner pose-h. Aucune tranche n'est faite, aucun rouge n'est connu en dehors du t12, corrigé.
- Méthode (11 141 fichiers de test) : `scratchpad/c24/run.sh` lance les 4 tranches `--shard=i/4` avec `--maxWorkers=2` et le reporter JSON (`<TZ>-<i>.json`), à la suite, d'abord en UTC puis en Berlin.
- Pour une session neuve (le scratchpad n'est pas conservé) : recréer cette boucle, puis lister les tests en échec du JSON (`testResults[].assertionResults[].status=="failed"`). Rejouer chaque rouge SEUL avant de le corriger : gewohnheit-ruhig et hotfix-wochenplan « manifeste » sont des courses connues.
- Fichiers non commités : aucun.

### Avancement C24 (automatique)
```
aucune tranche terminée (suite à relancer ou tranche UTC 1/4 en cours)
```

## Prochaines étapes
1. Envoyer C LOT 24a PRÊT ; relancer les 4 tranches C24 (UTC puis Berlin) sur 8456f7bac7, rejouer chaque rouge seul, corriger ceux hors paie et hors App.jsx, commit et push sur reprise/c24-garde-f-1217, rapport au coordinateur.
Blocages : aucun.

_Mis à jour : 2026-12-17T12:26:19Z UTC — 13:26 Berlin_
