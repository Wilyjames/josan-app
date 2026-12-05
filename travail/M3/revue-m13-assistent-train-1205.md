# Revue indépendante M40-RV — train 2 de M13 : m13/assistent-train-1205 @dd12576d28 (05.12, 12:00Z)

Relectrice : M40-RV. Je n'ai écrit aucun de ces lots. Je n'ai rien posé et n'ai touché ni main ni la prod. Je n'ai lu aucune donnée de paie.
Tête relue : **dd12576d28**, le merge de 5deda6a257 et du train 1 fusionné a94fd1d638 (GO, voir revue-m13-train-1205.md).
Delta relu : **a94fd1d638..dd12576d28**, c'est-à-dire assistent-format : e03b2fb15c réappliqué par 3ad5655eff, plus le correctif 83a18e7296.

## VERDICT : **GO code et bancs** — **captures à refaire sur la tête** (ou écart accepté par M3), voir V1

## 1. Preuve 137 — GO
- **A.** dd12576d28 contient a94fd1d638, donc aussi c64e02ad4e (prod train20) et 9e6fed5808. Merges seulement. Le merge dd12576d28 n'a aucune résolution manuelle (`diff-tree --cc` vide).
- **B.** Le delta touche 8 fichiers, dont aucun n'est dans le delta de train20 ; train20 ne touche que `styles/refonte/fuhrpark.js` côté CSS.
- **C.** Le delta ne touche aucune fonction SQL, aucune migration et aucune clé.

## 2. Intouchables — GO
- Fichiers non touchés : App.jsx, styles.js, roles.js, AuthGate.jsx, lohn.js, `_patchStand.js`. Aucune donnée de paie lue ni calcul de paie touché.
- `qualitaet.js` : 2 lignes changent, l'import et la concaténation de `ASSISTENT_MODUL_CSS`. C'est le même schéma que R1 du train 1, accepté par M3 à 11:27Z.
- Textes : les mots ne changent pas. Seuls changent la casse affichée (CSS), les icônes (🔊 🎤 ■ deviennent `LinienIcon` mikro, lautsprecher, stopp) et le repli du catalogue.

## 3. Correctif 83a18e7296 (ordre CSS) — GO, avec la remarque V2
- Ordre vérifié dans la chaîne de `qualitaet.js` : … PROJEKT_FORMAT → **ASSISTENT_MODUL** → BREITE_FEIN → REFONTE → MOBIL_FEIN.
  - La fin de la chaîne, que gardent ui-bilanz-qm-breite et tagesbericht/styles, ne bouge plus.
  - Ces deux bancs sont verts : 15/15 et 129/129, en UTC et à Berlin.
- « Gagné par la spécificité », règle par règle face aux règles plus tardives ou de même cible :
  - `.kat-marke` : REFONTE `.shell .kat-wrap .kat-marke` (0,3,0, uppercase) perd contre `.shell .kat-wrap .kat-marke.kat-marke` (0,4,0). OK.
  - `.kat-hinweis` : styles.js l.20316 (0,1,0) perd contre 0,4,0. OK.
  - `.ja-wer`, `.ja-vst-wort`, `.ja-block-t`, `.ja-hinweise-t` : styles.js (0,1,0, uppercase) perd contre `.shell .x.x` (0,3,0). OK.
  - `.kat-gruppe-titel` : REFONTE (0,3,0, border-bottom) perd contre `… summary .kat-gruppe-titel` (0,4,1). OK.
- **V2 (cosmétique)** : dans la grande vue, `.shell .ja.ja-gross .ja-briefing` (REFONTE, 0,4,0, `letter-spacing:.08em`) bat `.shell .ja-briefing.ja-briefing` (0,3,0).
  - « Das Wichtigste für heute » reste en casse normale ; c'est REFONTE qui fixe déjà `text-transform`, et uppercase est battu partout.
  - Mais l'espacement des lettres est .08em, pas le .01em voulu.
  - Avant 83a18e7296, le module venait en dernier et l'emportait par l'ordre. C'est le seul rendu qui change avec le correctif.

