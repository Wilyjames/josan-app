# Passation H2-bis — la file d'écritures du client (gate-sweep), 06.11.2026, ~18 h

Tu reprends le lot H2-bis du LAUF 4 de josan-app (dépôt Wilyjames/josan-app, React/Vite). Réponds en français.
Lis ce fichier en entier avant d'agir : ce qui y est tranché ne se redemande pas. Charge d'abord le skill
`lauf4-lot` (`.claude/skills/lauf4-lot/SKILL.md`). Toute question va au coordinateur de la flotte (RENDU /
BLOQUÉ / RECYCLE par `send_message`, 12 lignes au plus, une seule question à la fois), jamais au propriétaire :
le coordinateur tranche à sa place depuis le 06.11 (~15 h 05).

## 1. Identité

| | |
|---|---|
| Branche (la SEULE où tu écris) | `coord/h2-bis` |
| Tête | `4aeeb0f2c` (tour 7, RENDU envoyé, en relecture) |
| Base du lot | `57734cf9b` (socle des numéros de ligne de `src/lib/storage.js`) ; tour 3 repris de `c5a76011a` |
| Patch-id du dernier RENDU (`git diff 8587f0f62 4aeeb0f2c \| git patch-id --stable`) | `3d4b27dbb1b89f5ec788b56fe858d00d070646db` |
| Commits du tour 7 | `f9e3dbd1c` (patch-id `5ac56f3a…`) puis `4aeeb0f2c` (patch-id `e385b7a0…`) |
| Preuves du coordinateur | branche `coord/preuves-h2b-t3` (PREUVE.md, PREUVE-T4/T5/T6.md, sondes) |

Pousse toujours en AVANCE RAPIDE (`git push -u origin coord/h2-bis`). Jamais de force-push, jamais de
`git stash`, jamais de PR, jamais de merge vers `main`/`v2-socle`, rien vers les branches A ou B.

## 2. Mandat et décisions, dans l'ordre (tous datés du 06.11.2026)

Le lot : la file d'écritures locale (`src/lib/storage.js`, clés `ausstand:*`) — fusion automatique des
collisions, traces au Verlauf, boucle de fusion, journal local, Papierkorb. Patron de CHAQUE point :
banc ROUGE d'abord, correctif, VERT, MUTANT tué. On ne monte jamais une borne : on corrige la cause.

- **Clause 548 (modèles)** : levée pour toute la flotte par le propriétaire (trace : `SYNC/GO.md:116` sur
  `coord/sync-fenetres`). Pied de commit : le même que le dernier commit de
  `coord/h2-bis` (`git log -1 --format=%B coord/h2-bis | tail -2`), avec l'URL de TA session dans `Claude-Session:`.
  Aucun identifiant de modèle ailleurs dans le texte.
