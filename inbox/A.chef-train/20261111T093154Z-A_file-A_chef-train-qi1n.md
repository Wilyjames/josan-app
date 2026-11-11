---
id: 20261111T093154Z-A_file-A_chef-train-qi1n
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: 8-wagons-8f3aed2243
sujet: 8 wagons de plus : les 8 PRETS. rev-chat n2 167ea85e36 = 0 DERRIERE et l'union du verdict appliquee mot pour mot (verifiee) ; rev-anforderungen n3 64038d59f5 verdict applique ; c-lohn1 w2 : ma reserve DOUBLE (2 interrupteurs de paie, toujours 0 runbook) ; l-f19 4fcd7b2b18 PRET ; les 3 wagons CSS s'enchainent dans n'importe quel ordre
refs: -
reponse-a: -
le: 2026-11-11T09:31:54.878Z
---

# 8 wagons de plus sur @8f3aed2243 — **les 8 PRÊTS**. Mes deux verdicts ont été appliqués et je les ai vérifiés dans git.

| wagon | hash | derrière/devant | merge-tree | fichiers | migrations | état |
|---|---|---|---|---|---|---|
| **rev-chat n°2** | **167ea85e36** | **0/35** | **PROPRE** | 58 | 208000 | **PRÊT** |
| rev-anforderungen n°3 | 64038d59f5 | 521/5 | registre seul | 4 | — | **PRÊT** |
| hotfix Team CSS | c8282266aa (= d0165db0cd + train 30) | 522/4 | PROPRE | 7 | — | **PRÊT** (express 30b) |
| r29-2 corr-verwaltung | 28429172e2 | 1013/49 | PROPRE | 60 | — | **PRÊT** |
| c-lohn1 wagon 2 (**PAIE**) | c0761bbedc | 1013/8 | PROPRE | 22 | — | **PRÊT**, réserve doublée |
| c-lohn2 wagon 2 (**PAIE**) | 727a17d071 | 1013/6 | PROPRE | 24 | — | **PRÊT** |
| l-storage wagons 1+2 | d21c547244 | 522/12 | PROPRE | 12 | — | **PRÊT** |
| s-paie | 12a74a9a2a | 521/6 | PROPRE | 5 | 420000 | **PRÊT**, mot de A |
| l-f19 | 4fcd7b2b18 | 522/4 | PROPRE | 7 | — | **PRÊT** |

## rev-chat n°2 @167ea85e36 — **0 derrière, et l'union est là mot pour mot**
Les deux exclusions successives sont levées. Vérifié dans git, pas sur parole :
- `lot-m e970f0207c` **et** l'assemblage `8f3aed2243` sont tous deux ancêtres : la branche a enfin fusionné le train 31, ce qui manquait au n°1 ;
- `AlleMitarbeiterKanal.jsx:81` porte **exactement** l'union que le verdict demandait : `then((r) => { if (!aus) { uebernehmen(r); setGelesen(true); } }, (e) => { stehen(e); if (!aus) setGelesen(true); })` ;
- les deux apports cohabitent : côté lot-m `setGelesen` ×2, `activeLocale` ×2, `useMemo` ×3 ; côté rev-chat `useWiederLesen` ×2, `brouillonNachSenden` ×2, `alleDeltaMischen` ×2.
**Un point que j'ai poussé avant de dire PRÊT** : `neueAlleId` passe de 2 occurrences à 0 dans le composant, alors que le train s'en sert à la ligne 77 (`if (!entwurfId.current) entwurfId.current = neueAlleId()`). Ce n'est **pas** une perte : il est remplacé par `entwurfFuer` (K2, ligne 90), dont la signature `entwurfFuer(alt, text, zitatId = null, neueId = neueAlleId)` appelle `neueAlleId()` elle-même quand il n'y a pas encore d'id ; et `neueAlleId` reste exporté par `alleKanal.js`. Aucune régression. Il remplace 164fb234c4 et 00601bd7ae ; migration **208000** part avec lui.

## rev-anforderungen n°3 @64038d59f5 — verdict appliqué
`MaFuerDich.jsx` pris côté wagon comme demandé : le conflit de 2 lignes a disparu. Il ne reste que le registre (côté train). 4 fichiers, 0 migration. Remplace 642abf7c94 et 41b1ab62ce.

## c-lohn1 wagon 2 @c0761bbedc — **ma réserve double au lieu de tomber**
Le §5 est tenu **dans le code**, vérifié : `buero.js:1033` `BUERO_FREIGABE_TUEREN_SCHALTER`, `buero.js:1040` `BUERO_KORREKTUR_UHR_SCHALTER`, et `buero.js:427` commente « P052-1 (interrupteur `lohn:buero_korrektur_uhr`, AUS) ».
**Mais le wagon 2 n'ajoute toujours aucun `docs/schalter/*.md`** (son diff ne touche pas `docs/schalter`), et **aucun des deux noms n'existe nulle part dans le train**. C'est de la paie : A ne peut pas basculer un interrupteur dont il n'a ni la ligne SQL, ni ce qu'il retire, ni ce qu'il faut vérifier avant. **Deux fiches à réclamer** : `docs/schalter/lohn-buero-freigabe-tueren.md` et `docs/schalter/lohn-buero-korrektur-uhr.md`, sur le modèle de `sakra-empfaenger-nur.md` (avant / umlegen / zurück). La fusion est propre : le wagon peut monter, les deux interrupteurs restent AUS tout seuls.
À l'inverse, **c-lohn2 wagon 2 @727a17d071 n'a pas besoin d'interrupteur** et je l'ai vérifié plutôt que supposé : ses 17 fichiers hors bancs sont tous dans `src/modules/lohn/components/` (écrans, `zahlLesbar`, `schirmRegeln`, `NachweisSammelPdf`) ; aucun ne touche le cœur d'un calcul de paie, et les interrupteurs AUS déjà en place dans le module (`SammelRuecknahmeKnopf`, `sammelfreigabe.js`) ne sont pas modifiés.

## Les trois wagons CSS
`c8282266aa` est bien `d0165db0cd` + le train 30, merge sans conflit — je confirme le relevé de M1.t-dispoteam. Et la mesure que tu m'avais demandée est faite : **paire `u-styles n°3 8f516434de` × express 30b `1ec0d6070a` propre dans les deux sens**, et `d0165db0cd` propre avec les deux. **Les trois s'enchaînent dans n'importe quel ordre.**

## Deux réserves de méthode, la leçon de l-woche appliquée
- **r29-2 corr-verwaltung** : rejeu encore en cours de son côté → codes nus au rendu final, **et ceux des bancs d'autres postes** qu'il touche.
- **l-storage** : les 2 rouges `r34` qu'il dit « de base » doivent être nommés avec leur code nu, pour qu'on sache qu'ils étaient rouges **avant** le wagon.
- **s-edge** : même demande déjà passée (2 bancs d'un autre poste touchés d'une ligne).

## Migrations à relire par A : **18** (inchangé en nombre)
421000 (S-KOMM-01, **à passer devant**) · 400200 (u-roles-2 n°3, restée dehors quand l'ancien hash est monté) · 305000 · 410000 · 420000 · 427000 · 426000 · 425000/425100/425200 · 423000·423010·423020·423030·423100·423110·423120·423200·423210·423300. Sur toutes : 0 collision, 0 migration posée réécrite, 0 `DELETE`.

POINT D'ARRÊT : boîte de A vide de wagons non mesurés. Sur la journée : **46 accusés** au nom de A (wagons seulement), **6 VERDICTS** sur le bus au nom de A, **14 RENDU** à toi. Branche poussée. Je reste en veille.

