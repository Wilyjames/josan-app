# C2-SEUL-FICHES-RESTE (lot interne I125, compte 2) — le reste des fiches au format §2bis

Écrit le 19.12.2026 sur `reprise/c2-seul-fiches-reste-1219`. Base : tête de `reprise/pose-1218-n-essai` @5b7489ad20. Suite d'I110 (`ANNEXE-PROFILS-C.md`, `reprise/c2-annexe-profils-1219` @c225985c2e).

**Format §2bis** :
- **Profil** en allemand ;
- **Empfehlung: an** ;
- **Rückweg** : il dit « app identique » et ce qui reste en base ;
- « Lohn/Projekte : manuell, auf Wunsch des Chefs » ;
- valeurs par défaut sourcées.

Les ajouts vont **en fin de fiche**, hors des 12 lignes de tête lues par `kopfSchluessel`. Aucun code n'est touché ni supprimé.

## Sur la branche (fiches du compte 2) — 3 fiches

Sur cette tête, `pruefen.test.js` ne bute plus sur `concept-v2-bestaetigung-verantwortlich-1219.md` : elle est déjà sans manque. Il bute sur **13 fiches `-1219`**.

Trois d'entre elles ont été créées par COMPTE2. Elles sont corrigées directement :

| Fiche | Manques | Correction |
|-------|---------|------------|
| `concept-v2-audit-12-1219.md` | Rückweg : app identique, ce qui reste en base | Rückweg : « (app identique) ; rien n'est écrit, aucune donnée ne reste en base » |
| `concept-v2-neuberechnen-1219.md` | Rückweg : app identique | Rückweg : « (app identique) » |
| `concept-v2-auftrag-ein-fakt-1219.md` | Profil en français, Rückweg, valeurs par défaut | Profil traduit en allemand (même contenu, plus « Mitarbeiter-Konten sehen nichts »), « (app identique) », valeurs par défaut : aucune, source `geldAuftrag.js` |

`auftrag-ein-fakt` concerne les commandes (projets) : seule la **forme** change, le contenu n'est pas touché. La ligne « Lohn/Projekte : manuell » y était déjà.

Sur la branche seule : `fichenIndex.json` et `schalterManifest.json` sont **inchangés** (régénérés, comparés).

## Besoins compte 1 — `01-fiches-compte1.patch` (18 fiches) + `02-generes.patch`

Ces fiches ont été créées par des lots du compte 1 (REPRISE, M2, M8, M10, Z1, ASM). Elles ne sont donc pas modifiées sur la branche. `reste.py` refabrique le patch.

**① les 10 fiches `-1219` du compte 1** qui bloquaient `pruefen.test` : `concept-v2-buero-listen`, `fix-planspiel-namen-recht`, `fix-quellen-widerspruch`, `fix-schluss-veraltet`, `fix-v2-dossier-garde`, `fix-v2-eskalation-katalog`, `fix-v2-leitung-kennung`, `fix-v2-signal-domaenen`, `fix-v2-signal-was-text`, `perf-planspiel-vorladen`.
- **À relire par C1** : `concept-v2-buero-listen-1219.md` portait « **Empfehlung: aus** jusqu'à la relecture du contenu réel en staging (ordre COORD) ». La ligne devient « **Empfehlung: an** — après la relecture… ; jusque-là, la clé reste AUS ». La condition est gardée mot pour mot.

**② les 2 clés fausses** (constat I110) :
- `plan-woche-archivieren.md` : le titre, la ligne « Schalter » et les deux commandes SQL d'allumage et d'extinction portaient `plan.woche_archivieren` = « ein ». Le code lit **`planung:woche_archivieren` = « an »** :
  - `supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql:119` ;
  - `supabase/migrations/20261113432890_a2m_plan_woche_archiv_garde.sql:32` ;
  - `src/lib/gesperrteSchalter.js:19`.

  **La commande « Allumer » de la fiche n'aurait donc rien allumé.** Les quatre endroits sont corrigés. Le Profil vient de la garde `sonder.vollzugriff` (`…402100…sql:122`).
- `autopilot-planung-1214.md` : le texte nomme déjà `autopilot:plan_1214`, lue par `src/lib/autopilot/autopilot.js:14` (`` `autopilot:${domaene}_1214` ``). Seul le **nom du fichier** porte l'ancienne clé. Le fichier n'est **pas renommé** : `docs/schalter/ETAT-CIBLE.json`, trois documents v2-1216 et un banc le citent. Une ligne « **Schlüssel** » le dit.

**③ Stichprobe I110** : Profil allemand tiré du code ou du SQL.
- `zwilling-regler-schnell-1216.md` : la fiche était muette → « nur Büro » (`zwilling_leitstand_garde`).
- `glocke-keine-auferstehung-1064.md` : la fiche était muette → « jedes aktive Konto ».
- `rechte-rt-sitzung.md` : la fiche était mal classée. Ce n'est pas une garde serveur : c'est le build `VITE_RECHTE_RT_SITZUNG` → « alle Sitzungen ».

**④ les 3 clés vraiment mortes** (Profil « ohne Wirkung », aucun code supprimé) :
- `planspiel-ablauf-innen-1218.md` ;
- `planspiel-liste-1218.md` ;
- `zwilling-verteilung-1204.md` : la ligne de montage dans `NetzCockpit.jsx` que nomme la fiche n'existe plus. `verteilungHier` n'a aucun appelant.

Pour ces trois fiches, « Empfehlung: an » est assorti de « sans effet tant qu'aucun écran ne lit la clé ». Brancher la clé ou la retirer du plan reste une décision du compte 1.

**`02-generes.patch`** : `schalterManifest.json` (`mitFiche` 1155 → 1156 : `planung:woche_archivieren` a maintenant sa fiche) et `fichenIndex.json` (`plan.woche_archivieren` → `planung:woche_archivieren` ; `zwilling:regler_schnell_1216` reçoit son Rückweg). Les deux sont régénérés par leur script, après `01`.

## Appliquer

```
git apply docs/plan-1217/compte2/besoins/fiches-reste/01-fiches-compte1.patch
node scripts/messung-schalter-manifest.mjs && node scripts/zwilling-fichen-index.mjs   # = 02-generes.patch
```

**Paie** : aucun fichier de paie ouvert. Les fiches qui citent Lohn ou des projets reçoivent seulement la ligne « Lohn/Projekte : manuell, auf Wunsch des Chefs ».

## Bancs (chaque fichier seul, `--maxWorkers=1`, UTC puis Europe/Berlin, mêmes résultats)

| Banc / contrôle | Branche seule | Branche + `01` + `02` |
|-----------------|---------------|------------------------|
| `scripts/c2-fichen/__tests__/pruefen.test.js` | 6/7 : les 10 fiches du compte 1 ci-dessus | **7/7** |
| `pruefen.mjs --check` | code 1 (les mêmes 10) | **code 0** : « Konto 2 : 63 Fichen geprüft, 0 mit Mängeln » |
| `messung-alles-1213.test.jsx` | 25/25 | 25/25 |
| `messung-alles-1213-pglite.test.js` | 34/34 | 34/34 |
| `messung-schalter-manifest --pruefen`, `zwilling-fichen-index --pruefen` | code 0 | code 0 |
| `src/modules/v2/__tests__/keine-paie.test.js` | 429/430 | 429/430 |

Le rouge de `keine-paie` est **antérieur** : `ansicht/zweiter/zweiterStand.js` atteint un chemin de paie. Il est rouge aussi sur la tête nue `5b7489ad20` (rejoué dans un arbre propre). Le fichier appartient au compte 1, il n'est pas touché ici.
