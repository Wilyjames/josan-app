# Interrupteur `smart:bilanz_luecke` (C4 · GF-06 part smart, train 41)

14.11.2026. Interrupteur **client**, module smart (`src/modules/smart/schalter.js`), valeur `"ein"`.
État : **AUS partout** (aucune entrée). Banc : `src/modules/smart/__tests__/gf06-bilanz-luecke.test.jsx`.
Source des lignes : `travail/M4/lignes/T41/GF-06-smart-pour-C4.txt` (origine `fix/luecken-statistik e897795485`).
La source n'avait **aucun** interrupteur ; M5 en a demandé un, AUS, nommé avec deux-points.

## Ce que l'interrupteur change
La Wochenbilanz (`BilanzWoche.jsx`) **nomme** les semaines sans photo au lieu de les absorber en silence :

> Keine Momentaufnahme: KW 07, KW 08, KW 09, KW 10

AN : une ligne `<p className="bz-leer" data-anker="bilanz.luecke">` paraît au-dessus du `BilanzSchirm`,
seulement quand la période porte au moins une semaine sans photo.
AUS (défaut) : rien ne paraît, l'écran est celui d'aujourd'hui.

## Ce que l'interrupteur NE change pas
Le **calcul** tourne dans les deux états : `bilanzZeitraeume` rend toujours le champ `luecken`
(`wochenOhneBild(montag, montag suivant)` — les lundis ISO de Berlin strictement entre deux photos,
53 au plus). Seul l'AFFICHAGE est sous la clé. Le banc l'atteste : sous AUS et sous AN,
`JSON.stringify(bilanzZeitraeume(...))` est identique.

Aucune lecture neuve, aucune écriture, aucun droit touché : `luecken` se déduit des photos déjà lues.

## Allumer
Par le lecteur d'interrupteurs smart (`setSmartSchalterLeser` / la carte de réglages smart) :
la clé `smart:bilanz_luecke` prend la valeur `"ein"`. Toute autre valeur, et l'absence, valent AUS.
Ordre : staging, observation, puis prod.

## Observer
La ligne paraît-elle seulement quand il manque vraiment une photo ? Les numéros de semaine (KW) sont-ils
ceux que la Verwaltung attend ? Un faux positif suffit à repasser AUS.

## Retour
Retirer la clé (ou la mettre à autre chose que `"ein"`). Immédiat, sans deploy, sans migration.

## Limites connues
- Le libellé passe par `tt("Keine Momentaufnahme")` et `tt("KW")` : sans traduction, l'allemand paraît tel quel.
- Au-delà de 53 semaines sans photo, la liste s'arrête (garde de boucle de `wochenOhneBild`).
- La dernière période (`nachher === "jetzt"`) compte les semaines jusqu'au lundi d'aujourd'hui.
