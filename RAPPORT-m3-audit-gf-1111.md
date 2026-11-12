# RAPPORT — M3.audit-gf — audit CSS complet du profil GF (Geschäftsführung)

**Poste** : M3.audit-gf · **chef** : M3.chef-css · **branche** : `m3/audit-gf-1111` (neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112).
**MESURE SEULE** : ce poste ne corrige rien. Il ne commite que `docs/audit-css-1111/gf.json`, `docs/audit-css-1111/gf-RESUME.md` et ce rapport.

## 1. Base d'audit

`bash scripts/m3-css/audit-base.sh $S/audit` → worktree détaché **@60ffc07bdf** = prod 33 @8ccb1e3112 + fusion LOCALE (jamais poussée) des têtes déjà livrées (W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710, W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, m3/has-invalidation 18f7bcfb60) + `PATCH-App.jsx-has-invalidation.diff` appliqué dans l'arbre + ma-gold 7bbb5a99e1. `src/legacy/App.jsx` : 22 520 lignes.
Mesure faite DANS ce worktree ; `node_modules` lié au clone ; les scripts partagés y sont copiés, non commités.

## 2. Sécurité du harnais — règle M3 …1k45 (alerte A : HeadlessChrome sur le realtime de PROD)

La machine porte les VRAIES clés Supabase dans son environnement. Vérifié, **noms seuls** :
`VITE_SUPABASE_KEY_STAGING`, `SUPABASE_ACCESS_TOKEN`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`.
Aucune valeur n'est lue, affichée, ni écrite nulle part.

Les trois points imposés, appliqués ici :

1. **Sonde `scripts/m3-css/sonde.mjs` @444a8ce680** : elle force les 7 variables Supabase à `http://127.0.0.1:9` / `bidon` **avant** que vite ne lise l'environnement, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si vite a lu une vraie adresse. Première ligne de sortie attendue : « clés bidon vérifiées » ; dernière : « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
2. **Tout autre processus** (pilote de modales, `foto.mjs`) est lancé sous
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`,
   et le pilote refait en plus le forçage dans son propre code. Dans Playwright : `page.route` qui `abort` tout ce qui n'est pas `127.0.0.1`/`localhost`, **et** `ctx.routeWebSocket` qui `close` de même, posé **avant** `newPage` (les WebSocket échappent à `page.route`).
3. **Jamais de `dist/` servi** (`vite preview` interdit), jamais un domaine de prod ni de staging. La sonde ne sert que les sources, sur un port éphémère de 127.0.0.1.

Preuve que le harnais mord : la console de la page répète
`[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT) — Echtzeit tot` — l'app ne joint aucun realtime.

### Incident déclaré au chef (point 5 de son message)

Avant de recevoir la règle, j'avais lancé **une** fois la sonde, dans sa version précédente @65da4a581d (celle qui a déjà `ctx.routeWebSocket` mais **pas** le forçage des clés), sous l'environnement standard de la machine :

```
node scripts/m3-css/sonde.mjs --profils gf --themes hell,dunkel --onglets --parallel 4 --out $S/gf.jsonl
```

**Début 2026-11-12T06:22:27Z — fin 2026-11-12T06:24:25Z (≈ 118 s)**, arrêtée par `kill` sur mes propres PID (1501/1503) ; `pkill` m'ayant été refusé par le classificateur, j'ai tué mes PID nommément. Après arrêt : 0 processus `chrome-headless-shell`, 0 vite (le serveur vite est in-process dans la sonde).
Ce que je **ne peux pas** affirmer : la ligne finale « requêtes hors 127.0.0.1 : N » n'a jamais été imprimée, puisque le processus a été tué avant la fin ; le compteur est perdu. Cette fenêtre de 118 s est donc **non prouvée nulle**, pas prouvée nulle. Déclaré tel quel au chef.
Les 265 lignes mesurées pendant cette fenêtre sont **écartées** (`$S/ECARTE-gf-avant-harnais.jsonl`, hors dépôt) : aucune mesure prise avec les vraies clés en environnement ne figure dans `gf.json`.

## 3. Matrice

10 largeurs `320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920` × 2 thèmes `hell, dunkel` × tous les écrans du menu latéral du profil GF × leurs onglets internes (`--onglets`, case « écran›onglet ») × les modales et tiroirs principaux (case « écran⧉modale »).
Tactile simulé ≤ 1180 px (`hasTouch`, `pointer:coarse`), souris au-delà.
**Le profil GF expose 66 écrans au menu latéral** → 66 × 10 × 2 = 1 320 cases avant onglets et modales.

Commande de sonde :

```
node scripts/m3-css/sonde.mjs --profils gf --themes hell,dunkel --onglets --parallel 4 --out $S/gf.jsonl
```

## 4. Critères mesurés

défilement horizontal de page · texte qui déborde ou est coupé sans ellipse voulue · chevauchement de textes · cible < 44×44 (portée réelle, zones `::after` comptées) · contraste < 4,5:1 (3:1 gros texte) · `var(--x)` sans aucune définition dans `src` · sticky/fixed à fond transparent · CLS > 0,1 au chargement · mode sombre cassé (fond clair résiduel en sombre).

## 5. Arrêt du navigateur — ordre A …bg3j (12.11)

Ordre reçu du chef : **stop navigateur immédiat pour tous les comptes, les clés bidon ne suffisent pas.**

- **Arrêt à 2026-11-12T06:31:30Z** (`TaskStop` de mes deux tâches de fond), vérifié à 06:31:43Z puis 06:31:54Z :
  `ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep` → **vide** (code de retour 1).
- Ce qui tournait : la sonde GF sous harnais propre (06:25:25Z → 06:31:30Z, ≈ 6 min 05), soit 1 serveur vite in-process + 1 Chromium headless à 4 contextes ; et un `sleep 300` de surveillance. Rien d'autre.
- **Plus rien n'est lancé** (ni sonde, ni `foto.mjs`, ni pilote, ni vitest, ni build) jusqu'au feu vert (garde d'A.chef-lib + feu vert de M3).
- `$S/gf.jsonl` partiel **conservé** : 1 376 lignes, 109 cases d'écran distinctes (66 écrans + 43 onglets), 20 cases en erreur. La base d'audit (worktree @60ffc07bdf) est intacte.

## 6. Ce qui a été fait sans navigateur pendant l'attente

### 6.1 Les 66 écrans du profil GF, lus dans le CODE

`src/lib/roles.js:223` (`chefin`) donne **67** vues. Le menu latéral n'en rend que **66** : l'écart est **`msgs`**, et c'est voulu — `src/legacy/App.jsx:4124` porte l'ordre du 08.11 23:52Z (« toute cible `{view:"msgs"}` ouvre Team ; l'ancien écran n'est plus jamais rendu »). `msgs` est donc une entrée **morte** dans la liste de droits, pas un trou de couverture. La liste lue dans le code et la liste rendue par le menu coïncident à cette seule entrée près — vérifié par recoupement : aucun écran vu qui ne soit dans le code, aucun écran du code non vu hors `msgs`.

Les 66 : `lage` `assistent` `entscheidungen` `gfcockpit` `berichte` `koord` `todosall` `ziele` `ueberwachung` `cockpit` `monat` `finanzen` `rentab` `statzuord` `statkosten` `defizit` `plan` `quartal` `bilanz` `postfach` `datencenter` `ln` `notation` `material` `matverfolgung` `fuel` `showroom` `wa` `unbest` `durchfuehrung` `antr` `abwesenheiten` `todos` `unterkunft` `fahrgemeinschaft` `fzliste` `fzzuord` `fzprotokoll` `fzpostfach` `fzfuehrerschein` `fzadac` `fzwartung` `fzereignis` `fzfahrten` `fzversicherung` `fzkosten` `dokumente` `schulungen` `urlaubverw` `bestaetigungen` `kosten` `psakleidung` `medizinisch` `lohnauto` `lohn` `lohnmonat` `loehne` `speicher` `stamm` `projekte` `qmcockpit` `abweichungen` `auditmappe` `dokumentation` `verlauf` `konto`

### 6.2 Les 43 onglets internes déjà relevés

`lage` (6 : Heute · Diese Woche · Dieser Monat · Später · Ohne Datum · KW) · `postfach` (4) · `datencenter` (3) · `fuel` (9) · `durchfuehrung` (2) · `abwesenheiten` (2) · `fzzuord` (2) · `dokumente` (13 : 100 SI … 425 WS HFE) · `lohnauto` (2).

**Constat d'outillage (sonde)** : le libellé d'onglet que la sonde prend pour nom de case **inclut le compteur de la pastille** (`Heute24`, `Dossiers18`, `Zu klären23`, `KW 46`). Le nom de case n'est donc pas stable d'une exécution à l'autre si le compteur bouge, et deux exécutions peuvent produire deux cases pour le même onglet. Ce n'est pas un faux positif de critère, c'est une instabilité de **nommage**. Je ne corrige pas la sonde de mon côté sans l'avis du chef (elle est partagée par les 5 profils) ; proposition, si le chef la veut : retirer le compteur du nom par un `.replace()` de fin de chaîne **uniquement pour le nom de case**, le clic continuant à viser le texte entier.

### 6.3 Les modales et tiroirs à mesurer, recensés dans le CODE

52 fichiers de `src` portent `role="dialog"`, `className="modal"` ou `jd-tiroir`. En retirant ceux du profil Mitarbeiter (`ma*`, `maTeamB*`, `maB3`, `maDesign2`, `ma-einreichen`, `ma-suche`, `chat/Ma*`), les candidats du profil GF sont :

| # | écran | modale / tiroir | source |
|---|---|---|---|
| 1 | `plan` | Sollbesetzung | `src/legacy/App.jsx:11961` |
| 2 | `plan` | Schichten der Baustelle | `src/legacy/App.jsx:11988` |
| 3 | `plan` | Änderungen übertragen | `src/legacy/App.jsx:12029` |
| 4 | `plan` | Tag duplizieren | `src/legacy/App.jsx:12097` |
| 5 | `antr` | demande (Urlaub / Vorschuss …) | `src/legacy/App.jsx:21985` |
| 6 | `datencenter` | Dokument prüfen | `src/modules/datencenter/components/DokumentPruefDialog.jsx` |
| 7 | `datencenter` | Dokument wählen | `src/modules/datencenter/components/DokumentWaehler.jsx` |
| 8 | `ln` | LN prüfen | `src/modules/ln/components/LnPruefDialog.jsx` |
| 9 | `fzliste` / `fzprotokoll` | Fahrzeug-Protokoll (feuille) | `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` |
| 10 | `dokumente` | lecteur de document / aperçu de fichier | `src/components/DokumentLeser.jsx`, `src/components/DateiVorschau.jsx` |
| 11 | tous écrans | recherche globale | `src/components/GlobalSearch.jsx` |
| 12 | tous écrans | tiroir Josan (`.jd-tiroir`, `data-anker="josan-tiroir"`) | `src/modules/smart/components/JosanTiroir.jsx` |
| 13 | tous écrans | confirmation | `src/components/Bestaetigen.jsx` |
| 14 | `stamm` | changement de mot de passe | `src/legacy/App.jsx:3608` |

Le pilote retiendra les 5 à 10 plus utilisées de cette liste après sa passe de **découverte** (qui confirme, écran par écran, quel bouton ouvre réellement quoi) — découverte qui demande le navigateur, donc le feu vert.

### 6.4 Le pilote de modales est écrit

`scripts/m3-css/pilote-modales.mjs` (non commité, code reproduit au §8 de ce rapport). Il appelle la **même** `messen()` que la sonde, écrit la **même** forme de ligne, avec `view = "<écran>⧉<modale>"`, aux 10 largeurs × 2 thèmes, tactile ≤ 1180. Il refait dans son propre code le forçage des 7 variables Supabase, pose `page.route` **et** `ctx.routeWebSocket` avant `newPage`, et rouvre la modale **à chaque largeur** (une modale posée à 1440 puis rétrécie ne se mesure pas comme une modale ouverte à 360).

## 7. POINT D'ARRÊT

**EN ATTENTE DU FEU VERT NAVIGATEUR** (garde d'A.chef-lib + feu vert de M3). Rien n'est lancé.

- [x] Bus lu, `PROTOCOLE.md` §3–§7 appliqué. Branche `m3/audit-gf-1111` créée depuis @8ccb1e3112.
- [x] Base d'audit montée (@60ffc07bdf + PATCH dans l'arbre), outils partagés copiés dans le worktree.
- [x] Règle M3 …1k45 appliquée ; incident des 118 s déclaré au chef ; mesures de cette fenêtre écartées.
- [x] Ordre A …bg3j : navigateur et vite arrêtés 06:31:30Z, `ps` vide, déclaré au chef.
- [x] Les 66 écrans GF établis **par le code** et recoupés ; `msgs` identifiée comme vue morte.
- [x] 43 onglets internes relevés ; instabilité de nommage des onglets signalée au chef.
- [x] 14 modales / tiroirs du profil GF recensées **par le code** ; pilote écrit.
- [x] `$S/gf.jsonl` partiel conservé (1 376 lignes, 109 cases, 20 erreurs).
- [x] Garde « monde » proposée… puis **RETIRÉE par moi** : elle fausserait les 5 audits (§9.3). Correctif envoyé au chef et au bus.
- [x] Outils repris à @b3013eee4d ; mes deux patches de sonde abandonnés au profit des versions partagées (§9.4).
- [x] Pilote de modales porté sur `abri.mjs` et sur le sélecteur de calque commun (§11).
- [x] Les 3 scripts de masquage livrés en entier pour les 5 profils (§12).
- [x] Arbre gardé monté, sonde lancée 06:53:01Z avec les lignes obligatoires, **arrêtée 06:58:36Z** (A …1mqz) ; `ps` vide, `dist/` supprimé (§9.6).
- [x] Masquage refait en sous-chaîne, liste par clefs (44 personnes) ; **faute d'un nom dans 2 commits poussés déclarée** (§12.0).
- [ ] **BLOQUÉ** : sonde complète GF — en attente de la version `*.test.js` jouée PAR VITEST (tête + commande du chef). `.jsonl` NEUF.
- [ ] **BLOQUÉ** : découverte puis mesure des modales — le pilote devra lui aussi passer par vitest.
- [ ] `docs/audit-css-1111/gf.json` (chaque case, même vide, même en erreur) ; viser 0 erreur, 0 manquante.
- [ ] `docs/audit-css-1111/gf-RESUME.md` ; vérification à l'œil des 10 défauts les plus répandus.
- [ ] RENDU au chef (bus + `send_message`).

## 8. Chaîne de sortie — validée à blanc sur les 1 376 lignes déjà mesurées

Toute la chaîne a été exécutée **sans navigateur**, sur le `.jsonl` partiel, pour qu'il ne reste au feu vert que la mesure :

```
node scripts/m3-css/audit-json.mjs gf <sortie.json> $S/gf.jsonl    # JSONL → .json (une case par écran×largeur×thème)
node $S/masquer.mjs <sortie.json> $S/audit                          # masquage paie + noms de personne
node $S/verif.mjs   <sortie.json> $S/audit                          # porte : refuse de laisser passer un nom
node $S/resume.mjs  <sortie.json> <sortie-RESUME.md> [faux-positifs.json]
```

Résultat à blanc (couverture partielle, 62,2 %) : 2 180 cases attendues, 1 356 passées, 20 en erreur, 804 manquantes, 10 657 défauts — `cible<44` 8 124, `var-non-definie` 1 240, `contraste` 796, `texte-deborde` 484, `sombre-casse` 7, `chevauchement` 6. Ces chiffres **ne sont pas le résultat de l'audit** : ils prouvent seulement que la chaîne tient debout.

### 8.1 Masquage (règle permanente : aucune donnée de paie, aucun nom de personne dans le dépôt)

`src/lib/demoData.js` l. 369-374 le dit en toutes lettres : les adresses et numéros ont été remplacés par des valeurs fictives en août, **mais les NOMS sont restés** — ce sont ceux de vrais collègues. Le masquage est donc obligatoire et il est outillé, pas fait à la main :

1. La liste nominative est **lue dans les données de démo du worktree** (`src/lib/demo*.js`) : 9 personnes nommées, 20 formes au total (« Prénom Nom », prénom seul, nom seul, id `prenom-nom`).
2. Sur tout écran de paie (`lohn`, `lohnauto`, `lohnmonat`, `loehne`, y compris leurs onglets et modales) **tout** texte relevé `« … »` devient `« [masqué] »` — 416 mesures.
3. Partout ailleurs, chaque occurrence d'un nom de la liste devient `[masqué]` — 204 occurrences.
4. **Le sélecteur et la mesure chiffrée sont conservés intacts** : le correcteur garde de quoi travailler.

### 8.2 La porte avant poussée

`verif.mjs` relit le `.json` et **refuse** s'il reste une seule forme d'un nom connu, ou un texte en clair sur un écran de paie. À blanc : `OK : aucun nom de la liste ne subsiste (9 personnes vérifiées)` · `OK : aucun texte d'écran de paie en clair`.

