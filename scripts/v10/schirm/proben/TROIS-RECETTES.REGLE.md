# Trois règles à ajouter au tableau `FAMILIEN` de `scripts/v10/kampagne/spielen.mjs`

Ces trois gestes sont actuellement classés « frei » (aucune regex ne les
reconnaît dans `FAMILIEN`, `spielen.mjs` lignes 54 à 245). Les trois recettes
correspondantes existent désormais dans `scripts/v10/schirm/proben/` :

* `rz-tl-aufgabe-blockiert.schirm.mjs`
* `rz-fp-panne.schirm.mjs`
* `rz-vw-dokument-anfordern.schirm.mjs`

Chaque bloc ci-dessous est prêt à coller dans le tableau `FAMILIEN` (regarder
l'entrée `vw-schulung`, vers la ligne 128, pour le patron exact). L'ordre dans
le tableau n'a pas d'importance : `klassifizieren()` boucle sur `FAMILIEN` et
retient la première règle dont le `profil` correspond ET dont la regex
matche le texte du geste.

## A. teamleiter — « Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben »

Geste du 29.09.2026, Drehbuch, profil `teamleiter`, `ref: null`. Cette phrase
est unique sur les 14 jours (aucune variable à extraire) ; la recette
fabrique elle-même ses trois Aufgaben de test, marquées par `g.id`.

```js
{ profil: "teamleiter", re: /^Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben$/,
  familie: "tl-aufgabe-blockiert",
  pas: () => [{ profil: "teamleiter", rezept: "rz-tl-aufgabe-blockiert", params: {} }] },
```

## B. fuhrpark — « Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung »

Geste du 29.09.2026, Drehbuch, profil `fuhrpark`, `ref: null`. La Baustelle
(`B06`) et le nom du véhicule sont capturés pour la mesure, mais la recette
cible en dur le véhicule N-VT 2606 / Sprinter Nürnberg (le seul que nomme ce
geste, seed `vt2609-erg-panne` dans `src/__tests__/vt2609/welt/datensatz.json`
lignes 1293 à 1303) : `betrag` reprend le montant déjà connu de ce monde
(2200 €, le même que la ligne `Kfz-Kosten reparatur … 2200 €` du 02.10).

```js
{ profil: "fuhrpark", re: /^Panne (B\d\d) \(([^)]+)\) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung$/,
  familie: "fp-panne",
  pas: (g, m) => [{ profil: "fuhrpark", rezept: "rz-fp-panne", params: { baustelle: m[1], fahrzeug: m[2].trim(), betrag: 2200 } }] },
```

**Attention avant de compter ce geste comme « couvert »** : la recette ne
peut PAS, à elle seule, amener une Ereignis « panne » jusqu'à porter un
`panneStatus` (le seul déclencheur, `panneMelden`, vit dans le panneau
Mitarbeiter `MaFahrzeugPanel`, `src/legacy/App.jsx` lignes 13721 à 13746,
hors d'atteinte du profil fuhrpark) ; et aucun geste du profil `mitarbeiter`,
sur les 14 jours du Drehbuch, ne signale cette panne. Tant que ce manque
n'est pas comblé (un geste `mitarbeiter` qui appelle `panneMelden` sur
N-VT 2606, ou un semis qui pose directement un `panneStatus`), cette recette
rendra `BLOCKED` sur ses quatre actes, avec le motif exact cité dans son
en-tête. Ce n'est pas une faute de la recette : c'est un fait du monde,
mesuré et écrit, pas deviné.

## C. verwaltung — « Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; AU J+3 relancée (M02) »

Geste du 29.09.2026, Drehbuch, profil `verwaltung`, `ref: null`. `M06` (le
document) et `M02` (l'AU) sont capturés en paramètres, au cas où une même
famille reviendrait un autre jour avec d'autres Mitarbeiter.

```js
{ profil: "verwaltung", re: /^Dokument (M\d\d) à J-7 → nicht planbar → Dokument anfordern ; AU J\+3 relancée \((M\d\d)\)$/,
  familie: "vw-dokument-anfordern",
  pas: (g, m) => [{ profil: "verwaltung", rezept: "rz-vw-dokument-anfordern", params: { maId: m[1], auMaId: m[2] } }] },
```

**Attention avant de compter ce geste comme « couvert »**, deuxième moitié :
au 29.09, la seule Krankmeldung de M02 classée par le joueur (famille
`ma-antrag`) est datée du 30.09 (un jour APRÈS ce geste) ; la « première
Krankmeldung SANS AU (M02) » du 24.09 est noyée dans une phrase composite du
profil `mitarbeiter`, elle aussi « frei », jamais jouée. Sans l'une des deux
posée et vieille de trois jours au 29.09, l'acte « AU J+3 relancée (M02) »
n'a pas d'objet à l'écran : la recette le relit à chaque lauf (jamais un
verdict figé) et rend `BLOCKED` avec ce motif tant que ce manque n'est pas
comblé ailleurs dans la campagne. Les deux autres actes (le radar « LÄUFT
DEMNÄCHST AB » pour M06 et la cloche automatique « Dokument läuft ab ») ne
dépendent d'aucun autre geste et devraient passer dès le premier lauf.