- **Tour 3** (rejet de `c5a76011a`, brief `SYNC/REPRISE-gate-sweep/H2-BIS-TOUR3.md`, commit `f4ec957f0`) :
  MAJ-1 (> 200 conflits sans copie locale → rien ne part), m1 (cause `spur_zu_gross`, seules les fusions
  ABOUTIES comptent comme boucle), m2 (ausstandBestaetigen ne vide le compteur qu'après vérification), m3
  (ligne `ausstand_schleife_gestoppt` → `nachher:"geparkt"`), m4 (journal `ausstand:journal2`, ≤ 500 lignes,
  1 lecture + 1 écriture par sSet, « eingereiht » avant l'envoi), m5 (« wiederhergestellt » au journal).
  → `2097587ee`, rejeté.
- **Tour 4** (rejet de `2097587ee`) : MA-1 (trace impossible → garée `spur_zu_gross` au 1er tour, taille
  mesurée comme `jsonb::text`, bord exact à 65 536 octets), mi-1 à mi-6 (journal : une écriture par sSet,
  fin réparée, nom haché `a-…`, ancienne clé purgée…). → `bf019f459`, rejeté (B-1).
- **Tour 5** (rejet de `bf019f459`, B-1) — DÉCISION DU COORDINATEUR : une entrée garée `spur_zu_gross`
  n'écrase JAMAIS le serveur, décidée ou non. Deux gestes seulement : « Meine Version als Datei sichern »
  (téléchargement JSON de MES valeurs, puis Papierkorb) et « Version des Kollegen behalten » (Papierkorb).
  Plus de geste groupé « Prüfen & senden » sur les garées (une par une). `entschieden` s'efface si la version
  du serveur a changé depuis le parcage (`geparkt.sv` → `entschiedenAuf`). Motif de rejet haché au journal
  (`g-…`). Choix accepté : « gesendet » sans minuteur (part avec la prochaine écriture du journal, `pagehide`
  ou onglet caché) — le minuteur de 500 ms cassait `k4-lesen-schreibt-nie-dokumente` ⑤. → `5ed312f0c`, ACCEPTÉ.
- **Tour 6** : 1 tiroir du bureau (jeton App.jsx), 2 rejeu Diagnose d'une `spur_zu_gross` → vraie suite,
  3 nom de fichier haché, 4 export refusé sans compte connu, 5 **= (c)** : les phrases passent par `tt()`,
  citées dans le commit et le RENDU, PAS de registre, PAS de traduction, ne touche pas
  `docs/ANFORDERUNGEN-WORTLAUT.md` (la maison ne parle qu'allemand), 6 limite « schleife » déclarée.
  → `8587f0f62` (3 commits), les 6 points tiennent, mais REJETÉ pour un bloquant venu du tour 5.
- **Tour 7** (rejet de `8587f0f62`) : B-1 hooks d'OfflineLeiste, mi-1, mi-2, mi-3, mi-5 (critères au §5) ;
  mi-4, mi-6, mi-7 acceptés tels quels. → `f9e3dbd1c` + `4aeeb0f2c`, RENDU envoyé, EN RELECTURE.
- Règle de la flotte (06.11 ~15 h 05) : une question « pour le propriétaire » va au coordinateur, qui répond ;
  ne jamais bloquer en attendant.

## 3. Fait et accepté (preuves sur `coord/preuves-h2b-t3`)

- Tours 3 à 5 : `5ed312f0c` ACCEPTÉ — `PREUVE-T5.md` (`306ebb007`) : B-1 du tour 4 fermé, mutants M-F à M-I tués.
- Tour 6 : les 6 points tiennent — `PREUVE-T6.md` (`6360550aa`) ; le rejet ne porte que sur B-1 (hooks).
- Phrases neuves (toutes du coordinateur, par `tt()`) : « zu groß, um die Kollegen-Version zu sichern »,
  « Meine Version als Datei sichern », « Version des Kollegen behalten », « Version des Kollegen behalten? »,
  « Datei konnte nicht gesichert werden — nichts wurde verworfen ».

## 4. Fait, pas encore relu : le tour 7 (`f9e3dbd1c`, `4aeeb0f2c`)

- B-1 : `src/components/OfflineLeiste.jsx` — `useRef` (« einzeln ») remonté avec les autres hooks, avant
  `if (modus() !== "team") return null;`. ESLint `react-hooks/rules-of-hooks` : 1 erreur sur `8587f0f62`, 0 maintenant.
- mi-1 / mi-3 / mi-5 : `src/lib/ausstandDatei.js` porte `dateiSichern`, `dateiSichernUndBehalten` (Papierkorb
  QUE si le fichier est parti), `kollegenVersionBehalten` (boîte « Version des Kollegen behalten? », okLabel au
  même libellé, sans ✕ ni « Verwerfen »), `gestenMeldung` (phrase à l'écran ; échec = phrase d'échec).
- mi-2 : `ausstandDatei.js` n'est chargé QUE par `import()` (App.jsx 3945 et OfflineLeiste) ; le build ne le
  signale plus en INEFFECTIVE_DYNAMIC_IMPORT (les 32 avertissements restants préexistent, autres modules).
- Banc `src/__tests__/h2bis/h2bis-tour7.test.js` : 9 rouges sur `8587f0f62`, 9 verts ; 10 mutants tués.
- Suite ciblée : 237 fichiers / 3896 tests, 0 rouge ; build 0 ; portes 0/0 ; gate-sweep 40/40 ; App.jsx 22520.

## 5. Reste à faire du tour 7 : rien de connu — attendre le verdict. Les critères à tenir si la relecture rouvre un point :

- **B-1** : aucun hook après le premier retour anticipé d'OfflineLeiste ; banc de rendu vrai composant
  en ligne → hors ligne (« Kein Netz » visible) → en ligne, sans « Rendered more hooks » ni l'écran
  « Dieser Bereich konnte nicht geladen werden » ; rouge sur `8587f0f62` ; ESLint rules-of-hooks à 0.
- **mi-1** : « Verwerfen attend le fichier » — tuer MA (tiroir sans fichier), MB (catch rend true),
  MC (`!d.ok` retiré), MH (`a.click()` retiré), MI (bandeau sans fichier).
- **mi-2** : un seul mode d'import (dynamique partout) ; aucun INEFFECTIVE_DYNAMIC_IMPORT pour `ausstandDatei.js`.
- **mi-3** : l'échec du fichier se dit À L'ÉCRAN (`sagen` dans le tiroir, `setMeldung` dans le bandeau).
- **mi-5** : « Version des Kollegen behalten » ouvre une boîte au même libellé, sans « Verwerfen » ni ✕.

## 6. Jetons et limites de fichiers

- JETON App.jsx : lignes **3945 et 3947 seulement**, en remplacements purs ; `src/legacy/App.jsx` reste à
  **22520** lignes. La ligne 3946 (bouton « ✕ Verwerfen » d'origine) ne se touche pas.
- `src/lib/storage.js` : remplacements SUR PLACE seulement (les numéros de ligne de `57734cf9b` sont cités
  ailleurs ; `function schleifeSpur` doit rester à la ligne 3197), ajouts en FIN de fichier.
- Aucune migration. Aucun artefact fabriqué posé (tables `LAUF-4/*.json`, `gate-sweep.json`) : ERZEUGEN doit
  laisser l'arbre propre. Ne touche aucun fichier SYNC sans demande expresse.

## 7. Pièges et limites déclarées

- **schleife** (déclarée en fin de storage.js, banc tour 6 · 6) : le parcage « schleife » ne lit pas le
  serveur (pas de `geparkt.sv`), donc sa décision n'a pas d'`entschiedenAuf` et survit à un changement du
  serveur ; aucune perte (la fusion suivante reste tracée entière ou garée `spur_zu_gross`).
- **mi-4** (accepté) : « fichier produit » = téléchargement DÉCLENCHÉ (`a.click()`) ; le navigateur peut encore
  l'annuler. Filet : la boîte s'ouvre après, et le Papierkorb n'est jamais purgé.
- **mi-6** (accepté) : le hachage 8 du nom de fichier est un pseudonyme, pas un anonymat (la clé est DANS le fichier).
- **mi-7** (accepté) : la barre latérale est sombre dans les deux thèmes ; les captures clair/sombre du tiroir
  (`docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-BIS-T6/`) se ressemblent.
- Le motif TAPÉ d'un rejet (`ausstandVerwerfen`) est haché au journal depuis le tour 5 (`g-…`) ; le
  Papierkorb et le Verlauf gardent le texte (voulu par le coordinateur).
- En ligne, OfflineLeiste ne s'affiche pas (`if (online) return null;`) : en ligne, les gestes passent par le
  tiroir du bureau (App.jsx), hors ligne par le bandeau.
- Bancs de source historiques qui épinglent OfflineLeiste / le tiroir : `sim5-j-lohn-block-2-band-verwerfen`,
  `band-nennt-was-wartet-n404-suite`, `urgence-2210-nichts-wartet-auf-ok`, `agenten-bau7-app-monatsschloss-und-rueckwege`
  (regex `className="fuss-verwerfen"…✕ {tt("Verwerfen")}`), `k4/meldung-aenderung-wartet-weg`. Les garder verts.
- `git checkout <rev> -- fichier` met aussi l'INDEX à jour : pour essayer une vieille version, préfère
  `git show <rev>:fichier > fichier`, puis remets ta copie.

## 8. Commandes exactes

```
cd josan-app && git fetch origin coord/h2-bis && git checkout coord/h2-bis   # tête attendue 4aeeb0f2c
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis src/__tests__/h2          # 36 fichiers, 0 rouge
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis/h2bis-tour7.test.js       # dont le banc de RENDU en ligne / hors ligne
#   (il démarre lui-même vite + Chromium /opt/pw-browsers/chromium ; ~30 s ; rien à lancer à côté)
npx eslint src/components/OfflineLeiste.jsx src/lib/ausstandDatei.js          # 0
TZ=Europe/Berlin npx vitest run src/__tests__/k4-lesen-schreibt-nie-dokumente.test.js src/__tests__/agenten-bau7-app-monatsschloss-und-rueckwege.test.js src/__tests__/k4/meldung-aenderung-wartet-weg.test.js src/components/__tests__/sim5-j-lohn-block-2-band-verwerfen.test.js
npm run build > build.log 2>&1; echo $?; grep -c "ausstandDatei.*INEFFECTIVE\|INEFFECTIVE.*ausstandDatei" build.log   # 0 et 0
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?                    # 0
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?                           # 0
ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js    # 40/40, puis git status propre
wc -l < src/legacy/App.jsx                                                      # 22520
git diff <base> HEAD | git patch-id --stable                                    # pour le RENDU
```
Verdict au code de sortie nu (`commande > log 2>&1; echo EXIT=$?`), jamais à travers un tube.

## 9. État de l'arbre

Arbre propre, tout est poussé : `origin/coord/h2-bis` = `4aeeb0f2c`, aucun fichier modifié ni non suivi.

## 10. Prochain geste

Attendre le verdict du coordinateur sur le tour 7 (`4aeeb0f2c`) — ne rien inventer en attendant.
- ACCEPTÉ → le lot est fini ; si le coordinateur le demande, mettre à jour
  `SYNC/REPRISE-gate-sweep/H2-H2BIS-CHERRY-PICK-A.md` sur `coord/sync-fenetres` (ajouter `2097587ee` … `4aeeb0f2c`,
  essai à blanc `git worktree add --detach … c8c924263`, `cherry-pick -x` dans l'ordre, bancs). Rien vers A sans son accord.
- REJETÉ → tour 8 au-dessus de `4aeeb0f2c`, même patron (rouge sur la tête rejetée, vert, mutants), RENDU avec
  sha, patch-id, rouges et mutants.
