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
| 12 | tous écrans | tiroir de l'assistant (`.jd-tiroir`, `data-anker="josan-tiroir"`) | `src/modules/smart/components/JosanTiroir.jsx` |
| 13 | tous écrans | confirmation | `src/components/Bestaetigen.jsx` |
| 14 | `stamm` | changement de mot de passe | `src/legacy/App.jsx:3608` |

Le pilote retiendra les 5 à 10 plus utilisées de cette liste après sa passe de **découverte** (qui confirme, écran par écran, quel bouton ouvre réellement quoi) — découverte qui demande le navigateur, donc le feu vert.

### 6.4 Le pilote de modales est écrit

`scripts/m3-css/pilote-modales.mjs` (non commité, code reproduit au §8 de ce rapport). Il appelle la **même** `messen()` que la sonde, écrit la **même** forme de ligne, avec `view = "<écran>⧉<modale>"`, aux 10 largeurs × 2 thèmes, tactile ≤ 1180. Il refait dans son propre code le forçage des 7 variables Supabase, pose `page.route` **et** `ctx.routeWebSocket` avant `newPage`, et rouvre la modale **à chaque largeur** (une modale posée à 1440 puis rétrécie ne se mesure pas comme une modale ouverte à 360).

## 7. LA MESURE — faite deux fois, et pourquoi

### 7.1 La première passe était incomplète, et ma conclusion était fausse

Première passe (sonde @52f3a15b12) : 2 378 cases, 0 erreur, **42 manquantes** — les 7 onglets de `fuel` au pointeur fin. J'avais conclu « sans objet » : au pointeur fin ces onglets ne sont pas peints, donc il n'y aurait rien à mesurer.

**C'était faux, et le chef a eu raison de le refuser.** Ces onglets sont *atteignables* : un utilisateur souris clique le groupe et ils se peignent. J'avais mesuré ce que la sonde peint par défaut, pas ce que l'utilisateur peut atteindre — ce n'est pas la même question, et c'est la seconde qui fait un audit.

La sonde corrigée (@5ddac4a119, puis @f6df498425) prend les `[role=tab]` masqués porteurs de `data-gruppe` **et** les bandes de « Reiter » sans `role="tab"` (`.ln-reiter>button`). Ce que la première passe ne voyait pas, chez GF :

| | première passe | seconde passe |
|---|---|---|
| cases-écran | 109 | **146** |
| onglets | 43 | **68** |
| `ln›` | **0** | 9 |
| `assistent›` | **0** | 5 |
| `plan›` | **0** | 4 |
| `fuel›` | 9, mesurés au doigt seulement | 9, mesurés des deux côtés |
| cases manquantes | 42 | **0** |

Les sous-écrans de `ln` n'étaient mesurés sur **aucun profil** : c'est un trou de couverture de toute la campagne, pas seulement du mien.

### 7.2 Les passages navigateur et leurs preuves

Tous lancés par `scripts/m3-css/lanceur-sur.sh … npx vitest run --project baenke scripts/m3-css/instrument.test.js`, depuis l'arbre gardé, après `rm -rf "${R:?}/dist"`.

| instrument | ce qu'il a fait | durée | tentatives sortantes | requêtes hors 127.0.0.1 |
|---|---|---|---|---|
| `sonde.mjs` lot 1 (22 écrans) | 1 060 lignes | 6 min 36 | **0** | **0 (WebSocket 0)** |
| `sonde.mjs` lot 2 | +880 | 5 min 16 | **0** | **0 (WebSocket 0)** |
| `sonde.mjs` lot 3 | +740 | 4 min 27 | **0** | **0 (WebSocket 0)** |
| `pilote-modales.mjs` | 240 lignes, 12 calques | 4 min 35 | **0** | **0 (WebSocket 0)** |
| `verif-oeil.mjs` | 6 cas, photos + géométrie | 2 min | **0** | **0 (WebSocket 0)** |

Chaque fichier de preuve porte :

