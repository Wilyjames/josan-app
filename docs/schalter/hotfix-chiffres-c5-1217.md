# hotfix:chiffres_c5_1217

**Clé** : `read_from["hotfix:chiffres_c5_1217"]` = "an" (AUS par défaut), client seulement. Aucune migration.
Rückweg : clé AUS → la formule rend ce qu'elle rend aujourd'hui, à l'octet (banc ①).

**Profil** : Kein Bildschirm: nur der Formeltext der Machbarkeit (heute nirgends angezeigt). Rechte unverändert.

**Ce que fait la clé** (FIX-CHIFFRES, audit 1 `docs/audit-1216/1-CHIFFRES.md`, point **C5**, laissé ouvert par C8 ;
`src/lib/hotfixChiffresC51217.js`) :

| Point | Écran | Avant | Clé AN |
|---|---|---|---|
| C5 | aucun aujourd'hui (résultat de `machbarkeit()`, posten Erlös : `lib/zwilling/machbarkeit.js`, erloesRechnen) | « SI: 5 × 2 × 7,833333333333333 h × 40,00 € » | « SI: 5 × 2 × 7,83 Std. × 40,00 € » (2 décimales au plus, virgule, « Std. ») |

**Paie** : `machbarkeit.js` importe `lib/lohn.js` (netMinutes) et `lib/woche.js` ; ils ne sont NI modifiés NI ouverts pour ce
lot. Seul le TEXTE de la formule change : le montant du Erlös, ses heures (`stunden`) et tout le reste du résultat sont
identiques clé AN et clé AUS (banc ③). Aucun calcul de paie touché.

**Écran** : aujourd'hui, AUCUN écran ne rend ce texte. `MachbarkeitPanel.jsx` (Wirtschaft) n'affiche que le montant du Erlös ;
l'infobulle de sa cellule lit `z.formel`, que la ligne « erloes » ne porte pas (seules Fahrten et Übernachtung en ont une).
La formule vit dans le résultat de `machbarkeit()` (lu par les bancs, le Zwilling et les clichés de variante). Pas de capture :
rien de visible ne change, clé AN ou AUS (vérifié dans le code de pose-1217-j).

Banc : `src/__tests__/fix-chiffres-1217/c5-machbarkeit-formel.test.js` (UTC et Europe/Berlin).
