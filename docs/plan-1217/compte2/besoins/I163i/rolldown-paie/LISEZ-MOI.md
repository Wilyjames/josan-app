# I163i — Greffon rolldown : la paie hors du paquet Chromium (BESOIN C1)

**Pour qui :** C1. Le fichier visé, `src/__tests__/mod-gemeinsam-1111/_chromium.js`, est partagé : c2 n'y touche pas. Il est livré sous forme de patch.
**Patch :** `01-chromium-paie-hors-scene.patch`. Il s'applique sur la tête `reprise/pose-1218-n-essai` @ f6a860c6f8 :

```sh
git apply docs/plan-1217/compte2/besoins/I163i/rolldown-paie/01-chromium-paie-hors-scene.patch
```

## Le problème

Les bancs Chromium assemblent l'app avec rolldown. rolldown est **natif** : il lit les fichiers sans passer par `node:fs`. Le surveillant (`paie-garde.wache.mjs`) ne voit donc pas ces lectures. Un `[wache] … 0 paie` ne prouvait rien pour le paquet du navigateur.

## Ce que fait le greffon `paieHorsScene`

1. **`resolveId`, avant toute lecture.** Le greffon calcule le chemin demandé à partir de l'importeur et du spécificateur. C'est un simple calcul de chaînes, sans accès disque. Il teste ensuite `PAIE_NAME || /(^|\/)lohn/i` ; `PAIE_NAME` vient de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs`. Si le chemin répond, il devient un module virtuel `\0paie-hors-scene:<chemin>`. rolldown ne résout alors pas le vrai fichier et ne le lit jamais.
2. **`transform`, sur les appelants non-paie seulement.** Le greffon relève les noms qu'ils importent d'un module de paie : `import { a, b }`, `import X`, `export { … } from`. Le fichier de paie lui-même n'est jamais ouvert.
3. **Le module virtuel exporte ces seuls noms.**
   - Une pose de lecteur (`…Quelle`, `…Setzen`, `…Leser`) appelée avec des fonctions ne fait rien.
   - `kontoProfile`, `istLohnRecht` et `lohnEntscheidAn` reçoivent les réponses neutres de la recette BUEHNE-KERN : le profil seul, aucun droit de paie, la décision de paie éteinte.
   - Tout autre nom devient une **attrappe**. Appelée, elle lève « banc : appel de paie ». Lue comme valeur, elle vaut `""` (texte, CSS) ou une liste vide (itération). Le paquet ne contient aucune valeur de paie.
4. **`load`, comme garde.** Si un vrai chemin de paie arrivait jusqu'ici, le greffon compterait `paieZaehler.geladen++` et lèverait « banc : paie chargée ». Ce compte doit rester à 0.
5. **Un deuxième assemblage si besoin.** Le module virtuel peut être chargé avant que tous ses appelants soient lus. rolldown signale alors `MISSING_EXPORT`, mais seulement après avoir parcouru tout le graphe : tous les noms sont donc relevés à ce moment-là. `einSkript` refait alors un seul assemblage, avec la liste complète.
6. **Le compteur.** Avec `PAIE_ZAEHLER=1`, chaque assemblage écrit sur stderr `[paie-hors-scene] N remplacés, M chargés`.

Le greffon est placé **en premier** dans `einSkript`, donc pour tout banc qui passe par `buendeln` ou `einSkript`. Le vrai build (vite) n'est pas touché.

## Preuve

La preuve est faite dans un worktree jetable : tête f6a860c6f8, plus I163h b8a533f9ab, plus `schluessel.js` = fb29f7c3ba, plus ce patch. Tout est lancé sous le surveillant.

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `c2-sans-kopie-1219/sans-kopie-1219.test.js` (Chromium, 2 largeurs, plusieurs profils) | **7/7** · `[paie-hors-scene] 10 remplacés, 0 chargés` · `[wache] 340 lectures, 0 paie` | **7/7** · `[paie-hors-scene] 10 remplacés, 0 chargés` · `[wache] 340 lectures, 0 paie` |
| **Contre-épreuve** : `resolveId` neutralisé (mutation à la main, non livrée) | rouge : « banc : paie chargée (src/lib/lohnEntscheide1111.js) », `0 remplacés, 20 chargés`, 7 tests non joués | — |

## Réserves

- `c2-echt-rouges-1219/selbst-echt-10-6-chromium` et `c2-langsam-1219/langsam-daumen-1219-chromium` lèvent sous wache **côté vitest**, avant tout assemblage. Le chemin est `styles.js` → `styles/refonte/lohn.js`. Le remède est celui d'I163h : `vi.mock("…/styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }))` dans chaque banc. Ce lot ne l'a pas fait.
- Les écrans de paie, s'il y en a, ne sont pas montés par ces bancs. Une scène qui **appellerait** une fonction de paie dans le navigateur lèverait « banc : appel de paie ». C'est voulu.
- Un `import * as X from "…lohn…"` ou un `import("…lohn…")` dynamique donne un module virtuel sans nom : les membres valent `undefined`. Aucun cas n'a été vu dans les scènes prouvées.

## Rückweg

Il suffit de retirer `paieHorsScene` des deux listes de `einSkript`, ou d'appliquer le patch à l'envers (`git apply -R`). Les bancs reviennent à l'assemblage d'hier.
