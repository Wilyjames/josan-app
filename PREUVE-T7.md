# PREUVE-T7 — relecture adverse H2-bis tour 7 (4aeeb0f2c)

**Verdict : REJETÉ.**
- Pas de bloquant. B-1 est corrigé : aucun plantage, dans les deux sens de bascule, sur 5 bascules de suite et pendant qu'une boîte est ouverte.
- Deux MAJEURS :
  - **MA-1** : régression hors ligne due à l'import dynamique (mi-2). Dans le bandeau, les deux gestes d'une `spur_zu_gross` sont morts hors ligne, et « Version des Kollegen behalten » échoue sans un mot.
  - **MA-2** : conflit de CODE dans OfflineLeiste.jsx au merge-tree contre 78c7a3e0d et contre 0da52d588. Selon la règle du train, la branche serait exclue.

## Identité
- origin/coord/h2-bis = 4aeeb0f2c, en avance rapide depuis 8587f0f62 (`merge-base --is-ancestor` : vrai). Deux commits.
- Patch-id `--stable`, tous conformes à l'annonce :
  - f9e3dbd1c → 5ac56f3ab7e6… ;
  - 4aeeb0f2c → e385b7a0fad1… ;
  - ensemble (8587f0f62..4aeeb0f2c) → **3d4b27dbb1b89f5ec788b56fe858d00d070646db**.
- Fichiers du tour : OfflineLeiste.jsx, App.jsx, ausstandDatei.js, h2bis-tour6.test.js (adapté) et h2bis-tour7.test.js (nouveau). Aucun artefact fabriqué du LAUF 4.
- App.jsx : `diff -U0 8587f0f62 4aeeb0f2c` donne exactement `@@ -3945 +3945` et `@@ -3947 +3947`, numstat 2/2. Ce sont deux remplacements purs.
- storage.js n'est pas touché ; storage.js:437 vient de la base et n'est pas compté.
- Invariants : App.jsx 22520 · roles.js 1901 · styles.js 21440.

## Constats

### BLOQUANT
Aucun.

### MAJEUR

**MA-1 · Hors ligne, les gestes `spur_zu_gross` du bandeau ne marchent plus.** Lignes : OfflineLeiste.jsx:347 et :410.

Le mécanisme :
- Au tour 7, `ausstandDatei.js` n'est plus chargé que par `import()`. Le build en fait un chunk séparé, `assets/ausstandDatei-*.js` (1,32 kB), qui n'est ni préchargé ni dans la coquille du SW (`KERN`, public/sw.js:87).
- Le SW ne met en cache un JS haché qu'au premier chargement EN LIGNE (sw.js:78-80). Or le chunk n'est demandé qu'au clic.
- Le bandeau ne rend ses lignes garées que hors ligne : `if (online) return null;` (OfflineLeiste.jsx:260).
- Les deux boutons ne sont donc visibles que dans l'état où leur module est inatteignable.

Les mesures :
- **Build de production + vrai `/sw.js`** (`sonde-t7/sw-prod.mjs`, `vite preview`). Le SW est actif, 10 JS en cache, le chunk App est en cache, le chunk ausstandDatei ne l'est PAS.
  - Réseau coupé : `import()` → « Failed to fetch dynamically imported module ».
  - Réseau rétabli : l'import réussit.
- **Rendu du vrai OfflineLeiste** (`sonde-t7/base-horsligne.mjs`), monté hors ligne, réseau réellement coupé :

| geste | base 8587f0f62 | tête 4aeeb0f2c |
|---|---|---|
| Meine Version als Datei sichern | fichier téléchargé (1), boîte ouverte | rien ; « Datei konnte nicht gesichert werden — nichts wurde verworfen » |
| Version des Kollegen behalten | boîte ouverte | **rien : ni boîte, ni message** (:410 n'a qu'un `console.warn`) |

Le même silence se produit avec un chunk en 404 (onglet resté ouvert après un déploiement), scénario D de `pw.mjs`.

