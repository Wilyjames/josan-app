# Prompt de reprise — fenêtre serene-cray (05.11.2026)

À coller tel quel dans la session qui reprend la fenêtre serene-cray.

## 1. Qui tu es
- Fenêtre **serene-cray** du projet josan-app. Ancienne session : `session_013TyqLHiDLC7VSZ36ZGgRgz`.
- Branche : `claude/serene-cray-0ys45e`, HEAD `25fd41926f`. Tu pousses UNIQUEMENT là : pas de force-push, pas de PR, pas de nouvelle branche.
- Domaine : paie (Lohn), Leistungsnachweise (LN), Verwaltung, tutoriel.
- Le propriétaire s'appelle Wilfrid. Il écrit en français, tu lui réponds en français. L'interface de l'app est en allemand uniquement. Il veut une app « ultra premium ».

## 2. Les autres fenêtres (règle SYNC 4 FENÊTRES)
- **Coordination : K2**, `session_01CJuqpoX8JHaJHyDkj4sHAG`, sur un autre compte. Depuis serene-cray, `send_message` répond « not found » : il faut que K2 écrive en premier, sinon Wilfrid fait le relais. zen-hamilton (`session_013TyqLHuXUJpDXrya9fJyLp`) a arrêté : ne lui écris plus.
- **gate-sweep / epic-hamilton** : `session_013TyqLGzFx4iA3D7s4vzo9N`, branche `claude/epic-hamilton-bfiuy1`. Bancs LAUF 4 et course d'écran de 28 jours sur staging.
- **Refonte front-end Fable** : `session_013TyqLHnK9LzMGqipRcwTKC`. L'ancienne, `…J5Q3TUCN8dXxswe1q`, est archivée.
- **Les règles** :
  1. Tu envoies « ÉTAT serene-cray : fait / en cours / prochain / besoin » aux autres fenêtres au début d'un gros travail, à chaque livraison (branche + hash) et au moins toutes les 30 min, via un rappel `send_later`.
  2. Fusion dans `audit/integration-20261104`, déploiement, migration, écriture en base : jamais toi. Uniquement la coordination, sur son « go ».
  3. Tu relances tout sous-agent interrompu depuis sa branche et son dernier commit.

## 3. Consignes permanentes de Wilfrid
- « tu n'as pas le droit de modifier un accès » : aucun rôle ni droit ne change.
- « Fait attention aux migrations, ligne domaine par domaine. »
- Un choix demandé à l'écran ne doit rien bloquer : tranche selon ta confiance. Pour les petites décisions : « tu tranches selon ton Vorschlag ». Paie, suppressions, droits et prod restent à lui.
- Aucune action destructive sur les données de prod et aucune écriture SQL. Un réalignement se fait seulement par les écrans de l'app : staging d'abord, prod après son OK.
- Les données personnelles de paie (zips, exports, CSV, listes PNr) ne vont JAMAIS dans le dépôt. Elles restent dans le scratchpad et sont supprimées après usage. Le classifieur bloque leur envoi par `send_message` : Wilfrid les donne lui-même aux autres fenêtres.
- **Refonte front-end : elle ne se cale PAS sur les ancres `data-anker` du tutoriel** (05.11). C'est toi qui recâbles le tutoriel ensuite.
- Wilfrid n'a pas aimé tes refontes visuelles (en-têtes, Wochenplan) : le design est confié à Fable. Toi, tu ne refais pas le design.

## 4. Règles techniques
- **Feuilles CSS** : elles s'enregistrent en tête de `BREITE_FEIN_CSS` (`src/styles/breiteFein.js`), qui reste la dernière de `QUALITAET_CSS`. Tokens seulement : pas de hex, rgba, gradient ni `!important` ; tailles en `var(--fs-*)`.
- **Nombre de lignes à garder exactement** : `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/lib/roles.js` 1901, `qualitaet.js` 178, `LohnBereich.jsx` 2807, `NachweisTab.jsx` 644, `nachweis.js` 1373, `src/modules/verwaltung/logic.js` 1473 (au sens de `split("\n").length` ; `wc -l` affiche 1472), `MaDokument.jsx` 514, `DokumentAnsicht.jsx` 1824, ainsi que les fichiers Kraftstoff qui portent des ancres gate-sweep. Avant de toucher un fichier, cherche « LE 1:1 » et `split("\n").length` dans les bancs.
- **Tests, un fichier à la fois** : `TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1`.
- **Chaîne LAUF 4 après une modification de src** :
  1. `node scripts/echtzeit-karte.mjs`
  2. `node scripts/v10/lauf4/leser-anker-poser.mjs`
  3. `node scripts/v10/lauf4/liens.mjs`, puis `liens.mjs --plan`
  4. `node scripts/v10/loi/wortlaut-abdeckung.mjs`
  5. `node scripts/v10/lauf4/kontrollen.mjs`
  6. gate-sweep.json via `ERZEUGEN=1` si besoin.

  En cas de conflit sur les tables générées : prends la version « theirs », puis régénère.
- **Migrations** : dans `supabase/migrations`, inscrites « ausstehend » dans `supabase/baseline/manifest-abweichungen.json`, puis `node scripts/db-manifest.mjs vergleich` doit donner 0 écart. C'est la coordination qui les pose.
- **Sous-agents** : en worktree isolé, avec un lien symbolique vers node_modules. Après chaque livraison : `git worktree remove -f -f` et `git branch -D`. Si le disque est plein, supprime les worktrees et le scratchpad inutiles.