En plus de la liste connue, `candidats.mjs` cherche dans le `.json` **avant** masquage toute suite « Mot Mot » capitalisée qui ne soit pas déjà connue, pour attraper un nom que la démo n'aurait pas déclaré. Sur les 1 356 cases mesurées : **14 suites, toutes des libellés allemands ordinaires** (`Diese Eintragung`, `Neues Projekt`, `Alle Mitarbeiter`, `Mein Konto`…), **aucun nom de personne hors liste**. Ce contrôle sera rejoué sur les données complètes, et toute suite nouvelle sera traitée comme un nom.

## 9. Deux défauts d'outillage trouvés, et ce que j'en fais

### 9.1 Le nom d'onglet emporte le compteur de sa pastille — **corrigé dans mon arbre d'audit**

`--onglets` nomme la case d'après le texte de l'onglet, compteur compris : `lage›Heute24`, `datencenter›Dossiers18`, `datencenter›Zu klären23`, `lage›KW 46`. Deux conséquences, la seconde chiffrée :

- le nom de case **bouge** d'une exécution à l'autre dès que le compteur bouge — deux cases pour un même onglet ;
- le compteur change **entre l'énumération et le clic**, et l'onglet n'est alors plus retrouvé : **les 20 seules cases en erreur de ma mesure partielle sont exactement cela**, toutes sur `lage›Ohne Datum14`, raison « onglet introuvable ». C'est donc une perte de **couverture**, pas une gêne cosmétique.

