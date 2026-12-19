# C2-STIL-CLE (F53, compte 2) — les cibles 2.75rem derrière leur clé, sur la pose n

Écrit le 19.12.2026. Branche `reprise/c2-stil-cle-1219`, créée depuis `origin/reprise/pose-1218-n-essai` @ `de296ca9b4`.

Déjà là (non refait) : le correctif de C2-ROUGES-BASE, `7e1546c436` (clé `concept:v2_zugang_1219`, fiche, banc `zugang-1219`).

Ajouté : le report de ce commit sur la pose n, avec la même méthode et la même clé. Les conflits d'en-tête sont résolus en gardant la ligne de la pose n. Dans `plan.js`, seule la ligne de la clé est ajoutée. `schalterManifest.json` et `fichenIndex.json` sont régénérés par leurs scripts.

## warum-dossier-aus-1218 (clés AUS, longueur rendue comparée à la fixture)

| Arbre | Écart |
|---|---|
| pose-1218-n-essai | +290 caractères |
| + ce correctif | **+33** : nos 257 caractères sont retirés |
| + ce correctif, sans la règle `.v2e-knopf[aria-disabled="true"]` de `76a0f941e5` (simulation non poussée) | 0 : le banc passe 4/4, et `zugang-1219` 7/7 |

**Ce qui reste** : les +33 caractères de la règle `aria-disabled` du compte 1 (lot P). C2-PATCH-BLOQUANT-M s'en occupe. Cette règle fait aussi tomber un cas de `zugang-1219` (« stil.js = base 1217-l »).

## Fusion avec `reprise/c2-zugang-c1-1219` (ESSAI-N-PLUS)

On garde les **deux** clés, `concept:v2_zugang_1219` et `concept:v2_zugang_c1_1219`. La branche zugang-c1 n'est pas touchée.

zugang-c1 entre **déjà** en conflit avec la pose n seule :
- `V2LageVoll.jsx`, ligne d'import ;
- `_c2-maquette-gemeinsam.js` (add/add) ;
- `fichenIndex.json` et `schalterManifest.json`.

Ce correctif y ajoute deux conflits d'une ligne : `Teile.jsx` (`V2Stil`) et le `style` de `<ol class="v2l-kette">`. La résolution prouvée est dans `fusion-zugang-c1-resolution.diff` :
- `V2Stil = () => <><style>{v2ZugangAn() ? V2E_CSS + ZUGANG_CSS : V2E_CSS}</style><ZugangC1Stil /></>`, avec les deux imports ;
- `<ol className="v2l-kette" style={v2ZugangAn() ? undefined : lageKetteStil()}>`, avec les deux imports ;
- `_c2-maquette-gemeinsam.js` : la version de la pose n (elle est plus récente) ;
- les fichiers générés, par leurs scripts : 1 210 clés, dont 1 127 avec une fiche.

Mesures sur l'arbre fusionné :

| Clés | Feuilles `<style>` | Résultat |
|---|---|---|
| AUS (les deux) | 1 | `V2Stil` = `<style>{V2E_CSS}</style>`, **à l'octet** |
| `v2_zugang_1219` AN | 1 | règles 2.75rem ajoutées |
| `v2_zugang_c1_1219` AN | 2 | la feuille c1 s'ajoute |
| les deux AN | 2 | la même règle `.v2e :is(button,summary,[role=button])` est posée deux fois, avec les mêmes valeurs : même résultat |

`warum-dossier-aus` sur l'arbre fusionné : +33, c'est-à-dire la règle P seule.

## Bancs sur l'arbre fusionné (stil-cle ⊕ zugang-c1)

Chaque fichier a été lancé seul, avec `--maxWorkers=1`, en UTC et à Berlin.

Verts :
- `c2-zugang-1219` chromium : 19 ;
- `langsam-daumen-1219` chromium : 9 ;
- `zugang-c1-1219` chromium : 9 ;
- `lage-voll-1218` : 17, et sa version chromium : 8 ;
- `keine-paie` : 329 ;
- `hf-ios/garde-statique` : 3 ;
- `design.klassen-existieren` : 9.

Rouges qui ne viennent PAS de ce correctif :
- `warum-dossier-aus-1218` : 3 cas, et `zugang-1219` : 1 cas (« stil.js = base »). Les deux viennent de la seule règle P `aria-disabled` (+33). Sans elle, les deux bancs sont verts.
- `zugang-c1-aus-1219` ① : 1 cas. Il est **déjà rouge sur pose n + zugang-c1 sans ce correctif** (contrôlé). Ses empreintes ont été prises sur la pose m (`2a5c88e806`) avec toutes les autres clés AN, et la pose n a changé ces écrans. À réécrire sur la pose n par C2-ZUGANG-C1 (`ZC1_AUS_SCHREIBEN=1`). C'est hors de ce lot.

Build factice (branche stil-cle) : 160 assets, 0 hôte réel.
