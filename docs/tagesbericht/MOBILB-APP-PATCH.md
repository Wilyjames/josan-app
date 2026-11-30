# MOBIL-B « tactile » (30.11.2026) — huit remplacements dans la ligne, aucune insertion (App.jsx garde 22520 lignes)

**L'ordre de la propriétaire.** « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».

**Ce que la couche pose (lot MOBIL-B, base `m3/hf-1130` @ec1f65c688).**
- **P1?-b — les fichiers en PWA iOS.** `DateiAusgabeHost` (`src/components/DateiAusgabeHost.jsx`) est l'hôte du lecteur
  intégré de la porte de sortie commune (`src/lib/dateiAusgabe.js`) : quand un téléphone ne sait pas partager un PDF
  (ou que le geste a été perdu pendant la fabrication), la pièce s'ouvre dans le lecteur plein écran de la signature,
  sans onglet ni fenêtre. Monté une fois, à la racine, à côté de `FrageHost` (l. 3154 ; import l. 110).
- **P2-5 — l'information portée par `title` seul.** `HinweisTippHost` (`src/components/HinweisTippHost.jsx`) montre au
  TAP le `title` des icônes du Wochenplan (`.wm-warn`, `.wm-car`, `.wm-car.wm-sperre`, `.wm-uk`, `.wm-fn`, `.conf-pill`),
  liste fermée (`src/components/hinweisTippWahl.js`). **Aucune ligne de la carte du plan ne change** (Plansperre en
  vigueur ; la carte est un `role="button"` : pas de contrôle imbriqué). À la souris, rien ne change. Le bouton 🗑 d'une
  position de la Material-Woche reçoit son `aria-label` (l. 15690).
- **P2-7 — les montants en `type=number`** (la virgule tombe sur iOS) : `ZahlFeld` (déjà importé l. 110) aux lignes
  15314, 17001, 17588, 17626 et 22062. Le contrat de `ZahlFeld` est celui d'un champ numérique : le gestionnaire reçoit
  `e.target.value` en forme JavaScript (« 7.5 », "" pour vide) ; les gestionnaires et les valeurs enregistrées ne
  changent pas (banc `src/__tests__/mobil-b/zahlfeld-app.test.js`, un cas par champ).

**Aucune donnée, aucune écriture du plan ne change ; aucun calcul de paie n'est touché.** Aucune ligne d'une autre couche
n'est touchée (G2MSGS l. 1965, KRANKOFFEN l. 404 et 10845, etc.) : l'« avant » de chaque ligne est la ligne de la base
d'hier. `enteteModell.js`, `AuthGate.jsx` : rien.

## Ligne 110

l'import de l'hôte du lecteur (porte de sortie des fichiers) et de l'hôte des icônes du plan, dans l'import existant, juste avant celui de ZahlFeld (l'extrait prend la fin de l'import de kontenCache.js : un « avant » contenu dans son « après » ne se défait pas).

Avant (extrait, mot pour mot) :

```js
kontenCacheBinden } from "../lib/kontenCache.js"; import ZahlFeld from "../components/ZahlFeld.jsx";
```

Après :

```js
kontenCacheBinden } from "../lib/kontenCache.js"; import DateiAusgabeHost from "../components/DateiAusgabeHost.jsx"; import HinweisTippHost from "../components/HinweisTippHost.jsx"; import ZahlFeld from "../components/ZahlFeld.jsx";
```

## Ligne 3154

les deux hôtes montés à la racine, juste avant la boîte de la maison (`FrageHost`), une seule fois pour toute l'app (Dispo et MA). L'extrait prend l'indentation de la ligne : son « avant » n'est pas contenu dans son « après ».

Avant (extrait, mot pour mot) :

```js
    <FrageHost/>
```

Après :

```js
    <DateiAusgabeHost/><HinweisTippHost/><FrageHost/>
```

## Ligne 15314

Kraftstoff · Monats-Budget € : `ZahlFeld` (virgule) au lieu de `type="number"` ; même gestionnaire, même valeur (« "" → 0 », sinon `+value`).

Avant (extrait, mot pour mot) :

```js
<input className="inp" type="number" data-anker="kraftstoff-parametres" data-wert="budget"
```

Après :

```js
<ZahlFeld className="inp" data-anker="kraftstoff-parametres" data-wert="budget"
```

## Ligne 15690

Material-Woche · le bouton 🗑 d'une position : `aria-label` (« Position löschen »), le `title` reste.

Avant (extrait, mot pour mot) :

```js
<button className="edp-del" title={tt("Position löschen")} data-anker="material-woche-position-editer"
```

Après :

```js
<button className="edp-del" title={tt("Position löschen")} aria-label={tt("Position löschen")} data-anker="material-woche-position-editer"
```

## Ligne 17001

BstManuell · Betrag € netto : `ZahlFeld` ; `m.betrag` reste la chaîne émise (« 12.5 », "" pour vide).

Avant (extrait, mot pour mot) :

```js
<input className="inp cell w-betrag" aria-label={tt("Betrag € netto")} type="number" placeholder={tt("Betrag € netto")}
```

Après :

```js
<ZahlFeld className="inp cell w-betrag" aria-label={tt("Betrag € netto")} placeholder={tt("Betrag € netto")}
```

## Ligne 17588

FinanzenView · Betrag € : `ZahlFeld` ; `nk.betrag` reste la chaîne émise.

Avant (extrait, mot pour mot) :

```js
<input className="inp" type="number" placeholder={tt("Betrag €")} value={nk.betrag}
```

Après :

```js
<ZahlFeld className="inp" placeholder={tt("Betrag €")} value={nk.betrag}
```

## Ligne 17626

FinanzenView · Marge-Ziel % : `ZahlFeld` ; même gestionnaire (« "" → "" », sinon `+value`).

Avant (extrait, mot pour mot) :

```js
<input className="inp" type="number" style={{width:90}} value={F.margeZiel??20}
```

Après :

```js
<ZahlFeld className="inp" style={{width:90}} value={F.margeZiel??20}
```

## Ligne 22062

AntragModal · Betrag € : `ZahlFeld` (borne min 0 jugée par le champ) ; `betrag` reste la chaîne émise.

Avant (extrait, mot pour mot) :

```js
<input className="inp" type="number" inputMode="decimal" min="0" value={betrag} onChange={e=>setBetrag(e.target.value)}
```

Après :

```js
<ZahlFeld className="inp" min="0" value={betrag} onChange={e=>setBetrag(e.target.value)}
```

Bancs : `src/__tests__/mobil-b/` (rouges sur ec1f65c688, verts ici) ; couches : `_patchStand.js` (15e couche MOBILB,
après G2MSGS), `app-kopplung.test.js`, `erfassungs-stand.test.jsx`, `todo/__tests__/tb-ersatz-bericht-tag.test.jsx`.
