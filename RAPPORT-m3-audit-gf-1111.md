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
- [ ] **BLOQUÉ** : sonde complète GF — reprise au feu vert, même `.jsonl` (la dernière mesure gagne).
- [ ] **BLOQUÉ** : découverte puis mesure des modales.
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

## 12. Les trois scripts de masquage (non commités — le chef les verse dans `scripts/m3-css/` pour les 5 profils)

Rappel de la raison : `src/lib/demoData.js` l. 369-374 dit que seules les adresses et les numéros ont été rendus fictifs en août, et que **les NOMS sont restés** — ce sont ceux de vrais collègues.

### 12.1 `masquer.mjs`

```js
// M3.audit-gf — MASQUAGE AVANT COMMIT (règle permanente : aucune donnée de paie, aucun nom de personne dans le dépôt).
// node masquer.mjs <gf.json> <racine-du-worktree>
// 1. Écran de paie (lohn*, loehne, lohnauto, lohnmonat, y compris ses onglets et modales) → TOUT texte « … » devient « [masqué] ».
// 2. Partout ailleurs → tout nom propre de personne de la démo (prénom, nom, « Prénom Nom », id « prenom-nom ») devient [masqué].
// Le sélecteur et la mesure chiffrée sont conservés intacts.
import fs from "node:fs";
const [cible, racine] = process.argv.slice(2);
const a = JSON.parse(fs.readFileSync(cible, "utf8"));

// --- la liste nominative, lue dans les données de démo du worktree
const src = ["src/lib/demoData.js", "src/lib/demoWeltNetz.js", "src/lib/demoWeltOktober.js", "src/lib/demoWeltRest.js", "src/lib/demoSchichtenDev.js"]
  .map((f) => `${racine}/${f}`).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const voll = new Set();                                    // « Dorian Hellmann »
for (const m of src.matchAll(/id\s*:\s*"([a-zäöüß]+-[a-zäöüß]+)"\s*,\s*name\s*:\s*"([^"]+)"/g)) voll.add(m[2]);
for (const m of src.matchAll(/name:"([A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+)"/g)) voll.add(m[1]);
 for (const m of src.matchAll(/\bid\s*:\s*"([a-zäöüß]+-[a-zäöüß]+)"/g)) voll.add(m[1].split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "));
const teile = new Set();                                   // « Dorian », « Hellmann », « dorian-hellmann »
for (const n of voll) { for (const w of n.split(/\s+/)) if (w.length > 2) teile.add(w); teile.add(n.toLowerCase().replace(/\s+/g, "-")); }
const alle = [...voll, ...teile].sort((x, y) => y.length - x.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const RE_NOM = alle.length ? new RegExp("(?<![\\w-])(?:" + alle.join("|") + ")(?![\\w-])", "gi") : null;
const PAIE = /^(lohn|loehne)/;                             // lohn, lohnauto, lohnmonat, loehne + leurs onglets/modales
const nomsHors = (s) => (RE_NOM ? String(s).replace(RE_NOM, "[masqué]") : String(s));
// « … » est le texte relevé par la sonde ; c'est le SEUL endroit où un texte d'écran entre dans le .json
const texteHors = (s) => String(s).replace(/«[^»]*»/g, "« [masqué] »");

let nPaie = 0, nNoms = 0;
for (const c of a.cases) {
  const paie = PAIE.test(c.ecran);
  for (const d of c.defauts) {
    for (const k of ["mesure", "selecteur"]) {
      const av = d[k];
      let ap = paie && k === "mesure" ? texteHors(av) : av;
      ap = nomsHors(ap);
      if (ap !== av) { d[k] = ap; if (paie && k === "mesure") nPaie++; else nNoms++; }
    }
  }
}
fs.writeFileSync(cible, JSON.stringify(a, null, 1) + "\n");
console.log(`masquage : ${voll.size} personnes connues ; ${nPaie} mesures d'écran de paie masquées ; ${nNoms} occurrences de nom masquées hors paie.`);
console.log("personnes reconnues : " + voll.size);
```

### 12.2 `verif.mjs` — la porte : elle refuse la poussée

```js
// M3.audit-gf — VÉRIFICATION AVANT POUSSÉE : aucun nom de personne, aucun texte d'écran de paie en clair.
import fs from "node:fs";
const [cible, racine] = process.argv.slice(2);
const src = ["src/lib/demoData.js", "src/lib/demoWeltNetz.js", "src/lib/demoWeltOktober.js", "src/lib/demoWeltRest.js", "src/lib/demoSchichtenDev.js"]
  .map((f) => `${racine}/${f}`).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const voll = new Set();
for (const m of src.matchAll(/id\s*:\s*"([a-zäöüß]+-[a-zäöüß]+)"\s*,\s*name\s*:\s*"([^"]+)"/g)) voll.add(m[2]);
const j = fs.readFileSync(cible, "utf8");
let reste = 0;
for (const n of voll) for (const w of [n, ...n.split(/\s+/)]) {
  const re = new RegExp("(?<![\\w-])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w-])", "i");
  if (re.test(j)) { console.log("RESTE :", w); reste++; }
}
console.log(reste ? `ÉCHEC du masquage (${reste})` : `OK : aucun nom de la liste ne subsiste (${voll.size} personnes vérifiées)`);
const a = JSON.parse(j);
let fuite = 0;
for (const c of a.cases) if (/^(lohn|loehne)/.test(c.ecran)) for (const d of c.defauts)
  if (/«(?!\s*\[masqué\]\s*»)/.test(d.mesure)) { if (fuite < 3) console.log("texte de paie en clair :", d.mesure.slice(0, 60)); fuite++; }
console.log(fuite ? `ÉCHEC paie (${fuite})` : "OK : aucun texte d'écran de paie en clair");
process.exit(reste || fuite ? 1 : 0);
```

### 12.3 `candidats.mjs` — le filet : un nom que la démo n'aurait pas déclaré

```js
// repère, dans le .json AVANT masquage, les suites « Mot Mot » capitalisées : candidats « nom de personne »
import fs from "node:fs";
const a = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const connus = new Set(JSON.parse(fs.readFileSync(process.argv[3], "utf8")));
const c = new Map();
for (const x of a.cases) for (const d of x.defauts) {
  for (const m of String(d.mesure).matchAll(/«\s*([^»]*)\s*»/g)) {
    for (const n of m[1].matchAll(/\b([A-ZÄÖÜ][a-zäöüß]{2,})\s+([A-ZÄÖÜ][a-zäöüß]{2,})\b/g)) {
      const s = n[1] + " " + n[2];
      if (connus.has(s)) continue;
      c.set(s, (c.get(s) || 0) + 1);
    }
  }
}
console.log([...c].sort((x, y) => y[1] - x[1]).slice(0, 60).map(([s, n]) => `${n}× ${s}`).join("\n"));
console.log("---", c.size, "suites distinctes hors liste connue");
```

Sur mes 1 356 cases mesurées : **14 suites « Mot Mot » hors liste, toutes des libellés allemands ordinaires** (`Diese Eintragung`, `Neues Projekt`, `Alle Mitarbeiter`, `Mein Konto`…), **aucun nom de personne**. Le contrôle sera rejoué sur les données complètes et toute suite nouvelle sera traitée comme un nom.