Correction appliquée dans mon arbre d'audit (non commitée — la sonde est partagée par les 5 profils, c'est au chef de la répercuter) : on coupe le compteur de fin pour le **nom** et pour la **comparaison** ; le clic continue de viser l'élément, jamais le texte.

```diff
   const ONGLETS_SEL = '[role="tab"]:not(.side *):not([data-anker^="ma-tab-"])';
-      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))], ONGLETS_SEL);
+      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30).replace(/\s*\d+$/, "").trim()).filter(Boolean))], ONGLETS_SEL);
-        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
+        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30).replace(/\s*\d+$/, "").trim() === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
```

Syntaxe vérifiée (`node --check`). **Non essayée au navigateur** : l'essai demande le feu vert. Première variante écrite avec `eval()` dans la page, **écartée** : une politique de sécurité de contenu la bloquerait.

### 9.2 `audit-json.mjs` date l'audit avec la mauvaise tête — **tranché, sans toucher à l'outil partagé**

`audit-json.mjs` pose `base` par `git rev-parse HEAD` et cherche le porteur probable par `git grep … -- src`, **dans le dossier courant**. Lancé « depuis le clone, sur la branche » comme le dit le cahier de poste, il inscrit la tête de *ma branche de rapport* (`a5e2b4164a` à blanc) au lieu de la base d'audit `60ffc07bdf`, et il cherche le porteur dans les sources de **prod 33 sans les corrections fusionnées** — donc un porteur faux ou vide pour tout ce qui a bougé dans W1…W7.