Ce qui en découle :
- Rien n'est perdu : la saisie reste dans la file.
- Mais la décision du tour 4 (« deux gestes seulement ») n'est plus jouable sur le terrain.
- La consigne mi-2/mi-3 (« un chunk en 404 donne le message d'échec ») n'est pas tenue pour ce bouton.
- Le tiroir (App.jsx:3945), lui, n'est jamais muet, mais il tombe aussi hors ligne : les deux boutons y disent « Datei konnte nicht… », ce qui est faux pour « Kollege ».

Pistes, au choix du lot :
- un seul mode STATIQUE : dans OfflineLeiste, plus un remplacement pur d'une ligne d'import existante d'App.jsx ;
- ou précharger le module en ligne dès qu'une `spur_zu_gross` existe ;
- ou le mettre dans KERN.

Il faut aussi un message sur l'échec de « Kollege », et un banc qui coupe le réseau.

**MA-2 · Conflit de code au merge-tree.** Ligne : OfflineLeiste.jsx:71-73.

- `git merge-tree --write-tree 78c7a3e0d 4aeeb0f2c` → 1. Il y a 15 conflits : 14 d'artefacts (la même liste qu'au T6) **+ src/components/OfflineLeiste.jsx**.
- Contre 0da52d588 → 1, avec 18 conflits, dont le même OfflineLeiste.jsx.
- Le conflit est une insertion adjacente :
  - le hotfix 62365e7d6 (« hotfix(kaskade) ») ajoute `const [kaskaden, setKaskaden] = useState([]);` après `busy` ;
  - le tour 7 ajoute `const einzeln = useRef(null);` au même endroit.
- Au T6, le `useRef` vivait à :287 et ne conflictait pas : c'est le correctif B-1 qui crée ce conflit.
- Le train (lauf4-train, « Conflit de CODE : merge --abort, branche EXCLUE ») ne peut pas l'embarquer.
- La résolution est simple, garder les deux lignes. Vérifié : l'union passe ESLint (0 erreur).
- Correction attendue : intégrer 78c7a3e0d dans la branche du lot, puis refaire le banc.

### MINEURS
- **mi-a · le banc du lot ne garde pas mi-3 côté tiroir.** Le mutant MK (`.catch(()=>sagen(…,"err"))` → `.catch(()=>{})`, App.jsx:3945) passe les 17 fichiers h2bis. Ma sonde T1d le tue.
- **mi-b · libellé de l'échec dans le tiroir.** Un import raté sur « Version des Kollegen behalten » dit « Datei konnte nicht gesichert werden », alors qu'aucun fichier n'est en jeu (App.jsx:3945, sonde T1d).
- **mi-c · la boîte de « Meine Version als Datei sichern »**, ouverte APRÈS le téléchargement, s'intitule « Version des Kollegen behalten? ». C'est cohérent : MA version sort de la file et celle du collègue reste. Mais rien n'y rappelle que le fichier vient de partir.
- **mi-d · mi-5 tenu.** Ni « Verwerfen » ni ✕ : vérifié dans les deux boîtes et sur les deux boutons. La boîte garde la croix « × » de fermeture générique de FrageHost, qui vaut « Abbrechen » ; elle est commune à toutes les boîtes, ce n'est pas un défaut.

