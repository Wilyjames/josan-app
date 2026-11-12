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

## 7. LA MESURE — faite, sous vitest, sous la garde

### 7.1 Les 5 passages navigateur, et leurs preuves

Tous lancés par `scripts/m3-css/lanceur-sur.sh … npx vitest run --project baenke scripts/m3-css/instrument.test.js`, depuis l'arbre gardé, après `rm -rf "${R:?}/dist"`.

| # | instrument | ce qu'il a fait | durée | tentatives sortantes | requêtes hors 127.0.0.1 |
|---|---|---|---|---|---|
| 1 | `sonde.mjs` lot 1 (22 écrans) | 700 lignes | 4 min 27 | **0** | **0 (WebSocket 0)** |
| 2 | `sonde.mjs` lot 2 (22 écrans) | +698 lignes | 4 min 01 | **0** | **0 (WebSocket 0)** |
| 3 | `sonde.mjs` lot 3 (22 écrans) | +740 lignes | 4 min 30 | **0** | **0 (WebSocket 0)** |
| 4 | `pilote-modales.mjs` (mesure) | 240 lignes, 12 calques | 4 min 35 | **0** | **0 (WebSocket 0)** |
| 5 | `verif-oeil.mjs` (6 photos + géométrie) | 6 cas | 2 min | **0** | **0 (WebSocket 0)** |

Les 5 fichiers de preuve portent les mêmes lignes :

```
GARDE-OK (6dfaaf9adb ancêtre de a14a223f9b)
env : aucune adresse Supabase réelle (VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_URL)
clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)
monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau
requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
```

`dist/` supprimé avant chaque lancement et après le dernier ; `git ls-files dist` est vide (artefact non suivi).

### 7.2 Un passage ROUGE, et pourquoi c'est une bonne nouvelle

La découverte des modales est tombée en échec sur `expect(r.fremd).toEqual([])`, avec une seule entrée :
`https://api.whatsapp.com/send?phone=…`.
**L'abri l'a coupée et le lanceur l'a dénoncée** : rien n'est parti. La cause est de mon côté — en cliquant les boutons au hasard pour trouver les calques, le pilote a cliqué un **lien sortant** (le partage WhatsApp de l'écran `wa`). Corrigé : le pilote ignore désormais tout `a[href]` dont l'origine n'est pas celle de la page, à l'énumération comme au clic. La mesure qui a suivi est verte, 0 requête.

C'est aussi la démonstration que le dispositif d'A fait ce qu'on lui demande : une tentative sortante, même provoquée par un clic légitime de l'app, rend le banc rouge au lieu de passer inaperçue.

### 7.3 Deux fautes de ma part pendant la découverte

1. Mon motif d'ouvreurs contenait `melden`, qui attrape « **Ab**melden ». Le pilote s'est **déconnecté** au premier écran ; les 65 suivants sont sortis « écran introuvable » et la carte ne contenait qu'un calque. Corrigé par une liste d'exclusion (`abmeld|logout|löschen|verlassen|…`) **et** par un contrôle, après chaque clic, que le menu latéral est encore là — sinon le contexte est rouvert. Deuxième passe : **66/66 écrans atteints, 0 introuvable, 126 ouvertures de calque**.
2. J'avais pris un vrai collègue en exemple dans un commentaire de code (§12.0). Déclaré, corrigé depuis `HEAD`, rien réécrit.

## 8. Ce que l'audit donne

| | |
|---|---|
| cases totales | 2 420 (121 cases-écran × 10 largeurs × 2 thèmes) |
| **mesurées** | **2 378** |
| **en erreur** | **0** |
| sans objet | 42 — les 7 onglets de `fuel` au pointeur fin, qui ne sont pas peints (RÉSUMÉ §1.1) |
| couverture de ce qui existe | **2 378 / 2 378** |
| écrans / onglets / calques | 66 / 43 / 12 |
| défauts | 13 252, en 523 familles |

Par critère : `cible<44` 9 916 (dont **8 092 souris** et **1 824 tactile**), `var-non-definie` 1 688 (4 familles), `contraste` 991, `texte-deborde` 642, `sombre-casse` 9, `chevauchement` 6, `hscroll` 0, `sticky-transparent` 0, `cls` 0.

**Vérification à l'œil des 10 défauts les plus répandus : 0 faux positif.** Six vérifiés par photo ET par géométrie (boîte, label, `::before`/`::after` absolus, padding, min-width/min-height du parent) ; quatre — les `var(--x)` — vérifiés dans les sources, ce qu'aucune photo ne peut faire. Détail et verdicts dans le RÉSUMÉ §3.

## 9. Trois corrections apportées aux outils partagés

Le détail des deux premières est aux §9.1-9.4 ; la troisième est née de la lecture du tableau final.

### 9.7 `audit-json.mjs` désignait des fixtures de banc comme « porteur probable »

Le pathspec `':!src/**/__tests__/**'` **n'exclut pas** `src/__tests__/…` : le wildmatch de git exige au moins un répertoire entre les deux. S'y ajoutent `src/diagnose/*.json` (inventaires générés) et des `.md`. Résultat avant correction :

| sélecteur | porteur annoncé | porteur réel |
|---|---|---|
| `.nav-faden-stern` | `src/diagnose/schirme-nach-abbildung.json` | `src/modules/navigation/NavFaden.jsx` |
| `.zentrale-glied` | `src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx` | `src/modules/gemeinsam/ZentraleBand.jsx` |
| `.linkbtn` (kf-lt) | `src/__tests__/rev-datencenter-1111/HORS-PERIMETRE.md` | `src/components/SignaturPad.jsx`, `src/legacy/App.jsx` |

C'est la colonne qui décide **qui corrige**. Correction appliquée dans mon arbre (non commitée, l'outil est au chef) : ajouter `':!src/__tests__/**'`, `':!src/diagnose/**'`, `':!**/*.md'`, et `':!**/*.test.jsx'` aux deux appels. La seconde ligne complète aussi la correction d'audit-ma : des `var(--x)` définies seulement dans des fixtures `.jsx` **non suffixées** sous `src/__tests__/…/browser/` comptaient encore comme « définies ». Porteur résolu après correction : **11 246 défauts sur 13 252**.

