# R9 · josan:frage_lesbar_1121 — « la question posée se lit dans la bulle » — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (16:47Z).
- Compte : r9-m6-1117 (Administrator), 1280 px, écran « Josan-Assistent » (Assistenz). Une seule connexion pour les cinq clés (session gardée le temps des essais puis effacée) ; aucun autre compte touché.
- Paquet servi : `index-CAgI4k_b.js` (staging, porte les cinq clés ; code fd93c08627). `josan.handeln` = `"ein"`.
- Garde réseau : toute requête `glocke_*`, notif ou push est coupée (au chargement, l'app elle-même tente `glocke_senden` : coupé, 0 cloche partie).

## Ce qui a été joué
La même question « Wer arbeitet morgen? » sous AUS puis sous AN ; mesure de la couleur calculée du texte de la bulle (`.ja-frage-t`) et du fond (`.ja-frage`), capture de la bulle.

## AUS vs AN
| | AUS | AN |
|---|---|---|
| Feuille `#josan-frage-lesbar-1121` dans `<head>` | 0 | **1** (une seule), règle `.shell .ja.ja-gross .ja-frage .ja-frage-t{color:inherit}` |
| Texte de la bulle | `rgb(28, 32, 39)` sur fond `rgb(27, 37, 55)` : **illisible** (foncé sur foncé) | **`rgb(255, 255, 255)`** sur le même fond : lisible |
| Capture | `shots/frage_lesbar_1121-AUS-bulle.png` : texte presque invisible | `shots/frage_lesbar_1121-AN-bulle.png` : « Wer arbeitet morgen? » en blanc |
| Reste de l'écran | — | identique (réponse, pastilles, cartes) ; aucune bulle du petit assistant sur cet écran |

Les mesures sont exactement celles de la fiche.

## Écritures
- Seule écriture : `josan_gedaechtnis_schreiben` (la mémoire de l'assistant du compte r9, une par question), pareil en AUS et en AN.
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 erreur de page.

## Limites
- **Thème sombre non mesuré** : l'app ne suit pas le thème du navigateur (thème `light` même avec `prefers-color-scheme: dark`) ; je n'ai pas cliqué le bouton lune (réglage du compte). La valeur sombre `#EDE6D3` de la fiche n'est donc pas vérifiée au staging.
- Fichiers : `r9-1122/josan5/` du scratchpad (`lauf.cjs`, `lib5.cjs`, `einmal.cjs`), `out-frage_lesbar_1121.json`, captures `shots/frage_lesbar_1121-*.png`.