## Consigne
| point | réponse | preuve |
|---|---|---|
| B-1 : en ligne ↔ hors ligne, deux sens | tenu, 0 erreur | pw.mjs A et B |
| 5 bascules de suite | tenu (A : 5 hors/en ligne ; B : 5 en/hors ligne, monté hors ligne) | pw.mjs |
| bascule pendant qu'une boîte est ouverte | tenu : la boîte reste, puis on confirme → Papierkorb, « Eingabe verworfen » | pw.mjs C |
| aucun autre hook conditionnel (OfflineLeiste, ausstandDatei, Tafel, warteschlange) | tenu : ESLint `rules-of-hooks` 0 (la même règle tire sur la base, :287) | eslint |
| mi-1 : Papierkorb seulement si le fichier est parti ; MA, MB, MC, MH, MI tués, bandeau ET tiroir | tenu | tableau des mutants |
| mi-2 : import dynamique partout ; 404 → message, rien de verworfen | dynamique : oui (32 INEFFECTIVE au build, contre 33 au T6 ; celui d'ausstandDatei a disparu). 404 → rien de verworfen : oui. Message : **non pour « Kollege » du bandeau** | MA-1 |
| mi-3 : message d'échec à l'écran | tiroir et bandeau « Datei » : oui. Bandeau « Kollege » : non | MA-1, T1b, T1d |
| mi-5 : ni ✕ ni Verwerfen | tenu | C, T1e, mi-d |
| App.jsx : 3945 et 3947, remplacements purs | oui | diff -U0 |
| merge-tree 78c7a3e0d : seulement des artefacts | **non** | MA-2 |

## Rouges sur la base, verts sur la tête
- `h2bis-tour7.test.js`, sources de 8587f0f62 remises (OfflineLeiste, App.jsx, ausstandDatei) : **9 rouges / 9**.
- Sur la tête : 9/9 verts.

## Mutants
Tous remis, `git diff --quiet` vérifié après chacun ; sortie brute dans `sonde-t7/resultat-mutants.txt`.

| mutant | changement | banc du lot (17 fichiers h2bis) | sonde vitest T7 | sonde navigateur |
|---|---|---|---|---|
| MA | tiroir : « Datei » → kollegenVersionBehalten (sans fichier) | tué | tué | survit |
| MB | `catch` de dateiSichern → true | tué | tué | survit |
| MC | `!d.ok` retiré | tué | tué | survit |
| MH | `a.click()` retiré | tué | tué | tué |
| MI | bandeau : « Datei » → kollegenVersionBehalten | tué | survit | tué |
| MJ | dateiSichernUndBehalten ignore l'échec du fichier | tué | tué | survit |
| MK | tiroir : `.catch` muet (mi-3) | **survit** | tué | survit |
| ML | bandeau : gestenMeldung retiré (mi-3) | tué | survit | survit |
| MM | B-1 : `useRef` remis après les retours | tué | survit | tué (plantage, sonde interrompue) |
| MN | okLabel « Verwerfen » (mi-5) | tué | tué | tué (bouton absent, sonde interrompue) |
| MO | import statique ajouté dans OfflineLeiste (mi-2) | tué | survit | non concluant (sonde interrompue) |
| MP | gestenMeldung d'échec → null | tué | tué | survit |

Bilan : banc du lot 11/12, sonde vitest 8/12, union 12/12.

## Sondes (`sonde-t7/`)
- **`sonde-t7.test.js`** : 10 tests, verts sur 4aeeb0f2c.
  - T1a–f : la poignée du tiroir extraite telle quelle d'App.jsx:3945, avec un `import()` doublé (nominal, clic qui jette, Blob/compte inconnu/autre compte, 404 sur les deux boutons, « Kollege », boîte refermée).
  - T2a–d : la lib.
- **`pw.mjs`** + `zz-harness.*` : le vrai OfflineLeiste et FrageHost, Chromium, vite dev, réseau hors 127.0.0.1 coupé. Scénarios A–F, bilan VERT (7 attentes) sur la tête, avec les constats `kollege_horsLigne_muet` = true et `kollege_404_muet` = true.
- **`base-horsligne.mjs`** : la comparaison base / tête de MA-1.
- **`sw-prod.mjs`** : le build de production et le vrai SW.

## Bancs, portes, build, ESLint, merge-tree
```
TZ=Europe/Berlin npx vitest run <fichier>, un à la fois, src/__tests__/h2bis   → 17 fichiers / 80 tests verts
banc large (h2 + tout banc citant OfflineLeiste|ausstandDatei|WarteschlangeFuss|WarteschlangeTafel|
 kollisionsText|haltZeile|haltGesten|ausstandAlsDatei|ausstandVerwerfen|ausstandWiederherstellen)
                                                                          → 63 fichiers / 588 tests verts
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?              → 0 (7820 gestes, 4834 liens ouverts. Rien à relancer.)
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?                     → 0 (0 violation sur 7820 gestes)
npm run build (vite build)                                               → 0 (32 INEFFECTIVE_DYNAMIC_IMPORT, dont aucun pour ausstandDatei)
npx eslint <5 fichiers touchés> + WarteschlangeTafel.jsx + 2 warteschlange.js → 0 erreur
git merge-tree --write-tree 78c7a3e0d 4aeeb0f2c                          → 1 : 14 artefacts (même liste que T6) + src/components/OfflineLeiste.jsx
git merge-tree --write-tree 0da52d588 4aeeb0f2c                          → 1 : 18 conflits, dont src/components/OfflineLeiste.jsx
```
- Aucune connexion à la prod ni au staging.
- Worktrees jetables dans le scratchpad, node_modules en lien symbolique ; build et cache de Vite sous /dev/shm.
