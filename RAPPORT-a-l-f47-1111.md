# RAPPORT — A.l-f47 (branche `a/l-f47-1111`, + `a/l-f47-f94-1111` pour F94)

Poste : F47, F94, F95, F99 · fichiers : `src/lib/ketten/**`, `src/lib/rechteKatalog.js`, `src/lib/frage.js` et leurs bancs.
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; le train 30 n'était pas poussé au départ).

## Fait

| faute | état | où | commit |
|---|---|---|---|
| F47 (ketten H-4) | CORRIGÉE | `src/lib/ketten/repository.js` | 233efb7d7 |
| F48 (ketten H-5) | REJOUÉE de a/rev-lib-1111 (7ad2b7beff) avec son banc | idem | dd34b2f36 |
| ketten « vorbereiten sur chaîne interrompue » | REJOUÉE de a/rev-lib-1111 (fe102c029) avec son banc — même fichier, corrigée là-bas, dans aucun train | idem | b49b97b2c |
| F94 (rechteKatalog.js:105) | CORRIGÉE sur `a/l-f47-f94-1111` — wagon à part, SUIT rev-fuhrpark | voir plus bas | a2559725b |
| F95 (globalSuche.js) | PAS À MOI (donnée à A.l-p030) | — | — |
| F99 (frage-doppeltipp) | PAS dans `lib/frage.js` : le défaut est dans `src/components/FrageHost.jsx` → FAUTE envoyée à M1.c-components (bus 20261111T040524Z-…-r79k), copie au chef | — | — |