Tranché seul (PROTOCOLE §5), sans modifier l'outil partagé : je le lancerai **depuis le worktree d'audit**, en lui donnant le chemin **absolu** de la sortie dans mon clone :

```
cd $S/audit && node scripts/m3-css/audit-json.mjs gf /home/user/josan-app/docs/audit-css-1111/gf.json $S/gf.jsonl
```

`base` vaudra alors `60ffc07bdf` et le porteur sera cherché dans les sources réellement mesurées. Le fichier arrive quand même sur ma branche. **Raison** : un audit qui se date d'une tête qu'il n'a pas mesurée n'est pas relisible. À signaler au chef pour les 4 autres profils.

### 9.3 J'ai proposé une garde qui fausse l'audit, et je la retire

**Ce que j'avais proposé** (et que le chef a posé dans l'outil commun `scripts/m3-css/abri.mjs` @ee0b24ae22) : sortir du monde « produktion » par `VITE_UMGEBUNG=staging`, parce que le repli CUIT vers la prod de `src/supabase.js:43` n'existe que de ce côté-là.

Le constat de départ est juste. **Le remède était mauvais**, et je ne l'avais pas vérifié sur ce qui est PEINT. Deux effets, trouvés par lecture de code et calcul, sans rien lancer :

**a) Un bandeau fixe apparaît sur tout écran, et il déclenche deux critères sur CHAQUE case.**
`src/main.jsx:37-48` : `if (IST_STAGING && document)` injecte un `<div>` `position:fixed; right:8px; bottom:8px; z-index:30; background:rgba(122,90,18,.88); color:#fff; font:700 10px/16px; opacity:.78; pointer-events:none`, texte `⚠ STAGING · TEST`. En local la branche n'était **jamais** prise (`umgebungVonHost` rend « produktion » pour 127.0.0.1) ; avec `VITE_UMGEBUNG=staging` elle l'est partout.

| critère | ce que la sonde relèverait | portée |
|---|---|---|
| `sticky-transparent` | `position:fixed` porteur de texte, fond alpha **0,88** < 0,9 | **chaque case**, 2 thèmes, 10 largeurs, 5 profils |
| `contraste` | blanc à `opacity .78` sur `rgba(122,90,18,.88)` = **3,64:1** sur fond clair (seuil 4,5 à 10 px gras) | **chaque case en thème hell** — en dunkel 5,18:1, donc artefact **asymétrique**, qui fausserait en plus la comparaison hell/dunkel |
| `chevauchement`, `cls` | posé en bas à droite, `max-width:calc(100vw - 16px)` : peut recouvrir du texte aux largeurs étroites et peser sur le CLS | largeurs étroites |

(Calcul refait sur la vraie valeur `C.amber = #7A5A12`, `src/styles/tokens.js` — ma première estimation partait d'un ambre inventé, elle ne valait rien.) Aucun effet sur `cible<44` : c'est un `div` en `pointer-events:none`.

**b) Le profil MA ne rendrait plus la même interface.** `src/lib/maSchlank.js:34-41` : sans `VITE_MA_SCHLANK`, `umgebung === "staging"` court-circuite `istProdHost(host)` (l. 38) et rend `u !== "aus"` avec `u = null` → **`MA_SCHLANK_AN = true`**, alors qu'en « produktion » sur 127.0.0.1 il vaut **false**. L'écran allégé n'est pas celui de la prod. `src/lib/diagBackfillSchalter.js:13-14` suit le même motif.

**Correctif envoyé au chef et au bus (BLOQUE …4v0q), 2 lignes dans `abri.mjs`** : ne pas poser `VITE_UMGEBUNG`, et laisser la garde porter sur la seule chose qui compte, l'adresse **réellement retenue** par la page :

```diff
-process.env.VITE_UMGEBUNG = "staging";
```
```diff
-  if (!w || w.umgebung !== "staging" || !String(w.projekt || "").startsWith(BIDON)) {
+  if (!w || !String(w.projekt || "").startsWith(BIDON)) {
```

Si une variable est oubliée, `window.__JOSAN_WELT__.projekt` vaut l'adresse de prod cuite et `weltPruefen` arrête en code 3 **avant toute mesure** : aussi sûr que le changement de monde, et rien ne change à ce qui est peint. Restent les clés bidon, `abriter()` (HTTP **et** WebSocket) et le `?dev=` qui neutralise le temps réel.

**Leçon que je retiens pour ce poste** : une garde qui touche l'exécution de l'app doit être jugée sur ce qu'elle change à l'écran, pas seulement sur ce qu'elle empêche sur le réseau. Un audit CSS mesure ce qui est peint.

### 9.4 Mes deux patches de sonde sont abandonnés

Le chef a corrigé les deux points dans l'outil partagé, mieux que moi :

- **onglets** : clef par attributs stables (`data-anker`, `data-testid`, `data-horizont|stapel|v|gruppe|periode|woche|code`), sinon libellé sans puce de compteur ni chiffres **collés**, `#2` pour les doublons, repli par rang. Ma variante `\s*\d+$` aurait coupé « KW 46 » → « KW » : c'est un vrai défaut, j'en avais signalé le risque sans le résoudre. **Patch retiré.**
- **base d'audit** : `audit-json.mjs` prend désormais `--racine <worktree>` (@647bc3367a), qui lit base, porteur et variables définies dans l'arbre mesuré. **Mon contournement est retiré** au profit de l'option.

Outils repris dans mon arbre d'audit à `origin/m3/css-balayage-1111 @b3013eee4d` (`abri.mjs`, `sonde.mjs`, `messen.js`, `audit-json.mjs`, `foto.mjs`, `explore.mjs`).

## 9.5 La garde navigateur d'A : montée, et vérifiée sans effet sur ce qui est peint

Feu vert conditionnel du chef (M3 …da8r, A …dtsn) : l'arbre d'audit doit porter `a/garde-navigateur-1111 @6dfaaf9adb`, fusionné **localement**, jamais poussé.

Arbre NEUF monté par `bash audit-base.sh $S/audit2` (outils @b3013eee4d) :

```
GARDE-OK (6dfaaf9adb ancêtre de a14a223f9b)
base d'audit prête : a14a223f9b + PATCH-App.jsx (arbre) ; App.jsx 22520 l.
```

**Preuve**, rejouée à part : `git -C $S/audit2 merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK` → `GARDE-OK (a14a223f9b)`.

Après la leçon du §9.3, j'ai lu la garde avant de mesurer avec elle. Elle touche 4 fichiers : `scripts/lib/banc-ohne-prod.mjs` (neuf), un banc, un fichier de `setupFiles` de vitest, et 6 lignes de `vite.config.js` (le plugin ajouté en tête). **Rien de ce qui est peint ne change** :

