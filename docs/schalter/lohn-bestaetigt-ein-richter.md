# Interrupteur `lohn:bestaetigt_ein_richter` — la paie lit « bestätigt » avec les mêmes clés que le planning (DÉFAUT 1, É4)

**Position par défaut : AUS.** C'est une règle de PAIE : A bascule après preuve.
Origine : ordre du propriétaire, défaut 1 (A …2d8a), « deux juges de bestätigt » ; M1.ba-11.

## Les deux juges
- Planning : la porte TOR (src/lib/woche.js:128 `torBestaetigt`, appliquée l.899). Elle reçoit conf/conf2 **normalisés**
  (src/modules/bestaetigung/repository.js:160, src/legacy/App.jsx:1592 — `schluesselKarteNormalisieren`).
- Paie : src/modules/lohn/logic.js `zaehltMit`, qui relit `statusMapAlle` → `wochenStatus` sur les cartes **brutes**.

## Ce qu'il change (src/modules/lohn/logic.js `statusMapAlle`, seul)
| Cas | AUS (aujourd'hui) | AN |
|---|---|---|
| Confirmation rangée sous une clé à l'ancienne graphie (avant n°345, p. ex. majuscules) | planning : bestätigt ; paie : **pas comptée** | comptée, comme au planning |
| Confirmation sous la clé normale | comptée | comptée (inchangé) |
| Rien de confirmé, Schicht changée, refus | pas comptée | pas comptée (inchangé) |

Le montant change seulement pour les Schichten confirmées sous une ancienne clé, dans un mois recalculé.
Aucune clôture ni instantané ne bouge.

## L'écart reste NOMMÉ à l'écran, quelle que soit la position
Prüfassistent du Lohn-Monat : « ⚖ N Schichten im Plan bestätigt, im Lohn nicht gezählt — zwei Prüfungen urteilen verschieden »
(`data-anker="lohn-pa-zwei-richter"`, `bestaetigungsStandImMonat().abweichung`, `zweiRichterAbweichung` dans
src/modules/lohn/bestaetigtRichter.js). Écarts restants connus : É1 (aktuelleVersion, côté src/lib), É2 (porte non branchée),
É3 (Konditionen « nur bestätigt » = aus sans effet quand la porte est branchée) — banc ci-dessous.

## Bascule et retour arrière
`app_config.read_from["lohn:bestaetigt_ein_richter"]` = `"an"` : allumé, lu à chaque calcul (carte relue toutes les 5 min),
pas de variable de build. Absent, autre valeur, carte illisible : AUS. Retour arrière : retirer la valeur.
Banc : `bestaetigtEinRichterSetzen(true|false)` force, `(null)` rend la carte.
Registre : la ligne `"lohn:bestaetigt_ein_richter": [["lohn"]]` de src/lib/echtzeitKarte.js (générée par
`node scripts/echtzeit-karte.mjs`) est posée par A.chef-lib (src/lib).

## Avant de basculer (preuve)
1. Compter (aucun nom) les clés de state:conf / state:conf2 que `schluesselKarteNormalisieren` change.
2. Pour le mois ouvert, l'écart avant/après lu PAR L'APP (le compteur ⚖ du Prüfassistent doit tomber à 0 pour ces Schichten).
3. Aucun mois clos n'est recalculé.

## Bancs
src/modules/lohn/__tests__/bestaetigt-zwei-richter-1112.test.js : témoins (accord), É1–É3 figés, É4 AUS/AN, défaut AUS, compteur.