```
GARDE-OK (6dfaaf9adb ancêtre de a14a223f9b)
env : aucune adresse Supabase réelle (VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_URL)
clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)
monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau
requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
```

`dist/` supprimé avant chaque lancement et après le dernier ; `git ls-files dist` est vide (artefact non suivi).

### 7.3 Un banc ROUGE, et c'est une bonne nouvelle

La découverte des modales est tombée sur `expect(r.fremd).toEqual([])` avec une seule entrée : `https://api.whatsapp.com/send?phone=…`. **L'abri l'a coupée, rien n'est parti, et le banc est devenu rouge au lieu de laisser passer.** La cause est de mon côté : en cliquant les boutons pour trouver les calques, le pilote a cliqué le partage WhatsApp de l'écran `wa`. Corrigé — le pilote ignore désormais tout `a[href]` dont l'origine n'est pas celle de la page, à l'énumération comme au clic.

### 7.4 Deux autres fautes de ma part

1. Mon motif d'ouvreurs contenait `melden`, qui attrape « **Ab**melden ». Le pilote s'est **déconnecté** au premier écran ; les 65 suivants sont sortis « écran introuvable ». Corrigé par une liste d'exclusion **et** par un contrôle, après chaque clic, que le menu latéral est encore là. Deuxième passe : 66/66 écrans, 0 introuvable, 126 ouvertures de calque.
2. Un vrai collègue pris en exemple dans un commentaire de code (§12.0). Déclaré avec ses SHA, corrigé depuis `HEAD`, rien réécrit.

## 8. Ce que l'audit donne

| | |
|---|---|
| cases totales | **2 920** (146 cases-écran × 10 largeurs × 2 thèmes) |
| **mesurées** | **2 920 — 100 %** |
| **erreurs** | **0** |
| **manquantes** | **0** |
| écrans / onglets / calques | **66 / 68 / 12** |
| défauts | **17 989**, en **619** familles |

Par critère : `cible<44` **12 951** (souris 10 200, tactile 2 751) · `var-non-definie` **2 144** (4 familles) · `contraste` **1 560** · `texte-deborde` **1 256** · `chevauchement` **60** · `sombre-casse` **9** · `sticky-transparent` **8** · `cls` **1** · `hscroll` **0**.

Le seul CLS au-dessus du seuil : `fzversicherung` à 320/dunkel, **0,207**. Le seul `sticky-transparent` : `section[data-anker="lnd-file"].lnd-file`, `position:sticky` sur fond `rgba(0,0,0,0)` — ce n'est pas un voile de modale, c'est une vraie bande collante transparente.

**Vérification à l'œil des 10 défauts les plus répandus : 1 faux positif sur 10.** Cinq confirmés par photo ET par géométrie, quatre — les `var(--x)` — par les sources, et un écarté :

> `texte-deborde` sur `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` (246 cases) — **FAUX POSITIF**. Le glyphe « ‹ » dépasse de 6 px la boîte de CONTENU d'un bouton de 32×32 à `padding:1px 6px`, mais `overflow` est `visible` : rien n'est coupé, le chevron est centré et entièrement lisible (photo : navigateur de semaine « ‹ KW 46 · 09.11-15.11.26 ▾ › »), et la cible réelle est 44×44 par un `::after` absolu — le bouton est **conforme**. Le critère vise un texte coupé ou qui déborde visiblement de son conteneur ; ici il déborde dans son propre padding, ce à quoi sert le padding.

Les trois défauts les plus répandus sont le **même composant** — le fil d'Ariane, `src/modules/navigation/NavFaden.jsx` : `nav-faden-teil` 124×17,8 (868 cases), `nav-faden-stern` 28×17,8 (868), `nav-faden-link` 97×17,8 (480). Un seul correctif ferme **2 216 cases**.
Et `kf-lt > warn-gross > button.linkbtn` mérite d'être cité : `min-width:44px` **est** posée, `min-height` reste 0 — la règle n'a été appliquée qu'en largeur.