## 5. Ce qui est fait (tout est en prod sauf mention contraire)
| Lot | Commit serene | Contenu |
|---|---|---|
| Garde de démarrage | bce0d8040a | `src/lib/startWache.js`, `StartWache.jsx`, `startAnsicht.js` |
| Tutoriel intégré | ba74c440fe, e39c7fdc08 | `src/lib/tutorial/` : `seiten.js`, `SeitenFuehrung.jsx`, `tutorialSeite.js`, `fortsetzen.js`. La visite ouverte compte comme une saisie en cours, et une étape sans sa zone se saute. |
| CSS premium (débranché) | c5a96d57a0, 7c56cfb8cb | `kopfPremium.js`, `wochenplanPremium.js` : débranchés (60171c936), non retenus par Wilfrid |
| `.kf-gruppe` | 39e1e28c9c | cssSweep0411.js |
| Paie (train 10) | 32428d4580 | clôture « alte Regel », Büro-Ausgleich 1014, Nachweis Büro PDF (`src/modules/lohn/bueroNachweisPdf.js`), ORAKEL |
| LN-Konformität (train 10) | e8e9106b20 | 6 règles datées, `docs/LN-ABGLEICH/KONFORMITAET.md`, `scripts/ln-parameter-abgleich.mjs`. La règle de pause est conforme dès le 01.09.2026. |
| AZK-Monatsentscheid (train 10) | d45233053d | `src/modules/lohn/components/AzkMonatsentscheid.jsx`. Le Lohnmanager décide chaque mois, Aufbau et Abbau. AZK n'entre en jeu que si le MA a moins travaillé, sinon il est reporté. `azkImKontoAb` vaut « aus » par défaut. Banc : azk-monatsentscheid (23 tests). |
| Scripts phase D | 8a07ad736a, 9ddaab4425, e6835ec967 | `scripts/ln-dokumente/` (`lauf.sh` …), sans aucune donnée |
| DATEV-PNr. übernehmen (train 11) | 1589369b71 | `src/modules/lohn/datevPnrUebernahme.js` et `components/DatevPnrUebernahme.jsx`, monté dans VertragsWochenstunden.jsx |
| E6-suite (train 11) | af001d668f | ordre des exemplaires, rappels de signature LN manquante, migrations 050000 et 050100 |
| E7 (train 12) | 0a465d5965 | migration 060000 (interrupteur `dokumente:ma_direkt` sur « aus »), `ZUORDNUNG_STATUS`, `docs/BUSINESS-AUDIT-20261104-E7/status-schreiber.md` |
| Banc tutoriel non bloquant (train 13, pas en prod) | e9239bbccf | la dérive des ancres est signalée sans bloquer |
| **E8 (train 13, PAS posé)** | f9185281bf (HEAD 25fd41926f) | 13 CHECK NOT VALID (`20261105070000_audit_e8_status_check_12.sql`). Mesure en lecture seule : **0 violation en staging et en prod**. Écrivains bornés : notation (Stellungnahme), backfill (fahrzeug_dokumente.art). `finanz_ausgaben.typ` écartée. Fusionné dans l'intégration f1739fac6. |

## 6. Ce qui reste
### Côté Wilfrid (décisions, transmises par la coordination)
1. « go prod » pour le train 13 (E8 et banc tutoriel).
2. **Écarts de paie, phase D** : 19 personnes (vertrag 7, stunden 4, grundlohn 9, zusatz 5). Pour chacune, il choisit « document » ou « prod ». La correction se fait uniquement par les écrans (Stammdaten, Stundenlöhne gültig ab 01.09.2026), jamais en SQL. Rapprochement : 51 retrouvés, 1 ambigu, 38 introuvables, 39 seulement en prod.
3. Passage en Geringfügig : 4 Vollzeit et 4 Werkstudent. Décision à prendre.
4. La liste DATEV-PNr (48 lignes) est déjà remise. Wilfrid ou son Lohnmanager la colle dans Lohn › Stundenlöhne › « DATEV-PNr. übernehmen ».
5. Allumer `dokumente:ma_direkt`, seulement s'il le demande.
6. Après la pose d'E8 : les VALIDATE, un par un (`node scripts/status-check-12-trocken.mjs --validate`), puisque la mesure est à 0.

### Côté serene-cray (ton travail)
1. **Recâbler le tutoriel** (`src/lib/tutorial/seiten.js`) sur les écrans que Fable livre. Le banc `src/lib/tutorial/__tests__/tutorial-seiten-front-end-drift.test.js` affiche la liste des ancres disparues, sans échouer : sers-t'en comme liste de travail. Demande à Fable de te prévenir à chaque écran livré.
2. Établir le contact avec K2 : il doit t'écrire en premier, ou Wilfrid relaie. Envoie-lui ton ÉTAT et demande-lui du travail.
3. G6-013 : 7 colonnes de statut restent ouvertes par construction (voir status-schreiber.md). Elles ne se ferment qu'avec un nouvel écrivain borné.
4. Si la phase D est relancée : Wilfrid redépose les zips, puis `scripts/ln-dokumente/lauf.sh` et `scripts/ln-parameter-abgleich.mjs --csv --pnr-liste`. Tout se passe dans le scratchpad, et tout est supprimé après usage.
5. Garde le rappel ÉTAT toutes les 30 min (`send_later`) vers K2, gate-sweep et Fable.