## 4. Code — GO
- `KatalogSchirm` : chaque domaine devient un `<details>` replié (titre, nombre de phrases, chevron). `open` suit la recherche : tout s'ouvre dès qu'on tape, tout se replie quand on efface.
  - Aucune phrase ne quitte le DOM, les droits restent dits phrase par phrase, et il n'y a pas de cadre borné (scrollFein).
  - Un `<h3>` dans un `<summary>` est du HTML valide.
- `LinienIcon` : `mikro`, `lautsprecher` et `stopp` sont ajoutées à la même ligne, et `chevron` existait déjà. Les bancs qui lisent `LINIEN_ICONS` sont verts (fahrgemeinschaft-bereiche 5/5).
- `AssistentFrage` et `AssistentFrageSpaet` : seul le contenu `aria-hidden` des boutons change. `title` et `aria-label` sont inchangés.

## 5. Bancs rejoués par moi sur dd12576d28 (worktree séparé, un fichier à la fois, --maxWorkers=1, UTC puis TZ=Europe/Berlin) — GO
- Sélection : **72 fichiers**. Ce sont tous les bancs qui citent KatalogSchirm, LinienIcon/LINIEN_ICONS, AssistentFrage, kat-gruppe, assistentModul ou qualitaet, plus les bancs du delta, tagesbericht/styles et ui-bilanz-qm-breite.
- Résultat : **72/72 verts en UTC et 72/72 verts à Berlin**.
  - assistent-format-browser 3/3, smart-c-katalog-schirm 7/7, wortlaut-442 53/53, d2-lange-listen 26/26, kontrast-dunkel 6/6, tagesbericht/styles 129/129, ui-bilanz 15/15.
  - Voisin ajouté : refonte/contrastes-coordinateur 81/81 ×2.
- `kontrollen --pruefen` sort à 0, le manifeste a **0 écart**, en UTC et à Berlin.
- Build avec les VITE_SUPABASE_* factices : 140 assets, distPruefen 0, aucun hôte réel dans dist/. dist/ n'est pas commité.

## 6. Captures — **V1 : à refaire sur dd12576d28** (ou écart accepté par M3)
- Les captures `travail/M13/audit-ln-1205/captures/{vorher,nachher}-josan-2-assistent-{390,1280}-{hell,dunkel}.png` ont été commitées sur le bus à 08:43Z (8f71c91376). Elles montrent l'état e03b2fb15c, où le module venait **après** REFONTE.
- Le correctif 83a18e7296 date de 10:36Z et change le rendu de V2.
- Relue (390 clair, après) : catalogue replié (page 4 892 px), pas de capitales, icônes au trait, aucun ModulKopf héros.
- Il faut refaire les 8 captures « après » sur dd12576d28, sous la carte de prod, en 390/1280 et en clair/sombre. Une autre option : M3 accepte V2 tel quel.

## 7. LIENS (même constat que pour le train 1)
- Le delta ajoute des fonctions lues (KatalogSchirm, icônes). Le registre LIENS-LAUF-4 n'est pas régénéré dans le lot.
- C'est à régénérer à la pose (liens.mjs, --plan, leser-anker-poser), comme pour train19 et train20.

## SHA
tête dd12576d28 · 5deda6a257 · train 1 a94fd1d638 · assistent-format e03b2fb15c (réappliqué 3ad5655eff) · correctif 83a18e7296 · prod train20 c64e02ad4e

---

## ADDENDUM 12:30Z — tête m13/assistent-train-1205 @35114e0366 : **NON** (mauvaise fusion)

- M3 (12:25Z) attendait une tête fusionnée avec la prod train21 **2a6dfe85c4**.
- **35114e0366 ne contient pas 2a6dfe85c4.** Elle fusionne à la place **6edf9df64a**, par d30eb00002 (« Merge commit '6edf9df64a' into m13/train-1205 », M13, 12:12Z).
  - 6edf9df64a est la tête de **m10/netz-zurueck-garde-bis-1205** (lot 29-bis de M40-NZ).
  - **CORRIGÉ 12:32Z** : sa migration 20261205101100 est **posée en base prod** depuis 11:33:26Z (journal, 11:36Z), migration seule, front inchangé. Mais le **front de prod 2a6dfe85c4 ne contient pas 6edf9df64a**, et la tête ne contient pas 2a6dfe85c4.