- le plugin n'a qu'un hook **`config()`** — aucun `transform`, aucun `load`, aucun `resolveId` : le code source servi est intact ;
- `config()` appelle `umgebungEntschaerfen(process.env)`, qui remplace les adresses Supabase **réelles** par `FAUX_URL = "http://127.0.0.1:9"` — la même valeur que le `BIDON` d'`abri.mjs`, donc `weltPruefen` reste cohérent ;
- **`VITE_UMGEBUNG` n'est pas touché** : pas de bascule de monde, donc pas de bandeau de test, pas de `MA_SCHLANK_AN` (§9.3) ;
- `vite preview` est refusé si `dist/` porte une adresse réelle — nous ne servons pas de `dist/` de toute façon.

Précision honnête sur la portée : le volet Playwright de la garde (`gardeNavigateur`, qui coupe `*.supabase.co` sur chaque contexte) s'installe par **`setupFiles` de vitest**. Ma sonde importe Playwright directement et ne passe pas par vitest : pour elle, la coupure vient d'**`abri.mjs`** (`abriter()`, HTTP **et** WebSocket), pas de la garde. L'apport de la garde à mon run est le désamorçage des adresses au niveau de vite. Les deux se cumulent, mais il ne faut pas créditer la garde d'une protection qu'elle n'exerce pas ici.

## 9.6 Deuxième arrêt navigateur (A …1mqz) : un navigateur ne se lance plus que PAR VITEST

Chronologie de ma mesure, telle quelle :

| heure UTC | fait |
|---|---|
| 06:53:01Z | sonde GF lancée dans l'arbre gardé `a14a223f9b`, outils @585e3e20d5, `.jsonl` neuf, `--parallel 4` |
| — | lignes obligatoires obtenues : `clés bidon vérifiées (7 variables…)` · `monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau` · `66 écrans` × 4 passes |
| 06:58:36Z | **arrêt** sur décision A …1mqz : un navigateur n'est permis que lancé **par vitest**, jamais par un script node |
| 06:58:41Z et 06:58:48Z | `ps -eo pid,args \| grep -E "vitest\|chrom\|vite\|playwright\|sonde"` → **vide** |
| 06:58:48Z | `rm -rf "${R:?}/dist"` sur le clone et les deux worktrees ; les trois absents, vérifié par `ls` |

`git ls-files dist` est vide : ce `dist/` était un artefact **non suivi**, aucun fichier du dépôt n'a été perdu, `git status` reste propre.

**1 043 lignes** mesurées pendant ces 5 min 35 : gardées à part, **non réutilisées**. Le compteur final « requêtes hors 127.0.0.1 » n'a pas été imprimé, la sonde ayant été arrêtée avant sa dernière ligne — donc, comme la première fois, **non prouvé nul**, pas prouvé nul. Je ne donnerai ce chiffre dans le RENDU qu'après l'avoir vu sortir d'un run complet.

En attente de la sonde transformée en `*.test.js` jouée par vitest, de sa tête et de sa commande exacte. Les trois conditions que je devrai satisfaire (synchro M3 du 06:57Z) : (a) l'arbre porte `@6dfaaf9adb` — déjà vrai, `GARDE-OK a14a223f9b` ; (b) lancement **par vitest** ; (c) `env -u` des `VITE_SUPABASE_*` et clés bidon ; `dist/` supprimé après chaque reprise et jamais servi.

## 10. Décisions du chef appliquées à ce résumé