## 10. Une décision du chef que la mesure corrige

Décision reçue : « `--slate`, `--t-basis`, `--line-soft`, `--st-err` : déjà corrigés par `m3/css-styles-1111 @e2e8eaedbb` → marqués “corrigé (non fondu)”. »

Vérifié commit par commit, usage par usage, entre ma base `a14a223f9b` et la tête de cette branche :

| variable | usages dans la base | usages sur la branche | verdict |
|---|---|---|---|
| `--slate` | 1 | **0** | corrigé |
| `--t-basis` | 1 | **0** | corrigé |
| `--line-soft` | 6 | **3** | **PAS corrigé — reste ouvert** |
| `--st-err` | 1 | 1, et c'est le banc qui ASSERTE son absence (`faute-css-divers-browser.test.js:102`) | corrigé |

Les 3 usages restants de `--line-soft` sont vivants : `src/modules/smart/verbunden.css.txt` l. 45 (`.vb-kopf:hover{background:var(--line-soft)}`), l. 76 (`border-top`), l. 91 (`.vb-geh:hover`). Le `.css.txt` est injecté en feuille inline — c'est d'ailleurs ainsi que la sonde l'a vu (`‹inline›`). **Trois des quatre variables se ferment, la quatrième non.** Marqué comme tel dans le RÉSUMÉ ; signalé au chef, c'est à lui de trancher pour les 5 profils.

(À noter aussi : `e2e8eaedbb` lui-même ne touche qu'un fichier de documentation. C'est la BRANCHE à cette tête qui porte les corrections, pas ce commit.)

## 11. POINT D'ARRÊT — travail terminé

- [x] Bus et `PROTOCOLE.md` lus et appliqués ; branche `m3/audit-gf-1111` depuis @8ccb1e3112.
- [x] Deux arrêts navigateur respectés (A …bg3j, A …1mqz), `ps` vide et `dist/` supprimé à chaque fois, déclarés au chef.
- [x] Arbre gardé `a14a223f9b` (`GARDE-OK 6dfaaf9adb`), outils @52f3a15b12, lancement **par vitest** sous `lanceur-sur.sh`.
- [x] Mesure complète : 2 378 cases, **0 erreur**, 5 preuves vertes, **0 requête sortante, 0 WebSocket, 0 tentative** à chaque passage.
- [x] 12 calques mesurés aux 10 largeurs × 2 thèmes ; les 2 calques globaux comptés une fois.
- [x] `docs/audit-css-1111/gf.json` et `gf-RESUME.md` écrits ; masqueur et porte communs passés (**code 0**), second contrôle propre au poste passé sur les noms entiers et la paie.
- [x] 10 défauts les plus répandus vérifiés : **0 faux positif**.
- [x] 3 corrections d'outils partagés remontées au chef avec leur diff.
- [ ] RENDU au chef — dernier geste.

Rien n'est en cours, aucun processus ne tourne, aucune session n'a été ouverte.