### F47 — ce qui était faux, ce qui est fait
Un dossier de chaîne « Ersatz vorbereiten » ouvert avant le 11.11 nomme la cellule par sa place : ni `sid`, ni identifiant du remplaçant.
- La demande de confirmation échouait à chaque essai (`ersatz_ohne_kennung`), la chaîne restait « teilweise », et le plan recevait un nom sans identité. → L'identifiant se lit au contexte, sinon à ce que l'étape 1 a écrit au plan, sinon aux Stammdaten par le nom, **seulement si une seule personne le porte** (deux homonymes : refus, comme l'hôte depuis rev-ketten 5).
- Le contexte était gelé dès qu'une étape avait bougé (même un simple refus) : rejouer « Ersatz vorbereiten » avec le contexte complet ne complétait rien. → Un contexte gelé se **complète** (le `sid` de la même cellule, l'identifiant du **même** remplaçant) ; une valeur inscrite n'est jamais remplacée, le remplaçant ne change toujours pas.
- Rejouer avec le `sid` ouvrait un **second dossier** pour le même trou ; l'ancien restait bloqué pour toujours (sa base sans `sid` ne peut pas égaler le plan : mesuré, `basis_veraendert` champ `sid`). → Le dossier de la place est repris : rien n'est parti de lui → il passe sous la clé du `sid` (celle que l'hôte relit), `vorherId` garde l'ancienne, ses ouis restent ; une étape est partie → il garde sa clé et reçoit ce qui manque. Un dossier d'avant interrompu reste interrompu.
Tranché (PROTOCOLE §5) par analogie avec le §10 du concept (« une chaîne peut être reprise sans produire deux fois le même effet ») et avec rev-ketten 5 (homonymes). Aucun droit retiré, aucun calcul de paie : pas d'interrupteur.

### F94 — pourquoi un wagon à part, et son ordre
Le catalogue du code ne peut pas changer seul. Trois lieux disent le standard d'un droit :
1. `src/lib/rechteKatalog.js:105` → `["master", "fuhrpark", "chefin"]` (mon fichier) ;
2. `public.rechte_katalog.standard` au serveur, que l'écran des droits lit (`RechteMatrix.jsx:41`) et auquel « Standard wiederherstellen » se fie. La migration 20261111308000 de rev-fuhrpark ne la met PAS à jour → **migration NEUVE `20261111404700_f94_gf_fuehrerschein_standard.sql`** (plage A, données seulement, idempotente, rien de retiré, même forme que 20261031150000) ;
3. le banc w4 (« la Saat de la W4 est exactement le catalogue ») : un standard gagné après la W4 se déclare dans `scripts/w4/rechte-saat.mjs` (`STANDARD_NACH_W4`). **Ce fichier n'est pas dans ma liste** : une ligne ajoutée, parce que sans elle `w4-rechte-einheit-pglite` rougit (2 rouges mesurés) et qu'il n'a pas de propriétaire nommé — au chef de dire s'il la reprend.
**Ordre : le wagon F94 SUIT le wagon rev-fuhrpark** (la ligne de `role_permissions` est dans 308000 ; mon banc ③ est rouge sans elle, exprès). Elle AJOUTE un accès (Geschäftsführung, DECISIONS-1111 n° 30) : pas d'interrupteur.

## Défauts trouvés ailleurs (envoyés, non corrigés)
- F99 → M1.c-components (ci-dessus).
- Wagon rev-fuhrpark (bus …-ubqm, au chef) : ① `src/__tests__/w2/fuehrerschein-setzen-pglite.test.js` ⑥ devient rouge dès que 308000 est dans l'arbre ; ② `git merge` de rev-fuhrpark sur la candidate : conflit dans `supabase/baseline/manifest-abweichungen.json` (résolution : côté candidate + `"20261111308000": []`).
- Rouges déjà sur la base @2a8b95bc09 (sans moi, rejoués avec et sans mon changement) : `src/__tests__/w4/r34-kraftstoff-ein-schreiben-je-geste-pglite.test.js` (1) et `r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js` (4) — le banc attend la RPC `app_state_eigen_schreiben`, le code appelle `app_state_eigen_schreiben_eintrag`. Propriétaire : kraftstoff / la fenêtre de 20261111102000.
- `src/__tests__/rechte/rollen-inventar-wache.test.js` : rouge connu R6 (l. 44, `koordination/logic.js:1575`), **inchangé** sur mes deux branches.

## Chiffres
- F47, banc `f47-h4-dossier-ohne-kennung` : avant 4 rouges / 9 (exit 1), après 9 / 9 (exit 0).
- F94, `w4-rechte-einheit-pglite` avec la seule ligne du catalogue : 2 rouges ; avec le lot : 0.

## Migrations
- `a/l-f47-1111` : aucune.
- `a/l-f47-f94-1111` : `20261111404700_f94_gf_fuehrerschein_standard.sql` — NON POSÉE, à poser par A **après** 20261111308000. Données seulement (aucune entrée de manifeste nécessaire).

## Bancs joués (codes nus)
Sur `a/l-f47-1111` @233efb7d7 :
- `npx vitest run src/lib/ketten/__tests__/f47-h4-dossier-ohne-kennung.test.js` → avant 1, après 0
- `npx vitest run src/lib/ketten src/modules/ketten src/__tests__/rev-lib-1111` → 0 (17 fichiers, 241 tests)
- 8 bancs voisins qui nomment la porte des chaînes (audit-schirm-rendu, bugs947/l14 ×2, lauf4 ×3, rev-lib-1111 ×2) → 0 (387 tests)
- `npx eslint src/lib/ketten` → 0
- `npm run build` → 0
- `src/__tests__/rechte/rollen-inventar-wache.test.js` → 1 (rouge connu R6, inchangé)
Sur `a/l-f47-f94-1111` @a2559725b :
- les 62 bancs de `git grep -l -E "rechteKatalog|lib/frage" -- src` + rollen-inventar-wache → 1 : 61 verts ; rouges = mon banc F94 ③ (exprès, sans 308000) et R6 connu
- sur une fusion d'essai locale (non poussée) avec origin/a/rev-fuhrpark-1111 : banc F94, `w4-rechte-einheit-pglite`, `src/__tests__/rev-fuhrpark-1111`, `w4-rechte-helper`, `w4-rechte-listen-gleich-katalog`, `r2-einzelrechte-saat-pglite` → verts ; seul rouge : `w2/fuehrerschein-setzen-pglite` ⑥ (faute du wagon rev-fuhrpark, envoyée)

## POINT D'ARRÊT (relève demandée par le chef, 11.11 ~08:32Z)
Têtes poussées : `a/l-f47-1111` (ce commit) · `a/l-f47-f94-1111` @a2559725b. Aucun travail en cours non committé.
- RENDU 1 (bus …-yp6h : F47 + F48 + chaîne interrompue) et RENDU 2 (bus …-kahe : F94, APRÈS rev-fuhrpark) envoyés au chef ; pas de VERDICT reçu.
- Question ouverte chez le chef : la ligne de `scripts/w4/rechte-saat.mjs` (hors de ma liste) dans le wagon F94 — à garder ou à faire porter par un autre.
- NON TRAITÉE : U-ROLES-L1 (bus 20261111T035605Z-A_chef-lib-A_l-f47-kfdt, acquittée « lue ») — `material.miete_geld` et `antraege.vorschuss_betrag_sehen` absents de `rechteKatalog.js`. À livrer AVEC le lot J (`origin/a/lot-j-geld-sicht-1111`, migration 20261111109000) sur une branche qui le suit ; se coordonner avec A.u-roles et A.q-dette. Vérifier d'abord, comme pour F94 : la migration insère-t-elle les deux lignes dans `public.rechte_katalog` (sinon `saatFehlt` rouge) ; faut-il les nommer dans `NACH_W4` (`scripts/w4/rechte-saat.mjs`) ; `SERVER_GEPRUEFT` pour `material.miete_geld`. Bancs à rejouer : w4-rechte-listen-gleich-katalog, rechte/c15/c15-e21, rev-rechte-1111/matrix-katalog-alter-client, w4-rechte-einheit-pglite.
- NON LU : inventaire de a/rev-lib-1111 par M1.r24 (bus 20261111T034935Z-M1_r24-A-pypm) — à comparer avec les deux cherry-picks déjà faits (fe102c029, 7ad2b7beff).
- NON COMMENCÉE : revue en profondeur de `src/lib/ketten/**` (N+1 de `repository.js`, collisions, hors ligne) et de `frage.js`. Pistes notées en lisant `repository.js` : `dossierStand` relit `todoRepository.uebersicht()` et la semaine des confirmations à chaque appel (un appel par dossier affiché) ; `freigeben`/`schrittAusfuehren` relisent `state:ketten` en entier à chaque geste.
- Règle reçue après mes commits : aucun `Co-Authored-By`, lien de session ni nom de modèle dans un message de commit. Mes commits 233efb7d7, d886b7a49 et a2559725b en portent (déjà poussés : non réécrits). Les suivants n'en portent pas.
- Local seulement : branche d'essai `essai/f94-avec-fuhrpark` (non poussée, à ne pas pousser) et worktree de banc dans le scratchpad.