## 9. Trois corrections apportées aux outils partagés

Les deux premières sont aux §9.1-9.4 ; la troisième est née de la lecture du tableau.

### 9.7 `audit-json.mjs` désignait des fixtures de banc comme « porteur probable »

`':!src/**/__tests__/**'` **n'exclut pas** `src/__tests__/…` : le wildmatch de git exige un répertoire entre les deux. S'y ajoutent `src/diagnose/*.json` et des `.md`.

| sélecteur | porteur annoncé | porteur réel |
|---|---|---|
| `.nav-faden-stern` | `src/diagnose/schirme-nach-abbildung.json` | `src/modules/navigation/NavFaden.jsx` |
| `.zentrale-glied` | `src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.jsx` | `src/modules/gemeinsam/ZentraleBand.jsx` |
| `.linkbtn` (kf-lt) | `src/__tests__/rev-datencenter-1111/HORS-PERIMETRE.md` | `src/components/SignaturPad.jsx`, `src/legacy/App.jsx` |

C'est la colonne qui décide **qui corrige**. Versée par le chef dans l'outil commun. La même ligne complète la correction d'audit-ma : des `var(--x)` définies seulement dans des fixtures `.jsx` **non suffixées** sous `src/__tests__/…/browser/` comptaient encore comme « définies ». Porteur résolu après correction : **15 526 défauts sur 17 989**.

## 10. Une décision du chef que la mesure corrige

Décision reçue : les quatre `var(--x)` seraient « déjà corrigées par `m3/css-styles-1111 @e2e8eaedbb` ». Vérifié usage par usage entre ma base et la tête de cette branche :

| variable | base d'audit | branche | verdict |
|---|---|---|---|
| `--slate` | 1 usage | **0** | corrigé |
| `--t-basis` | 1 | **0** | corrigé |
| `--line-soft` | 6 | **3** | **PAS corrigé — reste ouvert** |
| `--st-err` | 1 | 1, et c'est le banc qui ASSERTE son absence | corrigé |

Les 3 usages restants de `--line-soft` sont vivants : `src/modules/smart/verbunden.css.txt` l. 45, 76, 91 — feuille injectée inline, c'est ainsi que la sonde l'a vue (`‹inline›`). **Trois se ferment, la quatrième non.** Le chef a passé le dossier à M2, propriétaire du module Smart.

(À noter : `e2e8eaedbb` lui-même ne touche qu'un fichier de documentation ; c'est la BRANCHE à cette tête qui porte les corrections.)

## 11. POINT D'ARRÊT — travail terminé

- [x] Bus et `PROTOCOLE.md` lus et appliqués ; branche depuis @8ccb1e3112.
- [x] Deux arrêts navigateur respectés (A …bg3j, A …1mqz), `ps` vide et `dist/` supprimé, déclarés au chef.
- [x] Arbre gardé `a14a223f9b` (`GARDE-OK 6dfaaf9adb`), lancement **par vitest** sous `lanceur-sur.sh`.
- [x] Première passe refusée par le chef à juste titre ; **passe complète refaite** avec la sonde corrigée.
- [x] **2 920 / 2 920 cases, 0 erreur, 0 manquante** ; 5 preuves vertes, 0 requête sortante, 0 WebSocket, 0 tentative.
- [x] 12 calques mesurés aux 10 largeurs × 2 thèmes ; les 2 calques globaux comptés une fois.
- [x] Portes : JSON **code 0**, `--texte` sur le RAPPORT **code 0** et sur le RÉSUMÉ **code 0**, second avis propre au poste : 0 nom entier.
- [x] 10 défauts les plus répandus vérifiés : **1 faux positif**, nommé avec sa raison.
- [x] 3 corrections d'outils partagés remontées au chef avec leur diff ; une décision du chef corrigée par la mesure.
- [ ] RENDU — dernier geste.

Rien n'est en cours, aucun processus ne tourne, aucune session n'a été ouverte.