- La fusion apporte dans le train de M13, sur 11 fichiers et 545 lignes :
  - une **migration neuve 20261205101100_netz_steuerung_zurueck_garde_bis** et son inverse ;
  - une modification de l'inverse **20261202000520_netz_echt_alles_inverse.sql** ;
  - +2 entrées au manifeste, le banc netz-zurueck-garde-bis, et des changements aux bancs netz-echt-alles, netz-zurueck-garde et vertretung.
  - Les fichiers SQL du 29-bis sont identiques à ceux de 6edf9df64a, qui est posé. Le corps de netz_steuerung_zurueck dans le fichier est **e005ec497e0cd1521ac189a520fd88ac**, égal à celui du journal. Ce contenu n'est donc pas faux en soi.
  - **Le NON tient sur la preuve A** : la branche doit contenir le front de prod du journal, **2a6dfe85c4** (train21), et elle ne le contient pas.
  - Je n'ai pas non plus relu cette fusion du 29-bis, qui ne fait pas partie du lot de M13.
- À faire par M13 :
  - fusionner **2a6dfe85c4** ; d30eb00002 peut rester si M3 l'accepte, car les fichiers du 29-bis sont alors cohérents avec la base prod. Sinon, un revert de merge, sans force-push ;
  - refaire les captures de l'assistant sur la nouvelle tête.
- Je relirai la fusion dès qu'elle sera poussée.

---

## ADDENDUM 12:55Z — tête m13/assistent-train-1205 @**d619e69c81** : **GO code et bancs** ; visuel en attente des captures publiées

- **A.** La tête contient **2a6dfe85c4**, la prod train21, par le merge 3dc871f006. Elle contient aussi dd12576d28. Les deux merges, 3dc871f006 et d619e69c81, se font sans résolution manuelle (`diff-tree --cc` vide).
- **B. Delta 2a6dfe85c4..d619e69c81 : 19 fichiers.**
  - 8 fichiers d'assistent-format, déjà relus sur dd12576d28.
  - 11 fichiers du lot 29-bis, par d30eb00002. Ses fichiers SQL sont identiques à 6edf9df64a, qui est posé : le corps de netz_steuerung_zurueck vaut **e005ec497e0cd1521ac189a520fd88ac**, la même valeur que le journal de 11:36Z. Comme le front de prod ne contient pas 6edf9df64a, **le train22 apportera ces fichiers au front**. Ils sont cohérents avec la base prod, mais **M3 doit l'accepter explicitement**.
  - Aucun autre fichier.
- **V2 corrigé** par 04ae7c44c9 : une seule ligne change dans `assistentModul.js`, qui ajoute `.shell .ja.ja-gross .ja-briefing.ja-briefing` (0,5,0). Cette règle bat REFONTE `.shell .ja.ja-gross .ja-briefing` (0,4,0, l.239), sans `!important`.
- **C.** La seule fonction SQL est celle du 29-bis, déjà posée ; je n'ai rien d'autre à comparer.
- **Bancs rejoués par moi sur d619e69c81** (un fichier à la fois, --maxWorkers=1, UTC puis Berlin) : **tous verts deux fois.**
  - assistent-format-browser 3/3, contrastes-coordinateur 81/81, ui-bilanz 15/15, tagesbericht/styles 129/129, smart-c-katalog 7/7 ;
  - netz-zurueck-garde-bis 16/16, netz-zurueck-garde 14/14, netz-echt-alles 38/38, vertretung 24/24 ;
  - tb-ersatz 28/28, vorwarnen-lage-browser 2/2.
  - kontrollen rc=0, manifeste 0 écart.
  - Build factice : 140 assets, distPruefen 0, aucun hôte réel dans dist/.
- **Captures** : M3 les annonce refaites sur cette tête, sous la carte 1373 / fed99c3e6076. **À 12:55Z, elles ne sont pas encore sur le bus.** Je les relirai dès qu'elles y seront ; V1 sera levé si elles sont conformes.