1. **`cible<44`** : la mesure reste à 44 partout (Wortlaut 185) ; le RÉSUMÉ comptera à part **« cible<44 tactile (≤ 1180) »** et **« cible<44 souris (> 1180) »**.
2. **`--slate`, `--t-basis`, `--line-soft`, `--st-err`** : déjà corrigées par `m3/css-styles-1111 @e2e8eaedbb` (non fondu, absent de la base d'audit) → marquées **« corrigé par m3/css-styles-1111 (non fondu) »** ; les autres `var` mortes restent ouvertes.
3. **Calque des modales** : sélecteur commun des 5 pilotes, `.mx-sheet.on` (et non `.on` seul, qui marque un choix dans `styles.js`), plus les voiles maison sans `aria-modal` relevés par M3.audit-admin — **et peint, et hauteur > 80 px**.
4. **Fichier `.jsonl` NEUF** à la reprise, pas le partiel : la clef des onglets a changé, un mélange casserait la couverture. Le partiel est gardé à part pour comparer les défauts.

## 11. Le pilote de modales (non commité)

```js
// =============================================================================
//  M3.audit-gf · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil gf).
//  Non commité (ce poste ne commite que docs/audit-css-1111/* et son RAPPORT) ; son code vit dans le RAPPORT.
//  Même messen() que la sonde, mêmes 10 largeurs × 2 thèmes, même forme de ligne, view = « <écran>⧉<modale> ».
//  Réseau : l'ABRI COMMUN scripts/m3-css/abri.mjs (clés bidon + arrêt code 3 + HTTP ET WebSocket coupés
//  hors 127.0.0.1) — importé AVANT createServer, abriter(ctx) AVANT newPage, weltPruefen(page) après chaque goto.
//
//  node scripts/m3-css/pilote-modales.mjs --decouvrir --out <carte.json>
//  node scripts/m3-css/pilote-modales.mjs --carte <carte.json> --themes hell,dunkel --out <gf.jsonl>
// =============================================================================
import { pruefe, abriter, weltPruefen } from "./abri.mjs";       // AVANT createServer : il pose l'environnement
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import { messen } from "./messen.js";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const DECOUVRIR = process.argv.includes("--decouvrir");
const CARTE = arg("carte", "");
const OUT = arg("out", "modales.jsonl");
const themes = liste("themes", "hell,dunkel");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const nurViews = liste("views", "");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;
const PROFIL = "gf", WAHL = "Geschäftsführung", URL = "/?dev=dispo&welt=komm";

// Le CALQUE, sélecteur commun des 5 pilotes (M3.chef-css 06:39Z) : `.mx-sheet.on` — PAS `.on` seul, qui marque
// un choix dans styles.js (puces, onglets) — plus les voiles maison relevés par M3.audit-admin, sans aria-modal.
const MODAL_SEL = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';
const fremd = [];

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                                      // HTTP + WebSocket, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + URL);
  await weltPruefen(page);                                        // le monde réellement retenu, sinon arrêt code 3
  await page.getByText(WAHL, { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

const gehe = async (page, view) => {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
};
// « ouvert » = peint ET haut de plus de 80 px (règle commune) : un voile replié ou un dialogue vide ne compte pas
const offen = (page) => page.evaluate((s) => {
  const e = [...document.querySelectorAll(s)].find((x) => { const r = x.getBoundingClientRect(); return r.height > 80 && r.width > 0 && getComputedStyle(x).visibility !== "hidden"; });
  return e ? { ja: true, titre: (e.getAttribute("aria-label") || (e.textContent || "").replace(/\s+/g, " ").trim()).slice(0, 40) } : { ja: false };
}, MODAL_SEL);
const zu = async (page) => {
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(350);
  if ((await offen(page)).ja) {
    await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().height > 80); const b = e && e.querySelector('[data-anker$="-zu"],.modal-x,[aria-label*="chließ"],[title*="chließ"]'); if (b) b.click(); }, MODAL_SEL);
    await page.waitForTimeout(350);
  }
  return !(await offen(page)).ja;
};
const OUVREURS = /neu|anleg|hinzu|erstell|filter|detail|bearbeit|ändern|andern|öffnen|oeffnen|zuweis|planen|buchen|melden|eintrag|senden|export|einstell|wählen|waehlen|^\+$|^…$/i;
const ouvreurVon = (page) => page.evaluate(([re, sel]) => {
  const rx = new RegExp(re, "i"); const aus = [];
  for (const el of document.querySelectorAll('button,[role="button"],a[href]')) {
    if (el.closest(".side") || el.closest(sel) || el.disabled) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.top > window.innerHeight * 2) continue;
    const t = (el.textContent || "").replace(/\s+/g, " ").trim() || el.getAttribute("aria-label") || el.getAttribute("title") || "";
    if (!t || t.length > 30 || !rx.test(t)) continue;
    if (!aus.some((x) => x.t === t)) aus.push({ t, anker: el.getAttribute("data-anker") || "" });
  }
  return aus.slice(0, 8);
}, [OUVREURS.source, MODAL_SEL]);
const klick = (page, t) => page.evaluate(([t, sel]) => {
  const el = [...document.querySelectorAll('button,[role="button"],a[href]')].find((e) => !e.closest(".side") && !e.closest(sel) && e.getClientRects().length &&
    (((e.textContent || "").replace(/\s+/g, " ").trim() || e.getAttribute("aria-label") || e.getAttribute("title") || "") === t));
  if (!el) return false; el.click(); return true;
}, [t, MODAL_SEL]);

if (DECOUVRIR) {
  // ---------------------------------------------------------------- DÉCOUVERTE : quel bouton ouvre vraiment un calque
  const { ctx, page } = await oeffnen("hell", false);
  let views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  if (nurViews.length) views = views.filter((v) => nurViews.includes(v));
  const carte = [];
  for (const view of views) {
    try {
      if (!(await gehe(page, view))) continue;
      for (const o of await ouvreurVon(page)) {
        try {
          if (!(await gehe(page, view))) break;
          if (!(await klick(page, o.t))) continue;
          await page.waitForTimeout(800);
          const s = await offen(page);
          if (s.ja) { carte.push({ view, ouvreur: o.t, anker: o.anker, titre: s.titre }); console.log(`modale : ${view} ⧉ ${o.t}  (${s.titre})`); }
          await zu(page);
        } catch { /* ouvreur capricieux : on passe */ }
      }
    } catch (e) { console.log(`écran ${view} : ${String(e.message || e).slice(0, 80)}`); }
  }
  fs.writeFileSync(OUT, JSON.stringify(carte, null, 1) + "\n");
  console.log(`carte : ${carte.length} modales sur ${views.length} écrans → ${OUT}`);
  await ctx.close();
} else {
  // ------------------------------------------------------------------- MESURE
  const carte = JSON.parse(fs.readFileSync(CARTE, "utf8"));
  const schreib = fs.createWriteStream(OUT, { flags: "a" });
  const jobs = [];
  const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
  for (const t of themes) { if (bT.length) jobs.push([t, true, bT]); if (bM.length) jobs.push([t, false, bM]); }
  await Promise.all(jobs.map(async ([theme, touch, br]) => {
    let { ctx, page } = await oeffnen(theme, touch);
    const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
    for (const m of carte) {
      const name = `${m.view}⧉${m.ouvreur}`;
      const fait = new Set();
      try {
        for (const breite of br) {
          await page.setViewportSize({ width: breite, height: HOEHE(breite) });
          // la modale est ROUVERTE à chaque largeur : une modale posée à 1440 puis rétrécie n'est pas une modale ouverte à 360
          if (!(await gehe(page, m.view))) throw new Error("écran introuvable");
          await zu(page);
          if (!(await klick(page, m.ouvreur))) throw new Error("ouvreur introuvable");
          await page.waitForTimeout(800);
          if (!(await offen(page)).ja) throw new Error("modale non ouverte");
          await page.evaluate(() => { window.__cls = 0; });
          await page.waitForTimeout(450);
          const me = await page.evaluate(messen, { max: 12, vars: false, dunkel: theme === "dunkel" });
          const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
          const pfad = await page.evaluate(() => location.pathname);
          schreib.write(JSON.stringify({ profil: PROFIL, theme, view: name, pfad, breite, touch, cls, ...me }) + "\n");
          fait.add(breite);
        }
      } catch (e) {
        for (const breite of br) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: PROFIL, theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
        await neu();
      }
    }
    await ctx.close();
  }));
  schreib.end();
  console.log(`modales mesurées : ${carte.length} × ${themes.length} thèmes × ${breiten.length} largeurs`);
}
await browser.close(); await server.close();
console.log(`requêtes hors 127.0.0.1 : ${fremd.length} (dont WebSocket : ${fremd.filter((u) => String(u).startsWith("ws:")).length})`);
process.exit(0);
```

## 12. Le masquage des noms — refait en SOUS-CHAÎNE, et une faute de ma part

### 12.0 FAUTE : un vrai nom est passé dans deux commits poussés

Dans la première version de `masquer.mjs`, j'avais pris **un vrai collègue en exemple dans un commentaire de code** :
`const voll = new Set();   // « <Prénom Nom> »`. Ce commentaire est parti dans le RAPPORT, donc dans le dépôt.

**Commits poussés qui portent ce nom** : `616cdee410`, `ab4402ef79` (2 occurrences chacun, dans le bloc de code du §12.1 d'alors). Déclaré au chef avec les SHA, **rien n'est réécrit** (ni `rebase`, ni `--amend`, ni force-push). Le fichier est corrigé à partir de `HEAD` : les exemples sont désormais `« Vorname Nachname »`, `« Vorname »`, `« Nachname »`, `« vorname-nachname »`.

La leçon est la même qu'au §9.3, sous une autre forme : la règle ne s'applique pas qu'aux données mesurées, elle s'applique à **tout ce que j'écris dans le dépôt**, commentaires compris.

### 12.1 Pourquoi la frontière de mot ne suffisait pas

Ma première version cherchait les noms entre frontières de mot (`(?<![\w-])…(?![\w-])`). **C'était faux** : la sonde CONCATÈNE les textes voisins (`« PersonXyNom2… »`), si bien qu'un nom collé à un autre mot passait au travers. Correction (signalée par le chef, confirmée sur mes données) : recherche **en sous-chaîne, insensible à la casse**.

### 12.2 La liste nominative : des CLEFS, pas un balayage

Une personne se reconnaît à sa **clef**, pas à un libellé : un `id`/`mid` de la forme `prenom-nom` dont le `name` voisin **redonne les mêmes morceaux** (`slug(name) === id`). C'est ce qui sépare `dorian-hellmann` de `josan-tiroir` ou `plan-wochen`.

Mon premier filet ramassait tout `name:"…"` et toute paire `"a-b"` de 182 fichiers : **1 729 formes**, dont `plan`, `lohn`, `chat`, `material` — il aurait masqué l'audit entier. Inutilisable. Le filet par clefs rend **44 personnes** (les 5 de `demoData.js`, plus celles que M3.audit-admin signalait — `bertil-bornemann`, `annie-begue`, `leo-braun`, `erika-bauer` — plus des clefs de banc), et **1 174 formes** : entier, moitiés, `a b` / `a_b` / `a-b` / `a.b` / `ab`, ordre inversé, civilité devant. La porte **lève** si la liste est illisible ou vide.

### 12.3 Ce que ça coûte, mesuré

Sur les **424 textes distincts** du profil GF : **23 masqués, soit 5,4 %**.

| | |
|---|---|
| vrais noms de collègues trouvés dans les textes mesurés | **5** |
| sur-masquages | 18 — `eins` (11), `mann` (3), `andere` (2), `berg` (1), `neuer` (1) |

Les sur-masquages viennent de moitiés de clefs de **banc** (`probe-eins`, `probe-andere`, `neuer-mann`, `tom-berg`), pas de personnes réelles. **J'ai choisi de les garder** (PROTOCOLE §5) : un mot allemand perdu ne coûte qu'un texte, dont le sélecteur et la mesure chiffrée restent ; un nom manqué est une faute de règle. 5,4 % est un prix que l'audit peut payer.

**Le fait qui compte pour les 5 profils : 5 vrais noms de collègues apparaissent dans les textes que la sonde relève.** Le masquage n'est pas une précaution théorique.

### 12.4 Quand un texte porte un nom, c'est le texte ENTIER qui est masqué

On ne découpe pas le nom dans la phrase : puisque la sonde colle les textes, tout découpage laisse un trou. Le texte entre `« »` devient `« [masqué] »`. Le **sélecteur** et la **mesure chiffrée** restent intacts.

### 12.5 `noms.mjs` — la liste, lue dans les sources

```js
// =============================================================================
//  M3.audit-gf · 12.11.2026 — LA LISTE NOMINATIVE, LUE DANS LES SOURCES (jamais en dur).
//  Une personne se reconnaît à sa CLEF, pas à un libellé : un `id`/`mid` « prenom-nom » dont le `name` voisin
//  redonne les mêmes morceaux. C'est ce qui sépare « dorian-hellmann » de « josan-tiroir » ou « plan-wochen ».
//  Rend TOUTES les formes à chercher EN SOUS-CHAÎNE, insensible à la casse : entier, moitiés, a b / a_b / a-b / a.b / ab,
//  et la civilité collée devant. Si la liste est illisible ou vide : on LÈVE — la porte reste fermée.
//    import { formesDeNoms } from "./noms.mjs";  const formes = formesDeNoms(racine);
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const slug = (s) => String(s).toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

/** Les personnes des sources : couples (clef « a-b », nom « A B ») dont la clef REDONNE le nom. */
export function personnes(racine) {
  let fichiers = [];
  try { fichiers = execFileSync("git", ["ls-files", "src"], { cwd: racine, encoding: "utf8" }).split("\n").filter((f) => /\.(js|jsx|json)$/.test(f)); }
  catch (e) { throw new Error("liste nominative illisible (git ls-files) : " + e.message); }
  const gefunden = new Map();
  for (const f of fichiers) {
    let t = "";
    try { t = fs.readFileSync(`${racine}/${f}`, "utf8"); } catch { continue; }
    if (!/name\s*:/.test(t)) continue;
    // ① la forme canonique : {id:"a-b", … name:"A B"} ou {name:"A B", … id:"a-b"}, à moins de 160 caractères l'un de l'autre
    for (const m of t.matchAll(/\b(?:id|mid|mitarbeiter_?id|person)\s*:\s*"([a-z0-9äöüß]+(?:-[a-z0-9äöüß]+)+)"[\s\S]{0,160}?\bname\s*:\s*"([^"]{3,60})"/gi))
      if (slug(m[2]) === m[1]) gefunden.set(m[1], m[2]);
    for (const m of t.matchAll(/\bname\s*:\s*"([^"]{3,60})"[\s\S]{0,160}?\b(?:id|mid)\s*:\s*"([a-z0-9äöüß]+(?:-[a-z0-9äöüß]+)+)"/gi))
      if (slug(m[1]) === m[2]) gefunden.set(m[2], m[1]);
    // ② la clef seule, quand elle est manifestement un nom de personne : deux morceaux alphabétiques, utilisée comme mid
    for (const m of t.matchAll(/\bmid\s*(?::|=)\s*"([a-zäöüß]{3,}-[a-zäöüß]{3,})"/gi))
      if (!gefunden.has(m[1])) gefunden.set(m[1], m[1].split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "));
  }
  return gefunden;                                          // clef « a-b » → nom « A B »
}

const CIVILITES = ["herr", "frau", "hr", "fr", "mr", "mme", "m"];

/** Toutes les formes à chercher en sous-chaîne, minuscules, les plus longues d'abord. */
export function formesDeNoms(racine) {
  const p = personnes(racine);
  if (!p.size) throw new Error("liste nominative VIDE : la porte reste fermée (aucune personne reconnue dans les sources)");
  const f = new Set();
  for (const [clef, nom] of p) {
    const mots = String(nom).split(/\s+/).filter((w) => w.length > 2);
    if (!mots.length) continue;
    f.add(nom); f.add(clef);
    for (const w of mots) f.add(w);                         // chaque moitié : la sonde colle les textes
    const a = mots[0], b = mots[mots.length - 1];
    for (const s of [" ", "_", "-", ".", ""]) { f.add(a + s + b); f.add(b + s + a); }
    for (const c of CIVILITES) { f.add(c + " " + nom); f.add(c + ". " + nom); f.add(c + " " + b); }
  }
  return [...f].map((s) => s.toLowerCase()).filter((s) => s.length >= 4).sort((x, y) => y.length - x.length);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const p = personnes(process.argv[2] || ".");
  console.log(`${p.size} personnes reconnues dans les sources ; ${formesDeNoms(process.argv[2] || ".").length} formes à chercher.`);
  console.log("clefs : " + [...p.keys()].sort().join(", "));
}
```

### 12.6 `masquer.mjs`

```js
// =============================================================================
//  M3.audit-gf · 12.11.2026 — MASQUAGE AVANT COMMIT. Règle permanente : aucune donnée de paie,
//  aucun nom de personne dans le dépôt.  node masquer.mjs <gf.json> <racine du worktree d'audit>
//  ① Écran de paie (lohn*, loehne, lohnauto, lohnmonat, leurs onglets et modales) : TOUT texte « … » → « [masqué] ».
//  ② Partout ailleurs : si un texte « … » contient UNE SEULE forme de nom (SOUS-CHAÎNE, insensible à la casse),
//     le texte ENTIER devient « [masqué] ». On ne découpe pas le nom dans la phrase : la sonde COLLE les textes
//     (« PersonXy Nom2… »), donc une frontière de mot est un trou. Le texte entier est le seul découpage sûr.
//  Le SÉLECTEUR et la MESURE CHIFFRÉE sont toujours conservés : le correcteur garde de quoi travailler.
//  Coût mesuré sur les 424 textes distincts du profil GF : 23 masqués, dont 5 vrais noms ; 18 sur-masquages
//  (« eins », « mann », « andere », « berg », « neuer » — des moitiés de clefs de BANC, pas de personnes réelles).
//  ASSUMÉ : un mot allemand perdu ne coûte qu'un texte ; un nom manqué est une faute de règle.
// =============================================================================
import fs from "node:fs";
import { formesDeNoms, personnes } from "./noms.mjs";

const [cible, racine] = process.argv.slice(2);
if (!cible || !racine) { console.error("usage : masquer.mjs <gf.json> <racine>"); process.exit(2); }
const formes = formesDeNoms(racine);                         // lève si la liste est illisible ou vide : porte fermée
const pers = personnes(racine);
const a = JSON.parse(fs.readFileSync(cible, "utf8"));

const PAIE = /^(lohn|loehne)/;                               // lohn, lohnauto, lohnmonat, loehne + onglets/modales
const porteUnNom = (s) => { const b = String(s).toLowerCase(); return formes.some((f) => b.includes(f)); };
const masquerTextes = (s) => String(s).replace(/«[^»]*»/g, "« [masqué] »");
const masquerSiNom = (s) => String(s).replace(/«([^»]*)»/g, (tout, t) => (porteUnNom(t) ? "« [masqué] »" : tout));

let nPaie = 0, nNom = 0;
for (const c of a.cases) {
  const paie = PAIE.test(c.ecran);
  for (const d of c.defauts) {
    const av = d.mesure;
    d.mesure = paie ? masquerTextes(av) : masquerSiNom(av);
    if (d.mesure !== av) (paie ? nPaie++ : nNom++);
    // le sélecteur ne porte que des classes et des ancres, mais une ancre peut contenir une clef de personne
    if (porteUnNom(d.selecteur)) { let s = d.selecteur; for (const f of formes) s = s.replace(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "[masqué]"); d.selecteur = s; nNom++; }
  }
}
fs.writeFileSync(cible, JSON.stringify(a, null, 1) + "\n");
console.log(`masquage : ${pers.size} personnes lues dans les sources, ${formes.length} formes ; ${nPaie} mesures d'écran de paie masquées ; ${nNom} mesures masquées pour cause de nom.`);
```

### 12.7 `verif.mjs` — la porte

```js
// =============================================================================
//  M3.audit-gf · 12.11.2026 — LA PORTE. node verif.mjs <gf.json> <racine>  → code 1 si quoi que ce soit passe.
//  Recherche en SOUS-CHAÎNE, insensible à la casse, sur le fichier ENTIER (pas seulement les textes « … ») :
//  une clef de personne peut se cacher dans une ancre, un chemin, un nom de classe.
//  Si la liste nominative est illisible ou vide, formesDeNoms LÈVE : la porte reste fermée, rien ne part.
// =============================================================================
import fs from "node:fs";
import { formesDeNoms, personnes } from "./noms.mjs";

const [cible, racine] = process.argv.slice(2);
const formes = formesDeNoms(racine);
const pers = personnes(racine);
const brut = fs.readFileSync(cible, "utf8");
const bas = brut.toLowerCase();

// Les formes ENTIÈRES (« prénom nom », « prenom-nom ») ne doivent plus apparaître nulle part.
const entieres = [...pers].flatMap(([clef, nom]) => [nom, clef, nom.replace(/\s+/g, ""), nom.replace(/\s+/g, "_"), nom.replace(/\s+/g, ".")]).map((s) => s.toLowerCase());
const restent = [...new Set(entieres.filter((f) => f.length >= 4 && bas.includes(f)))];

const a = JSON.parse(brut);
let paie = 0;
for (const c of a.cases) if (/^(lohn|loehne)/.test(c.ecran)) for (const d of c.defauts)
  if (/«(?!\s*\[masqué\]\s*»)[^»]*»/.test(d.mesure)) { if (paie < 3) console.error("texte de paie en clair : " + d.mesure.slice(0, 70)); paie++; }

// et aucun texte « … » ne doit porter la moindre forme
let texte = 0;
for (const c of a.cases) for (const d of c.defauts) for (const m of String(d.mesure).matchAll(/«([^»]*)»/g)) {
  const t = m[1].toLowerCase();
  if (t.includes("[masqué]")) continue;
  const f = formes.find((x) => t.includes(x));
  if (f) { if (texte < 3) console.error(`texte porteur d'une forme (« ${f} ») : ${m[1].slice(0, 60)}`); texte++; }
}

console.log(restent.length ? "ÉCHEC — formes entières restantes : " + restent.join(", ") : `OK : aucune forme entière de nom (${pers.size} personnes, recherche en sous-chaîne sur le fichier entier)`);
console.log(paie ? `ÉCHEC — ${paie} textes d'écran de paie en clair` : "OK : aucun texte d'écran de paie en clair");
console.log(texte ? `ÉCHEC — ${texte} textes porteurs d'une forme de nom` : "OK : aucun texte porteur d'une forme de nom");
process.exit(restent.length || paie || texte ? 1 : 0);
```

Essai sur mes 1 356 cases partielles : `44 personnes, 1 174 formes ; 416 mesures d'écran de paie masquées ; 542 mesures masquées pour cause de nom` puis, à la porte, `OK` sur les trois contrôles (formes entières sur le fichier entier · textes de paie · textes porteurs d'une forme). M3.audit-admin verse `noms.mjs` + `porte.mjs` comme outil commun : je basculerai dessus dès que le chef le publie, et je garderai le mien comme second avis sur le profil GF.
