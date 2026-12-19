# BESOIN COMPTE 1 · paie-jsx — patch Lage (LANGSAM-C1 P6) et extension de keine-paie aux écrans

Écrit par C2-PAIE-JSX (compte 2, lot interne I40), le 19.12.2026. Rapport complet : `docs/plan-1217/audit/PAIE-JSX.md`.
Base de preuve : `reprise/c2-paie-jsx-1219` (= `origin/reprise/c2-integration-1219` @ 3fe2e0148c + le banc). Les deux fichiers
passent `git apply --check` sur cette branche.

## 1-lage-port.patch : à appliquer maintenant
V2LageKopf.jsx:12 et V2LageVoll.jsx:12 n'importent plus `zwillingRegler/leitstandPremium/modell.js`, dont la chaîne statique
amène 206 fichiers, avec `src/lib/woche.js` au cœur du calcul (stundenKette.js, leitstand/kette.js, chiffresLage1215.js…).
On ne peut « extraire une partie pure » de `leitstandRechnen` : `kette` et `einsaetze` passent par woche.js, qu'on ne lit pas.
Le patch fait donc passer le MÊME calcul par un port pur.

| Fichier | Changement |
|---|---|
| `src/lib/lageRechnenPort.js` (nouveau, sans import) | `leitstandRechnen` (même nom, même signature) appelle la fonction inscrite ; non inscrite : lève, et l'écran attrape (→ `null`, comme un calcul en échec). |
| `src/modules/zwillingRegler/leitstandPremium/modell.js` | +1 ligne en fin de fichier : `leitstandRechnenSetzen(leitstandRechnen)`. |
| `src/modules/v2/ansicht/V2LageKopf.jsx:12`, `src/modules/v2/ansicht/lage/V2LageVoll.jsx:12` | Seule la ligne d'import change : elle importe le port. Le calcul (ligne 21 / 145) ne change pas d'un caractère. |
| `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx:113` | Garde « ≤ 4 lignes changées » : 5 pour V2LageKopf seulement (la ligne 12 ; elle doit rester une ligne `import`). |
| `src/modules/v2/ansicht/lage/__tests__/lage-rechnen-gleich-1219.test.jsx` (nouveau) | Banc d'égalité (ci-dessous). |

Leitstand.jsx n'est PAS touché : il est gardé « à l'octet » par ecrans-echt-1218, lage-voll-1218 et terrain-1218.
Aucun fichier épinglé, aucun fichier de paie (ouvert ou modifié).

Preuves (chaque fichier lancé seul, `--maxWorkers=1`, UTC ET Europe/Berlin) :
- `lage-rechnen-gleich-1219` : 5/5. Les empreintes sha256 du HTML de V2LageKopf (lage_voll AN, lage_voll AUS) et de V2LageVoll
  ont été relevées sur 3fe2e0148c (code d'AVANT), avec les données réelles `kette-im-leitstand-1214.welt`, puis retrouvées à
  l'identique APRÈS. Un cas témoin vérifie que les chiffres changent bien l'empreinte (`daten: null` → autre empreinte).
- Après le patch, ces bancs sont verts comme avant : keine-paie (311), keine-paie-jsx-1219 (9 + 49 attendus), rechte-v2-1219,
  rechte-v2-weitere-1219, ecrans-echt-1218, c2-maquette-tafel, ecrans-172-1217, montages-c2-1219 (8/8), liste-karte-1219,
  lage-voll-1218, terrain-1218, warum-1218 et warum-c2-1218.
- Ces deux bancs sont rouges AVANT le patch déjà, sur la base 3fe2e0148c :
  - `zeit.test.js` : même rouge, à l'identique ;
  - `tafel-1219.test.jsx` (« V2LageKopf : seules deux lignes ») : 5 lignes changées avant, 6 après. Ce banc est à reprendre par son lot.
- Lint : mêmes messages qu'avant sur les fichiers touchés (aucun nouveau).
- Gain : en import statique, V2LageVoll n'atteint plus la paie. V2LageKopf l'atteint encore par stammHost/tafelHost →
  FaulerBildschirm → tronc (voir §3).

## 2-keine-paie-jsx.patch : à appliquer QUAND keine-paie-jsx-1219 n'a plus de `it.fails`
Il étend `src/modules/v2/__tests__/keine-paie.test.js` à `/\.m?jsx?$/`, avec `reinheit(f, { halt, jsx: true })` : la paie est
reconnue par son chemin et n'est jamais ouverte. L'essai sur la base patchée donne **49 rouges, exactement la liste des
`it.fails` de keine-paie-jsx-1219** (même ensemble, vérifié par diff). Appliqué aujourd'hui, il mettrait la série au rouge.
D'ici là, keine-paie-jsx-1219 garde la règle : un nouvel écran qui atteint la paie est rouge tout de suite.

## 3. Ce qui reste (compte 1) : le tronc de l'app
Le patch Lage ne fait passer aucun `it.fails` en `it`. Chaque écran garde au moins une autre chaîne.
- **Tronc statique** : 3 arêtes seulement relient l'app commune à la paie, toutes au compte 1. Les couper rendrait
  statiquement propres FaulerBildschirm, verlauf, fixProfileSicht1216, rechteKatalog et fehlerKlartext :
  - `src/lib/roles.js:1` → `src/lib/lohnKontoProfile.js` (import de `kontoProfile`) ;
  - `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` ;
  - `src/data/backendFlag.js` → `src/modules/lohn/lohnGruppeQuelle.js`.
- **Imports dynamiques** (règle complète de reinheit, comme keine-paie) :
  - `src/modules/v2/anschluss/QuellenBand.jsx:26` → `fahrgemeinschaft|material|fuhrpark/logic.js` → `src/lib/woche.js` (≈ 50 écrans, via Teile.jsx) ;
  - `src/supabase.js` → `data/backendFlag.js` ;
  - `FaulerBildschirm` → `diagnose/errorLog.js` → toute l'app.
